import { useCallback, useEffect, useState } from "react";
import { AgreementPrintOutlet } from "../../shared/components/AgreementPrintOutlet";
import { FormAlert } from "../../shared/components/FormAlert";
import { agreementsService } from "../../shared/api/services";
import { formatApiErrors, normalizeList } from "../../shared/utils/api";

export function TenantAgreementsPage() {
  const [printTarget, setPrintTarget] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const data = await agreementsService.list();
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
        <h1>My agreements</h1>
        <p className="module-purpose muted">
          Leases where you are the tenant. Sign consent under <strong>Consent</strong> before landlords can
          file reports.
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
        <p className="muted">No agreements linked to your account.</p>
      ) : (
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
                <tr>
                <th>ID</th>
                <th>Landlord</th>
                <th>Address</th>
                <th>Start</th>
                <th className="data-table__num">Rent</th>
                <th>Consent</th>
                <th>Status</th>
                <th>Print</th>
              </tr>
            </thead>
            <tbody>
              {items.map((row) => (
                <tr key={row.id}>
                  <td>{row.id}</td>
                  <td>{row.landlord_name ?? row.landlord}</td>
                  <td>{row.property_address}</td>
                  <td>{row.lease_start}</td>
                  <td className="data-table__num">{row.monthly_rent}</td>
                  <td>{row.has_consent ? "Signed" : "Required"}</td>
                  <td>{row.status}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => setPrintTarget(row)}
                    >
                      Print
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <AgreementPrintOutlet
        viewerRole="tenant"
        target={printTarget}
        onDone={() => setPrintTarget(null)}
      />
    </div>
  );
}
