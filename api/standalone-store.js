import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { authenticatedUser, database, endpoint, HttpError } from "../server/workspace.js";
import { tryFirstStoreScan } from "../server/first-store-scan.js";

const maxProducts = 240;
const hash = (value) => createHash("sha256").update(value).digest("hex");
const connectorRef = (db, uid) => db.doc(`vorixoPrivate/${uid}/connections/standalone`);
const keyRef = (db, id) => db.doc(`vorixoPrivate/connectorKeys/standalone/${id}`);

function normalizeProduct(item) {
  if (!item || typeof item.id !== "string" || !item.id.trim() || item.id.length > 120 ||
      typeof item.name !== "string" || !item.name.trim() || item.name.length > 160 ||
      !Number.isSafeInteger(item.quantity) || item.quantity < 0 ||
      !Number.isFinite(item.price) || item.price < 0 ||
      (item.cost != null && (!Number.isFinite(item.cost) || item.cost < 0)) ||
      (item.unitsSold != null && (!Number.isSafeInteger(item.unitsSold) || item.unitsSold < 0))) {
    throw new HttpError(400, "Each product needs a unique ID, name, stock quantity, and USD price. Check optional cost and sales values.");
  }
  let imageUrl = "";
  if (item.imageUrl != null && item.imageUrl !== "") {
    try {
      if (typeof item.imageUrl !== "string" || item.imageUrl.length > 2048) throw new Error();
      const image = new URL(item.imageUrl);
      if (image.protocol !== "https:" || image.username || image.password) throw new Error();
      imageUrl = image.href;
    } catch {
      throw new HttpError(400, "Product images must use public HTTPS URLs.");
    }
  }

  return {
    id: "standalone-" + hash(item.id.trim()),
    product: item.name.trim(),
    quantity: item.quantity,
    price: item.price,
    cost: item.cost ?? null,
    unitsSold: item.unitsSold ?? null,
    salesWindowDays: item.unitsSold == null ? null : 30,
    imageUrl,
    source: "standalone",
  };
}

async function manage(req) {
  const { uid } = await authenticatedUser(req, { recent: req.body?.action !== "status" });
  const db = database();
  const ref = connectorRef(db, uid);
  if (req.body?.action === "status") {
    const data = (await ref.get()).data();
    return { active: Boolean(data?.keyId), syncedAt: data?.syncedAt ?? null, count: data?.count ?? null };
  }
  const action = req.body?.action;
  if (!["create-key", "revoke-key"].includes(action)) throw new HttpError(400, "Unknown connection action.");

  const id = randomBytes(12).toString("hex");
  const secret = randomBytes(32).toString("hex");
  await db.runTransaction(async (transaction) => {
    const existing = (await transaction.get(ref)).data() ?? {};
    if (existing.keyId) transaction.delete(keyRef(db, existing.keyId));
    if (action === "create-key") {
      transaction.set(keyRef(db, id), { uid, digest: hash(secret) });
    }
    transaction.set(ref, { keyId: action === "create-key" ? id : null }, { merge: true });
  });
  return action === "create-key" ? { active: true, key: id + "." + secret } : { active: false };
}

async function sync(req) {
  const token = req.headers.authorization?.match(/^Bearer ([a-f0-9]{24})\.([a-f0-9]{64})$/);
  if (!token) throw new HttpError(401, "A valid store sync key is required.");
  const [, id, secret] = token;
  const db = database();
  const credential = keyRef(db, id);
  const key = (await credential.get()).data();
  if (!key || !timingSafeEqual(Buffer.from(key.digest, "hex"), Buffer.from(hash(secret), "hex"))) {
    throw new HttpError(401, "A valid store sync key is required.");
  }

  const { revision, currency, products, dailySales } = req.body ?? {};
  if (!Number.isSafeInteger(revision) || revision < 1 || currency !== "USD" ||
      !Array.isArray(products) || products.length > maxProducts) {
    throw new HttpError(400, "Send a positive revision number and a USD catalog with at most 240 products.");
  }
  const catalog = products.map(normalizeProduct).sort((first, second) => first.id.localeCompare(second.id));
  const ids = new Set(catalog.map((item) => item.id));
  if (ids.size !== catalog.length) throw new HttpError(400, "Product IDs must be unique.");
  const days = {};
  if (dailySales !== undefined) {
    if (!Array.isArray(dailySales) || dailySales.length > 10000) throw new HttpError(400, "Send at most 10,000 daily sales totals.");
    const today = new Date().toISOString().slice(0, 10);
    for (const entry of dailySales) {
      const date = typeof entry?.date === "string" ? entry.date : "";
      const time = Date.parse(date);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== date ||
          date > today || Object.hasOwn(days, date) || !Number.isSafeInteger(entry.unitsSold) || entry.unitsSold < 0) {
        throw new HttpError(400, "Daily sales need unique UTC dates and non-negative units sold.");
      }
      days[date] = entry.unitsSold;
    }
  }
  const digest = hash(JSON.stringify(dailySales === undefined ? catalog : [catalog, Object.entries(days).sort()]));
  const ref = connectorRef(db, key.uid);
  const inventory = db.collection(`users/${key.uid}/inventory`);
  const result = await db.runTransaction(async (transaction) => {
    const connection = (await transaction.get(ref)).data() ?? {};
    if (connection.keyId !== id) throw new HttpError(401, "This store sync key is no longer active.");
    if (connection.revision === revision && connection.digest === digest) return { status: "unchanged", count: catalog.length };
    if (revision <= (connection.revision ?? 0)) throw new HttpError(409, "Send a newer catalog revision.");
    const previous = await transaction.get(inventory.where("source", "==", "standalone"));
    const removed = previous.docs.filter((doc) => !ids.has(doc.id));
    if (removed.length + catalog.length + (dailySales === undefined ? 1 : 2) > 500) throw new HttpError(409, "This update exceeds the catalog batch limit.");
    for (const doc of removed) transaction.delete(doc.ref);
    for (const { id: productId, ...product } of catalog) transaction.set(inventory.doc(productId), product);
    if (dailySales !== undefined) transaction.set(db.doc(`users/${key.uid}/salesHistory/standalone`), { days, syncedAt: Date.now() });
    transaction.update(ref, { revision, digest, count: catalog.length, syncedAt: Date.now() });
    return { status: "updated", count: catalog.length };
  });
  return { ...result, firstScan: catalog.length ? await tryFirstStoreScan(key.uid) : "waiting" };
}

export default endpoint("POST", (req) => req.body?.action === "sync" ? sync(req) : manage(req));
