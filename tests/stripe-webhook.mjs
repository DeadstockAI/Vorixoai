import assert from "node:assert/strict";
import { mock, test } from "node:test";
import Stripe from "stripe";

const secret = "whsec_mocked_for_test";
process.env.STRIPE_WEBHOOK_SECRET = secret;
const stripe = new Stripe("sk_test_mocked_for_test");
const records = new Map();
let subscription;
let retrieves = 0;

mock.module(new URL("../server/billing.js", import.meta.url).href, { exports: {
  priceIds: { pro: "price_pro", "pro-plus": "price_pro_plus" },
  stripeClient: () => ({
    webhooks: stripe.webhooks,
    subscriptions: { retrieve: async () => { retrieves++; return subscription; } },
  }),
} });
const sharedWorkspace = await import("../server/workspace.js");
mock.module(new URL("../server/workspace.js", import.meta.url).href, { exports: {
  endpoint: sharedWorkspace.endpoint,
  HttpError: sharedWorkspace.HttpError,
  database: () => ({
    doc: (path) => path,
    runTransaction: async (callback) => callback({
      get: async (path) => ({ data: () => records.get(path) }),
      set: (path, update) => records.set(path, { ...records.get(path), ...update }),
    }),
  }),
} });

const { default: webhook } = await import("../api/stripe-webhook.js");
const owner = "beta-owner";
const billingPath = `vorixoPrivate/${owner}/billing/subscription`;

async function event(type, created, valid = true) {
  const payload = JSON.stringify({ type, created, data: { object: { id: "sub_test" } } });
  const signature = valid ? stripe.webhooks.generateTestHeaderString({ payload, secret }) : "invalid";
  const req = {
    method: "POST",
    headers: { "stripe-signature": signature },
    async *[Symbol.asyncIterator]() { yield Buffer.from(payload); },
  };
  const res = { setHeader() {}, status(code) { this.code = code; return this; }, json(body) { this.body = body; return this; } };
  await webhook(req, res);
  return res;
}

test("signed subscription changes update the same workspace and invalid signatures change nothing", async () => {
  const inventory = { product: "Sample stock" };
  const conversation = { turns: ["Sample conversation"] };
  records.set(`users/${owner}/inventory/item`, inventory);
  records.set(`vorixoPrivate/${owner}/ai/conversation`, conversation);
  subscription = { id: "sub_test", customer: "cus_test", metadata: { vorixoUid: owner }, status: "active",
    items: { data: [{ price: { id: "price_pro" } }] } };
  assert.equal((await event("customer.subscription.created", 100, false)).code, 400);
  assert.equal(retrieves, 0);
  assert.equal((await event("customer.subscription.created", 100)).code, 200);
  assert.equal(records.get(billingPath).plan, "pro");
  subscription.items.data[0].price.id = "price_pro_plus";
  await event("customer.subscription.updated", 200);
  await event("customer.subscription.updated", 200);
  assert.equal(records.get(billingPath).plan, "pro-plus");
  subscription.status = "canceled";
  await event("customer.subscription.deleted", 300);
  assert.equal(records.get(billingPath).plan, "trial");
  assert.equal(records.get(`users/${owner}/inventory/item`), inventory);
  assert.equal(records.get(`vorixoPrivate/${owner}/ai/conversation`), conversation);
});
