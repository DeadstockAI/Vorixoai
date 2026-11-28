import { createHmac, randomInt, randomUUID, timingSafeEqual } from "node:crypto";
import { accountAuth, database, HttpError } from "./workspace.js";

const codeLifetime = 10 * 60 * 1000;
const resendDelay = 60 * 1000;
const hour = 60 * 60 * 1000;
const codeLength = 8;
const challengeRef = (uid) => database().doc(`vorixoPrivate/${uid}/billing/approval`);

export function billingEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.VORIXO_BILLING_FROM &&
    (process.env.VORIXO_BILLING_CODE_SECRET?.length ?? 0) >= 32);
}

export async function billingEmail(uid) {
  const account = await accountAuth().getUser(uid);
  if (!account.email || account.disabled) throw new HttpError(403, "An active workspace account with an email is required.");
  return account.email;
}

function codeDigest(id, uid, email, plan, code) {
  return createHmac("sha256", process.env.VORIXO_BILLING_CODE_SECRET)
    .update(JSON.stringify([id, uid, email, plan, code])).digest("hex");
}

export async function sendBillingCode(uid, email, plan, name, price) {
  const id = randomUUID();
  const code = String(randomInt(0, 10 ** codeLength)).padStart(codeLength, "0");
  const now = Date.now();
  const ref = challengeRef(uid);
  await database().runTransaction(async (transaction) => {
    const current = (await transaction.get(ref)).data() ?? {};
    const sent = (current.sent ?? []).filter((time) => time > now - hour);
    if (sent.length >= 4 || current.sentAt > now - resendDelay) {
      throw new HttpError(429, "Please wait before requesting another approval code.");
    }
    transaction.set(ref, {
      id, email, plan, sentAt: now, expiresAt: now + codeLifetime, attempts: 0, sent: [...sent, now],
      digest: codeDigest(id, uid, email, plan, code),
    });
  });

  const result = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `vorixo-billing-${id}`,
    },
    body: JSON.stringify({
      from: process.env.VORIXO_BILLING_FROM,
      to: [email],
      subject: `Approve your Vorixo ${name} checkout`,
      text: `A signed-in user requested Vorixo ${name} (${price}/month) for this workspace.\n\nYour approval code is ${code}. Enter it in Vorixo within 10 minutes to open Stripe. The code does not charge your card.\n\nIf you did not request this, ignore this email. Do not share the code.`,
    }),
    signal: AbortSignal.timeout(10000),
  }).catch(() => null);
  if (!result?.ok) throw new HttpError(502, "Vorixo couldn’t send your approval email. Please try again in a minute.");
  return { sent: true };
}

export async function verifyBillingCode(uid, email, plan, code) {
  if (typeof code !== "string" || !/^\d{8}$/.test(code)) {
    throw new HttpError(400, "Enter the eight-digit code from your approval email.");
  }
  const ref = challengeRef(uid);
  const verified = await database().runTransaction(async (transaction) => {
    const current = (await transaction.get(ref)).data();
    if (!current?.digest || current.plan !== plan || current.email !== email ||
        current.expiresAt <= Date.now() || current.attempts >= 5) return false;
    const saved = Buffer.from(current.digest, "hex");
    const submitted = Buffer.from(codeDigest(current.id, uid, email, plan, code), "hex");
    const matches = saved.length === submitted.length && timingSafeEqual(saved, submitted);
    transaction.update(ref, matches ? { digest: null, usedAt: Date.now() } : { attempts: current.attempts + 1 });
    return matches;
  });
  if (!verified) throw new HttpError(403, "That code is incorrect, expired, or already used. Check the email or request a new code.");
}
