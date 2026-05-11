import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { ROUTES } from "../../shared/constants/routes";
import { invitationsService } from "../../shared/api/services";
import { useAuth } from "./AuthContext";
import "./auth-page.css";

const logoSrc = `${process.env.PUBLIC_URL || ""}/brand-logo.png`;

export function RegisterPage() {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const inviteParam = searchParams.get("invite")?.trim() || "";

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    first_name: "",
    last_name: "",
    role: "tenant",
  });
  const [inviteToken, setInviteToken] = useState(null);
  const [inviteInfo, setInviteInfo] = useState(null);
  const [inviteCheck, setInviteCheck] = useState(() => (inviteParam ? "loading" : "idle"));
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!inviteParam) {
      setInviteCheck("idle");
      setInviteToken(null);
      setInviteInfo(null);
      return;
    }
    let cancelled = false;
    setInviteCheck("loading");
    invitationsService
      .validate(inviteParam)
      .then((data) => {
        if (cancelled) return;
        if (data?.valid) {
          setInviteToken(inviteParam);
          setInviteInfo(data);
          setForm((f) => ({
            ...f,
            role: "tenant",
            email: data.email || "",
          }));
          setInviteCheck("ok");
        } else {
          setInviteCheck("bad");
          setInviteInfo(null);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setInviteCheck("bad");
        setInviteInfo(err.body || null);
      });
    return () => {
      cancelled = true;
    };
  }, [inviteParam]);

  if (isAuthenticated) {
    return <Navigate to={ROUTES.home} replace />;
  }

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const payload = { ...form };
      if (inviteToken) {
        payload.role = "tenant";
        payload.invite_token = inviteToken;
      }
      await register(payload);
      navigate(ROUTES.auth.login, { replace: true, state: { registered: true } });
    } catch (err) {
      const body = err.body;
      const msg =
        typeof body === "object" && body
          ? Object.entries(body)
              .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(", ") : v}`)
              .join(" ")
          : err.message;
      setError(msg || "Registration failed.");
    } finally {
      setSubmitting(false);
    }
  }

  const lockedByInvite = inviteCheck === "ok" && inviteToken;
  const inviteBlocked = inviteParam && inviteCheck === "bad";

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
            <h1 className="auth-card__title">Create your account</h1>
            <p className="auth-card__subtitle">
              Landlords and tenants can self-register. Administrator accounts are created separately. After
              signing up, you will log in to reach your dashboard.
            </p>
          </header>

          {inviteCheck === "loading" && (
            <p className="muted" role="status" style={{ textAlign: "center", marginBottom: "1rem" }}>
              Checking invitation…
            </p>
          )}

          {inviteBlocked && (
            <p className="form-error" role="alert" style={{ marginBottom: "1rem" }}>
              {inviteInfo?.detail ||
                (typeof inviteInfo === "object" && inviteInfo?.valid === false
                  ? "This invitation link is not valid."
                  : "This invitation link is not valid or has expired.")}{" "}
              You can still register below without using the link.
            </p>
          )}

          {lockedByInvite && inviteInfo?.landlord_username && (
            <p className="auth-banner-success" style={{ marginBottom: "1rem" }}>
              You are registering as a tenant invited by <strong>{inviteInfo.landlord_username}</strong>. Use the
              email shown below.
            </p>
          )}

          <form className="form-card" onSubmit={handleSubmit}>
            {error && <p className="form-error">{error}</p>}
            <label className="field">
              <span>Role</span>
              <select
                value={form.role}
                onChange={(e) => update("role", e.target.value)}
                disabled={lockedByInvite}
              >
                <option value="tenant">Tenant</option>
                <option value="landlord">Landlord</option>
              </select>
            </label>
            <label className="field">
              <span>Username</span>
              <input
                value={form.username}
                onChange={(e) => update("username", e.target.value)}
                autoComplete="username"
                required
              />
            </label>
            <label className="field">
              <span>Email</span>
              <input
                type="email"
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                autoComplete="email"
                required
                readOnly={lockedByInvite}
              />
            </label>
            <label className="field">
              <span>Password</span>
              <input
                type="password"
                value={form.password}
                onChange={(e) => update("password", e.target.value)}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </label>
            <label className="field">
              <span>First name</span>
              <input value={form.first_name} onChange={(e) => update("first_name", e.target.value)} />
            </label>
            <label className="field">
              <span>Last name</span>
              <input value={form.last_name} onChange={(e) => update("last_name", e.target.value)} />
            </label>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={submitting || inviteCheck === "loading"}
            >
              {submitting ? "Creating…" : "Create account"}
            </button>
          </form>

          <div className="auth-divider" aria-hidden="true">
            Already registered?
          </div>

          <Link className="auth-secondary-link" to={ROUTES.auth.login}>
            Back to sign in
          </Link>
        </div>

        <p className="auth-page__footnote">
          By creating an account you agree to use this demo responsibly. Consent and reporting rules apply per
          agreement.
        </p>
      </div>
    </div>
  );
}
