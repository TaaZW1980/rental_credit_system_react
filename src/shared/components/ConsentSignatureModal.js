import { useEffect, useRef, useState } from "react";
import SignatureCanvas from "react-signature-canvas";
import { consentsService } from "../api/services";
import { formatApiErrors } from "../utils/api";
import { FormAlert } from "./FormAlert";
import "./consent-signature-modal.css";

export function ConsentSignatureModal({ agreement, isOpen, onClose, onSuccess }) {
  const sigRef = useRef(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setError("");
      sigRef.current?.clear();
    }
  }, [isOpen]);

  if (!isOpen || !agreement) return null;

  function handleClear() {
    sigRef.current?.clear();
    setError("");
  }

  async function handleSubmit() {
    setError("");
    const pad = sigRef.current;
    if (!pad || pad.isEmpty()) {
      setError("Please sign in the box before submitting consent.");
      return;
    }
    let dataUrl;
    try {
      dataUrl = pad.getTrimmedCanvas().toDataURL("image/png");
    } catch {
      setError("Could not read signature. Try again or use a different browser.");
      return;
    }
    setSubmitting(true);
    try {
      await consentsService.create({
        agreement: agreement.id,
        consent_version: "1.0",
        signature: dataUrl,
      });
      onSuccess?.(agreement.id);
      onClose();
      sigRef.current?.clear();
    } catch (err) {
      setError(formatApiErrors(err.body) || err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="consent-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="consent-modal-title">
      <div className="consent-modal">
        <h2 id="consent-modal-title" className="consent-modal__title">
          Sign consent · Agreement #{agreement.id}
        </h2>
        <p className="consent-modal__intro muted">
          By signing below, you agree that your landlord may submit rental performance information (e.g. late
          payments, defaults, lease issues) for this agreement to the platform, subject to the consent
          version on file.
        </p>
        <dl className="consent-modal__summary">
          <div>
            <dt>Landlord</dt>
            <dd>{agreement.landlord_name ?? agreement.landlord}</dd>
          </div>
          <div>
            <dt>Property</dt>
            <dd>{agreement.property_address}</dd>
          </div>
        </dl>

        <FormAlert type="error" message={error} />

        <label className="consent-modal__sig-label">Your signature</label>
        <div className="consent-modal__pad">
          <SignatureCanvas
            ref={sigRef}
            canvasProps={{
              className: "consent-modal__canvas",
              width: 440,
              height: 180,
            }}
            backgroundColor="rgb(255,255,255)"
          />
        </div>
        <p className="consent-modal__hint muted">Use your finger or mouse. Clear and try again if needed.</p>

        <div className="consent-modal__actions">
          <button type="button" className="btn btn--ghost" onClick={handleClear} disabled={submitting}>
            Clear
          </button>
          <button type="button" className="btn btn--ghost" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="button" className="btn btn--primary" disabled={submitting} onClick={handleSubmit}>
            {submitting ? "Submitting…" : "Submit signed consent"}
          </button>
        </div>
      </div>
    </div>
  );
}
