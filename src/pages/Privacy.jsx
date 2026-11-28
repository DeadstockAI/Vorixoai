import { Link } from "react-router-dom";
import "./Legal.css";

function Privacy() {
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
          <h1>Privacy Policy</h1>
          <p>Last updated: October 10, 2026</p>
        </div>

        <div className="legal-content">
          <section>
            <h2>1. Information We Collect</h2>
            <p>
              When you use Vorixo, we may collect information you provide,
              such as your name, email address, company information, account
              information, and inventory data.
            </p>
          </section>

          <section>
            <h2>2. Inventory Information</h2>
            <p>
              Vorixo processes inventory information you upload so that the
              service can calculate inventory metrics and provide analysis
              and recommendations.
            </p>
          </section>

          <section>
            <h2>3. How We Use Information</h2>
            <p>
              Information may be used to operate Vorixo, authenticate users,
              provide requested features, analyze inventory, maintain
              security, troubleshoot problems, and improve the service.
            </p>
          </section>

          <section>
            <h2>4. Service Providers</h2>
            <p>
              Vorixo may rely on third-party infrastructure and technology
              providers to operate parts of the service, such as hosting,
              authentication, databases, payment processing, and artificial
              intelligence services.
            </p>
          </section>

          <section>
            <h2>5. AI Processing</h2>
            <p>
              When AI-powered features are used, relevant information may be
              processed by an AI service provider in order to generate the
              requested analysis or recommendation.
            </p>
            <p>When you opt in to store benchmarking, Vorixo uses your store’s overall sell-through rate to calculate group averages. Your individual product records and store name are not shown to peer stores.</p>
          </section>

          <section>
            <h2>6. Security</h2>
            <p>
              We use reasonable technical measures designed to protect
              information handled by Vorixo. No internet-based service can
              guarantee absolute security.
            </p>
          </section>

          <section>
            <h2>7. Data Retention</h2>
            <p>
              Information may be retained for as long as reasonably
              necessary to operate the service, meet legal obligations,
              resolve disputes, and maintain security.
            </p>
          </section>

          <section>
            <h2>8. Changes to This Policy</h2>
            <p>
              This Privacy Policy may be updated as Vorixo changes. The
              latest version will be posted on this page with its updated
              date.
            </p>
          </section>

          <section>
            <h2>9. Contact</h2>
            <p>
              If you have questions about privacy at Vorixo, use our contact
              page.
            </p>
            <p>Signed-in workspace owners can revoke store connections and submit a data deletion request from workspace settings.</p>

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

export default Privacy;
