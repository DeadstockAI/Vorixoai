import { Link } from "react-router-dom";
import demoInventory from "../data/demoInventory";
import "./DemoDashboard.css";

function money(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function DemoDashboard() {
  const inventoryCost = demoInventory.reduce(
    (total, item) =>
      total + item.quantity * item.cost,
    0
  );

  const retailValue = demoInventory.reduce(
    (total, item) =>
      total + item.quantity * item.price,
    0
  );

  const atRisk = demoInventory.filter(
    (item) => item.status === "At Risk"
  );

  const slowMoving = demoInventory.filter(
    (item) => item.status === "Slow Moving"
  );

  const healthy = demoInventory.filter(
    (item) => item.status === "Healthy"
  );

  const needsAttention =
    atRisk.length + slowMoving.length;

  const estimatedOpportunity = [
    ...atRisk,
    ...slowMoving,
  ].reduce(
    (total, item) =>
      total + item.quantity * item.price * 0.6,
    0
  );

  const percentage = (amount) =>
    Math.round(
      (amount / demoInventory.length) * 100
    );

  const recommendations = [
    {
      priority: "High",
      product: "Classic Canvas Backpack",
      action: "Test a 15–20% markdown",
      reason:
        "Inventory is high compared with the number of units sold in this sample dataset.",
      opportunity: 1296,
    },
    {
      priority: "High",
      product: "Everyday Desk Lamp",
      action: "Bundle with a complementary item",
      reason:
        "This sample product has significant remaining inventory and low unit movement.",
      opportunity: 1188,
    },
    {
      priority: "Medium",
      product: "Travel Bottle Set",
      action: "Feature in a short promotion",
      reason:
        "The product is moving, but more slowly than healthier items in this demo inventory.",
      opportunity: 756,
    },
  ];

  return (
    <div className="demo-shell">
      <aside className="demo-sidebar">
        <div>
          <Link to="/" className="demo-brand">
            <span>Vori</span>
            <strong>x</strong>
            <span>o</span>
            <strong>AI</strong>
          </Link>

          <div className="demo-mode">
            <span>INTERACTIVE DEMO</span>
            <strong>Sample Workspace</strong>
            <p>
              This workspace uses example
              inventory data.
            </p>
          </div>

          <nav className="demo-nav">
            <Link
              to="/demo"
              className="active"
            >
              <span>01</span>

              <div>
                <strong>Overview</strong>
                <small>
                  Business summary
                </small>
              </div>
            </Link>

            <Link to="/demo/inventory">
              <span>02</span>

              <div>
                <strong>Inventory</strong>
                <small>
                  Explore sample products
                </small>
              </div>
            </Link>

            <a href="#demo-recommendations">
              <span>03</span>

              <div>
                <strong>
                  Recommendations
                </strong>
                <small>
                  Sample opportunities
                </small>
              </div>
            </a>
          </nav>
        </div>

        <div className="demo-sidebar-bottom">
          <div className="demo-data-status">
            <span />

            <div>
              <strong>Demo data</strong>
              <small>
                No customer data used
              </small>
            </div>
          </div>

          <Link to="/#pricing">
            Start with Vorixo
            <span>→</span>
          </Link>

          <Link
            to="/"
            className="demo-back-link"
          >
            ← Back to website
          </Link>
        </div>
      </aside>

      <main className="demo-main">
        <div className="demo-topbar">
          <div>
            <span>VORIXO PRODUCT DEMO</span>
            <strong>
              Sample Inventory Workspace
            </strong>
          </div>

          <div className="demo-top-actions">
            <span className="demo-badge">
              DEMO DATA
            </span>

            <Link to="/#pricing">
              Start Free Trial
              <span>→</span>
            </Link>
          </div>
        </div>

        <header className="demo-header">
          <div>
            <span className="demo-eyebrow">
              EXECUTIVE OVERVIEW
            </span>

            <h1>
              See what Vorixo can uncover.
            </h1>

            <p>
              Explore a sample inventory
              workspace and see how Vorixo
              organizes inventory signals into
              clear business insights.
            </p>
          </div>

          <Link
            to="/demo/inventory"
            className="demo-inventory-button"
          >
            Explore inventory
            <span>→</span>
          </Link>
        </header>

        <section className="demo-stats">
          <article>
            <div>
              <span>INVENTORY COST</span>
              <small>01</small>
            </div>

            <strong>
              {money(inventoryCost)}
            </strong>

            <p>
              Capital represented by the
              sample inventory
            </p>
          </article>

          <article>
            <div>
              <span>RETAIL VALUE</span>
              <small>02</small>
            </div>

            <strong>
              {money(retailValue)}
            </strong>

            <p>
              Sample inventory at listed
              retail prices
            </p>
          </article>

          <article>
            <div>
              <span>NEEDS ATTENTION</span>
              <small>03</small>
            </div>

            <strong>
              {needsAttention}
            </strong>

            <p>
              Sample products marked slow or
              at risk
            </p>
          </article>

          <article className="demo-stat-purple">
            <div>
              <span>EST. OPPORTUNITY</span>
              <small>04</small>
            </div>

            <strong>
              {money(estimatedOpportunity)}
            </strong>

            <p>
              Demonstration opportunity
              estimate
            </p>
          </article>
        </section>

        <section className="demo-dashboard-grid">
          <article className="demo-insight">
            <div className="demo-section-heading">
              <div>
                <span>INVENTORY SIGNAL</span>
                <h2>
                  Focus attention where it
                  matters.
                </h2>
              </div>

              <span className="demo-sample-label">
                SAMPLE ANALYSIS
              </span>
            </div>

            <p className="demo-insight-copy">
              In this example dataset,{" "}
              <strong>{needsAttention}</strong>{" "}
              products are classified as
              slow-moving or at risk. Vorixo
              surfaces those products so a
              business can decide what to
              review first.
            </p>

            <div className="demo-opportunity-box">
              <div>
                <span>
                  SAMPLE OPPORTUNITY
                </span>

                <strong>
                  {money(
                    estimatedOpportunity
                  )}
                </strong>

                <p>
                  Illustrative estimate based
                  on this demo inventory.
                </p>
              </div>

              <a href="#demo-recommendations">
                View recommendations
                <span>→</span>
              </a>
            </div>
          </article>

          <article className="demo-health">
            <span>INVENTORY HEALTH</span>

            <h2>Sample product status</h2>

            <div className="demo-health-item">
              <div>
                <span>Healthy</span>
                <strong>
                  {percentage(
                    healthy.length
                  )}
                  %
                </strong>
              </div>

              <div className="demo-health-track">
                <span
                  className="demo-health-good"
                  style={{
                    width: `${percentage(
                      healthy.length
                    )}%`,
                  }}
                />
              </div>

              <small>
                {healthy.length} products
              </small>
            </div>

            <div className="demo-health-item">
              <div>
                <span>Slow Moving</span>
                <strong>
                  {percentage(
                    slowMoving.length
                  )}
                  %
                </strong>
              </div>

              <div className="demo-health-track">
                <span
                  className="demo-health-slow"
                  style={{
                    width: `${percentage(
                      slowMoving.length
                    )}%`,
                  }}
                />
              </div>

              <small>
                {slowMoving.length} products
              </small>
            </div>

            <div className="demo-health-item">
              <div>
                <span>At Risk</span>
                <strong>
                  {percentage(
                    atRisk.length
                  )}
                  %
                </strong>
              </div>

              <div className="demo-health-track">
                <span
                  className="demo-health-risk"
                  style={{
                    width: `${percentage(
                      atRisk.length
                    )}%`,
                  }}
                />
              </div>

              <small>
                {atRisk.length} products
              </small>
            </div>
          </article>
        </section>

        <section
          className="demo-recommendations"
          id="demo-recommendations"
        >
          <div className="demo-recommendations-header">
            <div>
              <span>
                SAMPLE RECOMMENDATIONS
              </span>

              <h2>
                From inventory signals to
                action.
              </h2>

              <p>
                These are example
                recommendations created for
                the demo—not live AI results.
              </p>
            </div>

            <Link to="/#pricing">
              Analyze your inventory
              <span>→</span>
            </Link>
          </div>

          <div className="demo-recommendation-list">
            {recommendations.map(
              (recommendation, index) => (
                <article
                  key={recommendation.product}
                  className="demo-recommendation"
                >
                  <div className="demo-rec-number">
                    {String(
                      index + 1
                    ).padStart(2, "0")}
                  </div>

                  <div className="demo-rec-content">
                    <div className="demo-rec-top">
                      <div>
                        <span>
                          {
                            recommendation.product
                          }
                        </span>

                        <strong>
                          {
                            recommendation.action
                          }
                        </strong>
                      </div>

                      <span
                        className={`demo-priority ${recommendation.priority.toLowerCase()}`}
                      >
                        {
                          recommendation.priority
                        }{" "}
                        priority
                      </span>
                    </div>

                    <p>
                      {recommendation.reason}
                    </p>

                    <div className="demo-rec-bottom">
                      <span>
                        ILLUSTRATIVE OPPORTUNITY
                      </span>

                      <strong>
                        {money(
                          recommendation.opportunity
                        )}
                      </strong>
                    </div>
                  </div>
                </article>
              )
            )}
          </div>
        </section>

        <section className="demo-cta">
          <div>
            <span>READY TO USE YOUR DATA?</span>

            <h2>
              See what Vorixo finds in your
              inventory.
            </h2>

            <p>
              Start your trial and replace the
              sample workspace with your own
              inventory.
            </p>
          </div>

          <Link to="/#pricing">
            Start Free Trial
            <span>→</span>
          </Link>
        </section>
      </main>
    </div>
  );
}

export default DemoDashboard;