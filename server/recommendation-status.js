import { createHash } from "node:crypto";
import { database, HttpError } from "./workspace.js";
import { scanHistory } from "./scan-history.js";
import { recommendationKey, recommendationStatuses } from "../src/data/recommendationStatus.js";

export const latestRecommendations = (uid) => database().doc(`vorixoPrivate/${uid}/analysis/latest`);

function statusRef(uid, key) {
  const id = createHash("sha256").update(key).digest("hex");
  return database().doc(`vorixoPrivate/${uid}/recommendationStatuses/${id}`);
}

export async function recommendationQueue(uid) {
  const snapshot = await latestRecommendations(uid).get();
  const latest = snapshot.exists ? snapshot.data()
    : (await scanHistory(uid).orderBy("checkedAt", "desc").limit(1).get()).docs[0]?.data();
  const recommendations = latest?.recommendations ?? [];
  const keys = [...new Set(recommendations.map(recommendationKey))];
  const snapshots = keys.length ? await database().getAll(...keys.map((key) => statusRef(uid, key))) : [];
  const statuses = Object.fromEntries(snapshots.flatMap((snapshot, index) =>
    snapshot.exists ? [[keys[index], snapshot.get("status")]] : []));
  return { recommendations, statuses };
}

export async function updateRecommendationStatus(uid, key, status) {
  if (typeof key !== "string" || key.length > 1500 || !recommendationStatuses.includes(status)) {
    throw new HttpError(400, "Choose a valid recommendation and status.");
  }
  await database().runTransaction(async (transaction) => {
    const snapshot = await transaction.get(latestRecommendations(uid));
    const latest = snapshot.exists ? snapshot.data()
      : (await transaction.get(scanHistory(uid).orderBy("checkedAt", "desc").limit(1))).docs[0]?.data();
    if (!(latest?.recommendations ?? []).some((item) => recommendationKey(item) === key)) {
      throw new HttpError(409, "This recommendation was replaced by a newer scan. Refresh to see the latest results.");
    }
    transaction.set(statusRef(uid, key), { status, updatedAt: Date.now() });
  });
  return { status };
}
