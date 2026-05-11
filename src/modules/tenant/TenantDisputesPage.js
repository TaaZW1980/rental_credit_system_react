import { useCallback, useEffect, useMemo, useState } from "react";
import { agreementsService, disputesService, reportsService } from "../../shared/api/services";
import { REPORT_TYPE_OPTIONS, disputeStatusLabel } from "../../shared/constants/domain";
import { FormAlert } from "../../shared/components/FormAlert";
import { formatApiErrors, normalizeList } from "../../shared/utils/api";

const REPORT_LABELS = Object.fromEntries(REPORT_TYPE_OPTIONS.map((o) => [o.value, o.label]));

export function TenantDisputesPage() {
  const [disputes, setDisputes] = useState([]);
  const [agreements, setAgreements] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    agreement: "",
    rental_report: "",
    reason: "",
  });

  const load = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const [d, a, r] = await Promise.all([
        disputesService.list(),
        agreementsService.list(),
        reportsService.list(),
      ]);
      setDisputes(normalizeList(d));
      setAgreements(normalizeList(a));
      setReports(normalizeList(r));
    } catch (e) {
      setError(formatApiErrors(e.body) || e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const reportsForAgreement = useMemo(() => {
    if (!form.agreement) return [];
    const aid = Number(form.agreement);
    return reports.filter((rep) => rep.agreement === aid);
  }, [form.agreement, reports]);

  function updateForm(field, value) {
    setForm((f) => {
      const next = { ...f, [field]: value };
      if (field === "agreement") next.rental_report = "";
      return next;
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSuccess("");
    setError("");
    setSubmitting(true);
    try {
      const payload = {
        agreement: Number(form.agreement),
        reason: form.reason.trim(),
      };
      if (form.rental_report) {
        payload.rental_report = Number(form.rental_report);
      }
      await disputesService.create(payload);
      setSuccess("Dispute filed. An administrator will review it.");
      setForm({ agreement: "", rental_report: "", reason: "" });
      await load();
    } catch (err) {
      setError(formatApiErrors(err.body) || err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page stack">
      <div>
        <h1>Disputes</h1>
        <p className="module-purpose muted">
          Challenge a specific report or raise an issue about an agreement. Optional: link a report ID so
          staff can review the right entry.
        </p>
      </div>

      <FormAlert type="error" message={error} />
      <FormAlert type="success" message={success} />

      <section>
        <h2 className="h2">File a dispute</h2>
        <form className="form-card" onSubmit={handleSubmit} style={{ maxWidth: 560 }}>
          <label className="field">
            <span>Agreement</span>
            <select
              value={form.agreement}
              onChange={(e) => updateForm("agreement", e.target.value)}
              required
            >
              <option value="">Select your lease…</option>
              {agreements.map((a) => (
                <option key={a.id} value={a.id}>
                  #{a.id} — {a.property_address?.slice(0, 42)}
                  {a.property_address?.length > 42 ? "…" : ""}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Related report (optional)</span>
            <select
              value={form.rental_report}
              onChange={(e) => updateForm("rental_report", e.target.value)}
              disabled={!form.agreement}
            >
              <option value="">None — general dispute</option>
              {reportsForAgreement.map((r) => (
                <option key={r.id} value={r.id}>
                  #{r.id} — {REPORT_LABELS[r.report_type] ?? r.report_type} (
                  {r.reported_at ? new Date(r.reported_at).toLocaleDateString() : "—"})
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Explain the issue</span>
            <textarea
              rows={5}
              value={form.reason}
              onChange={(e) => updateForm("reason", e.target.value)}
              required
              placeholder="What is inaccurate or unfair? Include dates or amounts if relevant."
            />
          </label>
          <button type="submit" className="btn btn--primary" disabled={submitting}>
            {submitting ? "Submitting…" : "Submit dispute"}
          </button>
        </form>
      </section>

      <section>
        <div className="inline-actions">
          <h2 className="h2" style={{ margin: 0 }}>
            Your disputes
          </h2>
          <button type="button" className="btn btn--ghost btn--sm" onClick={load} disabled={loading}>
            Refresh
          </button>
        </div>
        {loading ? (
          <p className="muted">Loading…</p>
        ) : disputes.length === 0 ? (
          <p className="muted">You have not filed any disputes yet.</p>
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Agreement</th>
                  <th>Report</th>
                  <th>Status</th>
                  <th>Reason</th>
                  <th>Resolution</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {disputes.map((row) => (
                  <tr key={row.id}>
                    <td>{row.id}</td>
                    <td>
                      #{row.agreement}
                      <br />
                      <span className="muted" style={{ fontSize: "0.82rem" }}>
                        {row.property_address?.slice(0, 48)}
                        {row.property_address?.length > 48 ? "…" : ""}
                      </span>
                    </td>
                    <td>{row.rental_report ?? "—"}</td>
                    <td>{disputeStatusLabel(row.status)}</td>
                    <td>{row.reason?.slice(0, 100)}{row.reason?.length > 100 ? "…" : ""}</td>
                    <td>{row.resolution_notes?.slice(0, 80) || "—"}</td>
                    <td>{row.updated_at ? new Date(row.updated_at).toLocaleDateString() : "—"}</td>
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
