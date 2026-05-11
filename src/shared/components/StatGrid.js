import "./stat-grid.css";

/**
 * @param {{ label: string, value: React.ReactNode }[]} items
 */
export function StatGrid({ items }) {
  return (
    <div className="stat-grid">
      {items.map(({ label, value }) => (
        <div key={label} className="stat-card">
          <div className="stat-card__value">{value ?? "—"}</div>
          <div className="stat-card__label">{label}</div>
        </div>
      ))}
    </div>
  );
}
