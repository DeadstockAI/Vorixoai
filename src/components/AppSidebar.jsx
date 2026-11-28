import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { hasDemandForecast } from "../data/growthTools";
import { workspaceRequest } from "../services/workspace";
import { logoutUser } from "../services/auth";
import "./AppSidebar.css";

function AppSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const [plan, setPlan] = useState(null);

  useEffect(() => {
    let active = true;
    workspaceRequest("billing", { action: "status" })
      .then(({ plan }) => { if (active) setPlan(plan); })
      .catch(() => {});
    return () => { active = false; };
  }, [location.pathname]);

  function isActive(path) {
    return location.pathname === path;
  }

  function closeMenu() {
    setMobileOpen(false);
  }

  async function handleLogout() {
    try {
      await logoutUser();
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  return (
    <>
      <header className="mobile-app-header">
        <Link to="/dashboard" className="mobile-app-brand">
          <span>Vori</span>
          <strong>x</strong>
          <span>o</span>
          <strong>AI</strong>
        </Link>

        <button
          type="button"
          className="mobile-menu-button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation"
        >
          <span />
          <span />
          <span />
        </button>
      </header>

      {mobileOpen && (
        <button
          type="button"
          className="sidebar-overlay"
          onClick={closeMenu}
          aria-label="Close navigation"
        />
      )}

      <aside className={`app-sidebar ${mobileOpen ? "mobile-open" : ""}`}>
        <div>
          <div className="sidebar-top-row">
            <Link
              to="/dashboard"
              className="app-sidebar-brand"
              onClick={closeMenu}
            >
              <span>Vori</span>
              <strong>x</strong>
              <span>o</span>
              <strong>AI</strong>
            </Link>

            <button
              type="button"
              className="sidebar-close"
              onClick={closeMenu}
              aria-label="Close navigation"
            >
              ×
            </button>
          </div>

          <div className="app-sidebar-workspace">
            <span>WORKSPACE</span>
            <strong>Inventory Intelligence</strong>
          </div>

          <nav className="app-sidebar-nav">
            <Link
              to="/dashboard"
              onClick={closeMenu}
              className={isActive("/dashboard") ? "active" : ""}
            >
              <span className="sidebar-number">01</span>
              <div>
                <strong>Overview</strong>
                <small>Business summary</small>
              </div>
            </Link>

            <Link
              to="/inventory"
              onClick={closeMenu}
              className={isActive("/inventory") ? "active" : ""}
            >
              <span className="sidebar-number">02</span>
              <div>
                <strong>Inventory</strong>
                <small>Products & stock</small>
              </div>
            </Link>

            <Link
              to="/recommendations"
              onClick={closeMenu}
              className={isActive("/recommendations") ? "active" : ""}
            >
              <span className="sidebar-number">03</span>
              <div>
                <strong>Recommendations</strong>
                <small>AI opportunities</small>
              </div>
            </Link>

            {hasDemandForecast(plan) && (
              <Link to="/forecast" onClick={closeMenu} className={isActive("/forecast") ? "active" : ""}>
                <div><strong>Demand Forecast</strong><small>Projected unit sales</small></div>
              </Link>
            )}
            {plan === "business" && (
              <Link to="/marketing" onClick={closeMenu} className={isActive("/marketing") ? "active" : ""}>
                <div><strong>Marketing</strong><small>Campaign drafts</small></div>
              </Link>
            )}

            <Link
              to="/connect-store"
              onClick={closeMenu}
              className={isActive("/connect-store") || isActive("/upload") ? "active" : ""}
            >
              <span className="sidebar-number">04</span>
              <div>
                <strong>Connect store</strong>
                <small>Sync or import inventory</small>
              </div>
            </Link>

            <Link
              to="/settings"
              onClick={closeMenu}
              className={isActive("/settings") ? "active" : ""}
            >
              <span className="sidebar-number">05</span>
              <div>
                <strong>Settings</strong>
                <small>Account & workspace</small>
              </div>
            </Link>
          </nav>
        </div>

        <div className="app-sidebar-bottom">
          <div className="app-sidebar-status">
            <span className="status-dot" />

            <div>
              <strong>Workspace connected</strong>
              <small>Vorixo systems ready</small>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="app-sidebar-logout"
          >
            <span>Log out</span>
            <strong>→</strong>
          </button>
        </div>
      </aside>
    </>
  );
}

export default AppSidebar;
