import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { Link } from "react-router-dom";

import {
  onAuthStateChanged,
} from "firebase/auth";

import {
  doc,
  getDoc,
} from "firebase/firestore";

import {
  auth,
  db,
} from "../firebase";

import {
  getInventory,
} from "../services/inventory";

import AppSidebar from "../components/AppSidebar";
import "./DashboardPage.css";

function formatMoney(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function DashboardPage() {
  const [inventory, setInventory] =
    useState([]);

  const [userData, setUserData] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {
    const unsubscribe =
      onAuthStateChanged(
        auth,
        async (user) => {
          if (!user) {
            setLoading(false);
            return;
          }

          try {
            setLoading(true);
            setError("");

            const [
              products,
              userSnapshot,
            ] = await Promise.all([
              getInventory(user.uid),

              getDoc(
                doc(
                  db,
                  "users",
                  user.uid
                )
              ),
            ]);

            setInventory(products);

            if (userSnapshot.exists()) {
              setUserData(
                userSnapshot.data()
              );
            }
          } catch (err) {
            console.error(err);

            setError(
              "Vorixo couldn't load your dashboard."
            );
          } finally {
            setLoading(false);
          }
        }
      );

    return unsubscribe;
  }, []);

  const analytics = useMemo(() => {
    const totalCost =
      inventory.reduce(
        (total, product) =>
          total +
          product.quantity *
            product.cost,
        0
      );

    const totalRetailValue =
      inventory.reduce(
        (total, product) =>
          total +
          product.quantity *
            product.price,
        0
      );

    const healthy =
      inventory.filter(
        (product) =>
          product.status === "Healthy"
      );

    const slow =
      inventory.filter(
        (product) =>
          product.status ===
          "Slow Moving"
      );

    const atRisk =
      inventory.filter(
        (product) =>
          product.status === "At Risk"
      );

    const attentionProducts = [
      ...slow,
      ...atRisk,
    ];

    const estimatedRecovery =
      attentionProducts.reduce(
        (total, product) =>
          total +
          product.quantity *
            product.price *
            0.6,
        0
      );

    const topOpportunity =
      attentionProducts
        .map((product) => ({
          ...product,

          opportunity:
            product.quantity *
            product.price *
            0.6,
        }))
        .sort(
          (a, b) =>
            b.opportunity -
            a.opportunity
        )[0] || null;

    const count = inventory.length;

    function percentage(number) {
      if (!count) {
        return 0;
      }

      return Math.round(
        (number / count) * 100
      );
    }

    return {
      totalCost,
      totalRetailValue,
      estimatedRecovery,

      healthyCount: healthy.length,
      slowCount: slow.length,
      atRiskCount: atRisk.length,

      healthyPercentage:
        percentage(healthy.length),

      slowPercentage:
        percentage(slow.length),

      atRiskPercentage:
        percentage(atRisk.length),

      topOpportunity,
    };
  }, [inventory]);

  const displayName =
    userData?.name ||
    auth.currentUser?.displayName ||
    "there";

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="dashboard-loading-mark">
          V<span>x</span>
        </div>

        <p>Loading your workspace...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-shell">
      <AppSidebar />

      <main className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <span className="dashboard-eyebrow">
              EXECUTIVE OVERVIEW
            </span>

            <h1>
              Welcome back, {displayName}.
            </h1>

            <p>
              Here's what Vorixo sees in
              your inventory right now.
            </p>
          </div>

          <Link
            to="/upload"
            className="dashboard-upload-button"
          >
            Upload inventory
            <span>→</span>
          </Link>
        </header>

        {error && (
          <div className="dashboard-error">
            {error}
          </div>
        )}

        {inventory.length === 0 ? (
          <section className="dashboard-empty">

            <div className="dashboard-empty-icon">
              +
            </div>

            <span>YOUR WORKSPACE IS READY</span>

            <h2>
              Add your inventory to begin.
            </h2>

            <p>
              Upload a CSV and Vorixo will
              organize your inventory,
              identify products that need
              attention, and prepare them
              for AI analysis.
            </p>

            <Link to="/upload">
              Upload your first CSV
              <span>→</span>
            </Link>

          </section>
        ) : (
          <>
            <section className="dashboard-kpis">

              <article>
                <div className="dashboard-kpi-top">
                  <span>
                    INVENTORY COST
                  </span>

                  <small>01</small>
                </div>

                <strong>
                  {formatMoney(
                    analytics.totalCost
                  )}
                </strong>

                <p>
                  Capital currently held
                  in stock
                </p>
              </article>

              <article>
                <div className="dashboard-kpi-top">
                  <span>
                    RETAIL VALUE
                  </span>

                  <small>02</small>
                </div>

                <strong>
                  {formatMoney(
                    analytics.totalRetailValue
                  )}
                </strong>

                <p>
                  Current inventory at
                  retail price
                </p>
              </article>

              <article>
                <div className="dashboard-kpi-top">
                  <span>
                    NEEDS ATTENTION
                  </span>

                  <small>03</small>
                </div>

                <strong>
                  {analytics.slowCount +
                    analytics.atRiskCount}
                </strong>

                <p>
                  Slow-moving or at-risk
                  products
                </p>
              </article>

              <article className="dashboard-kpi-highlight">
                <div className="dashboard-kpi-top">
                  <span>
                    EST. OPPORTUNITY
                  </span>

                  <small>04</small>
                </div>

                <strong>
                  {formatMoney(
                    analytics.estimatedRecovery
                  )}
                </strong>

                <p>
                  Rule-based recovery
                  estimate
                </p>
              </article>

            </section>

            <section className="dashboard-workspace-grid">

              <article className="dashboard-insight-card">

                <div className="dashboard-card-header">
                  <div>
                    <span className="dashboard-section-label">
                      VORIXO INSIGHT
                    </span>

                    <h2>
                      Your inventory has
                      opportunities.
                    </h2>
                  </div>

                  <div className="dashboard-live-badge">
                    <span />
                    LIVE
                  </div>
                </div>

                <p className="dashboard-insight-text">
                  Vorixo currently identifies{" "}
                  <strong>
                    {analytics.slowCount}
                  </strong>{" "}
                  slow-moving products and{" "}
                  <strong>
                    {analytics.atRiskCount}
                  </strong>{" "}
                  at-risk products in your
                  inventory.
                </p>

                <div className="dashboard-ai-box">
                  <div>
                    <span>
                      AI RECOMMENDATIONS
                    </span>

                    <strong>
                      Turn inventory data
                      into actions.
                    </strong>

                    <p>
                      Analyze products and
                      get specific
                      recommendations for
                      recovering value.
                    </p>
                  </div>

                  <Link to="/recommendations">
                    Open recommendations
                    <span>→</span>
                  </Link>
                </div>

              </article>

              <article className="dashboard-health-card">

                <span className="dashboard-section-label">
                  INVENTORY HEALTH
                </span>

                <h2>
                  Product status
                </h2>

                <div className="health-item">
                  <div>
                    <span>Healthy</span>

                    <strong>
                      {
                        analytics.healthyPercentage
                      }
                      %
                    </strong>
                  </div>

                  <div className="health-track">
                    <span
                      className="health-good"
                      style={{
                        width: `${analytics.healthyPercentage}%`,
                      }}
                    />
                  </div>

                  <small>
                    {analytics.healthyCount}{" "}
                    products
                  </small>
                </div>

                <div className="health-item">
                  <div>
                    <span>
                      Slow Moving
                    </span>

                    <strong>
                      {
                        analytics.slowPercentage
                      }
                      %
                    </strong>
                  </div>

                  <div className="health-track">
                    <span
                      className="health-slow"
                      style={{
                        width: `${analytics.slowPercentage}%`,
                      }}
                    />
                  </div>

                  <small>
                    {analytics.slowCount}{" "}
                    products
                  </small>
                </div>

                <div className="health-item">
                  <div>
                    <span>At Risk</span>

                    <strong>
                      {
                        analytics.atRiskPercentage
                      }
                      %
                    </strong>
                  </div>

                  <div className="health-track">
                    <span
                      className="health-risk"
                      style={{
                        width: `${analytics.atRiskPercentage}%`,
                      }}
                    />
                  </div>

                  <small>
                    {analytics.atRiskCount}{" "}
                    products
                  </small>
                </div>

              </article>

            </section>

            {analytics.topOpportunity && (
              <section className="dashboard-opportunity">

                <div>
                  <span className="dashboard-section-label">
                    TOP OPPORTUNITY
                  </span>

                  <h2>
                    {
                      analytics
                        .topOpportunity
                        .product
                    }
                  </h2>

                  <p>
                    This product has{" "}
                    <strong>
                      {
                        analytics
                          .topOpportunity
                          .quantity
                      }
                    </strong>{" "}
                    units currently in
                    stock and is classified
                    as{" "}
                    <strong>
                      {
                        analytics
                          .topOpportunity
                          .status
                      }
                    </strong>
                    .
                  </p>
                </div>

                <div className="dashboard-opportunity-right">

                  <span>
                    ESTIMATED OPPORTUNITY
                  </span>

                  <strong>
                    {formatMoney(
                      analytics
                        .topOpportunity
                        .opportunity
                    )}
                  </strong>

                  <Link to="/recommendations">
                    Analyze product →
                  </Link>

                </div>

              </section>
            )}
          </>
        )}

      </main>
    </div>
  );
}

export default DashboardPage;