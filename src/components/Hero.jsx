import "./Hero.css";
import DashboardPreview from "./DashboardPreview";
import Navbar from "./Navbar";
import Features from "./Features";
import Pricing from "./Pricing";
import { useNavigate } from "react-router-dom";

function Hero() {
  const navigate = useNavigate();

  function goToPricing() {
    const pricingSection = document.getElementById("pricing");

    if (pricingSection) {
      pricingSection.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }

  return (
    <>
      <Navbar />

      <section className="hero" id="home">

        <div className="hero-left">

          <span className="hero-badge">
            🚀 AI Powered Inventory Optimization
          </span>

          <h1 className="hero-title">
            Stop Losing Money on
            <br />
            <span>Unsold Inventory</span>
          </h1>

          <p className="hero-text">
            Vorixo AI analyzes your inventory using artificial intelligence,
            identifies slow-moving products, estimates trapped cash, and tells
            you exactly how to recover more profit.
          </p>

          <div className="hero-buttons">

            <button
              className="hero-button"
              onClick={goToPricing}
            >
              Start Free Trial
            </button>

            <button
              className="hero-secondary"
              onClick={() => navigate("/demo")}
            >
              Watch Demo
            </button>

          </div>

          <div className="hero-features">

            <div>✔ No Credit Card Required</div>

            <div>✔ AI Recommendations</div>

            <div>✔ Cancel Anytime</div>

          </div>

        </div>

        <div className="hero-right">
          <DashboardPreview />
        </div>

      </section>

      <section id="features">
        <Features />
      </section>

      <section id="pricing">
        <Pricing />
      </section>
    </>
  );
}

export default Hero;