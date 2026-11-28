import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
  setPersistence,
  browserLocalPersistence,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from "firebase/auth";

import { doc, setDoc } from "firebase/firestore";
import { auth, db } from "../firebase";

const validPlans = [
  "trial",
  "pro",
  "pro-plus",
  "business",
];

export async function registerUser(
  name,
  company,
  email,
  password,
  plan
) {
  if (!validPlans.includes(plan)) {
    throw new Error("Please select a valid Vorixo AI plan.");
  }

  await setPersistence(auth, browserLocalPersistence);

  const userCredential = await createUserWithEmailAndPassword(
    auth,
    email,
    password
  );

  const user = userCredential.user;

  await updateProfile(user, {
    displayName: name,
  });

  const userData = {
    name,
    company,
    email,
    plan,
    createdAt: new Date().toISOString(),
  };

  if (plan === "trial") {
    const trialEnds = new Date();
    trialEnds.setDate(trialEnds.getDate() + 30);

    userData.trialEndsAt = trialEnds.toISOString();
  }

  await setDoc(doc(db, "users", user.uid), userData);

  return user;
}

export async function loginUser(email, password) {
  await setPersistence(auth, browserLocalPersistence);

  const userCredential = await signInWithEmailAndPassword(
    auth,
    email,
    password
  );

  return userCredential.user;
}

export async function logoutUser() {
  await signOut(auth);
}

export async function resetPassword(email) {
  await sendPasswordResetEmail(auth, email);
}

export async function confirmCurrentPassword(password) {
  const user = auth.currentUser;
  if (!user?.email) throw new Error("Sign in again to continue.");
  await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password));
  await user.getIdToken(true);
}
