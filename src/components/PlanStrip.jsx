import { useEffect, useId, useState } from "react";
import { plans } from "../data/plans";
import { workspaceRequest } from "../services/workspace";
import CheckoutApproval from "./CheckoutApproval";
import "./PlanStrip.css";

const planOrder = Object.keys(plans);

export default function PlanStrip({ plan, demo = false, onDemoPlanChange }) {
  const [requestedPlan, setRequestedPlan] = useState(null);
  const [announcement, setAnnouncement] = useState("");
  const [billing, setBilling] = useState(null);
  const panelId = useId();
  const current = demo ? plan : billing?.plan ?? (billing?.billingAvailable ? "trial" : plan);
  const currentPlan = planOrder.includes(current) ? plans[current] : null;
  const upgrades = currentPlan ? planOrder.slice(planOrder.indexOf(current) + 1) : [];
  const pending = upgrades.includes(requestedPlan) ? plans[requestedPlan] : null;

  useEffect(() => {
    if (demo) return;
    let mounted = true;
    workspaceRequest("billing", { action: "status" })
      .then((result) => { if (mounted) setBilling(result); })
      .catch(() => { if (mounted) setBilling({ billingAvailable: false }); });
    return () => { mounted = false; };
  }, [demo]);

  function confirmDemoUpgrade() {
    onDemoPlanChange?.(requestedPlan);
    setAnnouncement(`Demo switched to ${pending.name}. Your sample inventory is still here.`);
    setRequestedPlan(null);
  }

  return (
    <section className="plan-strip" aria-label={demo ? "Demo plan preview" : "Workspace plan"}>
      <div className="plan-strip-row">
        <div className="plan-strip-current">
          <span>{demo ? "Current demo plan" : "Current plan"}</span>
          <strong>{currentPlan?.name ?? "Unavailable"}</strong>
        </div>
        {upgrades.length > 0 && (
          <div className="plan-strip-upgrades">
            {upgrades.map((id) => (
              <button type="button" key={id} aria-expanded={requestedPlan === id} aria-controls={panelId}
                onClick={() => setRequestedPlan(requestedPlan === id ? null : id)}>
                <strong>{plans[id].name}</strong>
                <span>{plans[id].price}/mo</span>
                <span className="plan-strip-arrow" aria-hidden="true">↗</span>
              </button>
            ))}
          </div>
        )}
      </div>
      <div id={panelId} className="plan-strip-review" hidden={!pending}>
        {pending && (
          <>
            <div>
              <h2>{demo ? "Preview" : "Upgrade to"} {pending.name}</h2>
              <p>{pending.description}</p>
              <p>{demo
                ? "This changes your demo plan and keeps the same sample inventory. No payment is taken."
                : billing?.billingAvailable
                  ? "Approve the plan by email, then confirm the change in Stripe. Your workspace and AI history stay on this account."
                  : "Billing is not configured for this workspace yet."}</p>
            </div>
            <div className="plan-strip-review-actions">
              <button type="button" onClick={() => setRequestedPlan(null)}>Close</button>
              {demo && <button type="button" onClick={confirmDemoUpgrade}>Confirm demo upgrade</button>}
            </div>
            {!demo && billing?.billingAvailable && <CheckoutApproval key={requestedPlan} plan={requestedPlan} />}
          </>
        )}
      </div>
      <div className="plan-strip-status" role="status">{announcement}</div>
    </section>
  );
}
