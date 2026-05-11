import { Navigate } from "react-router-dom";
import { ROUTES } from "../../shared/constants/routes";
import { useAuth } from "./AuthContext";
import { ProtectedRoute } from "./ProtectedRoute";

export function RoleRoute({ allowed, children }) {
  return (
    <ProtectedRoute>
      <RoleGate allowed={allowed}>{children}</RoleGate>
    </ProtectedRoute>
  );
}

function RoleGate({ allowed, children }) {
  const { user } = useAuth();
  const role = user?.role;

  if (!allowed.includes(role)) {
    return <Navigate to={ROUTES.home} replace />;
  }

  return children;
}
