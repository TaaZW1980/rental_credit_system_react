import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { ROUTES } from "../../shared/constants/routes";
import { useAuth } from "./AuthContext";
import "./auth-page.css";

const logoSrc = `${process.env.PUBLIC_URL || ""}/brand-logo.png`;

export function LoginPage() {
  const { login, isAuthenticated, user } = useAuth();
  const location = useLocation();
  const from = location.state?.from?.pathname;
  const justRegistered = location.state?.registered;

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated && user?.role) {
    const byRole =
      user.role === "landlord"
        ? ROUTES.landlord.dashboard
        : user.role === "tenant"
          ? ROUTES.tenant.dashboard
          : user.role === "admin"
            ? ROUTES.admin.dashboard
            : ROUTES.home;
    return <Navigate to={from || byRole} replace />;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(username, password);
    } catch (err) {
      setError(err.message || "Login failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-page__inner">
        <div className="auth-card">
          <img
            className="auth-card__logo"
            src={logoSrc}
            alt="Rental Credit Tracking System"
            width={300}
            height={120}
            decoding="async"
          />

          <header className="auth-card__header">
            <h1 className="auth-card__title">Welcome back</h1>
            <p className="auth-card__subtitle">
              Sign in to manage agreements, consent, and your rental credit profile.
            </p>
          </header>

          {justRegistered && (
            <p className="auth-banner-success" role="status">
              Registration successful — sign in with your new account.
            </p>
          )}

          <form className="form-card" onSubmit={handleSubmit} noValidate>
            {error && <p className="form-error">{error}</p>}
            <label className="field">
              <span>Username</span>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                required
                autoFocus
              />
            </label>
            <label className="field">
              <span>Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
            </label>
            <button type="submit" className="btn btn--primary" disabled={submitting}>
              {submitting ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <div className="auth-divider" aria-hidden="true">
            New to the platform?
          </div>

          <Link className="auth-secondary-link" to={ROUTES.auth.register}>
            Create an account
          </Link>
        </div>

        <p className="auth-page__footnote">
          Your session uses secure tokens stored in this browser for API requests. Use a private device for
          shared computers.
        </p>
      </div>
    </div>
  );
}
