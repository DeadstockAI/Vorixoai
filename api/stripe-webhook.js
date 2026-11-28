import { endpoint, database, HttpError } from "../server/workspace.js";
import { priceIds, stripeClient } from "../server/billing.js";

export const config = { api: { bodyParser: false } };

export default endpoint("POST", async (req) => {
  const stripe = stripeClient();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw new HttpError(503, "The billing webhook is not configured.");
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 1024 * 1024) throw new HttpError(413, "Webhook body is too large.");
    chunks.push(chunk);
  }
  let event;
  try {
    event = stripe.webhooks.constructEvent(Buffer.concat(chunks), req.headers["stripe-signature"], secret);
  } catch {
    throw new HttpError(400, "Invalid webhook signature.");
  }
  if (!["customer.subscription.created", "customer.subscription.updated", "customer.subscription.deleted"].includes(event.type)) {
    return { received: true };
  }
  const subscription = await stripe.subscriptions.retrieve(event.data.object.id);
  const uid = subscription.metadata?.vorixoUid;
  if (typeof uid !== "string" || !uid || uid.includes("/")) return { received: true };
  const customerId = subscription.customer;
  const price = subscription.items.data[0]?.price.id;
  const paidPlan = Object.keys(priceIds).find((plan) => priceIds[plan] && priceIds[plan] === price);
  const active = ["active", "trialing", "past_due"].includes(subscription.status);
  const db = database();
  const ref = db.doc("vorixoPrivate/" + uid + "/billing/subscription");
  await db.runTransaction(async (transaction) => {
    const saved = (await transaction.get(ref)).data() ?? {};
    if ((saved.customerId && saved.customerId !== customerId) ||
        (saved.eventCreated ?? 0) > event.created) return;
    if (saved.subscriptionId && saved.subscriptionId !== subscription.id && !active) return;
    transaction.set(ref, { customerId, subscriptionId: subscription.id, checkout: null,
      plan: active && paidPlan ? paidPlan : "trial", eventCreated: event.created }, { merge: true });
  });
  return { received: true };
});
