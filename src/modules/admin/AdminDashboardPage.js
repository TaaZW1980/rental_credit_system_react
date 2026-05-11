import { useCallback, useEffect, useState } from "react";
import { authService, dashboardService, disputesService } from "../../shared/api/services";
import { DISPUTE_STATUS_OPTIONS } from "../../shared/constants/domain";
import { FormAlert } from "../../shared/components/FormAlert";
import { StatGrid } from "../../shared/components/StatGrid";
import { formatApiErrors, normalizeList } from "../../shared/utils/api";

function AdminDisputeRow({ row, onSaved }) {
  const [status, setStatus] = useState(row.status);
  const [notes, setNotes] = useState(row.resolution_notes || "");
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  async function save() {
    setErr("");
    setSaving(true);
    try {
      await disputesService.patch(row.id, {
        status,
        resolution_notes: notes.trim(),
      });
      onSaved();
    } catch (e) {
      setErr(formatApiErrors(e.body) || e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <tr>
      <td>{row.id}</td>
      <td>{row.filed_by_username}</td>
      <td>
        #{row.agreement}
        <div className="muted" style={{ fontSize: "0.8rem", maxWidth: 120 }}>
          {row.property_address?.slice(0, 40)}
          {row.property_address?.length > 40 ? "…" : ""}
        </div>
      </td>
      <td>{row.rental_report ?? "—"}</td>
      <td>
        <select
          className="select-inline"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label={`Status dispute ${row.id}`}
        >
          {DISPUTE_STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </td>
      <td>
        <textarea
          rows={2}
          className="admin-dispute-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Internal / tenant-visible notes"
        />
        {err ? <p className="form-error" style={{ margin: "0.25rem 0 0" }}>{err}</p> : null}
      </td>
      <td>
        <button type="button" className="btn btn--primary btn--sm" onClick={save} disabled={saving}>
          {saving ? "…" : "Save"}
        </button>
      </td>
    </tr>
  );
}

export function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [disputes, setDisputes] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const [s, u, d] = await Promise.all([
        dashboardService.stats(),
        authService.adminUsers(),
        disputesService.list(),
      ]);
      setStats(s);
      setUsers(normalizeList(u));
      setDisputes(normalizeList(d));
    } catch (e) {
      setError(formatApiErrors(e.body) || e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const statItems =
    stats?.role === "admin"
      ? [
          { label: "Users", value: stats.users_total },
          { label: "Landlords", value: stats.users_landlords },
          { label: "Tenants", value: stats.users_tenants },
          { label: "Admins", value: stats.users_admins },
          { label: "Agreements", value: stats.agreements_total },
          { label: "Reports", value: stats.reports_total },
          { label: "Open disputes", value: stats.disputes_open },
        ]
      : [];

  return (
    <div className="page stack">
      <div>
        <h1>Admin overview</h1>
        <p className="module-purpose muted">
          Platform totals, user directory, and dispute queue. Full data entry remains in Django admin if
          needed.
        </p>
      </div>

      <FormAlert type="error" message={error} />

      <div className="inline-actions">
        <button type="button" className="btn btn--ghost btn--sm" onClick={load} disabled={loading}>
          Refresh all
        </button>
      </div>

      {statItems.length > 0 && <StatGrid items={statItems} />}

      <section>
        <h2 className="h2">Users ({users.length})</h2>
        {loading ? (
          <p className="muted">Loading…</p>
        ) : users.length === 0 ? (
          <p className="muted">No users or insufficient permission.</p>
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Active</th>
                  <th>Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.slice(0, 100).map((u) => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.username}</td>
                    <td>{u.email}</td>
                    <td>{u.role}</td>
                    <td>{u.is_active ? "Yes" : "No"}</td>
                    <td>{u.date_joined ? new Date(u.date_joined).toLocaleDateString() : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {users.length > 100 ? (
          <p className="muted">Showing first 100 users. Use API pagination later for more.</p>
        ) : null}
      </section>

      <section>
        <h2 className="h2">Dispute queue</h2>
        <p className="muted" style={{ marginTop: 0 }}>
          Update status and resolution notes; tenants and landlords see status on their lists.
        </p>
        {!loading && disputes.length === 0 ? (
          <p className="muted">No disputes in the system.</p>
        ) : null}
        {!loading && disputes.length > 0 ? (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Filer</th>
                  <th>Agr.</th>
                  <th>Rep.</th>
                  <th>Status</th>
                  <th>Notes</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {disputes.map((row) => (
                  <AdminDisputeRow key={row.id} row={row} onSaved={load} />
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>

      <p className="muted">
        Django admin: <code>/admin/</code> for raw model edits.
      </p>
    </div>
  );
}
