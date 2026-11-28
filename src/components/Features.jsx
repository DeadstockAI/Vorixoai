import "./Features.css";

function Features() {
  return (
    <section className="features" id="features">
      <div className="features-header">
        <span className="features-tag">
          WHY VORIXO AI
        </span>

        <h2>
          Everything You Need To Recover
          <span> Lost Inventory Profit</span>
        </h2>

        <p>
          Powerful AI tools that analyze your inventory,
          identify slow-moving products, and recommend actions
          that can help recover more cash.
        </p>
      </div>

      <div className="feature-grid">
        <div className="feature-card">
          <div className="icon">🤖</div>

          <h3>AI Analysis</h3>

          <p>
            Identify dead stock, slow-moving products,
            and inventory tying up your cash.
          </p>
        </div>

        <div className="feature-card">
          <div className="icon">📈</div>

          <h3>Inventory Health</h3>

          <p>
            See which products are selling, moving slowly, or tying up cash.
          </p>
        </div>

        <div className="feature-card">
          <div className="icon">🛒</div>

          <h3>Import Your Inventory</h3>

          <p>
            Upload a CSV or use a configured Shopify or standalone store connection.
          </p>
        </div>

        <div className="feature-card">
          <div className="icon">💰</div>

          <h3>Recover Profit</h3>

          <p>
            Get recommendations for discounting,
            bundling, restocking, and moving inventory.
          </p>
        </div>
      </div>
    </section>
  );
}

export default Features;
