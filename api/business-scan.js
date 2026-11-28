import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import { authenticatedUser, database, endpoint, HttpError } from "../server/workspace.js";
import { analyzeInventory } from "../server/analyze-inventory.js";
import { planLimits } from "../src/data/planLimits.js";
import { syncShopify } from "./shopify-import.js";
import { scanHistory, scanRecord } from "../server/scan-history.js";
import { latestRecommendations } from "../server/recommendation-status.js";
import { allowedDiscount, defaultDiscountPolicy, discountDecisions, discountPolicyRef } from "../server/discount-policy.js";

const halfDay = 12 * 60 * 60 * 1000;
const stateRef = (uid) => database().doc(`vorixoPrivate/${uid}/automation/businessScan`);
const billingRef = (uid) => database().doc(`vorixoPrivate/${uid}/billing/subscription`);

function proposeDiscount(products, recommendations, policy) {
  const flagged = new Set(recommendations.filter((item) => /discount|markdown/i.test(item.action)).map((item) => item.id));
  for (const item of products) {
    if (item.source !== "shopify" || !flagged.has(item.id) || item.quantity < 1 ||
        !Number.isFinite(item.unitsSold) || !Number.isFinite(item.cost) || item.cost <= 0 ||
        !Number.isFinite(item.price) || item.price <= 0) continue;
    if (item.unitsSold / (item.unitsSold + item.quantity) > 0.25) continue;
    const percent = Math.min(10, policy.maxMarkdown);
    const price = Math.ceil(item.price * (100 - percent) - 1e-8) / 100;
    if (!allowedDiscount(item.price, price, item.cost, policy)) continue;
    const id = createHash("sha256").update(JSON.stringify([item.id, item.price, price])).digest("hex");
    return { id, productId: item.id, product: item.product, price, oldPrice: item.price, status: "pending" };
  }
  return null;
}

const scheduled = endpoint("GET", async (req) => {
  const secret = process.env.CRON_SECRET;
  const supplied = Buffer.from(req.headers.authorization ?? "");
  const expected = Buffer.from("Bearer " + (secret ?? ""));
  if (!secret || supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
    throw new HttpError(401, "Unauthorized scheduled scan.");
  }
  const uid = process.env.SHOPIFY_WORKSPACE_UID;
  if (!uid || (await billingRef(uid).get()).get("plan") !== "business") return { status: "disabled" };

  const db = database();
  const ref = stateRef(uid);
  const slot = Math.floor((Date.now() - 7 * 60 * 60 * 1000) / halfDay);
  const lease = randomUUID();
  const acquired = await db.runTransaction(async (transaction) => {
    const current = (await transaction.get(ref)).data() ?? {};
    if (current.completedSlot === slot || current.runningUntil > Date.now()) return false;
    transaction.set(ref, { lease, runningUntil: Date.now() + 5 * 60 * 1000 }, { merge: true });
    return true;
  });
  if (!acquired) return { status: "already_started" };

  try {
    const synced = await syncShopify(uid, 10 * 60 * 60 * 1000);
    if (!["current", "updated"].includes(synced.status)) throw new HttpError(503, "Shopify sync is not ready for this scan.");
    const inventory = await db.collection(`users/${uid}/inventory`)
      .limit(planLimits.business.productsPerScan).get();
    const products = inventory.docs.map((doc) => ({ ...doc.data(), id: doc.id }));
    const result = products.length ? await analyzeInventory(products, "business") : { analyzedProducts: 0, recommendations: [] };
    const checkedAt = Date.now();
    await db.runTransaction(async (transaction) => {
      const previous = (await transaction.get(ref)).data() ?? {};
      const billing = await transaction.get(billingRef(uid));
      const policy = (await transaction.get(discountPolicyRef(uid))).data() ?? defaultDiscountPolicy;
      if (previous.lease !== lease) return;
      const candidate = proposeDiscount(products, result.recommendations, policy);
      const proposal = candidate && previous.proposal?.id === candidate.id ? previous.proposal : candidate;
      const active = billing.get("plan") === "business";
      if (active) {
        const record = scanRecord("scheduled", result, checkedAt);
        transaction.set(scanHistory(uid).doc(`scheduled-${slot}`), record);
        transaction.set(latestRecommendations(uid), record);
      }
      transaction.set(ref, { lease: null, runningUntil: 0, completedSlot: slot,
        ...(active ? { ...result, checkedAt, proposal } : {}) }, { merge: true });
    });
    return { status: "complete", analyzedProducts: result.analyzedProducts };
  } finally {
    await db.runTransaction(async (transaction) => {
      if ((await transaction.get(ref)).get("lease") === lease) {
        transaction.set(ref, { lease: null, runningUntil: 0 }, { merge: true });
      }
    });
  }
});

const workspace = endpoint("POST", async (req) => {
  const { uid, email } = await authenticatedUser(req);
  if ((await billingRef(uid).get()).get("plan") !== "business") return { enabled: false };
  const db = database();
  const ref = stateRef(uid);
  if (req.body?.action === "status") {
    const state = (await ref.get()).data() ?? {};
    return { enabled: uid === process.env.SHOPIFY_WORKSPACE_UID, checkedAt: state.checkedAt,
      analyzedProducts: state.analyzedProducts, recommendations: state.recommendations ?? [], proposal: state.proposal };
  }
  const action = req.body?.action;
  if (!["approve", "dismiss"].includes(action)) throw new HttpError(400, "Unknown proposal action.");
  const status = action === "approve" ? "approved" : "dismissed";
  await db.runTransaction(async (transaction) => {
    const billing = await transaction.get(billingRef(uid));
    const proposal = (await transaction.get(ref)).get("proposal");
    if (billing.get("plan") !== "business") throw new HttpError(403, "Business access is required.");
    if (!proposal || proposal.status !== "pending" || proposal.id !== req.body.id) {
      throw new HttpError(409, "The discount proposal has changed. Refresh and try again.");
    }
    if (action === "approve") {
      const policy = (await transaction.get(discountPolicyRef(uid))).data() ?? defaultDiscountPolicy;
      const item = (await transaction.get(db.doc(`users/${uid}/inventory/${proposal.productId}`))).data();
      if (item?.source !== "shopify" || item.price !== proposal.oldPrice || item.quantity < 1 ||
          !allowedDiscount(item.price, proposal.price, item.cost, policy)) {
        throw new HttpError(409, "This proposal no longer matches current inventory or discount controls.");
      }
    }
    const reviewedAt = Date.now();
    transaction.update(ref, { "proposal.status": status, "proposal.reviewedAt": reviewedAt });
    transaction.set(discountDecisions(uid).doc(), { ...proposal, status, reviewedAt, reviewedBy: email ?? uid });
  });
  return { status };
});

export default function handler(req, res) {
  return req.method === "GET" ? scheduled(req, res) : workspace(req, res);
}
