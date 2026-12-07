import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useTheme } from "../context/ThemeContext";
import { Icon } from "./LibraryArtwork";
import "./Navbar.css";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { totalCount } = useCart();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="sl-nav">
      <div className="sl-nav-inner">
        <Link to="/home" className="sl-nav-brand">
          <span className="sl-nav-mark">
            <Icon name="book" className="sl-nav-icon" />
          </span>
          <span>
            <strong>smart</strong>library
          </span>
        </Link>

        <nav className="sl-nav-links" aria-label="Primary navigation">
          <NavLink to="/home" className="sl-nav-link">
            <Icon name="home" className="sl-nav-icon" />
            Home
          </NavLink>
          <NavLink to="/catalog" className="sl-nav-link">
            <Icon name="search" className="sl-nav-icon" />
            Catalog
          </NavLink>
          {user?.role === "librarian" && (
            <NavLink to="/books/new" className="sl-nav-link">
              <Icon name="plus" className="sl-nav-icon" />
              Add Book
            </NavLink>
          )}
          <NavLink to="/cart" className="sl-nav-link">
            <Icon name="cart" className="sl-nav-icon" />
            Basket
            {totalCount > 0 && <span className="sl-nav-badge">{totalCount}</span>}
          </NavLink>
          <NavLink to="/profile" className="sl-nav-link">
            <Icon name="user" className="sl-nav-icon" />
            Profile
          </NavLink>
        </nav>

        <div className="sl-nav-actions">
          <button
            type="button"
            className="sl-theme-toggle"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            title={isDark ? "Light mode" : "Dark mode"}
          >
            <Icon name={isDark ? "sun" : "moon"} className="sl-nav-icon" />
          </button>
          <span className="sl-nav-role">{user?.role || "student"}</span>
          <button type="button" className="sl-nav-logout" onClick={handleLogout}>
            <Icon name="logout" className="sl-nav-icon" />
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
