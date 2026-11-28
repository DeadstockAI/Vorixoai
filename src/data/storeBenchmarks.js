export const storeNiches = {
  apparel: "Clothing and accessories",
  beauty: "Beauty and personal care",
  electronics: "Electronics and accessories",
  home: "Home and living",
  food: "Food and beverage",
  hobbies: "Sports, hobbies, and outdoors",
};

export const minimumPeers = 10;

export function scoreAgainstAverage(sellThrough, average) {
  if (sellThrough + average === 0) return 50;
  return Math.round(100 * sellThrough / (sellThrough + average));
}
