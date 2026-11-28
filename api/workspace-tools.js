import { demandForecast, hasDemandForecast } from "../src/data/growthTools.js";
import { authenticatedUser, database, endpoint, HttpError } from "../server/workspace.js";
import { hasScanHistory, resolveUsagePlan, scanUsage } from "../server/usage.js";
import { scanHistory } from "../server/scan-history.js";
import { recommendationQueue, updateRecommendationStatus } from "../server/recommendation-status.js";
import { tryFirstStoreScan } from "../server/first-store-scan.js";
import { defaultDiscountPolicy, discountDecisions, discountPolicyRef, validateDiscountPolicy } from "../server/discount-policy.js";

export default endpoint("POST", async (req) => {
  const { action } = req.body ?? {};
  const { uid } = await authenticatedUser(req, { recent: action === "request-data-deletion" });
  if (action === "deletion-request-status" || action === "request-data-deletion") {
    const db = database();
    const ref = db.doc(`vorixoPrivate/${uid}/privacy/deletionRequest`);
    if (action === "request-data-deletion") {
      await db.runTransaction(async (transaction) => {
        if (!(await transaction.get(ref)).exists) transaction.set(ref, { requestedAt: Date.now(), status: "pending" });
      });
    }
    const request = (await ref.get()).data();
    return { requestedAt: request?.requestedAt ?? null, status: request?.status ?? null };
  }
  if (action === "recommendation-queue") return recommendationQueue(uid);
  if (action === "first-store-scan") return { status: await tryFirstStoreScan(uid) };
  if (action === "recommendation-status") return updateRecommendationStatus(uid, req.body.key, req.body.status);
  let plan;
  try {
    plan = await resolveUsagePlan(uid);
  } catch (error) {
    if (action === "usage" && error instanceof HttpError && error.status === 403) {
      return { expired: true, remaining: 0 };
    }
    throw error;
  }
  if (action === "usage") return scanUsage(uid, plan);
  if (action === "growth-tools") {
    const { tool } = req.body;
    if (tool !== "forecast" && tool !== "marketing") throw new HttpError(400, "Unknown growth tool.");
    if (tool === "marketing" ? plan !== "business" : !hasDemandForecast(plan)) return { enabled: false };
    if (tool === "marketing") return { enabled: true };
    const db = database();
    const root = `users/${uid}`;
    const [shopify, standalone] = await Promise.all([
      db.doc(`${root}/salesHistory/shopify`).get(),
      db.doc(`${root}/salesHistory/standalone`).get(),
    ]);
    const source = [shopify.data(), standalone.data()].filter(Boolean).sort((a, b) => b.syncedAt - a.syncedAt)[0];
    return { enabled: true, forecast: demandForecast(source?.days) };
  }
  if (!["history", "discounts", "save-discounts"].includes(action)) throw new HttpError(400, "Unknown workspace tool.");
  if (!hasScanHistory(plan)) return { enabled: false };
  if (action === "history") {
    const snapshot = await scanHistory(uid).orderBy("checkedAt", "desc").limit(30).get();
    return { enabled: true, scans: snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) };
  }
  const ref = discountPolicyRef(uid);
  if (action === "save-discounts") {
    const policy = validateDiscountPolicy(req.body);
    await ref.set(policy);
    return { policy };
  }
  const [policy, log] = await Promise.all([
    ref.get(), discountDecisions(uid).orderBy("reviewedAt", "desc").limit(20).get(),
  ]);
  return { enabled: true, policy: policy.data() ?? defaultDiscountPolicy,
    decisions: log.docs.map((doc) => ({ id: doc.id, ...doc.data() })) };
});
