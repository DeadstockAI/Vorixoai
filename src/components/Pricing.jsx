import "./Pricing.css";
import { Link } from "react-router-dom";

function Pricing() {
  return (
    <section className="pricing" id="pricing">
      <div className="pricing-header">
        <span className="pricing-tag">
          PRICING
        </span>

        <h2>
          Simple pricing for
          <span> every business.</span>
        </h2>

        <p>
          Start with Vorixo, understand your
          inventory, and move to a paid plan
          when billing launches.
        </p>
      </div>

      <div className="pricing-grid">
        {/* FREE TRIAL */}
        <div className="pricing-card">
          <div>
            <h3>30 Day Trial</h3>

            <div className="pricing-price">
              <strong>$0</strong>
              <span>for 30 days</span>
            </div>

            <p className="plan-description">
              Explore Vorixo with your own inventory
              before choosing a paid plan.
            </p>

            <div className="pricing-divider" />

            <ul>
              <li>
                <span>✓</span>
                Up to 500 Products
              </li>

              <li>
                <span>✓</span>
                CSV Inventory Upload
              </li>

              <li>
                <span>✓</span>
                Inventory Health Analysis
              </li>

              <li>
                <span>✓</span>
                Executive Dashboard
              </li>
            </ul>
          </div>

          <Link
            to="/signup?plan=trial"
            className="pricing-button"
          >
            Start Free Trial
            <span>→</span>
          </Link>
        </div>

        {/* PRO */}
        <div className="pricing-card popular">
          <div className="badge">
            MOST POPULAR
          </div>

          <div>
            <h3>Pro</h3>

            <div className="pricing-price">
              <strong>$20</strong>
              <span>/ month</span>
            </div>

            <p className="plan-description">
              Built for growing businesses that
              want deeper inventory intelligence.
            </p>

            <div className="pricing-divider" />

            <ul>
              <li>
                <span>✓</span>
                Unlimited Products
              </li>

              <li>
                <span>✓</span>
                CSV Inventory Upload
              </li>

              <li>
                <span>✓</span>
                Inventory Health Analysis
              </li>

              <li>
                <span>✓</span>
                Executive Dashboard
              </li>

              <li>
                <span>✓</span>
                AI Recommendations Coming Soon
              </li>

              <li>
                <span>✓</span>
                Shopify Connection Coming Soon
              </li>
            </ul>
          </div>

          <Link
            to="/signup?plan=pro"
            className="pricing-button"
          >
            Join Beta
            <span>→</span>
          </Link>
        </div>

        {/* PRO PLUS */}
        <div className="pricing-card">
          <div>
            <h3>Pro Plus</h3>

            <div className="pricing-price">
              <strong>$50</strong>
              <span>/ month</span>
            </div>

            <p className="plan-description">
              Advanced tools planned for businesses
              managing larger inventories.
            </p>

            <div className="pricing-divider" />

            <ul>
              <li>
                <span>✓</span>
                Everything in Pro
              </li>

              <li>
                <span>✓</span>
                Advanced Analysis
              </li>

              <li>
                <span>✓</span>
                Inventory Opportunity Tracking
              </li>

              <li>
                <span>✓</span>
                Automated Sync Coming Soon
              </li>

              <li>
                <span>✓</span>
                Forecasting Coming Soon
              </li>

              <li>
                <span>✓</span>
                Reports Coming Soon
              </li>
            </ul>
          </div>

          <Link
            to="/signup?plan=pro-plus"
            className="pricing-button"
          >
            Join Beta
            <span>→</span>
          </Link>
        </div>

        {/* BUSINESS */}
        <div className="pricing-card">
          <div>
            <h3>Business</h3>

            <div className="pricing-price">
              <strong>$150</strong>
              <span>/ month</span>
            </div>

            <p className="plan-description">
              Built for larger operations that need
              more advanced inventory intelligence.
            </p>

            <div className="pricing-divider" />

            <ul>
              <li>
                <span>✓</span>
                Everything in Pro Plus
              </li>

              <li>
                <span>✓</span>
                Larger Inventory Workspaces
              </li>

              <li>
                <span>✓</span>
                Advanced Inventory Analysis
              </li>

              <li>
                <span>✓</span>
                Custom Reporting Coming Soon
              </li>

              <li>
                <span>✓</span>
                Advanced Integrations Coming Soon
              </li>

              <li>
                <span>✓</span>
                Priority Support
              </li>
            </ul>
          </div>

          <Link
            to="/signup?plan=business"
            className="pricing-button"
          >
            Join Beta
            <span>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}

export default Pricing;