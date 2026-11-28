import { planLimits } from "../src/data/planLimits.js";
import { accountAuth, database, HttpError } from "./workspace.js";

export const hasScanHistory = (plan) => plan === "pro-plus" || plan === "business";

function usageRef(uid, plan, now) {
  const period = plan === "trial" ? "trial" : now.toISOString().slice(0, 7);
  return database().doc(`vorixoPrivate/${uid}/usage/${period}`);
}

async function trialEndDate(uid) {
  const account = await accountAuth().getUser(uid);
  return new Date(Date.parse(account.metadata.creationTime) + 30 * 86400000);
}

export async function resolveUsagePlan(uid) {
  const subscription = await database().doc(`vorixoPrivate/${uid}/billing/subscription`).get();
  const paidPlan = subscription.get("plan");
  if (Object.hasOwn(planLimits, paidPlan) && paidPlan !== "trial") return paidPlan;

  const trialEnd = (await trialEndDate(uid)).getTime();
  if (!Number.isFinite(trialEnd) || Date.now() >= trialEnd) {
    throw new HttpError(403, "Your trial has ended. Choose a paid plan to run AI tools.");
  }
  return "trial";
}

export async function scanUsage(uid, plan) {
  const now = new Date();
  const trial = plan === "trial";
  const [snapshot, endsAt] = await Promise.all([
    usageRef(uid, plan, now).get(),
    trial ? trialEndDate(uid) : new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)),
  ]);
  const limit = planLimits[plan].scans;
  return { limit, remaining: Math.max(0, limit - (snapshot.get("scans") ?? 0)), endsAt: endsAt.toISOString(), trial };
}

export async function reserveUsage(uid, plan, tool) {
  const db = database();
  const ref = usageRef(uid, plan, new Date());
  const limit = planLimits[plan][tool];
  await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    const used = snapshot.get(tool) ?? 0;
    if (used >= limit) {
      const window = plan === "trial" ? "trial" : "month";
      throw new HttpError(429, `You've used all ${limit} AI ${tool} for this ${window}.`);
    }
    transaction.set(ref, { [tool]: used + 1 }, { merge: true });
  });
  return () => db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    const used = snapshot.get(tool) ?? 0;
    if (used > 0) transaction.set(ref, { [tool]: used - 1 }, { merge: true });
  });
}
