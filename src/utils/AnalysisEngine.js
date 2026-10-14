export function analyzeInventory(products = []) {
  if (!Array.isArray(products)) {
    products = [];
  }

  let recoverableCash = 0;
  let deadStock = 0;
  let slowMovers = 0;
  let healthy = 0;
  let restock = 0;

  const recommendations = [];

  products.forEach((product) => {
    const quantity =
      Number(product.Quantity || product.quantity || product.Stock || 0);

    const sold =
      Number(product.Sold || product.sold || product.Sales || 0);

    const price =
      Number(product.Price || product.price || 0);

    const name =
      product.Product ||
      product.Name ||
      product.name ||
      "Unknown Product";

    if (quantity > 50 && sold < 5) {
      deadStock++;
      recoverableCash += quantity * price;

      recommendations.push({
        product: name,
        action: "Discount 20%",
        recovery: (quantity * price).toFixed(2),
      });
    } else if (quantity > 20 && sold < 15) {
      slowMovers++;

      recommendations.push({
        product: name,
        action: "Bundle",
        recovery: (quantity * price * 0.5).toFixed(2),
      });
    } else if (quantity < 5) {
      restock++;

      recommendations.push({
        product: name,
        action: "Restock",
        recovery: "0.00",
      });
    } else {
      healthy++;
    }
  });

  const total =
    deadStock +
    slowMovers +
    healthy +
    restock;

  const inventoryHealth =
    total === 0
      ? 100
      : Math.round(((healthy + restock) / total) * 100);

  return {
    recoverableCash,
    deadStock,
    slowMovers,
    healthy,
    restock,
    inventoryHealth,
    recommendations,
  };
}