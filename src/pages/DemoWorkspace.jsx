import { useLayoutEffect, useState } from "react";
import { Link, NavLink, useLocation, useSearchParams } from "react-router-dom";
import { plans } from "../data/plans";
import GrowthTools from "../components/GrowthTools";
import { hasDemandForecast } from "../data/growthTools";
import { getDemoSales } from "../data/salesSeries";
import PlanStrip from "../components/PlanStrip";
import WorkspaceConversation from "../components/WorkspaceConversation";
import { NextRecommendation } from "../components/RecommendationWorkflow";
import { demoRecommendations } from "../data/demoRecommendations";
import { DiscountControls, ScanCounter, ScanHistory } from "../components/WorkspaceScanTools";
import { businessProposal, DemoActionContext, readDemoActionState } from "../data/demoActions";
import "./DemoDashboard.css";

const sampleSales = getDemoSales();

function readSavedPlan() {
  try { return sessionStorage.getItem("vorixo.demo.plan"); }
  catch { return null; }
}

export default function DemoWorkspace({ page, dashboard, tool, children }) {
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const savedPlan = readSavedPlan();
  const requestedPlan = params.get("plan");
  const plan = Object.hasOwn(plans, requestedPlan) ? requestedPlan : Object.hasOwn(plans, savedPlan) ? savedPlan : "pro";

  useLayoutEffect(() => {
    try { sessionStorage.setItem("vorixo.demo.plan", plan); }
    catch { /* The current page can still preview the selected plan. */ }
  }, [plan]);

  function updatePlan(next) {
    const updated = new URLSearchParams(params);
    updated.set("plan", next);
    setParams(updated, { replace: true });
  }
  const [actionState, setActionState] = useState(readDemoActionState);
  const policy = actionState.policy ?? { maxMarkdown: 10, minMargin: 17 };
  const markdownAllowed = policy.maxMarkdown >= 10 && policy.minMargin <= (40.5 - 18) / 40.5 * 100;

  function updateActions(next) {
    const updated = { ...actionState, ...next };
    setActionState(updated);
    try { sessionStorage.setItem("vorixo.demo.actions", JSON.stringify(updated)); }
    catch { /* The current page still reflects the preview. */ }
  }

  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="demo-shell">
      <aside className="demo-sidebar">
        <Link to="/" className="demo-brand">Vori<span>x</span>o<span>AI</span></Link>

        <div className="demo-workspace">
          <span className="demo-workspace-icon" aria-hidden="true">V</span>
          <div><strong>Sample workspace</strong><small>Demo environment</small></div>
        </div>

        <nav className="demo-nav" aria-label="Demo workspace">
          <NavLink to="/demo" end>Overview</NavLink>
          <NavLink to="/demo/inventory">Inventory</NavLink>
          <NavLink to="/demo/recommendations">Recommendations</NavLink>
          {hasDemandForecast(plan) && <NavLink to="/demo/forecast">Demand Forecast</NavLink>}
          {plan === "business" && <NavLink to="/demo/marketing">Marketing</NavLink>}
          {import.meta.env.DEV && <NavLink to="/demo/mock-store">Mock store</NavLink>}
        </nav>

        <Link to="/" className="demo-back-link">← Back to website</Link>
      </aside>

      <main className="demo-main">
        <div className="demo-topbar">
          <span>Workspace <span aria-hidden="true">/</span> <strong>{page}</strong></span>
          <PlanStrip demo plan={plan} onDemoPlanChange={updatePlan} />
        </div>
        <div className="demo-content">
          <DemoActionContext.Provider value={{ plan, actionState, updateActions, markdownAllowed }}>
            {page === "Overview" && <WorkspaceConversation overview demo name="Alex" />}
            {dashboard && <div className="workspace-dashboard-placement">{dashboard}</div>}
            {tool && <GrowthTools tool={tool} demoPlan={plan} salesDays={sampleSales} />}
            {page === "Overview" && (
              <NextRecommendation recommendations={demoRecommendations} statuses={actionState.recommendationStatuses ?? {}} to="/demo/recommendations" />
            )}
            {page === "Overview" && <ScanCounter demoPlan={plan} />}
            {page === "Recommendations" && <ScanHistory demoPlan={plan} />}
            {page === "Overview" && plan === "business" && (
              <section className="demo-panel demo-approval" aria-label="Business automation preview">
                <h2>Store change approval</h2>
                <p>{businessProposal.title}. Price preview $45.00 → $40.50.</p>
                <p>Approve this specific proposal to preview an overnight change. The demo team can review it here before it runs.</p>
                {actionState.applied ? (
                  <>
                    <p role="status">Sample markdown applied.</p>
                    <button type="button" className="demo-button" onClick={() => updateActions({ approved: false, applied: false })}>Reset demo change</button>
                  </>
                ) : actionState.approved ? (
                  <>
                    <p role="status">Approved for the next overnight run. No live store is connected.</p>
                    <button type="button" className="demo-button" onClick={() => updateActions({ approved: false })}>Revoke approval</button>
                    <button type="button" className="demo-button" disabled={!markdownAllowed} onClick={() => updateActions({ approved: false, applied: true })}>Simulate overnight run</button>
                  </>
                ) : <button type="button" className="demo-button" disabled={!markdownAllowed} onClick={() => updateActions({ approved: true })}>Approve demo change</button>}
                {!markdownAllowed && !actionState.applied && <p>Your discount controls block this sample markdown.</p>}
              </section>
            )}
            {children}
            {page === "Overview" && <DiscountControls demoPlan={plan} demoPolicy={policy} onDemoSave={(next) => updateActions({ policy: next })} />}
          </DemoActionContext.Provider>
        </div>
      </main>
    </div>
  );
}
