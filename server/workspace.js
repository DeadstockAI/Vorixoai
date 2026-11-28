import { applicationDefault, cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function database() {
  return getFirestore(firebaseApp());
}

export function accountAuth() {
  return getAuth(firebaseApp());
}

function firebaseApp() {
  if (getApps().length) return getApps()[0];
  const config = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  return initializeApp({ credential: config ? cert(JSON.parse(config)) : applicationDefault() });
}

export async function authenticatedUser(req, { recent = false } = {}) {
  const token = req.headers.authorization?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) throw new HttpError(401, "Sign in to continue.");
  const auth = accountAuth();
  let user;
  try {
    user = await auth.verifyIdToken(token, recent);
  } catch {
    throw new HttpError(401, "Your session expired. Sign in again.");
  }
  if (!user.email_verified) throw new HttpError(403, "Verify your email address before using the workspace.");
  if (recent && (!Number.isFinite(user.auth_time) || Date.now() / 1000 - user.auth_time > 300)) {
    throw new HttpError(403, "Confirm your password again before making this change.");
  }
  return user;
}

export function endpoint(method, action) {
  return async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    if (req.method !== method) {
      res.setHeader("Allow", method);
      return res.status(405).json({ error: "Method not allowed." });
    }
    try {
      return res.status(200).json(await action(req, res));
    } catch (error) {
      const status = error instanceof HttpError ? error.status : 500;
      if (status >= 500) console.error("workspace_api_failure", {
        path: req.url?.split("?")[0], status, code: error.code ?? error.name,
      });
      return res.status(status).json({
        error: error instanceof HttpError ? error.message : "Vorixo could not complete this request.",
      });
    }
  };
}
