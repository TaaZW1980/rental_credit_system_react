import { Link } from "react-router-dom";
import { ROUTES } from "../../shared/constants/routes";

export function NotFoundPage() {
  return (
    <div className="page page--centered" style={{ minHeight: "50vh" }}>
      <div>
        <h1 style={{ margin: "0 0 0.5rem" }}>Page not found</h1>
        <p className="muted" style={{ marginBottom: "1rem" }}>
          That URL does not exist in this app.
        </p>
        <Link to={ROUTES.home}>Back to home</Link>
      </div>
    </div>
  );
}
