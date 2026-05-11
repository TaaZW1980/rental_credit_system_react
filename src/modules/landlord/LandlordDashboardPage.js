import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { dashboardService } from "../../shared/api/services";
import { ROUTES } from "../../shared/constants/routes";
import { StatGrid } from "../../shared/components/StatGrid";
import { formatApiErrors } from "../../shared/utils/api";
import { FormAlert } from "../../shared/components/FormAlert";

export function LandlordDashboardPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const data = await dashboardService.stats();
      setStats(data);
    } catch (e) {
      setError(formatApiErrors(e.body) || e.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const statItems =
    stats?.role === "landlord"
      ? [
          { label: "Agreements", value: stats.agreements_total },
          { label: "Awaiting tenant consent", value: stats.agreements_pending_consent },
          { label: "Reports filed", value: stats.reports_filed },
          { label: "Open disputes", value: stats.open_disputes },
        ]
      : [];

  return (
    <div className="page stack">
      <div>
        <h1>Landlord workspace</h1>
        <p className="module-purpose muted">
          Manage lease agreements, record performance after tenant consent, search tenants, and monitor
          disputes on your properties.
        </p>
      </div>

      <FormAlert type="error" message={error} />

      {statItems.length > 0 && <StatGrid items={statItems} />}

      <div className="inline-actions">
        <button type="button" className="btn btn--ghost btn--sm" onClick={load}>
          Refresh stats
        </button>
      </div>

      <ul className="tile-grid">
        <li className="tile">
          <Link to={ROUTES.landlord.agreements}>
            <strong>Agreements</strong>
            <span className="muted">Create and track leases with tenants.</span>
          </Link>
        </li>
        <li className="tile">
          <Link to={ROUTES.landlord.reports}>
            <strong>Reports</strong>
            <span className="muted">Submit late payments, defaults, or violations (requires consent).</span>
          </Link>
        </li>
        <li className="tile">
          <Link to={ROUTES.landlord.disputes}>
            <strong>Disputes</strong>
            <span className="muted">Disputes tenants filed on your agreements (read-only).</span>
          </Link>
        </li>
        <li className="tile">
          <Link to={ROUTES.landlord.tenantSearch}>
            <strong>Find tenants</strong>
            <span className="muted">Search renters and view rental credit signals.</span>
          </Link>
        </li>
        <li className="tile">
          <Link to={ROUTES.landlord.profile}>
            <strong>Profile</strong>
            <span className="muted">Organization details and verification status.</span>
          </Link>
        </li>
      </ul>
    </div>
  );
}
