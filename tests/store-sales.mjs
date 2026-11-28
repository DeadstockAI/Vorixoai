import assert from "node:assert/strict";
import { mock, test } from "node:test";
import { availableSalesSeries } from "../src/data/salesSeries.js";

const workspace = await import("../server/workspace.js");
const records = new Map();
const snapshot = (path) => ({ data: () => records.get(path), get: (key) => records.get(path)?.[key] });
const db = {
  doc: (path) => ({ path, get: async () => snapshot(path) }),
  collection: (path) => ({ doc: (id) => db.doc(`${path}/${id}`), where: () => ({ docs: [] }) }),
  runTransaction: async (callback) => callback({
    get: async (ref) => ref.path ? snapshot(ref.path) : ref,
    set: (ref, value, options) => records.set(ref.path, options?.merge ? { ...records.get(ref.path), ...value } : value),
    update: (ref, value) => records.set(ref.path, { ...records.get(ref.path), ...value }),
    delete: (ref) => records.delete(ref.path),
  }),
};
mock.module(new URL("../server/workspace.js", import.meta.url).href, { exports: {
  ...workspace, database: () => db, authenticatedUser: async () => ({ uid: "standalone-owner" }),
} });
mock.module(new URL("../server/first-store-scan.js", import.meta.url).href, { exports: {
  tryFirstStoreScan: async () => "started",
} });
mock.module(new URL("../server/shopify-connection.js", import.meta.url).href, { exports: {
  shopifyConnectionRef: (uid) => db.doc(`vorixoPrivate/${uid}/connections/shopify`),
  shopifyAccessToken: async () => "mock-store-token",
  validShop: (shop) => shop === "example.myshopify.com",
} });
const { default: standalone } = await import("../api/standalone-store.js");
const { syncShopify } = await import("../api/shopify-import.js");
const day = (offset) => new Date(Date.now() - offset * 86400000).toISOString().slice(0, 10);

async function post(body, key) {
  const res = { setHeader() {}, status(code) { this.code = code; return this; }, json(data) { this.data = data; } };
  await standalone({ method: "POST", body, headers: { authorization: key && `Bearer ${key}` } }, res);
  return res;
}

test("standalone sync stores reported days, rejects duplicates and revoked keys, and can retry", async () => {
  const { data: { key } } = await post({ action: "create-key" });
  const body = { action: "sync", revision: 1, currency: "USD",
    products: [{ id: "sku", name: "Sample item", quantity: 12, price: 10 }],
    dailySales: [{ date: day(3), unitsSold: 5 }, { date: day(1), unitsSold: 0 }] };
  const savedPath = "users/standalone-owner/salesHistory/standalone";
  assert.equal((await post(body, key)).code, 200);
  assert.equal((await post(body, key)).data.status, "unchanged");
  const saved = records.get(savedPath);
  assert.deepEqual(availableSalesSeries(saved.days, "12m").map(({ units }) => units), [5, null, 0]);
  assert.equal((await post({ ...body, revision: 2, dailySales: [body.dailySales[0], body.dailySales[0]] }, key)).code, 400);
  assert.equal(records.get(savedPath), saved);
  await post({ action: "revoke-key" });
  assert.equal((await post(body, key)).code, 401);
});

test("Shopify sync writes sales, skips canceled orders, and preserves previously reported dates", async (t) => {
  process.env.SHOPIFY_API_VERSION = "2026-10";
  process.env.SHOPIFY_IMPORT_SALES = "true";
  records.set("vorixoPrivate/shopify-owner/connections/shopify", { shop: "example.myshopify.com" });
  const savedPath = "users/shopify-owner/salesHistory/shopify";
  records.set(savedPath, { shop: "example.myshopify.com", days: { [day(110)]: 7 } });
  const variant = { id: "gid://shopify/ProductVariant/123", title: "Default Title", price: "10.00",
    product: { title: "Sample product" }, inventoryQuantity: 5 };
  const order = { createdAt: day(2) + "T12:00:00Z", cancelledAt: null,
    lineItems: { pageInfo: {}, nodes: [{ currentQuantity: 3, variant: { id: variant.id } }] } };
  t.mock.method(globalThis, "fetch", async (_url, options) => {
    const { query } = JSON.parse(options.body);
    const data = query.includes("query Catalog")
      ? { shop: { currencyCode: "USD" }, productVariants: { nodes: [variant], pageInfo: {} } }
      : { orders: { nodes: [order, { ...order, cancelledAt: day(1) + "T12:00:00Z" }], pageInfo: {} } };
    return Response.json({ data });
  });
  await syncShopify("shopify-owner");
  const { days } = records.get(savedPath);
  assert.equal(days[day(110)], 7);
  assert.equal(days[day(2)], 3);
  assert.equal(days[day(1)], 0);
  assert.equal(Object.keys(days).length, 31);
});
