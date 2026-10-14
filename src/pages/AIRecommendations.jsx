import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { Link } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";

import { auth } from "../firebase";
import { getInventory } from "../services/inventory";

import {
  generateRecommendations,
} from "../services/recommendations";

import AppSidebar from "../components/AppSidebar";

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

function AIRecommendations() {
  const [inventory, setInventory] =
    useState([]);

  const [
    recommendations,
    setRecommendations,
  ] = useState([]);

  const [loading, setLoading] =
    useState(true);

  const [analyzing, setAnalyzing] =
    useState(false);

  const [error, setError] =
    useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      async (user) => {
        if (!user) {
          setLoading(false);
          return;
        }

        try {
          setLoading(true);
          setError("");

          const products =
            await getInventory(user.uid);

          setInventory(products);
        } catch (err) {
          console.error(err);

          setError(
            "Vorixo couldn't load your inventory."
          );
        } finally {
          setLoading(false);
        }
      }
    );

    return unsubscribe;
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
      setRecommendations([]);

      const results =
        await generateRecommendations(
          inventory
        );

      setRecommendations(results);
    } catch (err) {
      console.error(err);

      setError(
        err.message ||
          "Vorixo couldn't generate recommendations."
      );
    } finally {
      setAnalyzing(false);
    }
  }

  return (
    <div className="recommendations-shell">
      <AppSidebar />

      <main className="recommendations-main">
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

              <div className="recommendations-list">
                {sortedRecommendations.map(
                  (recommendation, index) => (
                    <article
                      className="recommendation-card"
                      key={
                        recommendation.id ||
                        `${recommendation.product}-${index}`
                      }
                    >
                      <div className="recommendation-card-top">
                        <div className="recommendation-product">
                          <span>
                            {String(
                              index + 1
                            ).padStart(2, "0")}
                          </span>

                          <div>
                            <strong>
                              {
                                recommendation.product
                              }
                            </strong>

                            <small>
                              Inventory opportunity
                            </small>
                          </div>
                        </div>

                        <span
                          className={`recommendation-priority ${String(
                            recommendation.priority ||
                              "Medium"
                          ).toLowerCase()}`}
                        >
                          {recommendation.priority ||
                            "Medium"}{" "}
                          priority
                        </span>
                      </div>

                      <div className="recommendation-details">
                        <div>
                          <span>
                            RECOMMENDED ACTION
                          </span>

                          <strong>
                            {
                              recommendation.action
                            }
                          </strong>
                        </div>

                        <div>
                          <span>
                            EST. RECOVERY
                          </span>

                          <strong className="recommendation-money">
                            {formatMoney(
                              recommendation.estimatedRecovery
                            )}
                          </strong>
                        </div>

                        <div>
                          <span>CONFIDENCE</span>

                          <strong>
                            {recommendation.confidence ||
                              "Medium"}
                          </strong>
                        </div>
                      </div>

                      <div className="recommendation-reason">
                        <span>
                          WHY VORIXO RECOMMENDS THIS
                        </span>

                        <p>
                          {recommendation.reason}
                        </p>
                      </div>
                    </article>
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