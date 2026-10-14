import "./ExecutiveAnalytics.css";

function ExecutiveAnalytics({ analysis }) {
  return (
    <div className="analytics-container">

      <h2>📊 Executive Analytics</h2>

      <div className="analytics-grid">

        <div className="analytics-card">
          <span>Inventory Health</span>
          <h1>
            {analysis ? analysis.inventoryHealth : 100}%
          </h1>
          <p>Overall inventory efficiency</p>
        </div>

        <div className="analytics-card">
          <span>Cash Recoverable</span>
          <h1>
            $
            {analysis
              ? analysis.recoverableCash.toLocaleString()
              : "0"}
          </h1>
          <p>Potential recovered capital</p>
        </div>

        <div className="analytics-card">
          <span>Dead Stock</span>
          <h1>{analysis ? analysis.deadStock : 0}</h1>
          <p>Products requiring action</p>
        </div>

        <div className="analytics-card">
          <span>Slow Movers</span>
          <h1>{analysis ? analysis.slowMovers : 0}</h1>
          <p>Monitor closely</p>
        </div>

      </div>

    </div>
  );
}

export default ExecutiveAnalytics;