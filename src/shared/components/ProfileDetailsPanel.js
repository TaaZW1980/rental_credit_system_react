import "./profile-details.css";

function formatDateTime(iso) {
  if (iso == null || iso === "") return null;
  try {
    return new Date(iso).toLocaleString();
  } catch {
    return iso;
  }
}

/**
 * @param {{ label: string, value: React.ReactNode }[]} entries
 */
export function ProfileDetailsPanel({ title, entries }) {
  return (
    <section className="profile-panel">
      {title ? <h2 className="h2">{title}</h2> : null}
      <dl className="profile-details">
        {entries.map(({ label, value }) => (
          <div className="profile-details__row" key={label}>
            <dt>{label}</dt>
            <dd>{value === null || value === undefined || value === "" ? "—" : value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function userDetailEntries(user) {
  if (!user) return [];
  return [
    { label: "User ID", value: user.id },
    { label: "Username", value: user.username },
    { label: "Email", value: user.email },
    { label: "First name", value: user.first_name },
    { label: "Last name", value: user.last_name },
    { label: "Role", value: user.role },
    { label: "Member since", value: formatDateTime(user.date_joined) },
    { label: "Last login", value: formatDateTime(user.last_login) },
  ];
}
