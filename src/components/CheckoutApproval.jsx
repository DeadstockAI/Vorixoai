import { useId, useState } from "react";
import { workspaceRequest } from "../services/workspace";
import "./CheckoutApproval.css";

export default function CheckoutApproval({ plan, source, initiallySent = false, waiting = false }) {
  const fieldId = useId();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function send() {
    if (busy || waiting) return;
    setBusy(true);
    setError("");
    try {
      await workspaceRequest("billing", { action: "request-approval", plan });
      setSent(true);
      setCode("");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function confirm(event) {
    event.preventDefault();
    if (busy || waiting) return;
    setBusy(true);
    setError("");
    try {
      const result = await workspaceRequest("billing", { plan, source, code });
      window.location.assign(result.url);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form className="checkout-approval" onSubmit={confirm} aria-busy={busy || waiting}>
      <p>{waiting ? "Requesting your approval email…" : sent || initiallySent ? "Check your workspace email for the approval code. It expires in 10 minutes."
        : "We’ll email the workspace account a code to approve this checkout."}</p>
      <label htmlFor={fieldId}>Eight-digit approval code</label>
      <input id={fieldId} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{8}"
        placeholder="00000000" required value={code} onChange={(event) => setCode(event.target.value)}
        maxLength={8} disabled={busy || waiting} />
      <div className="checkout-approval-actions">
        <button type="button" disabled={busy || waiting} onClick={send}>{sent || initiallySent ? "Send a new code" : "Email approval code"}</button>
        <button type="submit" disabled={busy || waiting || !/^\d{8}$/.test(code)}>Verify and continue to Stripe</button>
      </div>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
