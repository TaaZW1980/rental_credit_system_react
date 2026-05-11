import { Link, Navigate } from "react-router-dom";
import { ROUTES } from "../../shared/constants/routes";
import { useAuth } from "./AuthContext";

/**
 * Sends authenticated users to the correct module home by role.
 */
export function HomeRedirectPage() {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="page page--centered">
        <p className="muted">Loading…</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="page">
        <h1>Rental Credit Tracking</h1>
        <p className="lead">
          Structured rental history, tenant consent, and credit-style scoring for markets without a central
          bureau.
        </p>
        <p className="muted">
          <Link to={ROUTES.auth.login}>Log in</Link>
          {" · "}
          <Link to={ROUTES.auth.register}>Register</Link>
        </p>
      </div>
    );
  }

  const role = user?.role;
  if (role === "landlord") return <Navigate to={ROUTES.landlord.dashboard} replace />;
  if (role === "tenant") return <Navigate to={ROUTES.tenant.dashboard} replace />;
  if (role === "admin") return <Navigate to={ROUTES.admin.dashboard} replace />;

  return (
    <div className="page">
      <h1>Welcome</h1>
      <p className="muted">Your account has no dashboard route assigned.</p>
    </div>
  );
}
