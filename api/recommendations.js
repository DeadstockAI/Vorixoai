import { authenticatedUser, database, endpoint, HttpError } from "../server/workspace.js";
import { hasScanHistory, reserveUsage, resolveUsagePlan } from "../server/usage.js";
import { analyzeInventory } from "../server/analyze-inventory.js";
import { scanHistory, scanRecord } from "../server/scan-history.js";
import { latestRecommendations } from "../server/recommendation-status.js";

export default endpoint("POST", async (req) => {
  const { uid } = await authenticatedUser(req);
  const inventory = req.body?.inventory;
  if (!Array.isArray(inventory) || !inventory.length) {
    throw new HttpError(400, "There is no inventory to analyze.");
  }
  const plan = await resolveUsagePlan(uid);
  const release = await reserveUsage(uid, plan, "scans");
  try {
    const result = await analyzeInventory(inventory, plan);
    const record = scanRecord("manual", result);
    const writes = database().batch();
    writes.set(latestRecommendations(uid), record);
    if (hasScanHistory(plan)) writes.set(scanHistory(uid).doc(), record);
    await writes.commit();
    return result;
  } catch (error) {
    await release().catch(() => console.error("Could not restore AI scan usage."));
    throw error;
  }
});
