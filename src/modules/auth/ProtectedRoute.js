import { Navigate, useLocation } from "react-router-dom";
import { ROUTES } from "../../shared/constants/routes";
import { useAuth } from "./AuthContext";

export function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="page page--centered">
        <p className="muted">Loading session…</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.auth.login} replace state={{ from: location }} />;
  }

  return children;
}
