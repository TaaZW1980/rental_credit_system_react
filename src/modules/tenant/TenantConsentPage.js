import { useCallback, useEffect, useState } from "react";
import { ConsentSignatureModal } from "../../shared/components/ConsentSignatureModal";
import { FormAlert } from "../../shared/components/FormAlert";
import { agreementsService, consentsService } from "../../shared/api/services";
import { formatApiErrors, normalizeList } from "../../shared/utils/api";

export function TenantConsentPage() {
  const [pending, setPending] = useState([]);
  const [signedConsents, setSignedConsents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [modalAgreement, setModalAgreement] = useState(null);

  const load = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const [agData, cData] = await Promise.all([
        agreementsService.list(),
        consentsService.list(),
      ]);
      const agreements = normalizeList(agData);
      setPending(agreements.filter((a) => !a.has_consent));
      setSignedConsents(normalizeList(cData));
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
        <h1>Consent</h1>
        <p className="module-purpose muted">
          Pending leases need your <strong>signature on the pad</strong>. Below, you can also review consent
          records already on file.
        </p>
      </div>

      <FormAlert type="error" message={error} />
      <FormAlert type="success" message={success} />

      <div className="inline-actions">
        <button type="button" className="btn btn--ghost btn--sm" onClick={load} disabled={loading}>
          Refresh
        </button>
      </div>

      <section>
        <h2 className="h2">Needs your signature</h2>
        {loading ? (
          <p className="muted">Loading…</p>
        ) : pending.length === 0 ? (
          <p className="muted">No pending agreements — either none exist or consent is already on file.</p>
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Landlord</th>
                  <th>Property</th>
                  <th>Start</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {pending.map((row) => (
                  <tr key={row.id}>
                    <td>{row.id}</td>
                    <td>{row.landlord_name ?? row.landlord}</td>
                    <td>{row.property_address}</td>
                    <td>{row.lease_start}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn--primary btn--sm"
                        onClick={() => setModalAgreement(row)}
                      >
                        Sign consent
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h2 className="h2">Signed consent records</h2>
        {loading ? null : signedConsents.length === 0 ? (
          <p className="muted">You have not signed consent for any agreement yet.</p>
        ) : (
          <div className="data-table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Consent ID</th>
                  <th>Agreement</th>
                  <th>Version</th>
                  <th>Signed</th>
                  <th>Signature</th>
                </tr>
              </thead>
              <tbody>
                {signedConsents.map((c) => (
                  <tr key={c.id}>
                    <td>{c.id}</td>
                    <td>{c.agreement}</td>
                    <td>{c.consent_version}</td>
                    <td>{c.signed_at ? new Date(c.signed_at).toLocaleString() : "—"}</td>
                    <td>{c.has_signature ? "Captured" : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <ConsentSignatureModal
        agreement={modalAgreement}
        isOpen={Boolean(modalAgreement)}
        onClose={() => setModalAgreement(null)}
        onSuccess={(agreementId) => {
          setSuccess(`Consent recorded for agreement #${agreementId}.`);
          load();
        }}
      />
    </div>
  );
}
