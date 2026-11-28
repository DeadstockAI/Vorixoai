import { createCipheriv, createDecipheriv, randomBytes, randomUUID } from "node:crypto";
import { database, HttpError } from "./workspace.js";

export const validShop = (shop) => typeof shop === "string" && /^[a-z0-9][a-z0-9-]*\.myshopify\.com$/.test(shop);
export const shopifyConnectionRef = (uid) => database().doc(`vorixoPrivate/${uid}/connections/shopify`);
export const shopifyClaimRef = (shop) => database().doc(`vorixoPrivate/shopifyShops/claims/${shop}`);

function tokenKey() {
  return Buffer.from(process.env.VORIXO_SHOPIFY_TOKEN_KEY ?? "", "base64");
}

export function shopifyOAuthConfigured() {
  return Boolean(process.env.SHOPIFY_CLIENT_ID && process.env.SHOPIFY_CLIENT_SECRET &&
    process.env.SHOPIFY_API_VERSION && process.env.VORIXO_APP_URL && tokenKey().length === 32);
}

export function requestedShopifyScopes() {
  return ["read_products", "read_inventory", ...(process.env.SHOPIFY_IMPORT_SALES === "true" ? ["read_orders"] : [])];
}

function seal(tokens, uid, shop) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", tokenKey(), iv);
  cipher.setAAD(Buffer.from(`${uid}|${shop}`));
  const data = Buffer.concat([cipher.update(JSON.stringify(tokens)), cipher.final()]);
  return { iv: iv.toString("base64"), tag: cipher.getAuthTag().toString("base64"), data: data.toString("base64") };
}

function unseal(sealed, uid, shop) {
  const decipher = createDecipheriv("aes-256-gcm", tokenKey(), Buffer.from(sealed.iv, "base64"));
  decipher.setAAD(Buffer.from(`${uid}|${shop}`));
  decipher.setAuthTag(Buffer.from(sealed.tag, "base64"));
  return JSON.parse(Buffer.concat([decipher.update(Buffer.from(sealed.data, "base64")), decipher.final()]));
}

async function tokenRequest(shop, params) {
  if (!validShop(shop) || !shopifyOAuthConfigured()) throw new HttpError(503, "Shopify OAuth is not configured.");
  const response = await fetch(`https://${shop}/admin/oauth/access_token`, {
    method: "POST", redirect: "error", signal: AbortSignal.timeout(15000),
    body: new URLSearchParams({ client_id: process.env.SHOPIFY_CLIENT_ID, client_secret: process.env.SHOPIFY_CLIENT_SECRET, ...params }),
  });
  if (!response.ok) throw new HttpError(502, "Shopify could not authorize this store. Reconnect the store and try again.");
  const { access_token, refresh_token, scope, expires_in } = await response.json();
  const scopes = typeof scope === "string" ? scope.split(",") : [];
  if (!access_token || !refresh_token || !(Number(expires_in) > 0) ||
      scopes.some((name) => name.startsWith("write_")) || requestedShopifyScopes().some((name) => !scopes.includes(name))) {
    throw new HttpError(403, "The required read-only Shopify permissions weren’t granted.");
  }
  return { accessToken: access_token, refreshToken: refresh_token, expiresAt: Date.now() + Number(expires_in) * 1000 };
}

export async function connectShopify(uid, shop, code) {
  if (shop === process.env.SHOPIFY_SHOP?.toLowerCase() && process.env.SHOPIFY_WORKSPACE_UID && uid !== process.env.SHOPIFY_WORKSPACE_UID) {
    throw new HttpError(409, "That store already has a Shopify connection.");
  }
  const tokens = await tokenRequest(shop, { code, expiring: "1" });
  const db = database();
  const ref = shopifyConnectionRef(uid);
  const claimRef = shopifyClaimRef(shop);
  await db.runTransaction(async (transaction) => {
    const connection = (await transaction.get(ref)).data();
    const claim = (await transaction.get(claimRef)).data();
    if ((claim && claim.uid !== uid) || (connection?.shop && connection.shop !== shop)) {
      throw new HttpError(409, "That store or workspace already has a Shopify connection.");
    }
    transaction.set(claimRef, { uid });
    transaction.set(ref, { shop, generation: randomUUID(), tokens: seal(tokens, uid, shop), connectedAt: Date.now() });
    transaction.set(db.doc(`vorixoPrivate/${uid}/shopify/sync`), { syncedAt: 0, retryAfter: 0 }, { merge: true });
  });
}

export async function disconnectShopify(uid) {
  const db = database();
  const ref = shopifyConnectionRef(uid);
  await db.runTransaction(async (transaction) => {
    const connection = (await transaction.get(ref)).data();
    if (connection?.shop) {
      const claimRef = shopifyClaimRef(connection.shop);
      if ((await transaction.get(claimRef)).get("uid") === uid) transaction.delete(claimRef);
    }
    transaction.set(ref, { disconnected: true });
  });
}

export async function shopifyAccessToken(uid, connection) {
  const tokens = unseal(connection.tokens, uid, connection.shop);
  if (tokens.expiresAt > Date.now() + 60000) return tokens.accessToken;
  const updated = await tokenRequest(connection.shop, { grant_type: "refresh_token", refresh_token: tokens.refreshToken });
  const ref = shopifyConnectionRef(uid);
  await database().runTransaction(async (transaction) => {
    if ((await transaction.get(ref)).get("generation") !== connection.generation) throw new HttpError(409, "Shopify connection changed.");
    transaction.update(ref, { tokens: seal(updated, uid, connection.shop) });
  });
  return updated.accessToken;
}
