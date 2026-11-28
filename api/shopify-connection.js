import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { accountAuth, authenticatedUser, database, endpoint, HttpError } from "../server/workspace.js";
import { connectShopify, disconnectShopify, requestedShopifyScopes, shopifyClaimRef,
  shopifyConnectionRef, shopifyOAuthConfigured, validShop } from "../server/shopify-connection.js";

const cookieName = "vorixo_shopify_state";
const path = "/api/shopify-connection";
const stateRef = (state) => database().doc(`vorixoPrivate/shopifyOAuth/states/${state}`);

function appOrigin() {
  const url = new URL(process.env.VORIXO_APP_URL);
  if (url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost", "127.0.0.1"].includes(url.hostname))) {
    throw new HttpError(503, "Shopify needs an HTTPS app URL.");
  }
  return url;
}

function stateCookie(value, seconds, origin) {
  return `${cookieName}=${value}; Max-Age=${seconds}; Path=${path}; HttpOnly; SameSite=Lax${origin.protocol === "https:" ? "; Secure" : ""}`;
}

function validCallbackSignature(params) {
  const keys = [...params.keys()];
  const hmac = params.get("hmac") ?? "";
  if (new Set(keys).size !== keys.length || !/^[a-f0-9]{64}$/.test(hmac)) return false;
  const message = keys.filter((key) => key !== "hmac").sort().map((key) => `${key}=${params.get(key)}`).join("&");
  const expected = createHmac("sha256", process.env.SHOPIFY_CLIENT_SECRET).update(message).digest();
  return timingSafeEqual(expected, Buffer.from(hmac, "hex"));
}

const manage = endpoint("POST", async (req, res) => {
  const { action } = req.body ?? {};
  const { uid } = await authenticatedUser(req, { recent: action !== "status" });
  const connection = (await shopifyConnectionRef(uid).get()).data();
  if (action === "status") {
    return { available: shopifyOAuthConfigured(), shop: connection?.shop ?? null };
  }
  if (action === "disconnect") {
    await disconnectShopify(uid);
    return { disconnected: true };
  }
  if (action !== "start") throw new HttpError(400, "Unknown Shopify connection action.");
  if (!shopifyOAuthConfigured()) throw new HttpError(503, "Merchant Shopify authorization is not configured yet.");
  const shop = typeof req.body.shop === "string" ? req.body.shop.trim().toLowerCase() : "";
  if (!validShop(shop)) throw new HttpError(400, "Enter your store’s myshopify.com hostname.");
  if (shop === process.env.SHOPIFY_SHOP?.toLowerCase() && process.env.SHOPIFY_WORKSPACE_UID && uid !== process.env.SHOPIFY_WORKSPACE_UID) {
    throw new HttpError(409, "That store already has a Shopify connection.");
  }
  const claim = (await shopifyClaimRef(shop).get()).data();
  if ((claim && claim.uid !== uid) || (connection?.shop && connection.shop !== shop)) {
    throw new HttpError(409, "That store or workspace already has a Shopify connection.");
  }

  const origin = appOrigin();
  const state = randomBytes(24).toString("hex");
  await stateRef(state).set({ uid, shop, expiresAt: new Date(Date.now() + 10 * 60000) });
  const authorize = new URL(`https://${shop}/admin/oauth/authorize`);
  authorize.search = new URLSearchParams({ client_id: process.env.SHOPIFY_CLIENT_ID,
    scope: requestedShopifyScopes().join(","), redirect_uri: new URL(path, origin).href, state }).toString();
  res.setHeader("Set-Cookie", stateCookie(state, 600, origin));
  return { url: authorize.href };
});

async function callback(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Referrer-Policy", "no-referrer");
  if (!shopifyOAuthConfigured()) return res.status(503).json({ error: "Shopify OAuth is not configured." });
  const origin = appOrigin();
  const destination = new URL("/connect-store", origin);
  res.setHeader("Set-Cookie", stateCookie("", 0, origin));
  try {
    const params = new URL(req.url, origin).searchParams;
    const [state, shop, code] = ["state", "shop", "code"].map((key) => params.get(key));
    const cookie = (req.headers.cookie ?? "").split(";").map((value) => value.trim())
      .find((value) => value.startsWith(cookieName + "="))?.slice(cookieName.length + 1);
    const timestamp = Number(params.get("timestamp"));
    if (!/^[a-f0-9]{48}$/.test(state ?? "") || cookie !== state || !validShop(shop) || !code ||
        !timestamp || Math.abs(Date.now() / 1000 - timestamp) > 600 || !validCallbackSignature(params)) {
      throw new HttpError(403, "Invalid Shopify authorization.");
    }
    const ref = stateRef(state);
    const uid = await database().runTransaction(async (transaction) => {
      const saved = (await transaction.get(ref)).data();
      if (!saved || saved.shop !== shop || saved.expiresAt.toMillis() <= Date.now()) throw new HttpError(403, "Shopify authorization expired.");
      transaction.delete(ref);
      return saved.uid;
    });
    const account = await accountAuth().getUser(uid);
    if (!account.emailVerified || account.disabled) throw new HttpError(403, "Verify your workspace account.");
    await connectShopify(uid, shop, code);
    destination.searchParams.set("shopify", "connected");
  } catch (err) {
    if (!(err instanceof HttpError)) console.error("Shopify authorization failed", err.code ?? err.name);
    destination.searchParams.set("shopify", "failed");
  }
  res.setHeader("Location", destination.href);
  res.statusCode = 303;
  res.end();
}

export default function handler(req, res) {
  return req.method === "GET" ? callback(req, res) : manage(req, res);
}
