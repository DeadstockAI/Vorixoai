import { readFile } from "node:fs/promises";
import { after, before, test } from "node:test";
import { assertFails, assertSucceeds, initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { collection, doc, getDoc, getDocs, setDoc } from "firebase/firestore";

let environment;
const a = "store-owner-a";
const b = "store-owner-b";
const sales = (db, owner) => doc(db, "users", owner, "salesHistory", "shopify");
const inventory = (db, owner) => collection(db, "users", owner, "inventory");

before(async () => {
  if (!process.env.FIRESTORE_EMULATOR_HOST) throw new Error("Run these tests against the Firestore emulator.");
  environment = await initializeTestEnvironment({
    projectId: "demo-vorixo-security",
    firestore: { rules: await readFile(new URL("../firestore.rules", import.meta.url), "utf8") },
  });
  await environment.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await Promise.all([a, b].flatMap((owner) => [
      setDoc(doc(inventory(db, owner), "shopify-123"), { product: owner, source: "shopify" }),
      setDoc(doc(db, "users", owner), { name: owner }),
      setDoc(sales(db, owner), { days: { "2026-11-25": 3 } }),
      setDoc(doc(db, "vorixoPrivate", owner, "scanHistory", "scan"), { checkedAt: 1 }),
      setDoc(doc(db, "vorixoPrivate", owner, "ai", "conversation"), { turns: [] }),
    ]));
  });
});

after(async () => { await environment?.cleanup(); });

test("verified owners can only read their own catalog and cannot write connector-owned products", async () => {
  for (const [owner, other] of [[a, b], [b, a]]) {
    const db = environment.authenticatedContext(owner, { email_verified: true }).firestore();
    await assertSucceeds(getDocs(inventory(db, owner)));
    await assertSucceeds(getDoc(sales(db, owner)));
    await assertFails(getDoc(sales(db, other)));
    await assertFails(setDoc(sales(db, owner), { days: {} }));
    await assertSucceeds(getDoc(doc(db, "users", owner)));
    await assertSucceeds(setDoc(doc(inventory(db, owner), "csv-001"), { product: "Manual upload" }));
    await assertFails(getDocs(inventory(db, other)));
    await assertFails(getDoc(doc(inventory(db, other), "shopify-123")));
    await assertFails(getDoc(doc(db, "users", other)));
    await assertFails(setDoc(doc(inventory(db, other), "csv-002"), { product: "Cross-workspace" }));
    await assertFails(setDoc(doc(inventory(db, owner), "shopify-123"), { product: "Overwritten" }));
    await assertFails(setDoc(doc(inventory(db, owner), "csv-003"), { product: "Spoofed", source: "standalone" }));
  }
});

test("unverified users are locked out and browser SDKs cannot read private analyses", async () => {
  const unverified = environment.authenticatedContext(a, { email_verified: false }).firestore();
  const verified = environment.authenticatedContext(a, { email_verified: true }).firestore();
  const signedOut = environment.unauthenticatedContext().firestore();
  await assertFails(getDocs(inventory(unverified, a)));
  await assertFails(getDocs(inventory(signedOut, a)));
  await assertFails(getDoc(sales(unverified, a)));
  await assertFails(getDoc(sales(signedOut, a)));
  for (const owner of [a, b]) {
    await assertFails(getDoc(doc(verified, "vorixoPrivate", owner, "scanHistory", "scan")));
    await assertFails(getDoc(doc(verified, "vorixoPrivate", owner, "ai", "conversation")));
  }
});
