import { Link } from "react-router-dom";
import "./NotFound.css";

function NotFound() {
  return (
    <div className="not-found-page">
      <header className="not-found-nav">
        <Link
          to="/"
          className="not-found-logo"
        >
          <span>Vori</span>
          <strong>x</strong>
          <span>o</span>
          <strong>AI</strong>
        </Link>

        <Link
          to="/"
          className="not-found-nav-link"
        >
          Back to website
        </Link>
      </header>

      <main className="not-found-main">
        <div className="not-found-content">
          <span className="not-found-code">
            ERROR 404
          </span>

          <div className="not-found-number">
            <span>4</span>
            <strong>0</strong>
            <span>4</span>
          </div>

          <h1>
            We couldn't find that page.
          </h1>

          <p>
            The page may have moved, the
            link may be outdated, or the
            address may have been entered
            incorrectly.
          </p>

          <div className="not-found-actions">
            <Link
              to="/"
              className="not-found-primary"
            >
              Go to homepage
              <span>→</span>
            </Link>

            <Link
              to="/demo"
              className="not-found-secondary"
            >
              Explore demo
            </Link>

            <Link
              to="/contact"
              className="not-found-secondary"
            >
              Contact
            </Link>
          </div>
        </div>

        <div className="not-found-visual">
          <div className="not-found-orbit orbit-one" />
          <div className="not-found-orbit orbit-two" />

          <div className="not-found-center">
            <span>V</span>
            <strong>x</strong>
          </div>
        </div>
      </main>
    </div>
  );
}

export default NotFound;