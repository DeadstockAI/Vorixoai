import Stripe from "stripe";
import { HttpError } from "./workspace.js";

export function stripeClient() {
  if (!process.env.STRIPE_SECRET_KEY) throw new HttpError(503, "Stripe billing is not configured.");
  return new Stripe(process.env.STRIPE_SECRET_KEY);
}

export const priceIds = {
  get pro() { return process.env.STRIPE_PRICE_PRO; },
  get "pro-plus"() { return process.env.STRIPE_PRICE_PRO_PLUS; },
  get business() { return process.env.STRIPE_PRICE_BUSINESS; },
};

export const planOrder = ["trial", ...Object.keys(priceIds)];
