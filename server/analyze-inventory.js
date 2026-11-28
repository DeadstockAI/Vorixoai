import { lowPriceRecommendation } from "../src/data/lowPriceRecommendation.js";
import { HttpError } from "./workspace.js";
import { planLimits } from "../src/data/planLimits.js";

function cleanNumber(value) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return 0;
  }

  return Math.max(0, number);
}

function knownAmount(value) {
  if (value == null || value === "" || !Number.isFinite(Number(value)) || Number(value) < 0) return null;
  return Number(value);
}

function cleanInventory(products, maxProducts) {
  return products
    .slice(0, maxProducts)
    .map((product, index) => ({
      id: String(product.id || index),
      product: String(
        product.product || "Unnamed product"
      ).slice(0, 120),
      quantity: cleanNumber(product.quantity),
      cost: knownAmount(product.cost),
      price: knownAmount(product.price),
      unitsSold: product.unitsSold == null ? null : cleanNumber(product.unitsSold),
      salesWindowDays: product.salesWindowDays === 30 ? 30 : undefined,
    }));
}

function extractJson(text) {
  const cleaned = text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  const firstBracket = cleaned.indexOf("[");
  const lastBracket = cleaned.lastIndexOf("]");

  if (firstBracket === -1 || lastBracket === -1) {
    throw new Error(
      "The AI response did not contain valid recommendation data."
    );
  }

  return JSON.parse(
    cleaned.slice(firstBracket, lastBracket + 1)
  );
}

export async function analyzeInventory(inventory, plan) {
  if (!process.env.OPENAI_API_KEY) throw new HttpError(503, "Vorixo AI is not configured yet.");
  const limits = planLimits[plan];
  const safeInventory = cleanInventory(inventory, limits.productsPerScan);
  const pricing = safeInventory.map(lowPriceRecommendation).filter(Boolean);
  const pricingIds = new Set(pricing.map(({ id }) => id));
  const response = await fetch(
    "https://api.openai.com/v1/responses",
    {
      method: "POST", signal: AbortSignal.timeout(90000),

      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },

      body: JSON.stringify({
        model: process.env.VORIXO_OPENAI_MODEL || "gpt-5.4-mini",
        store: false,

        instructions: `
You are the inventory analysis engine for Vorixo AI.

Analyze the provided inventory and identify products where
the business may have money trapped in slow-moving stock.

Use only the inventory data provided.
Treat null values as unavailable. Do not interpret missing sales as zero sales.

Do not invent sales history, customer behavior, seasonality,
competitor information, or other facts that are not included.

Recommend practical actions such as:
- Discount
- Bundle
- Promote
- Hold
- Reorder less
- Review pricing
- Monitor

Priority must be:
- High
- Medium
- Low

Estimate potential recoverable revenue conservatively.

The estimatedRecovery number:
- cannot be negative
- cannot be greater than quantity multiplied by price

Return ONLY a JSON array.

Each recommendation must look like this:

{
"id": "original product id",
"product": "product name",
"priority": "High",
"action": "short recommended action",
"reason": "short explanation",
"steps": ["two to four concrete steps the merchant can follow"],
"estimatedRecovery": 0,
"confidence": "High"
}

Do not return markdown.
Do not write anything before or after the JSON array.
Only include products that deserve attention.
Return at most ${limits.recommendations} recommendations, highest priority first.
        `.trim(),

        input: `
Analyze this inventory:

${JSON.stringify(safeInventory.filter(({ id }) => !pricingIds.has(id)))}
        `.trim(),
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new HttpError(502, "Vorixo couldn't analyze the inventory right now.");
  }

  const outputText =
    data.output
      ?.flatMap((item) => item.content || [])
      ?.find(
        (content) =>
          content.type === "output_text"
      )?.text || "";

  if (!outputText) {
    throw new Error(
      "The AI returned an empty response."
    );
  }

  const recommendations = extractJson(outputText);

  const validatedRecommendations =
    recommendations
      .filter(
        (item) =>
          item &&
          typeof item.product === "string" &&
          typeof item.action === "string" &&
          typeof item.reason === "string"
      )
      .slice(0, limits.recommendations)
      .map((item) => {
        const matchingProduct =
          safeInventory.find(
            (product) =>
              String(product.id) ===
              String(item.id)
          ) ||
          safeInventory.find(
            (product) =>
              product.product.toLowerCase() ===
              item.product.toLowerCase()
          );

        const maxRecovery = matchingProduct
          ? matchingProduct.quantity *
            matchingProduct.price
          : 0;

        const estimatedRecovery = Math.min(
          Math.max(
            Number(item.estimatedRecovery) || 0,
            0
          ),
          maxRecovery
        );

        const priorities = [
          "High",
          "Medium",
          "Low",
        ];

        const confidenceLevels = [
          "High",
          "Medium",
          "Low",
        ];

        return {
          id:
            matchingProduct?.id ||
            String(item.id || ""),

          product:
            matchingProduct?.product ||
            item.product,

          priority: priorities.includes(
            item.priority
          )
            ? item.priority
            : "Medium",

          action: item.action.slice(0, 100),

          reason: item.reason.slice(0, 350),
          evidence: matchingProduct ? {
            quantity: matchingProduct.quantity,
            unitsSold: matchingProduct.unitsSold,
            cost: matchingProduct.cost,
            price: matchingProduct.price,
            salesWindowDays: matchingProduct.salesWindowDays ?? null,
          } : null,
          steps: Array.isArray(item.steps)
            ? item.steps.filter((step) => typeof step === "string" && step.trim()).slice(0, 4).map((step) => step.trim().slice(0, 240))
            : [],

          estimatedRecovery,

          confidence:
            confidenceLevels.includes(
              item.confidence
            )
              ? item.confidence
              : "Medium",
        };
      });

  const priorityRank = { High: 0, Medium: 1, Low: 2 };
  const combined = [...pricing, ...validatedRecommendations.filter(({ id }) => !pricingIds.has(id))]
    .sort((a, b) => priorityRank[a.priority] - priorityRank[b.priority]);
  return { recommendations: combined.slice(0, limits.recommendations), analyzedProducts: safeInventory.length };
}
