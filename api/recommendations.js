const MAX_PRODUCTS = 150;

function cleanNumber(value) {
  const number = Number(value);

  if (!Number.isFinite(number)) {
    return 0;
  }

  return Math.max(0, number);
}

function cleanInventory(products) {
  return products
    .slice(0, MAX_PRODUCTS)
    .map((product, index) => ({
      id: String(product.id || index),
      product: String(
        product.product || "Unnamed product"
      ).slice(0, 120),
      quantity: cleanNumber(product.quantity),
      cost: cleanNumber(product.cost),
      price: cleanNumber(product.price),
      unitsSold: cleanNumber(product.unitsSold),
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

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed.",
    });
  }

  try {
    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        error:
          "The Vorixo AI service has not been configured yet.",
      });
    }

    const inventory = req.body?.inventory;

    if (!Array.isArray(inventory)) {
      return res.status(400).json({
        error: "Inventory must be an array.",
      });
    }

    if (inventory.length === 0) {
      return res.status(400).json({
        error: "There is no inventory to analyze.",
      });
    }

    const safeInventory = cleanInventory(inventory);

    const response = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },

        body: JSON.stringify({
          model: "gpt-5.4-mini",

          instructions: `
You are the inventory analysis engine for Vorixo AI.

Analyze the provided inventory and identify products where
the business may have money trapped in slow-moving stock.

Use only the inventory data provided.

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
  "estimatedRecovery": 0,
  "confidence": "High"
}

Do not return markdown.
Do not write anything before or after the JSON array.
Only include products that deserve attention.
          `.trim(),

          input: `
Analyze this inventory:

${JSON.stringify(safeInventory)}
          `.trim(),
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error(
        "OpenAI API error:",
        JSON.stringify(data)
      );

      return res.status(500).json({
        error:
          "Vorixo couldn't analyze the inventory right now.",
      });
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

            estimatedRecovery,

            confidence:
              confidenceLevels.includes(
                item.confidence
              )
                ? item.confidence
                : "Medium",
          };
        });

    return res.status(200).json({
      recommendations:
        validatedRecommendations,

      analyzedProducts:
        safeInventory.length,
    });
  } catch (error) {
    console.error(
      "Recommendation API error:",
      error
    );

    return res.status(500).json({
      error:
        "Vorixo couldn't generate recommendations. Please try again.",
    });
  }
}