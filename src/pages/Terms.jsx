import { Link } from "react-router-dom";
import "./Legal.css";

function Terms() {
  return (
    <div className="legal-page">
      <header className="legal-nav">
        <Link to="/" className="legal-logo">
          <span>Vori</span>
          <strong>x</strong>
          <span>o</span>
          <strong>AI</strong>
        </Link>

        <Link to="/" className="legal-home">
          Back to home
        </Link>
      </header>

      <main className="legal-container">
        <div className="legal-heading">
          <span>LEGAL</span>
          <h1>Terms of Service</h1>
          <p>Last updated: October 10, 2026</p>
        </div>

        <div className="legal-content">
          <section>
            <h2>1. About Vorixo AI</h2>
            <p>
              Vorixo AI provides inventory analysis tools designed to help
              businesses understand inventory performance, identify
              slow-moving products, and review potential inventory
              opportunities.
            </p>
          </section>

          <section>
            <h2>2. Using Vorixo</h2>
            <p>
              You are responsible for providing accurate information when
              using Vorixo and for keeping your account credentials secure.
              You may not misuse the service, interfere with its operation,
              attempt unauthorized access, or use Vorixo for unlawful
              purposes.
            </p>
          </section>

          <section>
            <h2>3. Inventory Data</h2>
            <p>
              You retain ownership of the inventory and business information
              you submit to Vorixo. You give Vorixo permission to process
              that information as necessary to provide the service.
            </p>
          </section>

          <section>
            <h2>4. AI Recommendations</h2>
            <p>
              Vorixo may use automated systems and artificial intelligence
              to generate analysis and recommendations. These outputs may be
              incomplete or inaccurate and should be reviewed before making
              business, pricing, purchasing, or financial decisions.
            </p>
          </section>

          <section>
            <h2>5. Accounts</h2>
            <p>
              You are responsible for activity that occurs through your
              account and for protecting your login information. Contact us
              if you believe your account has been accessed without
              permission.
            </p>
          </section>

          <section>
            <h2>6. Trials and Paid Plans</h2>
            <p>
              Vorixo may offer free trials and paid subscription plans.
              Pricing, included features, usage limits, renewal terms, and
              cancellation options will be shown when applicable.
            </p>
          </section>

          <section>
            <h2>7. Service Availability</h2>
            <p>
              We work to keep Vorixo available and reliable, but we do not
              guarantee that the service will always be uninterrupted,
              error-free, or available.
            </p>
          </section>

          <section>
            <h2>8. Changes to the Service</h2>
            <p>
              Vorixo may improve, modify, add, or remove features over time.
              These Terms may also be updated as the service develops.
            </p>
          </section>

          <section>
            <h2>9. Contact</h2>
            <p>
              Questions about these Terms can be sent through the Vorixo
              contact page.
            </p>

            <Link to="/contact" className="legal-link">
              Contact Vorixo →
            </Link>
          </section>
        </div>
      </main>

      <footer className="legal-footer">
        <span>© 2026 Vorixo AI</span>

        <div>
          <Link to="/terms">Terms</Link>
          <Link to="/privacy">Privacy</Link>
          <Link to="/contact">Contact</Link>
        </div>
      </footer>
    </div>
  );
}

export default Terms;