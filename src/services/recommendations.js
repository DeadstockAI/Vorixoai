export async function generateRecommendations(
  inventory
) {
  if (!Array.isArray(inventory)) {
    throw new Error(
      "Inventory must be an array."
    );
  }

  if (inventory.length === 0) {
    return [];
  }

  const response = await fetch(
    "/api/recommendations",
    {
      method: "POST",

      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        inventory,
      }),
    }
  );

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error(
      "Vorixo couldn't read the AI response."
    );
  }

  if (!response.ok) {
    throw new Error(
      data.error ||
        "Vorixo couldn't generate recommendations."
    );
  }

  if (!Array.isArray(data.recommendations)) {
    throw new Error(
      "Vorixo received an invalid AI response."
    );
  }

  return data.recommendations;
}