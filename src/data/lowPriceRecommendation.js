const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const percent = new Intl.NumberFormat("en-US", { style: "percent", maximumFractionDigits: 1 });
const reviewMargin = 0.15;

export function lowPriceRecommendation(item) {
  const { id, product, price, cost, quantity, unitsSold, salesWindowDays } = item;
  if (!Number.isFinite(price) || price < 0 || !Number.isFinite(cost) || cost <= 0) return null;

  const margin = price > 0 ? (price - cost) / price : null;
  if (margin !== null && margin >= reviewMargin - Number.EPSILON) return null;

  const reason = price <= cost
    ? `The ${money.format(price)} selling price ${price === cost ? "equals" : "is below"} the ${money.format(cost)} unit cost before fees.`
    : `At ${money.format(price)} with a ${money.format(cost)} unit cost, gross margin is ${percent.format(margin)} before fees, below the 15% review threshold.`;

  return {
    id, product, action: "Review low selling price", reason,
    priority: price <= cost ? "High" : "Medium",
    confidence: "High",
    estimatedRecovery: 0,
    evidence: { price, cost, quantity, unitsSold, salesWindowDays: salesWindowDays ?? null },
    steps: [
      "Verify the unit cost and current selling price for the matching variant.",
      "Include per-unit fees and fulfillment costs, then calculate a price that meets your margin goal.",
      "Test a price increase and compare units sold and profit over equal periods before keeping it.",
    ],
  };
}
