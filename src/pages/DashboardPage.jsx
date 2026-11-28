import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { Link } from "react-router-dom";

import {
  doc,
  getDoc,
} from "firebase/firestore";

import {
  auth,
  db,
} from "../firebase";

import { useLiveInventory } from "../services/liveInventory";

import AppSidebar from "../components/AppSidebar";
import PlanStrip from "../components/PlanStrip";
import BusinessScanStatus from "../components/BusinessScanStatus";
import StoreBenchmark from "../components/StoreBenchmark";
import WorkspaceConversation from "../components/WorkspaceConversation";
import { NextRecommendation } from "../components/RecommendationWorkflow";
import DashboardPreview from "../components/DashboardPreview";
import { useSalesHistory } from "../services/salesHistory";
import { recommendationKey } from "../data/recommendationStatus";
import { useRecommendationQueue } from "../services/recommendationQueue";
import { DiscountControls, ScanCounter } from "../components/WorkspaceScanTools";
import "./DashboardPage.css";

function formatMoney(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function DashboardPage() {
  const { queue } = useRecommendationQueue();
  const { user, inventory, loading, error, syncMessage } = useLiveInventory({ refreshStore: true });
  const [profile, setProfile] = useState(null);
  const uid = user?.uid;
  const salesDays = useSalesHistory(uid);
  const userData = profile?.uid === uid ? profile?.data : null;

  useEffect(() => {
    if (!uid) return;
    let active = true;
    getDoc(doc(db, "users", uid))
      .then((snapshot) => { if (active) setProfile({ uid, data: snapshot.data() }); })
      .catch(() => {});
    return () => { active = false; };
  }, [uid]);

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

    const opportunities =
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
        );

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

      opportunities,
      topOpportunity: opportunities[0] ?? null,
    };
  }, [inventory]);

  const missingCosts = inventory.some((item) => item.cost == null && item.quantity > 0);
  const hasSales = inventory.some((item) => Number.isFinite(item.unitsSold));
  const stats = [
    { label: "Estimated opportunity", value: hasSales ? formatMoney(analytics.estimatedRecovery) : "—", note: hasSales ? "Rule-based recovery estimate" : "Sales data needed", to: "/recommendations" },
    { label: "Products needing attention", value: hasSales ? analytics.slowCount + analytics.atRiskCount : "—", note: hasSales ? `${analytics.atRiskCount} at risk · ${analytics.slowCount} slow-moving` : "Sales data needed", to: "/inventory?status=Needs+attention" },
    { label: "Total inventory", value: inventory.reduce((total, item) => total + item.quantity, 0), note: `${formatMoney(analytics.totalCost)} ${missingCosts ? "known cost" : "cost"} · ${formatMoney(analytics.totalRetailValue)} retail value`, to: "/inventory" },
  ];
  const actionsByProduct = new Map(queue?.recommendations.map((item) => [item.id, item]));
  const rows = analytics.opportunities.slice(0, 3).map((item) => {
    const action = actionsByProduct.get(item.id);
    return { name: item.product, activity: item.unitsSold ?? "Unavailable", action: action?.action ?? "Review stock",
      recovery: formatMoney(item.opportunity), productTo: `/inventory?product=${encodeURIComponent(item.id)}`,
      actionTo: action ? `/recommendations?focus=${encodeURIComponent(recommendationKey(action))}` : "/recommendations" };
  });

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
        <PlanStrip plan={userData?.plan} />
        <WorkspaceConversation overview name={displayName} />
        <div className="workspace-dashboard-placement">
          <DashboardPreview stats={stats} rows={rows} salesDays={salesDays} activityLabel="Units sold"
            tableTitle="Top products to review" reportLabel="View all recommendations" reportTo="/recommendations" />
        </div>
        {queue && <NextRecommendation recommendations={queue.recommendations} statuses={queue.statuses} to="/recommendations" />}
        {syncMessage && <p role="status">{syncMessage}</p>}
        <ScanCounter />
        <BusinessScanStatus />
        <DiscountControls />

        <header className="dashboard-header">
          <div>
            <span className="dashboard-eyebrow">
              EXECUTIVE OVERVIEW
            </span>

            <h1>
              Inventory overview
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
        <StoreBenchmark />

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
