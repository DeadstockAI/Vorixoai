export function mapShopifyVariant(variant, sales) {
  return {
    id: "shopify-" + variant.id.split("/").at(-1),
    product: variant.title === "Default Title" ? variant.product.title : variant.product.title + " · " + variant.title,
    quantity: Math.max(0, variant.inventoryQuantity ?? 0),
    price: Number(variant.price),
    cost: variant.inventoryItem?.unitCost?.currencyCode === "USD" ? Number(variant.inventoryItem.unitCost.amount) : null,
    unitsSold: sales ? sales.get(variant.id) ?? 0 : null,
    salesWindowDays: sales ? 30 : null,
    imageUrl: variant.image?.url ?? variant.product.featuredImage?.url ?? "",
    source: "shopify",
  };
}

export function reconcileShopifyCatalog(previous, incoming) {
  const previousById = new Map(previous.map((product) => [product.id, product]));
  const currentById = new Map(incoming.map((product) => [product.id, product]));
  const removed = [...previousById.keys()].filter((id) => !currentById.has(id));
  const products = [...currentById.values()];
  const added = products.filter((product) => !previousById.has(product.id));
  const updated = products.filter((product) => {
    const old = previousById.get(product.id);
    return old && Object.keys(product).some((field) => product[field] !== old[field]);
  });
  return { products, added, updated, removed };
}
