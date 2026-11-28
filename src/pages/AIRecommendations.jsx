import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { Link } from "react-router-dom";

import { useLiveInventory } from "../services/liveInventory";
import { workspaceRequest } from "../services/workspace";

import {
  generateRecommendations,
} from "../services/recommendations";

import AppSidebar from "../components/AppSidebar";
import RecommendationEvidence from "../components/RecommendationEvidence";
import { RecommendationCard, RecommendationHeading, RecommendationStatusPicker } from "../components/RecommendationWorkflow";
import { recommendationKey } from "../data/recommendationStatus";
import { useRecommendationQueue } from "../services/recommendationQueue";
import WorkspaceConversation from "../components/WorkspaceConversation";
import { ScanCounter, ScanHistory } from "../components/WorkspaceScanTools";

import "./AIRecommendations.css";

function formatMoney(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

const priorityOrder = {
  High: 1,
  Medium: 2,
  Low: 3,
};
const emptyRecommendations = [];

function AIRecommendations() {
  const { inventory, loading, error: inventoryError } = useLiveInventory({ refreshStore: true });

  const [
    selectedRecommendations,
    setRecommendations,
  ] = useState(null);

  const [analyzing, setAnalyzing] =
    useState(false);

  const [analysisError, setError] =
    useState("");
  const error = analysisError || inventoryError;
  const [scanSummary, setScanSummary] = useState("");
  const [scheduledScan, setScheduledScan] = useState(null);
  const [scanRefresh, setScanRefresh] = useState(0);
  const { queue, setStatus } = useRecommendationQueue(scanRefresh);
  const recommendations = selectedRecommendations ?? queue?.recommendations ?? emptyRecommendations;
  const currentKeys = new Set(queue?.recommendations.map(recommendationKey));

  useEffect(() => {
    let mounted = true;
    workspaceRequest("business-scan", { action: "status" })
      .then((result) => { if (mounted && result.checkedAt) setScheduledScan(result); })
      .catch(() => {});
    return () => { mounted = false; };
  }, []);

  const sortedRecommendations =
    useMemo(() => {
      return [...recommendations].sort(
        (a, b) => {
          const priorityDifference =
            (priorityOrder[a.priority] || 4) -
            (priorityOrder[b.priority] || 4);

          if (priorityDifference !== 0) {
            return priorityDifference;
          }

          return (
            Number(
              b.estimatedRecovery || 0
            ) -
            Number(
              a.estimatedRecovery || 0
            )
          );
        }
      );
    }, [recommendations]);

  const totalOpportunity = useMemo(() => {
    return recommendations.reduce(
      (total, recommendation) =>
        total +
        Number(
          recommendation.estimatedRecovery ||
            0
        ),
      0
    );
  }, [recommendations]);

  const highPriorityCount =
    recommendations.filter(
      (recommendation) =>
        recommendation.priority === "High"
    ).length;

  async function handleAnalyze() {
    if (inventory.length === 0) {
      setError(
        "Upload inventory before running an analysis."
      );

      return;
    }

    try {
      setAnalyzing(true);
      setError("");
      setScanSummary("");

      const results =
        await generateRecommendations(
          inventory
        );

      setRecommendations(null);
      if (results.analyzedProducts < inventory.length) {
        setScanSummary(`This scan reviewed ${results.analyzedProducts} of ${inventory.length} products, the maximum on your plan.`);
      }
    } catch (err) {
      console.error(err);

      setError(
        err.message ||
          "Vorixo couldn't generate recommendations."
      );
    } finally {
      setAnalyzing(false);
      setScanRefresh((current) => current + 1);
    }
  }

  return (
    <div className="recommendations-shell">
      <AppSidebar />

      <main className="recommendations-main" aria-busy={analyzing}>
        <header className="recommendations-header">
          <div>
            <span className="recommendations-eyebrow">
              INVENTORY INTELLIGENCE
            </span>

            <h1>AI recommendations</h1>

            <p>
              Turn inventory data into clear,
              practical actions.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={
              loading ||
              analyzing ||
              inventory.length === 0
            }
            className="recommendations-analyze-button"
          >
            {analyzing
              ? "Analyzing inventory..."
              : "Analyze Inventory"}

            {!analyzing && <span>→</span>}
          </button>
        </header>

        {scheduledScan && (
          <button type="button" className="recommendations-analyze-button" disabled={analyzing}
            onClick={() => {
              setRecommendations(scheduledScan.recommendations);
              setScanSummary(`Scheduled scan reviewed ${scheduledScan.analyzedProducts} products on ${new Date(scheduledScan.checkedAt).toLocaleString()}.`);
            }}>
            View latest automatic scan
          </button>
        )}

        <ScanCounter refresh={scanRefresh} />
        <ScanHistory refresh={scanRefresh} onOpen={(scan) => {
          setRecommendations(scan.recommendations);
          setScanSummary(`Viewing the saved scan from ${new Date(scan.checkedAt).toLocaleString()}.`);
        }} />
        <WorkspaceConversation />
        {scanSummary && <p role="status">{scanSummary}</p>}

        {error && (
          <div className="recommendations-error">
            <div className="recommendations-error-mark">
              !
            </div>

            <div>
              <strong>
                Analysis unavailable
              </strong>

              <span>{error}</span>
            </div>
          </div>
        )}

        {loading ? (
          <section className="recommendations-state">
            <div className="recommendations-spinner" />

            <h2>Loading inventory</h2>

            <p>
              Preparing your workspace for
              analysis.
            </p>
          </section>
        ) : inventory.length === 0 ? (
          <section className="recommendations-state">
            <div className="recommendations-empty-icon">
              +
            </div>

            <span>INVENTORY REQUIRED</span>

            <h2>
              Upload inventory before analyzing.
            </h2>

            <p>
              Vorixo needs your product data
              before it can create
              recommendations.
            </p>

            <Link to="/upload">
              Upload inventory
              <span>→</span>
            </Link>
          </section>
        ) : analyzing ? (
          <section className="recommendations-state analyzing">
            <div className="recommendations-spinner" />

            <span>VORIXO AI</span>

            <h2>
              Analyzing your inventory...
            </h2>

            <p>
              Reviewing products and identifying
              opportunities that may deserve
              attention.
            </p>
          </section>
        ) : recommendations.length === 0 ? (
          <section className="recommendations-start">
            <div className="recommendations-start-copy">
              <span>READY FOR ANALYSIS</span>

              <h2>
                Your inventory is ready.
              </h2>

              <p>
                Vorixo has{" "}
                <strong>
                  {inventory.length}
                </strong>{" "}
                products available for analysis.
                Run an analysis to generate
                recommendations.
              </p>

              <button
                type="button"
                onClick={handleAnalyze}
              >
                Analyze Inventory
                <span>→</span>
              </button>
            </div>

            <div className="recommendations-process">
              <div>
                <span>01</span>

                <section>
                  <strong>
                    Review inventory
                  </strong>

                  <p>
                    Vorixo reviews product,
                    stock, cost, price, and sales
                    data.
                  </p>
                </section>
              </div>

              <div>
                <span>02</span>

                <section>
                  <strong>
                    Find opportunities
                  </strong>

                  <p>
                    Products that may need
                    attention are identified.
                  </p>
                </section>
              </div>

              <div>
                <span>03</span>

                <section>
                  <strong>
                    Recommend actions
                  </strong>

                  <p>
                    Vorixo returns practical
                    actions and explanations.
                  </p>
                </section>
              </div>
            </div>
          </section>
        ) : (
          <>
            <section className="recommendations-stats">
              <article>
                <span>
                  PRODUCTS ANALYZED
                </span>

                <strong>
                  {inventory.length}
                </strong>

                <p>
                  Products included in this
                  analysis
                </p>
              </article>

              <article>
                <span>
                  RECOMMENDATIONS
                </span>

                <strong>
                  {recommendations.length}
                </strong>

                <p>
                  Actions identified by Vorixo
                </p>
              </article>

              <article>
                <span>
                  HIGH PRIORITY
                </span>

                <strong>
                  {highPriorityCount}
                </strong>

                <p>
                  Recommendations to review first
                </p>
              </article>

              <article className="recommendations-opportunity-stat">
                <span>
                  EST. OPPORTUNITY
                </span>

                <strong>
                  {formatMoney(
                    totalOpportunity
                  )}
                </strong>

                <p>
                  Estimated recovery across
                  recommendations
                </p>
              </article>
            </section>

            <section className="recommendations-results">
              <div className="recommendations-results-heading">
                <div>
                  <span>ANALYSIS RESULTS</span>

                  <h2>
                    Recommended actions
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={analyzing}
                >
                  Run again
                </button>
              </div>

              <div className="recommendation-tile-grid">
                {sortedRecommendations.map(
                  (recommendation, index) => (
                    <RecommendationCard
                      item={recommendation}
                      key={
                        `${recommendationKey(recommendation)}-${index}`
                      }
                    >
                      <RecommendationHeading item={recommendation} />
                      <p className="recommendation-tile-reason">{recommendation.reason}</p>
                      <dl className="recommendation-tile-metrics">
                        <div><dt>Estimated recovery</dt><dd>{formatMoney(recommendation.estimatedRecovery)}</dd></div>
                        <div><dt>Confidence</dt><dd>{recommendation.confidence || "Medium"}</dd></div>
                      </dl>
                      <RecommendationEvidence evidence={recommendation.evidence} />
                      <footer className="recommendation-tile-footer">
                        <details className="recommendation-instructions">
                          <summary>How to do it</summary>
                          {recommendation.steps?.length ? (
                            <ol>{recommendation.steps.map((step, stepIndex) => <li key={stepIndex}>{step}</li>)}</ol>
                          ) : (
                            <p>Run a new analysis to generate steps for this recommendation.</p>
                          )}
                        </details>
                        {currentKeys.has(recommendationKey(recommendation)) && (
                          <RecommendationStatusPicker item={recommendation} status={queue.statuses[recommendationKey(recommendation)]} onStatus={setStatus} />
                        )}
                      </footer>
                    </RecommendationCard>
                  )
                )}
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
}

export default AIRecommendations;
