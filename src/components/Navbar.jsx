import { Link, NavLink } from "react-router-dom";
import "./Navbar.css";

function Navbar() {
  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="logo">
          <span>Vori</span>
          <strong>x</strong>
          <span>o</span>
          <strong>AI</strong>
        </Link>

        <div className="nav-links">
          <a href="/#features">Product</a>
          <a href="/#pricing">Pricing</a>
          <NavLink to="/demo">Demo</NavLink>
          <NavLink to="/contact">Contact</NavLink>
        </div>

        <div className="nav-actions">
          <NavLink
            to="/login"
            className="navbar-login"
          >
            Log in
          </NavLink>

          <a
            href="/#pricing"
            className="navbar-start"
          >
            Get started
            <span>→</span>
          </a>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
