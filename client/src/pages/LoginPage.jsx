import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Icon, ShelfIllustration } from "../components/LibraryArtwork";
import { AuthField, AuthPasswordField } from "../components/AuthField";
import "./LoginPage.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values) {
  const errors = {};

  if (!EMAIL_REGEX.test(values.email.trim())) {
    errors.email = "Enter a valid email, like name@example.com.";
  }

  if (!values.password) {
    errors.password = "Enter your password.";
  }

  return errors;
}

export default function LoginPage() {
  const { login } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [values, setValues] = useState({ email: "", password: "" });
  const [touched, setTouched] = useState({});
  const [serverErrors, setServerErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const clientErrors = validate(values);

  const visibleError = (field) => {
    if (serverErrors[field]) return serverErrors[field];
    return touched[field] ? clientErrors[field] : undefined;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (serverErrors[name]) {
      setServerErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (submitError) setSubmitError("");
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    setSubmitError("");
    setServerErrors({});

    if (Object.keys(clientErrors).length > 0) return;

    setSubmitting(true);
    try {
      await login(values);
      navigate("/home", { replace: true });
    } catch (error) {
      setServerErrors(error.errors || {});
      setSubmitError(error.message || "Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <aside className="login-brand">
        <div className="login-logo">
          <span className="login-logo-mark">
            <Icon name="book" className="login-icon" />
          </span>
          <span>
            <strong>smart</strong>library
          </span>
        </div>

        <div className="login-brand-copy">
          <p className="login-kicker">Welcome back, reader</p>
          <p className="login-tagline">
            Return to the shelf.
            <br />
            Keep <em>reading.</em>
          </p>
          <p className="login-lead">
            Sign in to check copy availability, manage your reservations, and
            access approved digital resources.
          </p>
        </div>

        <ShelfIllustration className="login-illustration" />
      </aside>

      <main className="login-form-side">
        <button
          type="button"
          className="login-theme-btn"
          onClick={toggleTheme}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          title={isDark ? "Light mode" : "Dark mode"}
        >
          <Icon name={isDark ? "sun" : "moon"} className="login-icon" />
        </button>
        <div className="login-form-wrap">
          <p className="login-eyebrow">Member sign in</p>
          <h1>
            Sign in to your <em>account.</em>
          </h1>
          <p className="login-subtitle">
            Enter your university email and password to continue.
          </p>

          {submitError && (
            <p className="login-error-banner" role="alert">
              {submitError}
            </p>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <AuthField
              prefix="login"
              label="Email address"
              name="email"
              icon="mail"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={values.email}
              onChange={handleChange}
              onBlur={handleBlur}
              error={visibleError("email")}
            />

            <AuthPasswordField
              prefix="login"
              label="Password"
              name="password"
              placeholder="Enter your password"
              autoComplete="current-password"
              value={values.password}
              onChange={handleChange}
              onBlur={handleBlur}
              error={visibleError("password")}
            />

            <button
              type="submit"
              className="login-submit"
              disabled={submitting}
            >
              {submitting ? "Signing in..." : "Sign in"}
              <Icon name="arrow" className="login-icon" />
            </button>
          </form>

          <p className="login-switch">
            New to Smart Library? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
