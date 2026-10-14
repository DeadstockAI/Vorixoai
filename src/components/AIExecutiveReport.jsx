function AIExecutiveReport({ analysis }) {
  if (!analysis) {
    return (
      <div
        style={{
          background: "white",
          borderRadius: "24px",
          padding: "35px",
          boxShadow: "0 15px 45px rgba(0,0,0,.08)",
          marginTop: "30px",
        }}
      >
        <h2>🤖 AI Executive Report</h2>

        <p style={{ color: "#6b7280" }}>
          Upload your inventory to generate an AI executive report.
        </p>
      </div>
    );
  }

  return (
    <div
      style={{
        background: "white",
        borderRadius: "24px",
        padding: "35px",
        boxShadow: "0 15px 45px rgba(0,0,0,.08)",
        marginTop: "30px",
      }}
    >
      <h2>🤖 AI Executive Report</h2>

      <p>
        Your inventory currently has approximately{" "}
        <strong>${analysis.recoverableCash.toLocaleString()}</strong> tied up in
        slow-moving inventory.
      </p>

      <ul style={{ marginTop: "20px", lineHeight: "2" }}>
        <li>
          📦 <strong>{analysis.deadStock}</strong> products are considered dead
          stock.
        </li>

        <li>
          📉 <strong>{analysis.slowMovers}</strong> products are selling slowly.
        </li>

        <li>
          💰 Estimated recoverable cash:{" "}
          <strong>${analysis.recoverableCash.toLocaleString()}</strong>.
        </li>

        <li>
          ❤️ Inventory health score:{" "}
          <strong>{analysis.inventoryHealth}%</strong>.
        </li>

        <li>
          🤖 Recommendation: Discount your slowest products first, bundle
          complementary items, and reorder only fast-selling inventory.
        </li>
      </ul>
    </div>
  );
}

export default AIExecutiveReport;