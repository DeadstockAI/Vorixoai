import { database } from "./workspace.js";

export const scanHistory = (uid) => database().collection(`vorixoPrivate/${uid}/scanHistory`);

export function scanRecord(source, result, checkedAt = Date.now()) {
  return { source, checkedAt, analyzedProducts: result.analyzedProducts, recommendations: result.recommendations };
}
