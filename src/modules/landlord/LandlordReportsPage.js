import { useCallback, useEffect, useMemo, useState } from "react";
import { FormAlert } from "../../shared/components/FormAlert";
import { REPORT_TYPE_OPTIONS } from "../../shared/constants/domain";
import { agreementsService, reportsService } from "../../shared/api/services";
import { formatApiErrors, normalizeList } from "../../shared/utils/api";

export function LandlordReportsPage() {
  const [reports, setReports] = useState([]);
  const [agreements, setAgreements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    agreement: "",
    report_type: "late_payment",
    description: "",
    amount_outstanding: "",
  });

  const consentedAgreements = useMemo(
    () => agreements.filter((a) => a.has_consent),
    [agreements]
  );

  const load = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const [r, a] = await Promise.all([reportsService.list(), agreementsService.list()]);
      setReports(normalizeList(r));
      setAgreements(normalizeList(a));
    } catch (e) {
      setError(formatApiErrors(e.body) || e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function updateForm(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSuccess("");
    setError("");
    setSubmitting(true);
    try {
      await reportsService.create({
        agreement: Number(form.agreement),
        report_type: form.report_type,
        description: form.description.trim(),
        amount_outstanding: form.amount_outstanding === "" ? null : form.amount_outstanding,
      });
      setSuccess("Report submitted.");
      setForm((f) => ({
        ...f,
        description: "",
        amount_outstanding: "",
      }));
      await load();
    } catch (e) {
      setError(formatApiErrors(e.body) || e.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page stack">
      <div>
        <h1>Rental reports</h1>
        <p className="module-purpose muted">
          File performance reports only for agreements where the tenant has signed consent.
        </p>
      </div>

      <FormAlert type="error" message={error} />
      <FormAlert type="success" message={success} />

      <section>
        <h2 className="h2">New report</h2>
        {consentedAgreements.length === 0 && !loading ? (
          <p className="muted">No agreements with consent yet. Create an agreement and wait for tenant consent.</p>
        ) : (
          <form className="form-card" onSubmit={handleSubmit}>
            <label className="field">
              <span>Agreement</span>
              <select
                value={form.agreement}
                onChange={(e) => updateForm("agreement", e.target.value)}
                required
              >
                <option value="">Select agreement…</option>
                {consentedAgreements.map((a) => (
                  <option key={a.id} value={a.id}>
                    #{a.id} — {a.tenant_name} — {a.property_address?.slice(0, 48)}
                    {a.property_address?.length > 48 ? "…" : ""}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Report type</span>
              <select
                value={form.report_type}
                onChange={(e) => updateForm("report_type", e.target.value)}
              >
                {REPORT_TYPE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Description</span>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => updateForm("description", e.target.value)}
              />
            </label>
            <label className="field">
              <span>Amount outstanding (optional)</span>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.amount_outstanding}
                onChange={(e) => updateForm("amount_outstanding", e.target.value)}
              />
            </label>
            <button type="submit" className="btn btn--primary" disabled={submitting || consentedAgreements.length === 0}>
              {submitting ? "Submitting…" : "Submit report"}
            </button>
          </form>
        )}
      </section>

      <section>
        <div className="inline-actions">
          <h2 className="h2" style={{ margin: 0 }}>
            Your reports
          </h2>
          <button type="button" className="btn btn--ghost btn--sm" onClick={load} disabled={loading}>
            Refresh
          </button>
        </div>
        {loading ? (
          <p className="muted">Loading…</p>
        ) : reports.length === 0 ? (
          <p className="muted">No reports filed yet.</p>
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Agreement</th>
                  <th>Type</th>
                  <th>Description</th>
                  <th className="data-table__num">Amount</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((row) => (
                  <tr key={row.id}>
                    <td>{row.id}</td>
                    <td>{row.agreement}</td>
                    <td>{row.report_type}</td>
                    <td>{row.description || "—"}</td>
                    <td className="data-table__num">{row.amount_outstanding ?? "—"}</td>
                    <td>{row.reported_at ? new Date(row.reported_at).toLocaleString() : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
