export const AGREEMENT_STATUS_OPTIONS = [
  { value: "draft", label: "Draft" },
  { value: "active", label: "Active" },
  { value: "ended", label: "Ended" },
];

export const REPORT_TYPE_OPTIONS = [
  { value: "late_payment", label: "Late payment" },
  { value: "default", label: "Default" },
  { value: "lease_violation", label: "Lease violation" },
];

export const DISPUTE_STATUS_OPTIONS = [
  { value: "open", label: "Open" },
  { value: "under_review", label: "Under review" },
  { value: "resolved", label: "Resolved" },
  { value: "rejected", label: "Rejected" },
];

export function disputeStatusLabel(value) {
  return DISPUTE_STATUS_OPTIONS.find((o) => o.value === value)?.label ?? value;
}
