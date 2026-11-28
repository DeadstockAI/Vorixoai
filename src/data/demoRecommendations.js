import demoInventory from "./demoInventory";

import { lowPriceRecommendation } from "./lowPriceRecommendation";

const actions = {
  "At Risk": {
    title: "Test a limited markdown",
    nextStep: "Check your margin, then track whether a short markdown increases sales.",
    priority: "High",
    steps: [
      "Open the product and select the matching variant in your store admin.",
      "Check the unit cost and fees, then choose a test price that still leaves enough margin.",
      "Save the price, set a review date, and compare units sold against the same number of days before the change.",
    ],
  },
  "Slow Moving": {
    title: "Try a bundle or featured placement",
    nextStep: "Pair it with a related bestseller or give it a more prominent spot. Review sales before reordering.",
    priority: "Medium",
    steps: [
      "Choose a bestseller that customers would use with this item.",
      "Create a bundle or feature both products together in a collection. Check the combined margin before offering a discount.",
      "Track how many units sell during the promotion and review the results before reordering.",
    ],
  },
};

export const demoRecommendations = demoInventory
  .filter((item) => actions[item.status] && item.quantity > 0)
  .sort((first, second) =>
    Number(second.status === "At Risk") - Number(first.status === "At Risk") ||
    second.quantity * second.cost - first.quantity * first.cost
  )
  .map((item) => ({
    ...item,
    action: actions[item.status].title,
    instructions: actions[item.status],
    priority: actions[item.status].priority,
  }));

for (const item of demoInventory) {
  const review = lowPriceRecommendation(item);
  if (!review) continue;
  const existing = demoRecommendations.findIndex(({ id }) => id === item.id);
  const recommendation = { ...item, ...review, instructions: { nextStep: review.reason, steps: review.steps } };
  if (existing === -1) demoRecommendations.push(recommendation);
  else demoRecommendations[existing] = recommendation;
}