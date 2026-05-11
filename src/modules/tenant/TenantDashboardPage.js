import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { dashboardService } from "../../shared/api/services";
import { ROUTES } from "../../shared/constants/routes";
import { StatGrid } from "../../shared/components/StatGrid";
import { FormAlert } from "../../shared/components/FormAlert";
import { formatApiErrors } from "../../shared/utils/api";

export function TenantDashboardPage() {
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
    stats?.role === "tenant"
      ? [
          { label: "Agreements", value: stats.agreements_total },
          { label: "Consent still needed", value: stats.agreements_pending_consent },
          { label: "Reports on you", value: stats.reports_on_me },
          { label: "Rental credit score", value: stats.credit_score ?? "—" },
          { label: "Your open disputes", value: stats.disputes_open },
        ]
      : [];

  return (
    <div className="page stack">
      <div>
        <h1>Tenant workspace</h1>
        <p className="module-purpose muted">
          Agreements, consent & signature, credit score, landlord reports, and disputes — all in one place.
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
          <Link to={ROUTES.tenant.agreements}>
            <strong>Agreements</strong>
            <span className="muted">Leases where you are the tenant.</span>
          </Link>
        </li>
        <li className="tile">
          <Link to={ROUTES.tenant.consent}>
            <strong>Consent</strong>
            <span className="muted">Sign consent (with signature) before landlords can report.</span>
          </Link>
        </li>
        <li className="tile">
          <Link to={ROUTES.tenant.credit}>
            <strong>Rental credit</strong>
            <span className="muted">Score updates when new reports are filed.</span>
          </Link>
        </li>
        <li className="tile">
          <Link to={ROUTES.tenant.reports}>
            <strong>Reports on you</strong>
            <span className="muted">Submitted landlord reports for your agreements.</span>
          </Link>
        </li>
        <li className="tile">
          <Link to={ROUTES.tenant.disputes}>
            <strong>Disputes</strong>
            <span className="muted">File and track disputes on reports or agreements.</span>
          </Link>
        </li>
        <li className="tile">
          <Link to={ROUTES.tenant.profile}>
            <strong>Profile</strong>
            <span className="muted">Account and tenant profile details.</span>
          </Link>
        </li>
      </ul>
    </div>
  );
}
