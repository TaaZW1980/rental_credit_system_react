import { useCallback, useEffect, useState } from "react";
import { FormAlert } from "../../shared/components/FormAlert";
import { disputesService } from "../../shared/api/services";
import { disputeStatusLabel } from "../../shared/constants/domain";
import { formatApiErrors, normalizeList } from "../../shared/utils/api";

export function LandlordDisputesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const data = await disputesService.list();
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
        <h1>Disputes on your agreements</h1>
        <p className="module-purpose muted">
          Tenants may dispute reports or lease context. You can view status here; administrators resolve
          cases and add notes.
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
        <p className="muted">No disputes on your agreements.</p>
      ) : (
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Tenant</th>
                <th>Agreement</th>
                <th>Report</th>
                <th>Status</th>
                <th>Reason</th>
                <th>Resolution</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {items.map((row) => (
                <tr key={row.id}>
                  <td>{row.id}</td>
                  <td>{row.filed_by_username}</td>
                  <td>
                    #{row.agreement}
                    <br />
                    <span className="muted" style={{ fontSize: "0.82rem" }}>
                      {row.property_address?.slice(0, 56)}
                      {row.property_address?.length > 56 ? "…" : ""}
                    </span>
                  </td>
                  <td>{row.rental_report ?? "—"}</td>
                  <td>{disputeStatusLabel(row.status)}</td>
                  <td>{row.reason?.slice(0, 80)}{row.reason?.length > 80 ? "…" : ""}</td>
                  <td>{row.resolution_notes?.slice(0, 60) || "—"}</td>
                  <td>{row.created_at ? new Date(row.created_at).toLocaleDateString() : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
