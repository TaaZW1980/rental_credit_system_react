import "./agreement-print.css";

const STATUS_LABELS = {
  draft: "Draft",
  active: "Active",
  ended: "Ended",
};

/**
 * @param {{ agreement: object, viewerRole: 'landlord' | 'tenant' }} props
 */
export function AgreementPrintSheet({ agreement, viewerRole }) {
  if (!agreement) return null;

  const generated = new Date().toLocaleString();
  const roleLabel = viewerRole === "landlord" ? "Landlord" : "Tenant";

  return (
    <article className="agreement-print">
      <header className="agreement-print__header">
        <h1 className="agreement-print__title">Rental agreement summary</h1>
        <p className="agreement-print__meta">
          Agreement #{agreement.id} · {roleLabel} copy · Generated {generated}
        </p>
      </header>

      <section className="agreement-print__section">
        <h2>Parties</h2>
        <dl className="agreement-print__dl">
          <div>
            <dt>Landlord</dt>
            <dd>{agreement.landlord_name ?? `User #${agreement.landlord}`}</dd>
          </div>
          <div>
            <dt>Tenant</dt>
            <dd>{agreement.tenant_name ?? `User #${agreement.tenant}`}</dd>
          </div>
        </dl>
      </section>

      <section className="agreement-print__section">
        <h2>Lease terms</h2>
        <dl className="agreement-print__dl">
          <div>
            <dt>Property address</dt>
            <dd>{agreement.property_address}</dd>
          </div>
          <div>
            <dt>Lease start</dt>
            <dd>{agreement.lease_start}</dd>
          </div>
          <div>
            <dt>Lease end</dt>
            <dd>{agreement.lease_end || "Open / not set"}</dd>
          </div>
          <div>
            <dt>Monthly rent</dt>
            <dd>{agreement.monthly_rent}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>{STATUS_LABELS[agreement.status] ?? agreement.status}</dd>
          </div>
          <div>
            <dt>Tenant consent on file</dt>
            <dd>{agreement.has_consent ? "Yes" : "No"}</dd>
          </div>
        </dl>
      </section>

      <footer className="agreement-print__footer">
        <p>
          This document is a system-generated summary for your records. It is not a substitute for legal
          lease paperwork required in your jurisdiction.
        </p>
      </footer>
    </article>
  );
}
