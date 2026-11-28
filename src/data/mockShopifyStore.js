const daypackPhoto = "/mock-store/canvas-daypack.png";
const bottlePhoto = "/mock-store/steel-bottle.png";

function variant(id, productTitle, title, quantity, price, cost, photo, unitsSold) {
  return {
    id: "gid://shopify/ProductVariant/" + id,
    title,
    price: String(price),
    inventoryQuantity: quantity,
    inventoryItem: { unitCost: { amount: String(cost), currencyCode: "USD" } },
    product: { title: productTitle, featuredImage: { url: photo } },
    unitsSold,
  };
}

export const originalStore = [
  variant(101, "Canvas Daypack", "Default Title", 42, 48, 19, daypackPhoto, 7),
  variant(201, "Steel Water Bottle", "500 mL", 25, 30, 10, bottlePhoto, 19),
];

export const changedStore = [
  variant(101, "Canvas Daypack", "Default Title", 31, 48, 19, daypackPhoto, 18),
  variant(202, "Steel Water Bottle", "750 mL", 36, 36, 13, bottlePhoto, 5),
];
