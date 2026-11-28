import { Link } from "react-router-dom";
import demoInventory from "../data/demoInventory";
import { demoRecommendations } from "../data/demoRecommendations";
import { recommendationKey } from "../data/recommendationStatus";
import DashboardPreview from "../components/DashboardPreview";
import { DemoStoreBenchmark } from "../components/StoreBenchmark";
import { scoreAgainstAverage } from "../data/storeBenchmarks";
import DemoWorkspace from "./DemoWorkspace";
import { getDemoSales } from "../data/salesSeries";

const demoSalesDays = getDemoSales();

function money(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function DemoDashboard() {
  const sold = demoInventory.reduce((total, item) => total + item.unitsSold, 0);
  const inStock = demoInventory.reduce((total, item) => total + item.quantity, 0);
  const sellThrough = sold / (sold + inStock);
  const sampleAverage = 0.24;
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

  const estimateRecovery = (item) => item.quantity * item.price * 0.6;
  const estimatedOpportunity = [
    ...atRisk,
    ...slowMoving,
  ].reduce(
    (total, item) => total + estimateRecovery(item),
    0
  );

  const percentage = (amount) =>
    Math.round(
      (amount / demoInventory.length) * 100
    );

  const topProducts = [...demoInventory]
    .sort((first, second) => second.unitsSold - first.unitsSold)
    .slice(0, 5);

  const healthGroups = [
    { label: "Healthy", count: healthy.length, tone: "healthy" },
    { label: "Slow Moving", count: slowMoving.length, tone: "slow" },
    { label: "At Risk", count: atRisk.length, tone: "risk" },
  ];

  const metrics = [
    { label: "Estimated opportunity", value: money(estimatedOpportunity), note: "Illustrative recovery estimate", to: "/demo/recommendations" },
    { label: "Products needing attention", value: needsAttention, note: `${atRisk.length} at risk · ${slowMoving.length} slow-moving`, to: "/demo/inventory?status=Needs+attention" },
    { label: "Total inventory", value: inStock, note: `${money(inventoryCost)} cost · ${money(retailValue)} retail value`, to: "/demo/inventory" },
  ];
  const rows = demoRecommendations.slice(0, 3).map((item) => ({
    name: item.product,
    activity: item.unitsSold,
    action: item.action,
    recovery: money(estimateRecovery(item)),
    productTo: `/demo/inventory?product=${item.id}`,
    actionTo: `/demo/recommendations?focus=${encodeURIComponent(recommendationKey(item))}`,
  }));

  return (
    <DemoWorkspace page="Overview" dashboard={(
      <DashboardPreview stats={metrics} rows={rows} salesDays={demoSalesDays} sampleSales activityLabel="Units sold"
        tableTitle="Top products to review"
        reportLabel="View all recommendations" reportTo="/demo/recommendations" />
    )}>
      <header className="demo-header">
        <div>
          <h1>Inventory overview</h1>
          <p>Track stock value, spot at-risk products, and decide what to review first.</p>
        </div>
        <Link to="/demo/inventory" className="demo-button demo-button-primary">
          Explore inventory <span aria-hidden="true">→</span>
        </Link>
      </header>

      <DemoStoreBenchmark report={{
        demo: true,
        sellThrough: Math.round(sellThrough * 1000) / 10,
        average: sampleAverage * 100,
        score: scoreAgainstAverage(sellThrough, sampleAverage),
      }} />

      <div className="demo-dashboard-grid">
        <section className="demo-panel demo-insight">
          <h2>Where to focus</h2>
          <p>{needsAttention} of {demoInventory.length} products are slow-moving or at risk.</p>
          <div className="demo-insight-action">
            <div>
              <span>Start with at-risk stock</span>
              <small>Review markdowns and bundles for inventory with low sales.</small>
            </div>
            <Link to="/demo/recommendations" className="demo-button">View actions <span aria-hidden="true">→</span></Link>
          </div>
        </section>

        <section className="demo-panel">
          <div className="demo-panel-heading">
            <h2>Inventory health</h2>
            <span>{demoInventory.length} products</span>
          </div>
          <div className="demo-health-track" aria-hidden="true">
            {healthGroups.map(({ label, count, tone }) => (
              <span key={label} className={tone} style={{ flexGrow: count }} />
            ))}
          </div>
          <ul className="demo-health-legend">
            {healthGroups.map(({ label, count, tone }) => (
              <li key={label}>
                <Link to={"/demo/inventory?" + new URLSearchParams({ status: label })}><i className={tone} aria-hidden="true" />{label}</Link>
                <strong>{count} <small>· {percentage(count)}%</small></strong>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="demo-panel" aria-labelledby="demo-top-products">
        <div className="demo-section-heading">
          <h2 id="demo-top-products">Top 5 products</h2>
          <p>Ranked by units sold in the sample inventory.</p>
        </div>
        <ol className="demo-top-products">
          {topProducts.map((item) => (
            <li key={item.id}>
              <Link to={`/demo/inventory?product=${item.id}`}>{item.product}</Link>
              <span><strong>{item.unitsSold}</strong> sold</span>
            </li>
          ))}
        </ol>
      </section>
    </DemoWorkspace>
  );
}

export default DemoDashboard;
