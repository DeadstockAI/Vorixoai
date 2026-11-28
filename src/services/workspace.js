import { auth } from "../firebase";

export async function workspaceRequest(path, body) {
  if (!auth.currentUser) throw new Error("Sign in to continue.");
  const token = await auth.currentUser.getIdToken();
  const response = await fetch("/api/" + path, {
    method: body === undefined ? "GET" : "POST",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || !result) {
    const error = new Error(result?.error ?? "The workspace API is unavailable. Use a server with the API routes enabled.");
    error.status = response.status;
    throw error;
  }
  return result;
}
