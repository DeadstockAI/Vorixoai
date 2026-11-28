import { Link } from "react-router-dom";
import { plans } from "../data/plans";
import { planLimits } from "../data/planLimits";
import "./Pricing.css";

const features = [
  "Product catalog and CSV inventory upload",
  "Inventory health and executive dashboard with daily sales lookup",
  "Store score compared with similar stores",
  "AI recommendations with step-by-step instructions",
  "Ask Vorixo with saved conversation history",
];

const previews = {
  pro: "Single-store Shopify sync (development setup)",
  "pro-plus": "Demo markdown actions",
  business: "Twice-daily automated scans and discount proposals for approval (connected workspace setup required)",
};

function Pricing() {
  return (
    <section className="pricing" id="pricing">
      <div className="pricing-header">
        <span className="pricing-tag">PRICING</span>
        <h2>Simple pricing for<span> every business.</span></h2>
        <p>An AI scan reviews your inventory in one run and suggests what to do about slow-selling or at-risk products. Monthly scan limits reset on the first day of each UTC month.</p>
      </div>

      <div className="pricing-grid">
        {Object.entries(plans).map(([id, plan]) => {
          const trial = id === "trial";
          const limits = planLimits[id];
          const period = trial ? "during the trial" : "per month";
          const included = id === "pro-plus" ? "Everything in Pro, plus" : id === "business" ? "Everything in Pro Plus, plus" : null;
          const items = [
            ...(included ? [included] : []),
            `${limits.scans} AI scans ${period}`,
            `${limits.questions} AI questions ${period}`,
            `Up to ${limits.productsPerScan} products per scan`,
            `Up to ${limits.recommendations} recommendations per scan`,
            ...(!included ? features : []),
            ...(id === "pro-plus" ? ["Demand forecasting", "Scan history and discount controls"] : []),
            ...(id === "business" ? ["Marketing planner for Google Ads, email, and social campaigns"] : []),
          ];

          return (
            <div key={id} className={id === "pro" ? "pricing-card popular" : "pricing-card"}>
              {id === "pro" && <div className="badge">MOST POPULAR</div>}
              <div>
                <h3>{plan.name}</h3>
                <div className="pricing-price">
                  <strong>{plan.price}</strong>
                  <span>{trial ? "for 30 days" : "/ month"}</span>
                </div>
                <p className="plan-description">{plan.description}</p>
                <div className="pricing-divider" />
                <ul>{items.map((feature) => <li key={feature}><span aria-hidden="true">✓</span>{feature}</li>)}</ul>
                {previews[id] && <p className="pricing-preview">{previews[id]}</p>}
              </div>
              <Link to={`/signup?plan=${id}`} className="pricing-button">
                {trial ? "Start Free Trial" : "Get Started"} <span aria-hidden="true">→</span>
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default Pricing;
