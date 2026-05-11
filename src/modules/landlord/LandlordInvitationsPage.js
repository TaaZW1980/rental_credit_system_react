import { useCallback, useEffect, useState } from "react";
import { FormAlert } from "../../shared/components/FormAlert";
import { invitationsService } from "../../shared/api/services";
import { formatApiErrors, normalizeList } from "../../shared/utils/api";

function invitationStatus(row) {
  if (row.redeemed_at) return "Redeemed";
  const expires = row.expires_at ? new Date(row.expires_at) : null;
  if (expires && expires < new Date()) return "Expired";
  return "Pending";
}

export function LandlordInvitationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [copiedId, setCopiedId] = useState(null);

  const load = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const data = await invitationsService.list();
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

  async function handleCreate(e) {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      await invitationsService.create({ email: email.trim() });
      setEmail("");
      await load();
    } catch (err) {
      setFormError(formatApiErrors(err.body) || err.message || "Could not create invitation.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCopy(link, id) {
    try {
      await navigator.clipboard.writeText(link);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setFormError("Could not copy to clipboard.");
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Remove this pending invitation?")) return;
    setError("");
    try {
      await invitationsService.remove(id);
      await load();
    } catch (e) {
      setError(formatApiErrors(e.body) || e.message);
    }
  }

  return (
    <div className="page stack">
      <div>
        <h1>Tenant invitations</h1>
        <p className="module-purpose muted">
          Invite a tenant by email. They will open your link, confirm their email, and register as a tenant.
          Each invitation expires after seven days if unused.
        </p>
      </div>

      <FormAlert type="error" message={error} />

      <form className="form-card" onSubmit={handleCreate} style={{ maxWidth: "28rem" }}>
        {formError && <p className="form-error">{formError}</p>}
        <label className="field">
          <span>Tenant email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="tenant@example.com"
            required
            autoComplete="email"
          />
        </label>
        <button type="submit" className="btn btn--primary" disabled={submitting}>
          {submitting ? "Sending…" : "Create invitation"}
        </button>
      </form>

      <div className="inline-actions">
        <button type="button" className="btn btn--ghost btn--sm" onClick={load} disabled={loading}>
          Refresh
        </button>
      </div>

      {loading ? (
        <p className="muted">Loading…</p>
      ) : items.length === 0 ? (
        <p className="muted">No invitations yet.</p>
      ) : (
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Status</th>
                <th>Expires</th>
                <th>Link</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {items.map((row) => {
                const status = invitationStatus(row);
                const canDelete = status === "Pending";
                return (
                  <tr key={row.id}>
                    <td>{row.email}</td>
                    <td>{status}</td>
                    <td>
                      {row.expires_at
                        ? new Date(row.expires_at).toLocaleString(undefined, {
                            dateStyle: "short",
                            timeStyle: "short",
                          })
                        : "—"}
                    </td>
                    <td>
                      {row.invite_url ? (
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => handleCopy(row.invite_url, row.id)}
                        >
                          {copiedId === row.id ? "Copied" : "Copy link"}
                        </button>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>
                      {canDelete ? (
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => handleDelete(row.id)}
                        >
                          Remove
                        </button>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
