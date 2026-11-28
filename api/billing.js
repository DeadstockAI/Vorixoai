import { randomUUID } from "node:crypto";
import { authenticatedUser, database, endpoint, HttpError } from "../server/workspace.js";
import { planOrder, priceIds, stripeClient } from "../server/billing.js";
import { billingEmail, billingEmailConfigured, sendBillingCode, verifyBillingCode } from "../server/billing-approval.js";
import { plans } from "../src/data/plans.js";

export default endpoint("POST", async (req) => {
  const { uid } = await authenticatedUser(req);
  const db = database();
  const ref = db.doc("vorixoPrivate/" + uid + "/billing/subscription");
  const snapshot = await ref.get();
  const current = snapshot.data() ?? {};
  if (req.body?.action === "status") {
    return { plan: current.plan ?? null, billingAvailable: Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET && process.env.VORIXO_APP_URL && billingEmailConfigured()) };
  }

  const stripe = stripeClient();
  if (!process.env.VORIXO_APP_URL || !process.env.STRIPE_WEBHOOK_SECRET) {
    throw new HttpError(503, "Stripe billing is not fully configured.");
  }
  const returnUrl = new URL("/dashboard", process.env.VORIXO_APP_URL).href;
  const plan = req.body?.plan;
  if (!planOrder.includes(plan) || !priceIds[plan]) throw new HttpError(400, "This plan is unavailable for checkout.");
  if (!billingEmailConfigured()) throw new HttpError(503, "Billing approval emails are not configured yet.");
  const email = await billingEmail(uid);
  if (req.body?.action === "request-approval") {
    return sendBillingCode(uid, email, plan, plans[plan].name, plans[plan].price);
  }
  await verifyBillingCode(uid, email, plan, req.body?.code);
  const signupReturn = new URL("/signup", returnUrl);
  signupReturn.search = new URLSearchParams({ plan, checkout: "cancelled" }).toString();
  if (current.customerId) {
    const subscription = await stripe.subscriptions.retrieve(current.subscriptionId);
    const item = subscription.items.data[0];
    const canUpgrade = ["active", "trialing"].includes(subscription.status) && subscription.items.data.length === 1;
    if (canUpgrade && planOrder.indexOf(plan) <= planOrder.indexOf(current.plan)) {
      throw new HttpError(409, "Choose a plan above your current plan.");
    }
    if (!["canceled", "incomplete_expired"].includes(subscription.status)) {
      const session = await stripe.billingPortal.sessions.create({
      customer: current.customerId,
      return_url: returnUrl,
      ...(canUpgrade ? { flow_data: {
        type: "subscription_update_confirm",
        subscription_update_confirm: { subscription: subscription.id, items: [{ id: item.id, price: priceIds[plan], quantity: 1 }] },
      } } : {}),
    });
      return { url: session.url };
    }
  }
  const candidate = {
    id: randomUUID(),
    plan,
    createdAt: Math.floor(Date.now() / 1000),
    email,
    cancelUrl: req.body?.source === "signup" ? signupReturn.href : returnUrl,
    successUrl: req.body?.source === "signup" ? new URL("/connect-store", returnUrl).href : returnUrl,
  };
  const pending = await db.runTransaction(async (transaction) => {
    const fresh = (await transaction.get(ref)).data() ?? {};
    if (fresh.customerId !== current.customerId || fresh.subscriptionId !== current.subscriptionId) {
      throw new HttpError(409, "Billing changed. Please try again.");
    }
    if (fresh.checkout && fresh.checkout.createdAt + 3600 > candidate.createdAt) return fresh.checkout;
    transaction.set(ref, { checkout: candidate }, { merge: true });
    return candidate;
  });
  if (pending.plan !== plan || (pending.email && pending.email !== email)) {
    throw new HttpError(409, "Another checkout is open. Return to that plan or wait for it to expire.");
  }
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    ...(current.customerId ? { customer: current.customerId } : pending.email ? { customer_email: pending.email } : {}),
    payment_method_types: ["card"],
    line_items: [{ price: priceIds[pending.plan], quantity: 1 }],
    client_reference_id: uid,
    subscription_data: { metadata: { vorixoUid: uid } },
    expires_at: pending.createdAt + 3600,
    success_url: pending.successUrl ?? returnUrl,
    cancel_url: pending.cancelUrl ?? returnUrl,
  }, { idempotencyKey: pending.id });
  if (session.status !== "open") throw new HttpError(409, "Your checkout is being processed. Check your dashboard again shortly.");
  return { url: session.url };
});
