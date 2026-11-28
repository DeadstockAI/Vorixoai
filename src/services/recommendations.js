import { workspaceRequest } from "./workspace";

export async function generateRecommendations(
  inventory
) {
  if (!Array.isArray(inventory)) {
    throw new Error(
      "Inventory must be an array."
    );
  }

  if (inventory.length === 0) {
    return { recommendations: [], analyzedProducts: 0 };
  }

  const data = await workspaceRequest("recommendations", { inventory });

  if (!Array.isArray(data.recommendations)) {
    throw new Error(
      "Vorixo received an invalid AI response."
    );
  }

  return data;
}
