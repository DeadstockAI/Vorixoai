function ExecutiveSummary({ analysis }) {
  if (!analysis) return null;

  return (
    <div
      style={{
        background: "white",
        padding: "30px",
        borderRadius: "20px",
        marginBottom: "30px",
        boxShadow: "0 15px 40px rgba(0,0,0,.08)"
      }}
    >
      <h2>🤖 AI Executive Briefing</h2>

      <p>
        We analyzed{" "}
        <strong>{analysis.totalProducts}</strong> products.
      </p>

      <ul
        style={{
          lineHeight: "2",
          marginTop: "20px"
        }}
      >
        <li>
          💰 Recoverable Cash:
          <strong>
            {" "}
            ${analysis.recoverableCash.toLocaleString()}
          </strong>
        </li>

        <li>
          📦 Dead Stock:
          <strong> {analysis.deadStock}</strong>
        </li>

        <li>
          📈 Slow Movers:
          <strong> {analysis.slowMovers}</strong>
        </li>

        <li>
          ❤️ Inventory Health:
          <strong> {analysis.inventoryHealth}%</strong>
        </li>

      </ul>
    </div>
  );
}

export default ExecutiveSummary;