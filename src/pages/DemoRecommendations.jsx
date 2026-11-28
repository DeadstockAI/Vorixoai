import { useContext } from "react";
import { Link } from "react-router-dom";
import RecommendationEvidence from "../components/RecommendationEvidence";
import { demoRecommendations } from "../data/demoRecommendations";
import { RecommendationCard, RecommendationHeading, RecommendationStatusPicker } from "../components/RecommendationWorkflow";
import { recommendationKey } from "../data/recommendationStatus";
import { businessProposal, DemoActionContext } from "../data/demoActions";
import DemoWorkspace from "./DemoWorkspace";

function RecommendationInstructions({ item, action }) {
  const { plan, actionState, updateActions, markdownAllowed } = useContext(DemoActionContext);
  const canPreview = ["pro-plus", "business"].includes(plan) && item.id === businessProposal.id;

  return (
    <details className="recommendation-instructions">
      <summary>How to do it</summary>
      <ol>{action.steps.map((step) => <li key={step}>{step}</li>)}</ol>
      {canPreview && (
        <div className="demo-action-preview">
          <p>Vorixo action preview: reduce this sample price from $45.00 to $40.50.</p>
          {actionState.applied ? <p role="status">Sample markdown applied.</p> : (
            <button type="button" className="demo-button" disabled={!markdownAllowed} onClick={() => updateActions({ approved: false, applied: true })}>
              Apply demo markdown
            </button>
          )}
          {!markdownAllowed && !actionState.applied && <p>Your discount controls block this sample markdown.</p>}
        </div>
      )}
    </details>
  );
}

export default function DemoRecommendations() {
  return (
    <DemoWorkspace page="Recommendations">
      <header className="demo-header">
        <div>
          <h1>Recommendations</h1>
          <p>Suggested actions based on stock and sales in the sample inventory.</p>
        </div>
        <Link to="/demo/inventory?status=Needs+attention" className="demo-button">
          View affected inventory <span aria-hidden="true">→</span>
        </Link>
      </header>

      <DemoRecommendationList />
    </DemoWorkspace>
  );
}

function DemoRecommendationList() {
  const { actionState, updateActions } = useContext(DemoActionContext);
  const statuses = actionState.recommendationStatuses ?? {};

  return (
    <section className="demo-panel" aria-labelledby="demo-action-list">
      <div className="demo-panel-heading demo-section-heading">
        <h2 id="demo-action-list">Recommended actions</h2>
        <span>{demoRecommendations.length} products</span>
      </div>
      {demoRecommendations.length === 0 && <p>No products need attention.</p>}
      <div className="recommendation-tile-grid">
        {demoRecommendations.map((item) => (
          <RecommendationCard item={item} key={item.id}>
            <RecommendationHeading item={item} to={`/demo/inventory?product=${item.id}`} />
            <p className="recommendation-tile-reason">{item.instructions.nextStep}</p>
            <RecommendationEvidence evidence={item} />
            <footer className="recommendation-tile-footer">
              <RecommendationInstructions item={item} action={item.instructions} />
              <RecommendationStatusPicker item={item} status={statuses[recommendationKey(item)]}
                onStatus={(key, status) => updateActions({ recommendationStatuses: { ...statuses, [key]: status } })} />
            </footer>
          </RecommendationCard>
        ))}
      </div>
    </section>
  );
}
