import Navbar from "../components/Navbar";
import Upload from "../components/Upload";
import ExecutiveSummary from "../components/ExecutiveSummary";
import RecommendationsTable from "../components/RecommendationsTable";
import AIExecutiveReport from "../components/AIExecutiveReport";

import { useInventory } from "../data/InventoryState";

function DashboardPage() {
  const { analysis } = useInventory();

  return (
    <>
      <Navbar />

      <div
        style={{
          background: "var(--vorixo-purple-surface)",
          minHeight: "100vh",
          padding: "40px",
        }}
      >
        <div
          style={{
            maxWidth: "1400px",
            margin: "0 auto",
          }}
        >
          <h1
            style={{
              fontSize: "42px",
              fontWeight: "800",
              color: "#111827",
              marginBottom: "10px",
            }}
          >
            🤖 AI Executive Briefing
          </h1>

          <p
            style={{
              color: "#6b7280",
              fontSize: "18px",
              marginBottom: "40px",
            }}
          >
            Upload your inventory and let AI generate executive-level recommendations.
          </p>

          {/* KPI Cards */}

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4,1fr)",
              gap: "20px",
              marginBottom: "35px",
            }}
          >
            <Card
              title="Recoverable Cash"
              value={
                analysis
                  ? `$${analysis.recoverableCash.toLocaleString()}`
                  : "$0"
              }
              color="var(--vorixo-purple)"
            />

            <Card
              title="Dead Stock"
              value={analysis ? analysis.deadStock : 0}
              color="#ef4444"
            />

            <Card
              title="Inventory Health"
              value={
                analysis
                  ? `${analysis.inventoryHealth}%`
                  : "100%"
              }
              color="#22c55e"
            />

            <Card
              title="Slow Movers"
              value={analysis ? analysis.slowMovers : 0}
              color="#3b82f6"
            />
          </div>

          <ExecutiveSummary analysis={analysis} />

          <div
            style={{
              background: "white",
              borderRadius: "24px",
              padding: "35px",
              boxShadow: "0 15px 45px rgba(0,0,0,.08)",
              marginTop: "30px",
            }}
          >
            <h2 style={{ marginBottom: "25px" }}>
              📂 Upload Inventory
            </h2>

            <Upload />
          </div>

          {/* NEW AI REPORT */}

          <AIExecutiveReport analysis={analysis} />

          <RecommendationsTable />

        </div>
      </div>
    </>
  );
}

function Card({ title, value, color }) {
  return (
    <div
      style={{
        background: "white",
        borderRadius: "20px",
        padding: "28px",
        boxShadow: "0 10px 35px rgba(0,0,0,.06)",
      }}
    >
      <p
        style={{
          color: "#6b7280",
          marginBottom: "15px",
          fontWeight: "600",
        }}
      >
        {title}
      </p>

      <h2
        style={{
          color,
          fontSize: "40px",
          fontWeight: "800",
          margin: 0,
        }}
      >
        {value}
      </h2>
    </div>
  );
}

export default DashboardPage;
