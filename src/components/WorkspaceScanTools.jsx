import { useEffect, useState } from "react";
import { planLimits } from "../data/planLimits";
import { workspaceRequest } from "../services/workspace";
import "./WorkspaceScanTools.css";

const date = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
const sampleHistory = [
  { id: "demo-latest", checkedAt: Date.UTC(2026, 10, 25, 12), source: "manual", analyzedProducts: 12,
    recommendations: [{ id: "demo-1", product: "Classic Canvas Backpack", action: "Test a limited markdown" }] },
  { id: "demo-earlier", checkedAt: Date.UTC(2026, 10, 22, 12), source: "manual", analyzedProducts: 12,
    recommendations: [{ id: "demo-2", product: "Everyday Desk Lamp", action: "Review price and sales" }] },
];

export function ScanCounter({ refresh = 0, demoPlan }) {
  const [usage, setUsage] = useState(null);
  useEffect(() => {
    if (demoPlan) return;
    let current = true;
    workspaceRequest("workspace-tools", { action: "usage" })
      .then((result) => { if (current) setUsage(result); })
      .catch(() => {});
    return () => { current = false; };
  }, [demoPlan, refresh]);

  if (demoPlan) {
    const limit = planLimits[demoPlan]?.scans;
    return limit ? <p className="scan-counter"><strong>{limit - 1} of {limit}</strong> manual scans left <span>Demo usage</span></p> : null;
  }
  if (!usage) return null;
  if (usage.expired) return <p className="scan-counter">Your trial has ended.</p>;
  return (
    <p className="scan-counter" role="status">
      <strong>{usage.remaining} of {usage.limit}</strong> manual scans left
      <span>{usage.trial ? "Trial ends" : "Resets"} {date.format(new Date(usage.endsAt))} UTC</span>
    </p>
  );
}

export function ScanHistory({ refresh = 0, demoPlan, onOpen }) {
  const [scans, setScans] = useState(null);
  useEffect(() => {
    if (demoPlan) return;
    let current = true;
    workspaceRequest("workspace-tools", { action: "history" })
      .then((result) => { if (current && result.enabled) setScans(result.scans); })
      .catch(() => {});
    return () => { current = false; };
  }, [demoPlan, refresh]);

  const entries = demoPlan ? ["pro-plus", "business"].includes(demoPlan) ? sampleHistory : null : scans;
  if (!entries) return null;

  return (
    <section className="scan-tools-panel" aria-label="Scan history">
      <h2>Scan history</h2>
      <p>{demoPlan ? "Example scans from the demo workspace." : "Reopen your 30 most recent scans and see what was newly flagged."}</p>
      {!entries.length && <p>Your completed scans will appear here.</p>}
      <ul>
        {entries.map((scan, index) => {
          const previous = entries[index + 1];
          const previousIds = new Set(previous?.recommendations.map(({ id }) => id));
          const newlyFlagged = previous ? scan.recommendations.filter(({ id }) => !previousIds.has(id)).length : null;
          return (
            <li key={scan.id}>
              <details>
                <summary>
                  {new Date(scan.checkedAt).toLocaleString()} · {scan.source === "manual" ? "Manual" : "Automatic"}
                  {" · "}{scan.analyzedProducts} reviewed · {scan.recommendations.length} recommendations
                </summary>
                {newlyFlagged !== null && <p>{newlyFlagged} newly flagged since the previous scan.</p>}
                {onOpen ? (
                  <button className="scan-tools-button" type="button" onClick={() => onOpen(scan)}>View saved recommendations</button>
                ) : (
                  <ul>{scan.recommendations.map((item, itemIndex) => <li key={itemIndex}>{item.product} — {item.action}</li>)}</ul>
                )}
              </details>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function DiscountControls({ demoPlan, demoPolicy, onDemoSave }) {
  const [state, setState] = useState(null);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (demoPlan) return;
    let current = true;
    workspaceRequest("workspace-tools", { action: "discounts" })
      .then((result) => { if (current && result.enabled) setState(result); })
      .catch(() => {});
    return () => { current = false; };
  }, [demoPlan]);

  if (demoPlan ? !["pro-plus", "business"].includes(demoPlan) : !state) return null;
  const policy = draft ?? (demoPlan ? demoPolicy : state.policy);

  async function save(event) {
    event.preventDefault();
    const update = { maxMarkdown: Number(policy.maxMarkdown), minMargin: Number(policy.minMargin) };
    setSaving(true);
    setMessage("");
    try {
      if (demoPlan) onDemoSave(update);
      else {
        const result = await workspaceRequest("workspace-tools", { action: "save-discounts", ...update });
        if (!result.policy) throw new Error("Discount controls are unavailable for this plan.");
        setState((current) => ({ ...current, policy: result.policy }));
      }
      setDraft(null);
      setMessage("Discount controls saved.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="scan-tools-panel" aria-label="Discount controls">
      <h2>Discount controls</h2>
      <p>{demoPlan ? "Try guardrails on the sample markdown." : "Set guardrails for discount proposals. Scheduled Shopify proposals are available on Business."}</p>
      <form onSubmit={save}>
        <label>Maximum markdown (%) <input required type="number" min="0" max="50" step="1" value={policy.maxMarkdown} onChange={(event) => setDraft({ ...policy, maxMarkdown: event.target.value })} /></label>
        <label>Minimum gross margin (%) <input required type="number" min="0" max="99" step="1" value={policy.minMargin} onChange={(event) => setDraft({ ...policy, minMargin: event.target.value })} /></label>
        <button type="submit" className="scan-tools-button" disabled={saving}>Save discount controls</button>
      </form>
      <p>Set maximum markdown to 0% to pause proposals.</p>
      {message && <p role="status">{message}</p>}
      {!demoPlan && (
        <details>
          <summary>Recent approval history</summary>
          {state.decisions.length ? (
            <ul>{state.decisions.map((entry) => <li key={entry.id}>{entry.product} · {entry.status} by {entry.reviewedBy} · {new Date(entry.reviewedAt).toLocaleString()}</li>)}</ul>
          ) : <p>No proposals have been reviewed yet.</p>}
        </details>
      )}
    </section>
  );
}
