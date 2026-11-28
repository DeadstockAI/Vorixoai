import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { confirmCurrentPassword } from "../services/auth";
import { workspaceRequest } from "../services/workspace";
import "./ConnectStore.css";

export default function WorkspacePrivacyControls() {
  const [request, setRequest] = useState(null);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    workspaceRequest("workspace-tools", { action: "deletion-request-status" })
      .then((result) => { if (active) setRequest(result); })
      .catch((err) => { if (active) setMessage(err.message); });
    return () => { active = false; };
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (busy || !password) return;
    setBusy(true);
    setMessage("");
    try {
      await confirmCurrentPassword(password);
      setRequest(await workspaceRequest("workspace-tools", { action: "request-data-deletion" }));
    } catch (err) {
      setMessage(err.code?.startsWith("auth/") ? "Couldn’t confirm your password." : err.message);
    } finally {
      setPassword("");
      setBusy(false);
    }
  }

  return (
    <section className="settings-card" aria-label="Data and store access">
      <h2>Data and store access</h2>
      <p>Manage or revoke store credentials from <Link to="/connect-store">Connect store</Link>.</p>
      <details>
        <summary>Request workspace data deletion</summary>
        {request?.requestedAt ? (
          <p role="status">Request recorded on {new Date(request.requestedAt).toLocaleDateString()}. Status: {request.status}. The request is reviewed before any data is deleted.</p>
        ) : (
          <form onSubmit={submit}>
            <p>This submits a request for review. Your workspace remains available while it is pending.</p>
            <label className="connect-store-key">Confirm your Vorixo password
              <input type="password" autoComplete="current-password" required value={password}
                onChange={(event) => setPassword(event.target.value)} disabled={busy} />
            </label>
            <button className="settings-save" type="submit" disabled={busy || !password}>Submit deletion request</button>
          </form>
        )}
        {message && <p role="alert">{message}</p>}
      </details>
    </section>
  );
}
