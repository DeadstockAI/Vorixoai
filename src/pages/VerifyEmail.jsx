import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { onIdTokenChanged, sendEmailVerification } from "firebase/auth";
import { auth } from "../firebase";
import { safeVerificationNext, verificationPath } from "../data/emailVerification";
import "./Legal.css";
import "./InventoryPage.css";
import "./ConnectStore.css";

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const next = safeVerificationNext(params.get("next"));
  const [account, setAccount] = useState(undefined);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => onIdTokenChanged(auth, setAccount), []);

  async function run(action) {
    if (busy || !account) return;
    setBusy(true);
    setMessage("");
    try {
      if (action === "send") {
        await sendEmailVerification(account, { url: new URL(verificationPath(next), window.location.origin).href });
        setMessage("Verification email sent. Open its link, then return here.");
      } else {
        await account.reload();
        if (account.emailVerified) {
          await account.getIdToken(true);
          navigate(next, { replace: true });
        } else {
          setMessage("Your email isn’t verified yet. Open the link in your inbox first.");
        }
      }
    } catch (err) {
      setMessage(err.code === "auth/too-many-requests"
        ? "Please wait before requesting another email."
        : "Vorixo couldn’t complete the verification step. Try again shortly.");
    } finally {
      setBusy(false);
    }
  }

  if (account === null) return <Navigate to="/login" replace />;
  if (account?.emailVerified) return <Navigate to={next} replace />;
  return (
    <main className="legal-page">
      <div className="legal-container">
        <div className="legal-heading">
          <h1>Verify your email</h1>
          <p>Verify the email on your Vorixo account before connecting a store or choosing a paid plan.</p>
        </div>
        {account && (
          <section className="legal-content">
            <p>We’ll send a verification link to <strong>{account.email}</strong>.</p>
            <div className="connect-store-actions">
              <button className="inventory-upload-button" type="button" disabled={busy} onClick={() => run("send")}>Send verification email</button>
              <button className="inventory-upload-button" type="button" disabled={busy} onClick={() => run("check")}>I’ve verified my email</button>
            </div>
            {message && <p role="status">{message}</p>}
          </section>
        )}
        <Link className="legal-link" to="/">Back to home</Link>
      </div>
    </main>
  );
}
