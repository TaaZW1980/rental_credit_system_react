import { useCallback, useEffect, useState } from "react";
import { FormAlert } from "../../shared/components/FormAlert";
import { reportsService } from "../../shared/api/services";
import { formatApiErrors, normalizeList } from "../../shared/utils/api";

const TYPE_LABELS = {
  late_payment: "Late payment",
  default: "Default",
  lease_violation: "Lease violation",
};

export function TenantReportsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const data = await reportsService.list();
      setItems(normalizeList(data));
    } catch (e) {
      setError(formatApiErrors(e.body) || e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="page stack">
      <div>
        <h1>Reports filed about me</h1>
        <p className="module-purpose muted">
          Landlord-submitted reports for agreements you are on. Read-only.
        </p>
      </div>

      <FormAlert type="error" message={error} />

      <div className="inline-actions">
        <button type="button" className="btn btn--ghost btn--sm" onClick={load} disabled={loading}>
          Refresh
        </button>
      </div>

      {loading ? (
        <p className="muted">Loading…</p>
      ) : items.length === 0 ? (
        <p className="muted">No reports on file for your agreements.</p>
      ) : (
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Agreement</th>
                <th>Type</th>
                <th>Details</th>
                <th className="data-table__num">Amount</th>
                <th>Filed</th>
              </tr>
            </thead>
            <tbody>
              {items.map((row) => (
                <tr key={row.id}>
                  <td>{row.id}</td>
                  <td>{row.agreement}</td>
                  <td>{TYPE_LABELS[row.report_type] ?? row.report_type}</td>
                  <td>{row.description || "—"}</td>
                  <td className="data-table__num">{row.amount_outstanding ?? "—"}</td>
                  <td>{row.reported_at ? new Date(row.reported_at).toLocaleString() : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
