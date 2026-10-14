import {
  useEffect,
  useState,
} from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  onAuthStateChanged,
} from "firebase/auth";

import { auth } from "../firebase";
import { loginUser } from "../services/auth";

import "./Login.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        if (user) {
          navigate(
            "/dashboard",
            { replace: true }
          );
        }
      }
    );

    return unsubscribe;
  }, [navigate]);

  async function handleLogin(e) {
    e.preventDefault();

    if (loading) return;

    setError("");

    try {
      setLoading(true);

      await loginUser(
        email.trim(),
        password
      );

      navigate("/dashboard");
    } catch (err) {
      console.error(err);

      if (
        err.code === "auth/invalid-credential" ||
        err.code === "auth/wrong-password" ||
        err.code === "auth/user-not-found"
      ) {
        setError(
          "The email or password you entered is incorrect."
        );
      } else if (
        err.code === "auth/too-many-requests"
      ) {
        setError(
          "Too many login attempts. Please wait a little while and try again."
        );
      } else if (
        err.code === "auth/network-request-failed"
      ) {
        setError(
          "We couldn't reach Vorixo. Check your internet connection and try again."
        );
      } else {
        setError(
          "We couldn't log you in. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      <header className="login-nav">
        <Link
          to="/"
          className="login-logo"
        >
          <span>Vori</span>
          <strong>x</strong>
          <span>o</span>
          <strong>AI</strong>
        </Link>

        <div className="login-nav-right">
          <span>
            New to Vorixo?
          </span>

          <Link to="/#pricing">
            View plans
          </Link>
        </div>
      </header>

      <main className="login-main">
        <div className="login-card">
          <div className="login-heading">
            <span>
              WELCOME BACK
            </span>

            <h1>
              Log in to Vorixo.
            </h1>

            <p>
              Access your inventory,
              recommendations, and reports.
            </p>
          </div>

          {error && (
            <div
              className="login-error"
              role="alert"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleLogin}>
            <div className="login-field">
              <label htmlFor="email">
                Email
              </label>

              <input
                id="email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) =>
                  setEmail(e.target.value)
                }
                autoComplete="email"
                disabled={loading}
                required
              />
            </div>

            <div className="login-field">
              <div className="password-label">
                <label htmlFor="password">
                  Password
                </label>
              </div>

              <input
                id="password"
                type="password"
                placeholder="Your password"
                value={password}
                onChange={(e) =>
                  setPassword(e.target.value)
                }
                autoComplete="current-password"
                disabled={loading}
                required
              />
            </div>

            <button
              className="login-submit"
              type="submit"
              disabled={loading}
            >
              <span>
                {loading
                  ? "Logging in..."
                  : "Log in"}
              </span>

              {!loading && <span>→</span>}
            </button>
          </form>

          <div className="login-bottom">
            <span>
              Don't have an account?
            </span>

            <Link to="/#pricing">
              Choose a plan
            </Link>
          </div>

          <div className="login-bottom">
            <span>
              Just looking around?
            </span>

            <Link to="/demo">
              Explore the demo
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Login;