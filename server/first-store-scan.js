import { randomUUID } from "node:crypto";
import { analyzeInventory } from "./analyze-inventory.js";
import { latestRecommendations } from "./recommendation-status.js";
import { scanHistory, scanRecord } from "./scan-history.js";
import { hasScanHistory, resolveUsagePlan } from "./usage.js";
import { database } from "./workspace.js";

export async function firstStoreScan(uid) {
  const db = database();
  const ref = db.doc(`vorixoPrivate/${uid}/automation/firstStoreScan`);
  const existing = (await ref.get()).data();
  if (existing?.completedAt) return "complete";
  if (existing?.runningUntil > Date.now()) return "running";
  if (existing?.retryAfter > Date.now()) return "pending";

  const inventory = await db.collection(`users/${uid}/inventory`)
    .where("source", "in", ["shopify", "standalone"]).limit(500).get();
  if (inventory.empty) return "waiting";
  if (!process.env.OPENAI_API_KEY) return "unavailable";

  const plan = await resolveUsagePlan(uid);
  const startedAt = Date.now();
  const lease = randomUUID();
  const acquired = await db.runTransaction(async (transaction) => {
    const state = (await transaction.get(ref)).data() ?? {};
    if (state.completedAt || state.runningUntil > startedAt || state.retryAfter > startedAt) return false;
    transaction.set(ref, { lease, runningUntil: startedAt + 5 * 60 * 1000 }, { merge: true });
    return true;
  });
  if (!acquired) return "running";

  try {
    const products = inventory.docs.map((doc) => ({ ...doc.data(), id: doc.id }));
    const result = await analyzeInventory(products, plan);
    const record = scanRecord("connection", result);
    await db.runTransaction(async (transaction) => {
      const state = await transaction.get(ref);
      const latest = await transaction.get(latestRecommendations(uid));
      if (state.get("lease") !== lease) return;
      if ((latest.get("checkedAt") ?? 0) <= startedAt) transaction.set(latestRecommendations(uid), record);
      if (hasScanHistory(plan)) transaction.set(scanHistory(uid).doc("first-store-scan"), record);
      transaction.set(ref, { completedAt: record.checkedAt });
    });
    return "complete";
  } catch (error) {
    await db.runTransaction(async (transaction) => {
      if ((await transaction.get(ref)).get("lease") === lease) {
        transaction.set(ref, { retryAfter: Date.now() + 5 * 60 * 1000 });
      }
    });
    throw error;
  }
}

export async function tryFirstStoreScan(uid) {
  try {
    return await firstStoreScan(uid);
  } catch (error) {
    if (error.status === 403) return "plan-required";
    console.error("First store scan deferred", error.code ?? error.name);
    return "pending";
  }
}
