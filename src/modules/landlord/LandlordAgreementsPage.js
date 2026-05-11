import { useCallback, useEffect, useState } from "react";
import { AgreementPrintOutlet } from "../../shared/components/AgreementPrintOutlet";
import { FormAlert } from "../../shared/components/FormAlert";
import { AGREEMENT_STATUS_OPTIONS } from "../../shared/constants/domain";
import { agreementsService } from "../../shared/api/services";
import { formatApiErrors, normalizeList } from "../../shared/utils/api";

export function LandlordAgreementsPage() {
  const [printTarget, setPrintTarget] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    tenant: "",
    property_address: "",
    lease_start: "",
    lease_end: "",
    monthly_rent: "",
    status: "draft",
  });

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

  function updateForm(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleCreate(e) {
    e.preventDefault();
    setSuccess("");
    setError("");
    setSubmitting(true);
    try {
      await agreementsService.create({
        tenant: Number(form.tenant),
        property_address: form.property_address.trim(),
        lease_start: form.lease_start,
        lease_end: form.lease_end || null,
        monthly_rent: form.monthly_rent,
        status: form.status,
      });
      setSuccess("Agreement created.");
      setForm({
        tenant: "",
        property_address: "",
        lease_start: "",
        lease_end: "",
        monthly_rent: "",
        status: "draft",
      });
      await load();
    } catch (e) {
      setError(formatApiErrors(e.body) || e.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function patchStatus(id, status) {
    setSuccess("");
    setError("");
    try {
      await agreementsService.update(id, { status });
      setSuccess("Status updated.");
      await load();
    } catch (e) {
      setError(formatApiErrors(e.body) || e.message);
    }
  }

  return (
    <div className="page stack">
      <div>
        <h1>Agreements</h1>
        <p className="module-purpose muted">
          Create leases for a tenant user ID (use Find tenants to copy <code>User ID</code>), then track status
          and consent before reporting.
        </p>
      </div>

      <FormAlert type="error" message={error} />
      <FormAlert type="success" message={success} />

      <section>
        <h2 className="h2">New agreement</h2>
        <form className="form-card" onSubmit={handleCreate}>
          <div className="field-row">
            <label className="field">
              <span>Tenant user ID</span>
              <input
                type="number"
                min="1"
                value={form.tenant}
                onChange={(e) => updateForm("tenant", e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>Monthly rent</span>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.monthly_rent}
                onChange={(e) => updateForm("monthly_rent", e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>Status</span>
              <select value={form.status} onChange={(e) => updateForm("status", e.target.value)}>
                {AGREEMENT_STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className="field">
            <span>Property address</span>
            <textarea
              rows={3}
              value={form.property_address}
              onChange={(e) => updateForm("property_address", e.target.value)}
              required
            />
          </label>
          <div className="field-row">
            <label className="field">
              <span>Lease start</span>
              <input
                type="date"
                value={form.lease_start}
                onChange={(e) => updateForm("lease_start", e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>Lease end (optional)</span>
              <input
                type="date"
                value={form.lease_end}
                onChange={(e) => updateForm("lease_end", e.target.value)}
              />
            </label>
          </div>
          <button type="submit" className="btn btn--primary" disabled={submitting}>
            {submitting ? "Saving…" : "Create agreement"}
          </button>
        </form>
      </section>

      <section>
        <div className="inline-actions">
          <h2 className="h2" style={{ margin: 0 }}>
            Your agreements
          </h2>
          <button type="button" className="btn btn--ghost btn--sm" onClick={load} disabled={loading}>
            Refresh
          </button>
        </div>
        {loading ? (
          <p className="muted">Loading…</p>
        ) : items.length === 0 ? (
          <p className="muted">No agreements yet.</p>
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Tenant</th>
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
                    <td>{row.tenant_name ?? row.tenant}</td>
                    <td>{row.property_address}</td>
                    <td>{row.lease_start}</td>
                    <td className="data-table__num">{row.monthly_rent}</td>
                    <td>{row.has_consent ? "Yes" : "No"}</td>
                    <td>
                      <select
                        className="select-inline"
                        value={row.status}
                        onChange={(e) => patchStatus(row.id, e.target.value)}
                        aria-label={`Status for agreement ${row.id}`}
                      >
                        {AGREEMENT_STATUS_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </td>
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
      </section>

      <AgreementPrintOutlet
        viewerRole="landlord"
        target={printTarget}
        onDone={() => setPrintTarget(null)}
      />
    </div>
  );
}
