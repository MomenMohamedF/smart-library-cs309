import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { Icon, ShelfIllustration } from "../components/LibraryArtwork";
import { AuthField, AuthPasswordField } from "../components/AuthField";
import "./RegisterPage.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EMPTY_FORM = {
  name: "",
  email: "",
  role: "student",
  password: "",
  confirmPassword: "",
};

function validate(values) {
  const errors = {};

  if (values.name.trim().length < 3) {
    errors.name = "Enter your full name (at least 3 characters).";
  }

  if (!EMAIL_REGEX.test(values.email.trim())) {
    errors.email = "Enter a valid email, like name@example.com.";
  }

  if (values.password.length < 8) {
    errors.password = "Use at least 8 characters.";
  } else if (!/[A-Za-z]/.test(values.password) || !/\d/.test(values.password)) {
    errors.password = "Include at least one letter and one number.";
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Re-enter your password.";
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords don't match.";
  }

  return errors;
}

export default function RegisterPage() {
  const { register } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [values, setValues] = useState(EMPTY_FORM);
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
    setTouched({ name: true, email: true, password: true, confirmPassword: true });
    setSubmitError("");
    setServerErrors({});

    if (Object.keys(clientErrors).length > 0) return;

    const { confirmPassword, ...payload } = values;
    setSubmitting(true);
    try {
      await register(payload);
      navigate("/home", { replace: true });
    } catch (error) {
      setServerErrors(error.errors || {});
      setSubmitError(error.message || "Could not create your account.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="register-page">
      <aside className="register-brand">
        <div className="register-logo">
          <span className="register-logo-mark">
            <Icon name="book" className="register-icon" />
          </span>
          <span>
            <strong>smart</strong>library
          </span>
        </div>

        <div className="register-brand-copy">
          <p className="register-kicker">Your digital knowledge space</p>
          <p className="register-tagline">
            Join the library.
            <br />
            Discover <em>a world.</em>
          </p>
          <p className="register-lead">
            Create an account to reserve books, track your loans, and read
            approved e-books online.
          </p>
        </div>

        <ShelfIllustration className="register-illustration" />
      </aside>

      <main className="register-form-side">
        <button
          type="button"
          className="register-theme-btn"
          onClick={toggleTheme}
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          title={isDark ? "Light mode" : "Dark mode"}
        >
          <Icon name={isDark ? "sun" : "moon"} className="register-icon" />
        </button>
        <div className="register-form-wrap">
          <p className="register-eyebrow">Get started</p>
          <h1>
            Create your <em>account.</em>
          </h1>
          <p className="register-subtitle">
            It takes a minute. Then your next read is a search away.
          </p>

          {submitError && (
            <p className="register-error-banner" role="alert">
              {submitError}
            </p>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <AuthField
              prefix="register"
              label="Full name"
              name="name"
              icon="user"
              type="text"
              autoComplete="name"
              placeholder="Your full name"
              value={values.name}
              onChange={handleChange}
              onBlur={handleBlur}
              error={visibleError("name")}
            />

            <AuthField
              prefix="register"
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

            <div className="register-field">
              <label htmlFor="role">I am a</label>
              <div className="register-control">
                <Icon name="user" className="register-icon" />
                <select
                  id="role"
                  name="role"
                  value={values.role}
                  onChange={handleChange}
                >
                  <option value="student">Student</option>
                  <option value="librarian">Librarian</option>
                  <option value="doctor">Doctor</option>
                  <option value="instructor">Instructor</option>
                </select>
              </div>
            </div>

            <AuthPasswordField
              prefix="register"
              label="Password"
              name="password"
              placeholder="Create a password"
              hint="At least 8 characters, with a letter and a number."
              value={values.password}
              onChange={handleChange}
              onBlur={handleBlur}
              error={visibleError("password")}
            />

            <AuthPasswordField
              prefix="register"
              label="Confirm password"
              name="confirmPassword"
              placeholder="Re-enter your password"
              value={values.confirmPassword}
              onChange={handleChange}
              onBlur={handleBlur}
              error={visibleError("confirmPassword")}
            />

            <button
              type="submit"
              className="register-submit"
              disabled={submitting}
            >
              {submitting ? "Creating account..." : "Create account"}
              <Icon name="arrow" className="register-icon" />
            </button>
          </form>

          <p className="register-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
