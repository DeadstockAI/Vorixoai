import { useState } from "react";

import {
  Link,
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import { registerUser } from "../services/auth";
import "./Signup.css";

const plans = {
  trial: {
    name: "Free Trial",
    price: "$0",
    period: "30 days",
    description:
      "Explore Vorixo with your own inventory.",
  },

  pro: {
    name: "Pro",
    price: "$20",
    period: "per month",
    description:
      "For growing businesses managing inventory.",
  },

  "pro-plus": {
    name: "Pro Plus",
    price: "$50",
    period: "per month",
    description:
      "Advanced inventory tools for larger businesses.",
  },

  business: {
    name: "Business",
    price: "$150",
    period: "per month",
    description:
      "Advanced controls for larger operations.",
  },
};

function Signup() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const selectedPlan =
    searchParams.get("plan");

  const plan = plans[selectedPlan];

  const [name, setName] = useState("");
  const [company, setCompany] =
    useState("");
  const [email, setEmail] =
    useState("");
  const [password, setPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  async function handleSignup(e) {
    e.preventDefault();

    if (loading) return;

    setError("");

    try {
      setLoading(true);

      await registerUser(
        name.trim(),
        company.trim(),
        email.trim(),
        password,
        selectedPlan
      );

      navigate("/dashboard");
    } catch (err) {
      console.error(err);

      if (
        err.code ===
        "auth/email-already-in-use"
      ) {
        setError(
          "An account already exists with this email."
        );
      } else if (
        err.code ===
        "auth/weak-password"
      ) {
        setError(
          "Please choose a stronger password."
        );
      } else if (
        err.code ===
        "auth/invalid-email"
      ) {
        setError(
          "Please enter a valid email address."
        );
      } else if (
        err.code ===
        "auth/network-request-failed"
      ) {
        setError(
          "We couldn't reach Vorixo. Check your internet connection and try again."
        );
      } else {
        setError(
          err.message ||
            "We couldn't create your account."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  if (!plan) {
    return (
      <div className="onboarding-page">
        <header className="onboarding-nav">
          <Link
            to="/"
            className="onboarding-logo"
          >
            <span>Vori</span>
            <strong>x</strong>
            <span>o</span>
            <strong>AI</strong>
          </Link>

          <Link
            to="/login"
            className="onboarding-login"
          >
            Log in
          </Link>
        </header>

        <main className="invalid-plan">
          <div className="invalid-plan-card">
            <span className="step-label">
              PLAN REQUIRED
            </span>

            <h1>
              Choose your plan first.
            </h1>

            <p>
              Select the Vorixo plan that
              fits your business before
              creating your account.
            </p>

            <Link
              to="/#pricing"
              className="primary-onboarding-button"
            >
              View pricing
              <span>→</span>
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="onboarding-page">
      <header className="onboarding-nav">
        <Link
          to="/"
          className="onboarding-logo"
        >
          <span>Vori</span>
          <strong>x</strong>
          <span>o</span>
          <strong>AI</strong>
        </Link>

        <div className="onboarding-nav-right">
          <span>
            Already have an account?
          </span>

          <Link
            to="/login"
            className="onboarding-login"
          >
            Log in
          </Link>
        </div>
      </header>

      <main className="signup-layout">
        <section className="signup-main">
          <div className="signup-form-wrap">
            <span className="step-label">
              ACCOUNT SETUP
            </span>

            <h1>
              Set up your workspace.
            </h1>

            <p className="signup-intro">
              Create your account to get
              started with Vorixo.
            </p>

            {error && (
              <div
                className="signup-error"
                role="alert"
              >
                {error}
              </div>
            )}

            <form
              className="signup-form"
              onSubmit={handleSignup}
            >
              <div className="signup-field-row">
                <div className="signup-field">
                  <label htmlFor="name">
                    Your name
                  </label>

                  <input
                    id="name"
                    type="text"
                    placeholder="John Smith"
                    value={name}
                    onChange={(e) =>
                      setName(
                        e.target.value
                      )
                    }
                    autoComplete="name"
                    disabled={loading}
                    required
                  />
                </div>

                <div className="signup-field">
                  <label htmlFor="company">
                    Company
                  </label>

                  <input
                    id="company"
                    type="text"
                    placeholder="Acme Inc."
                    value={company}
                    onChange={(e) =>
                      setCompany(
                        e.target.value
                      )
                    }
                    autoComplete="organization"
                    disabled={loading}
                    required
                  />
                </div>
              </div>

              <div className="signup-field">
                <label htmlFor="email">
                  Work email
                </label>

                <input
                  id="email"
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) =>
                    setEmail(
                      e.target.value
                    )
                  }
                  autoComplete="email"
                  disabled={loading}
                  required
                />
              </div>

              <div className="signup-field">
                <label htmlFor="password">
                  Password
                </label>

                <input
                  id="password"
                  type="password"
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) =>
                    setPassword(
                      e.target.value
                    )
                  }
                  autoComplete="new-password"
                  minLength="6"
                  disabled={loading}
                  required
                />

                <span className="field-help">
                  Use at least 6 characters.
                </span>
              </div>

              <button
                className="create-account-button"
                type="submit"
                disabled={loading}
              >
                <span>
                  {loading
                    ? "Creating workspace..."
                    : selectedPlan ===
                      "trial"
                    ? "Start free trial"
                    : "Join beta"}
                </span>

                {!loading && (
                  <span>→</span>
                )}
              </button>
            </form>

            <p className="signup-terms">
              By continuing, you agree to
              the Vorixo{" "}
              <Link to="/terms">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link to="/privacy">
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </section>

        <aside className="signup-summary">
          <div className="summary-inner">
            <span className="summary-label">
              YOUR PLAN
            </span>

            <div className="summary-title-row">
              <h2>{plan.name}</h2>

              <Link to="/#pricing">
                Change
              </Link>
            </div>

            <div className="summary-price">
              <strong>{plan.price}</strong>
              <span>{plan.period}</span>
            </div>

            <p>
              {plan.description}
            </p>

            <div className="summary-divider" />

            {selectedPlan === "trial" ? (
              <div className="summary-message">
                <strong>
                  No payment required.
                </strong>

                <span>
                  Your 30-day trial begins
                  when your account is
                  created.
                </span>
              </div>
            ) : (
              <div className="summary-message">
                <strong>
                  Beta access — no charge
                  from this screen.
                </strong>

                <span>
                  Paid billing is not active
                  yet. Creating this account
                  will not charge you.
                </span>
              </div>
            )}

            <div className="security-note">
              <span className="security-icon">
                ✓
              </span>

              <div>
                <strong>
                  Secure account setup
                </strong>

                <p>
                  Your account is protected
                  through Firebase
                  Authentication.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}

export default Signup;