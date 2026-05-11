import { useEffect, useRef } from "react";
import { useReactToPrint } from "react-to-print";
import { AgreementPrintSheet } from "./AgreementPrintSheet";
import "./agreement-print.css";

/**
 * Renders a hidden printable document when `target` is set; triggers the browser print dialog.
 */
export function AgreementPrintOutlet({ viewerRole, target, onDone }) {
  const printRef = useRef(null);
  const reactToPrintFn = useReactToPrint({
    contentRef: printRef,
    documentTitle: target ? `Rental-agreement-${target.id}` : "Agreement",
    onAfterPrint: onDone,
  });

  useEffect(() => {
    if (!target) return undefined;
    const t = setTimeout(() => {
      reactToPrintFn();
    }, 150);
    return () => clearTimeout(t);
  }, [target, reactToPrintFn]);

  return (
    <div className="print-offscreen" aria-hidden="true">
      <div ref={printRef}>
        {target ? <AgreementPrintSheet agreement={target} viewerRole={viewerRole} /> : null}
      </div>
    </div>
  );
}
