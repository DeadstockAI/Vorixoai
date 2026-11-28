import { mapShopifyVariant, reconcileShopifyCatalog } from "../src/data/shopifyCatalog.js";
import { tryFirstStoreScan } from "../server/first-store-scan.js";
import { randomUUID, timingSafeEqual } from "node:crypto";
import { authenticatedUser, database, endpoint, HttpError } from "../server/workspace.js";
import { shopifyAccessToken, shopifyConnectionRef, validShop } from "../server/shopify-connection.js";

const maxVariants = 240;

const refreshInterval = 20 * 60 * 60 * 1000;
const retryDelay = 5 * 60 * 1000;

export async function syncShopify(uid, minimumAge = refreshInterval) {
  const { SHOPIFY_WORKSPACE_UID: owner, SHOPIFY_SHOP: developmentShop, SHOPIFY_CLIENT_ID: clientId,
    SHOPIFY_CLIENT_SECRET: clientSecret, SHOPIFY_API_VERSION: version } = process.env;
  if (!uid || !version) return { status: "disabled" };
  const connectionRef = shopifyConnectionRef(uid);
  const connection = (await connectionRef.get()).data();
  const shop = connection?.shop ?? (!connection?.disconnected && uid === owner && clientId && clientSecret ? developmentShop?.toLowerCase() : null);
  if (!shop) return { status: "disabled" };
  if (!validShop(shop) || !/^\d{4}-(01|04|07|10)$/.test(version)) {
    throw new HttpError(503, "Check the Shopify store domain and API version.");
  }
  const db = database();
  const sync = db.doc(`vorixoPrivate/${uid}/shopify/sync`);
  const lease = randomUUID();
  const now = Date.now();
  const existing = await db.runTransaction(async (transaction) => {
    const state = (await transaction.get(sync)).data() ?? {};
    const info = { count: state.count ?? null, syncedAt: state.syncedAt ?? null };
    if (state.leaseUntil > now) return { status: "syncing", ...info };
    if (state.syncedAt + minimumAge > now) return { status: "current", ...info };
    if (state.retryAfter > now) return { status: "retrying", ...info };
    transaction.set(sync, { lease, leaseUntil: now + retryDelay }, { merge: true });
    return null;
  });
  if (existing) return existing;

  try {
    const token = connection?.shop ? await shopifyAccessToken(uid, connection) : await developmentToken(shop, clientId, clientSecret);
    return await importStore({ uid, shop, token, version, db, sync, lease, connectionRef, generation: connection?.generation });
  } catch (error) {
    await db.runTransaction(async (transaction) => {
      if ((await transaction.get(sync)).get("lease") === lease) {
        transaction.set(sync, { lease: null, leaseUntil: 0, retryAfter: Date.now() + retryDelay }, { merge: true });
      }
    });
    throw error;
  }
}

async function developmentToken(shop, clientId, clientSecret) {
  const tokenResponse = await fetch(`https://${shop}/admin/oauth/access_token`, {
    method: "POST", redirect: "error",
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: clientId, client_secret: clientSecret }),
    signal: AbortSignal.timeout(12000),
  });
  if (!tokenResponse.ok) throw new HttpError(502, "Shopify could not authorize the store import.");
  const { access_token: token } = await tokenResponse.json();
  if (!token) throw new HttpError(502, "Shopify did not return an access token.");
  return token;
}

async function importStore({ uid, shop, token, version, db, sync, lease, connectionRef, generation }) {
  const origin = "https://" + shop;

  async function query(document, variables) {
    const response = await fetch(origin + "/admin/api/" + version + "/graphql.json", {
      method: "POST", redirect: "error",
      headers: { "X-Shopify-Access-Token": token, "Content-Type": "application/json" },
      body: JSON.stringify({ query: document, variables }),
      signal: AbortSignal.timeout(12000),
    });
    if (!response.ok) throw new HttpError(502, "Shopify inventory could not be read.");
    const result = await response.json();
    if (result.errors?.length || !result.data) throw new HttpError(502, "Shopify import needs product and inventory permissions.");
    return result.data;
  }

  const products = [];
  let cursor = null;
  do {
    const data = await query(`
      query Catalog($cursor: String) {
        shop { currencyCode }
        productVariants(first: 100, after: $cursor) {
          nodes {
            id title price inventoryQuantity
            image { url }
            inventoryItem { unitCost { amount currencyCode } }
            product { title featuredImage { url } }
          }
          pageInfo { hasNextPage endCursor }
        }
      }
    `, { cursor });
    if (data.shop.currencyCode !== "USD") throw new HttpError(400, "This import currently supports USD stores.");
    products.push(...data.productVariants.nodes);
    if (products.length > maxVariants) throw new HttpError(400, "This development import supports up to 240 product variants.");
    const page = data.productVariants.pageInfo;
    cursor = page.hasNextPage ? page.endCursor : null;
  } while (cursor);

  const sales = new Map();
  const dailySales = {};
  const includeSales = process.env.SHOPIFY_IMPORT_SALES === "true";
  if (includeSales) {
    const since = new Date(Date.now() - 30 * 86400000).toISOString();
    for (let day = 0; day < 30; day++) dailySales[new Date(Date.now() - day * 86400000).toISOString().slice(0, 10)] = 0;
    let pages = 0;
    do {
      if (++pages > 5) throw new HttpError(400, "The development import supports up to 250 recent paid orders.");
      const data = await query(`
        query RecentSales($cursor: String, $filter: String!) {
          orders(first: 50, after: $cursor, query: $filter) {
            nodes {
              cancelledAt
              createdAt
              lineItems(first: 100) {
                nodes { currentQuantity variant { id } }
                pageInfo { hasNextPage }
              }
            }
            pageInfo { hasNextPage endCursor }
          }
        }
      `, { cursor, filter: "financial_status:paid created_at:>=" + since });
      for (const order of data.orders.nodes) {
        if (order.cancelledAt) continue;
        if (order.lineItems.pageInfo.hasNextPage) throw new HttpError(400, "A recent order has more than 100 line items.");
        for (const item of order.lineItems.nodes) {
          if (item.variant) sales.set(item.variant.id, (sales.get(item.variant.id) ?? 0) + item.currentQuantity);
          const day = order.createdAt.slice(0, 10);
          if (Object.hasOwn(dailySales, day)) dailySales[day] += item.currentQuantity;
        }
      }
      cursor = data.orders.pageInfo.hasNextPage ? data.orders.pageInfo.endCursor : null;
    } while (cursor);
  }

  const inventory = db.collection("users/" + uid + "/inventory");
  const salesRef = db.doc(`users/${uid}/salesHistory/shopify`);
  const imported = products.map((variant) => mapShopifyVariant(variant, includeSales ? sales : null));
  const syncedAt = Date.now();
  await db.runTransaction(async (transaction) => {
    if ((await transaction.get(sync)).get("lease") !== lease) {
      throw new HttpError(409, "A newer Shopify sync has already started.");
    }
    const connection = (await transaction.get(connectionRef)).data();
    if (connection?.disconnected || connection?.generation !== generation) {
      throw new HttpError(409, "Shopify connection changed during the import.");
    }
    const previous = await transaction.get(inventory.where("source", "==", "shopify"));
    const previousSales = includeSales ? (await transaction.get(salesRef)).data() : null;
    const { added, updated, removed } = reconcileShopifyCatalog(
      previous.docs.map((doc) => ({ ...doc.data(), id: doc.id })), imported
    );
    if (removed.length + added.length + updated.length + 2 > 500) throw new HttpError(409, "This import would exceed the workspace batch limit.");
    for (const id of removed) transaction.delete(inventory.doc(id));
    for (const { id, ...product } of [...added, ...updated]) transaction.set(inventory.doc(id), product);
    if (includeSales) {
      const combined = { ...(previousSales?.shop === shop ? previousSales.days : {}), ...dailySales };
      transaction.set(salesRef, { shop, days: combined, syncedAt });
    }
    transaction.set(sync, { lease: null, leaseUntil: 0, retryAfter: 0, syncedAt, count: imported.length });
  });
  return { status: "updated", count: imported.length, syncedAt };
}

async function syncWithFirstScan(uid) {
  const result = await syncShopify(uid);
  if (["updated", "current"].includes(result.status)) result.firstScan = await tryFirstStoreScan(uid);
  return result;
}

const workspaceSync = endpoint("POST", async (req) => {
  const { uid } = await authenticatedUser(req);
  return syncWithFirstScan(uid);
});

const scheduledSync = endpoint("GET", async (req) => {
  const secret = process.env.CRON_SECRET;
  const authorization = Buffer.from(req.headers.authorization ?? "");
  const expected = Buffer.from(`Bearer ${secret ?? ""}`);
  if (!secret || authorization.length !== expected.length || !timingSafeEqual(authorization, expected)) {
    throw new HttpError(401, "Unauthorized scheduled sync.");
  }
  return syncWithFirstScan(process.env.SHOPIFY_WORKSPACE_UID);
});

export default function handler(req, res) {
  return req.method === "GET" ? scheduledSync(req, res) : workspaceSync(req, res);
}
