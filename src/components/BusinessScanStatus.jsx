import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { workspaceRequest } from "../services/workspace";

const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function BusinessScanStatus() {
  const [scan, setScan] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    workspaceRequest("business-scan", { action: "status" })
      .then((state) => { if (mounted) setScan(state); })
      .catch(() => {});
    return () => { mounted = false; };
  }, []);

  if (!scan?.enabled) return null;
  const proposal = scan.proposal;

  async function decide(action) {
    setBusy(true);
    setError("");
    try {
      const result = await workspaceRequest("business-scan", { action, id: proposal.id });
      setScan((state) => ({ ...state, proposal: { ...state.proposal, status: result.status } }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="plan-strip plan-strip-review" aria-labelledby="business-scan-title">
      <div>
        <h2 id="business-scan-title">Automatic inventory scans</h2>
        <p>{scan.checkedAt ? `Last scan: ${new Date(scan.checkedAt).toLocaleString()} · ${scan.analyzedProducts} products reviewed.` : "Waiting for your first scheduled scan."}</p>
        {proposal?.status === "pending" && (
          <>
            <p>Approve a proposed markdown for <strong>{proposal.product}</strong>?</p>
            <p>{dollars.format(proposal.oldPrice)} → {dollars.format(proposal.price)}. Approval saves the proposed price for manual application in Shopify.</p>
          </>
        )}
        {proposal?.status === "approved" && <p>Approved markdown for {proposal.product}: {dollars.format(proposal.price)}. Apply it in Shopify when ready.</p>}
        {error && <p role="alert">{error}</p>}
      </div>
      <div className="plan-strip-review-actions">
        {proposal?.status === "pending" && (
          <>
            <button type="button" disabled={busy} onClick={() => decide("approve")}>Approve proposal</button>
            <button type="button" disabled={busy} onClick={() => decide("dismiss")}>Dismiss</button>
          </>
        )}
        {proposal?.status === "approved" && <Link to={`/inventory?product=${proposal.productId}`}>View product</Link>}
      </div>
    </section>
  );
}
