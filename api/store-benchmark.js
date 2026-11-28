import { authenticatedUser, database, endpoint, HttpError } from "../server/workspace.js";
import { minimumPeers, scoreAgainstAverage, storeNiches } from "../src/data/storeBenchmarks.js";

const benchmarkAge = 30 * 86400000;
const shopifyMaxAge = 7 * 86400000;
const roundPercent = (rate) => Math.round(rate * 1000) / 10;

async function summarize(snapshot, observations) {
  if (!snapshot.exists) return { enrolled: false };
  const store = snapshot.data();
  if (store.updatedAt < Date.now() - benchmarkAge) return { enrolled: true, niche: store.niche, stale: true };

  const peers = await observations.where("niche", "==", store.niche).get();
  let peerCount = 0;
  let sum = 0;
  for (const peer of peers.docs) {
    if (peer.id === snapshot.id) continue;
    const record = peer.data();
    if (record.updatedAt < Date.now() - benchmarkAge || !Number.isFinite(record.sellThrough)) continue;
    peerCount++;
    sum += record.sellThrough;
  }

  const status = { enrolled: true, niche: store.niche, updatedAt: store.updatedAt,
    sellThrough: roundPercent(store.sellThrough), ready: peerCount >= minimumPeers };
  if (!status.ready) return status;
  const average = sum / peerCount;
  return { ...status, peerCount, average: roundPercent(average), score: scoreAgainstAverage(store.sellThrough, average) };
}

export default endpoint("POST", async (req) => {
  const { uid } = await authenticatedUser(req);
  const db = database();
  const observations = db.collection("vorixoPrivate/benchmarks/observations");
  const ref = observations.doc(uid);
  const { action, niche, csvLast30Days } = req.body ?? {};

  if (action === "status") return summarize(await ref.get(), observations);
  if (action === "leave") {
    await ref.delete();
    return { enrolled: false };
  }
  if (action !== "publish" || !Object.hasOwn(storeNiches, niche)) {
    throw new HttpError(400, "Choose a store niche to join benchmarking.");
  }

  const [catalog, sync] = await Promise.all([
    db.collection(`users/${uid}/inventory`).select("source", "quantity", "unitsSold", "salesWindowDays").get(),
    db.doc(`vorixoPrivate/${uid}/shopify/sync`).get(),
  ]);
  const usable = catalog.docs.map((doc) => doc.data()).filter((item) =>
    Number.isFinite(item.quantity) && Number.isFinite(item.unitsSold) && item.quantity >= 0 && item.unitsSold >= 0);
  const shopify = sync.get("syncedAt") >= Date.now() - shopifyMaxAge
    ? usable.filter((item) => item.source === "shopify" && item.salesWindowDays === 30)
    : [];
  const products = shopify.length ? shopify : csvLast30Days === true ? usable.filter((item) => item.source !== "shopify") : [];
  let unitsSold = 0;
  let unitsInStock = 0;
  for (const item of products) {
    unitsSold += item.unitsSold;
    unitsInStock += item.quantity;
  }
  const total = unitsSold + unitsInStock;
  if (total <= 0) throw new HttpError(400, "Import Shopify with 30-day sales, or upload inventory with units sold for the last 30 days.");

  await ref.set({ niche, sellThrough: unitsSold / total, updatedAt: Date.now() });
  return summarize(await ref.get(), observations);
});
