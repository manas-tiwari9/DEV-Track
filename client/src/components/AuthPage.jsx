import { useState } from "react";
import { Briefcase, CheckCircle2, Eye, EyeOff, Lock, Mail, User } from "lucide-react";
import { loginUser, registerUser } from "../services/api";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthPage({ onAuthSuccess }) {
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    targetRole: "",
  });

  function switchMode(nextMode) {
    setMode(nextMode);
    setFieldErrors({});
    setServerError("");
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    }
  }

  function validate() {
    const errors = {};
    const trimmedEmail = form.email.trim();

    if (mode === "register") {
      if (form.name.trim().length < 2) {
        errors.name = "Full name must be at least 2 characters.";
      }
    }

    if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = "Please enter a valid email address.";
    }

    if (form.password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }

    if (mode === "register" && form.password !== form.confirmPassword) {
      errors.confirmPassword = "Passwords do not match.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    try {
      setSubmitting(true);
      const response =
        mode === "login"
          ? await loginUser({
              email: form.email.trim(),
              password: form.password,
            })
          : await registerUser({
              name: form.name.trim(),
              email: form.email.trim(),
              password: form.password,
              targetRole: form.targetRole.trim(),
            });

      onAuthSuccess(response.token, response.user);
    } catch (err) {
      setServerError(
        err.response?.data?.message ||
          "Unable to authenticate. Make sure the server is running."
      );
    } finally {
      setSubmitting(false);
    }
  }

  function fillDemoCredentials() {
    setMode("login");
    setFieldErrors({});
    setServerError("");
    setForm((prev) => ({
      ...prev,
      email: "demo@devtrack.app",
      password: "Password123",
    }));
  }

  return (
    <div className="auth-shell">
      <div className="auth-layout">
        <aside className="auth-hero">
          <div className="auth-brand">
            <Briefcase size={22} />
            <span>DevTrack</span>
          </div>
          <h2>Turn your job &amp; internship search into a calm, clear pipeline.</h2>
          <p>
            Track every application, monitor interview progress, set follow-up
            reminders, and export your pipeline anytime.
          </p>
          <ul className="auth-highlights">
            <li>
              <CheckCircle2 size={17} />
              <span>Kanban Board &amp; Detailed Grid Views</span>
            </li>
            <li>
              <CheckCircle2 size={17} />
              <span>Live Pipeline Analytics &amp; Response Rate</span>
            </li>
            <li>
              <CheckCircle2 size={17} />
              <span>Follow-up Reminders, Priority &amp; Skill Tags</span>
            </li>
            <li>
              <CheckCircle2 size={17} />
              <span>Pre-loaded Sample Data &amp; CSV Export</span>
            </li>
          </ul>

          <div className="demo-box">
            <div className="demo-box__label">Demo Account</div>
            <div className="demo-box__creds">
              <span>demo@devtrack.app</span>
              <span>Password123</span>
            </div>
            <button
              type="button"
              className="btn btn--secondary demo-box__btn"
              onClick={fillDemoCredentials}
            >
              Use Demo Credentials
            </button>
          </div>
        </aside>

        <section className="auth-card" aria-label="Authentication form">
          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              className={`auth-tab ${mode === "login" ? "auth-tab--active" : ""}`}
              onClick={() => switchMode("login")}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              className={`auth-tab ${mode === "register" ? "auth-tab--active" : ""}`}
              onClick={() => switchMode("register")}
            >
              Create Account
            </button>
          </div>

          <h1 className="auth-card__title">
            {mode === "login" ? "Welcome back" : "Create your DevTrack account"}
          </h1>
          <p className="auth-card__subtitle">
            {mode === "login"
              ? "Sign in to access your saved job applications."
              : "Register to keep your applications private and synced."}
          </p>

          {serverError && <div className="alert alert--error">{serverError}</div>}

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            {mode === "register" && (
              <label className="auth-field">
                <span>Full Name *</span>
                <div className="input-wrap">
                  <User size={16} className="input-wrap__icon" />
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Priya Sharma"
                    autoComplete="name"
                  />
                </div>
                {fieldErrors.name && (
                  <small className="field-error">{fieldErrors.name}</small>
                )}
              </label>
            )}

            <label className="auth-field">
              <span>Email Address *</span>
              <div className="input-wrap">
                <Mail size={16} className="input-wrap__icon" />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>
              {fieldErrors.email && (
                <small className="field-error">{fieldErrors.email}</small>
              )}
            </label>

            <label className="auth-field">
              <span>Password *</span>
              <div className="input-wrap">
                <Lock size={16} className="input-wrap__icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Minimum 6 characters"
                  autoComplete={
                    mode === "login" ? "current-password" : "new-password"
                  }
                />
                <button
                  type="button"
                  className="input-wrap__toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {fieldErrors.password && (
                <small className="field-error">{fieldErrors.password}</small>
              )}
            </label>

            {mode === "register" && (
              <>
                <label className="auth-field">
                  <span>Confirm Password *</span>
                  <div className="input-wrap">
                    <Lock size={16} className="input-wrap__icon" />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={form.confirmPassword}
                      onChange={handleChange}
                      placeholder="Re-enter password"
                      autoComplete="new-password"
                    />
                  </div>
                  {fieldErrors.confirmPassword && (
                    <small className="field-error">
                      {fieldErrors.confirmPassword}
                    </small>
                  )}
                </label>

                <label className="auth-field">
                  <span>Target Role (optional)</span>
                  <div className="input-wrap">
                    <Briefcase size={16} className="input-wrap__icon" />
                    <input
                      name="targetRole"
                      value={form.targetRole}
                      onChange={handleChange}
                      placeholder="e.g. Full Stack Developer"
                    />
                  </div>
                </label>
              </>
            )}

            <button
              type="submit"
              className="btn btn--primary auth-submit"
              disabled={submitting}
            >
              {submitting
                ? "Please wait..."
                : mode === "login"
                  ? "Sign In"
                  : "Create Account"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
