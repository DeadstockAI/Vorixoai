import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
} from "firebase/firestore";

import { db } from "../firebase";

const INVENTORY_BATCH_SIZE = 400;

function cleanNumber(value) {
  if (
    value === null ||
    value === undefined ||
    value === ""
  ) {
    return 0;
  }

  const cleanedValue = String(value)
    .replace(/[$,%]/g, "")
    .replace(/,/g, "")
    .trim();

  const number = Number(cleanedValue);

  if (!Number.isFinite(number)) {
    return 0;
  }

  return Math.max(0, number);
}

export function calculateInventoryStatus(product) {
  const quantity = cleanNumber(product.quantity);
  const unitsSold = cleanNumber(product.unitsSold);

  if (quantity <= 0) {
    return "Healthy";
  }

  const totalUnits = quantity + unitsSold;

  if (totalUnits <= 0) {
    return "At Risk";
  }

  const sellThrough = unitsSold / totalUnits;

  if (sellThrough <= 0.1) {
    return "At Risk";
  }

  if (sellThrough <= 0.25) {
    return "Slow Moving";
  }

  return "Healthy";
}

export function cleanInventoryProduct(product) {
  const cleanedProduct = {
    product: String(product.product || "").trim(),
    quantity: cleanNumber(product.quantity),
    cost: cleanNumber(product.cost),
    price: cleanNumber(product.price),
    unitsSold: cleanNumber(product.unitsSold),
  };

  cleanedProduct.status =
    calculateInventoryStatus(cleanedProduct);

  cleanedProduct.inventoryCost =
    cleanedProduct.quantity * cleanedProduct.cost;

  cleanedProduct.inventoryValue =
    cleanedProduct.quantity * cleanedProduct.price;

  return cleanedProduct;
}

export async function saveInventory(userId, products) {
  if (!userId) {
    throw new Error(
      "You must be logged in to save inventory."
    );
  }

  if (!Array.isArray(products)) {
    throw new Error(
      "Inventory must be an array of products."
    );
  }

  const cleanedProducts = products
    .map(cleanInventoryProduct)
    .filter((product) => product.product.length > 0);

  if (cleanedProducts.length === 0) {
    throw new Error(
      "No valid inventory products were found."
    );
  }

  const inventoryRef = collection(
    db,
    "users",
    userId,
    "inventory"
  );

  const existingSnapshot =
    await getDocs(inventoryRef);

  if (!existingSnapshot.empty) {
    await Promise.all(
      existingSnapshot.docs.map((item) =>
        deleteDoc(item.ref)
      )
    );
  }

  for (
    let start = 0;
    start < cleanedProducts.length;
    start += INVENTORY_BATCH_SIZE
  ) {
    const chunk = cleanedProducts.slice(
      start,
      start + INVENTORY_BATCH_SIZE
    );

    await Promise.all(
      chunk.map(async (product, index) => {
        const productNumber = start + index;

        const cleanProductName = product.product
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "");

        const productId =
          `${productNumber}-${cleanProductName}`;

        await setDoc(
          doc(inventoryRef, productId),
          product
        );
      })
    );
  }

  return cleanedProducts;
}

export async function getInventory(userId) {
  if (!userId) {
    return [];
  }

  const inventoryRef = collection(
    db,
    "users",
    userId,
    "inventory"
  );

  const snapshot = await getDocs(inventoryRef);

  return snapshot.docs.map((item) => {
    const data = cleanInventoryProduct(
      item.data()
    );

    return {
      id: item.id,
      ...data,
    };
  });
}

export async function clearInventory(userId) {
  if (!userId) {
    throw new Error(
      "You must be logged in to clear inventory."
    );
  }

  const inventoryRef = collection(
    db,
    "users",
    userId,
    "inventory"
  );

  const snapshot = await getDocs(inventoryRef);

  if (snapshot.empty) {
    return;
  }

  await Promise.all(
    snapshot.docs.map((item) =>
      deleteDoc(item.ref)
    )
  );
}