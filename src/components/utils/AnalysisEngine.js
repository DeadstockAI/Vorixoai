export function analyzeInventory(products) {
  let recoverableCash = 0;
  let deadStock = 0;
  let slowMovers = 0;
  let healthy = 0;
  let restock = 0;

  const recommendations = [];

  products.forEach((product) => {
    const inventory = Number(product.Inventory || product.inventory || 0);
    const sales = Number(product.Sales || product.sales || 0);
    const price = Number(product.Price || product.price || 0);

    // Dead Stock
    if (inventory > 100 && sales < 5) {
      deadStock++;

      recoverableCash += inventory * price;

      recommendations.push({
        product:
          product.Product ||
          product.Name ||
          "Unknown Product",

        action: "Discount 20%",

        value: inventory * price
      });
    }

    // Slow Mover
    else if (inventory > 50 && sales < 20) {
      slowMovers++;

      recommendations.push({
        product:
          product.Product ||
          product.Name ||
          "Unknown Product",

        action: "Bundle Product",

        value: inventory * price
      });
    }

    // Restock

    else if (inventory < 10 && sales > 40) {
      restock++;

      recommendations.push({
        product:
          product.Product ||
          product.Name ||
          "Unknown Product",

        action: "Restock",

        value: inventory * price
      });
    }

    else {
      healthy++;
    }
  });

  const totalProducts = products.length;

  const inventoryHealth =
    totalProducts === 0
      ? 100
      : Math.round((healthy / totalProducts) * 100);

  return {

    totalProducts,

    recoverableCash,

    deadStock,

    slowMovers,

    healthy,

    restock,

    inventoryHealth,

    recommendations

  };
}