/** DRF may paginate later; keep list handling consistent. */
export function normalizeList(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.results)) return data.results;
  return [];
}

/** Turn validation dict or { detail } into a single string for alerts. */
export function formatApiErrors(data) {
  if (data == null || typeof data !== "object") return "";
  if (data.detail != null) {
    if (Array.isArray(data.detail)) return data.detail.map(String).join(" ");
    return String(data.detail);
  }
  return Object.entries(data)
    .map(([key, val]) => {
      if (Array.isArray(val)) return `${key}: ${val.join(" ")}`;
      if (val && typeof val === "object") return `${key}: ${formatApiErrors(val)}`;
      return `${key}: ${val}`;
    })
    .join("; ");
}
