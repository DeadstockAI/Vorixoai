import { database, HttpError } from "./workspace.js";

export const defaultDiscountPolicy = { maxMarkdown: 10, minMargin: 17 };
export const discountPolicyRef = (uid) => database().doc(`vorixoPrivate/${uid}/automation/discountPolicy`);
export const discountDecisions = (uid) => database().collection(`vorixoPrivate/${uid}/discountDecisions`);

export function validateDiscountPolicy(body) {
  const { maxMarkdown, minMargin } = body;
  if (!Number.isInteger(maxMarkdown) || maxMarkdown < 0 || maxMarkdown > 50 ||
      !Number.isInteger(minMargin) || minMargin < 0 || minMargin > 99) {
    throw new HttpError(400, "Set a whole-number maximum markdown from 0% to 50% and a minimum margin from 0% to 99%.");
  }
  return { maxMarkdown, minMargin };
}

export function allowedDiscount(currentPrice, proposedPrice, cost, policy) {
  if (![currentPrice, proposedPrice, cost].every(Number.isFinite) ||
      proposedPrice <= 0 || proposedPrice >= currentPrice || cost <= 0 || policy.maxMarkdown === 0) return false;
  const discount = (currentPrice - proposedPrice) / currentPrice * 100;
  const margin = (proposedPrice - cost) / proposedPrice * 100;
  return discount <= policy.maxMarkdown + 1e-8 && margin + 1e-8 >= policy.minMargin;
}
