import { useState } from "react";
import { FormAlert } from "../../shared/components/FormAlert";
import { tenantSearchService } from "../../shared/api/services";
import { formatApiErrors, normalizeList } from "../../shared/utils/api";

export function LandlordTenantSearchPage() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  async function handleSearch(e) {
    e.preventDefault();
    setError("");
    setCopied("");
    setLoading(true);
    try {
      const data = await tenantSearchService.search(q.trim());
      setResults(normalizeList(data));
    } catch (err) {
      setResults([]);
      setError(formatApiErrors(err.body) || err.message);
    } finally {
      setLoading(false);
    }
  }

  async function copyId(userId) {
    try {
      await navigator.clipboard.writeText(String(userId));
      setCopied(String(userId));
      setTimeout(() => setCopied(""), 2000);
    } catch {
      setCopied("");
    }
  }

  return (
    <div className="page stack">
      <div>
        <h1>Find tenants</h1>
        <p className="module-purpose muted">
          Search by username or name. Use <strong>User ID</strong> when creating an agreement.
        </p>
      </div>

      <FormAlert type="error" message={error} />

      <form className="form-card inline-actions" onSubmit={handleSearch} style={{ flexWrap: "wrap" }}>
        <label className="field" style={{ flex: "1 1 220px", margin: 0 }}>
          <span>Search</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Username or name"
          />
        </label>
        <button type="submit" className="btn btn--primary" disabled={loading}>
          {loading ? "Searching…" : "Search"}
        </button>
      </form>

      {results.length === 0 && !loading && !error ? (
        <p className="muted">Enter a query to see tenant profiles (max 50 results).</p>
      ) : null}

      {results.length > 0 && (
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>User ID</th>
                <th>Username</th>
                <th>Name</th>
                <th className="data-table__num">Score</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {results.map((row) => (
                <tr key={row.id}>
                  <td>{row.user_id}</td>
                  <td>{row.username}</td>
                  <td>
                    {[row.first_name, row.last_name].filter(Boolean).join(" ") || "—"}
                  </td>
                  <td className="data-table__num">{row.credit_score ?? "—"}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => copyId(row.user_id)}
                    >
                      {copied === String(row.user_id) ? "Copied" : "Copy user ID"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
