import { useCallback, useEffect, useState } from "react";
import { FormAlert } from "../../shared/components/FormAlert";
import { creditScoresService } from "../../shared/api/services";
import { formatApiErrors, normalizeList } from "../../shared/utils/api";

export function TenantCreditPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const data = await creditScoresService.list();
      setRows(normalizeList(data));
    } catch (e) {
      setError(formatApiErrors(e.body) || e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const row = rows[0];

  return (
    <div className="page stack">
      <div>
        <h1>Rental credit score</h1>
        <p className="module-purpose muted">
          Your rental credit score and factor payload from the backend (scoring engine can enrich{" "}
          <code>factors</code> over time).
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
      ) : !row ? (
        <p className="muted">No credit score record found.</p>
      ) : (
        <div className="form-card" style={{ maxWidth: 480 }}>
          <p style={{ margin: 0, fontSize: "2.5rem", fontWeight: 700, letterSpacing: "-0.04em" }}>
            {row.score}
          </p>
          <p className="muted" style={{ margin: "0.25rem 0 0" }}>
            Last updated: {row.updated_at ? new Date(row.updated_at).toLocaleString() : "—"}
          </p>
          {row.factors != null && Object.keys(row.factors).length > 0 ? (
            <pre
              style={{
                marginTop: "1rem",
                padding: "0.75rem",
                background: "var(--color-bg)",
                borderRadius: 8,
                fontSize: "0.8rem",
                overflow: "auto",
              }}
            >
              {JSON.stringify(row.factors, null, 2)}
            </pre>
          ) : (
            <p className="muted" style={{ marginTop: "1rem" }}>
              No factor breakdown yet.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
