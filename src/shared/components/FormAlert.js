export function FormAlert({ message, type = "error" }) {
  if (!message) return null;
  const className = type === "success" ? "banner-success" : "form-error";
  const role = type === "error" ? "alert" : "status";
  return (
    <p className={className} role={role}>
      {message}
    </p>
  );
}
