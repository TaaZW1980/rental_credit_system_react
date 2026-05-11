import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { authService, profilesService } from "../../shared/api/services";
import { FormAlert } from "../../shared/components/FormAlert";
import { ProfileDetailsPanel, userDetailEntries } from "../../shared/components/ProfileDetailsPanel";
import { formatApiErrors } from "../../shared/utils/api";

export function LandlordProfilePage() {
  const { refreshUser } = useAuth();
  const [detail, setDetail] = useState(null);
  const [profileForm, setProfileForm] = useState({ phone: "", organization_name: "" });
  const [accountForm, setAccountForm] = useState({
    email: "",
    first_name: "",
    last_name: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingAccount, setSavingAccount] = useState(false);

  const load = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const data = await profilesService.landlordMe();
      setDetail(data);
      setProfileForm({
        phone: data.phone ?? "",
        organization_name: data.organization_name ?? "",
      });
      const u = data.user;
      setAccountForm({
        email: u?.email ?? "",
        first_name: u?.first_name ?? "",
        last_name: u?.last_name ?? "",
      });
    } catch (e) {
      setError(formatApiErrors(e.body) || e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function updateProfile(field, value) {
    setProfileForm((f) => ({ ...f, [field]: value }));
  }

  function updateAccount(field, value) {
    setAccountForm((f) => ({ ...f, [field]: value }));
  }

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setSuccess("");
    setError("");
    setSavingProfile(true);
    try {
      await profilesService.patchLandlordMe({
        phone: profileForm.phone.trim(),
        organization_name: profileForm.organization_name.trim(),
      });
      setSuccess("Landlord profile saved.");
      await load();
    } catch (e) {
      setError(formatApiErrors(e.body) || e.message);
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleAccountSubmit(e) {
    e.preventDefault();
    setSuccess("");
    setError("");
    setSavingAccount(true);
    try {
      await authService.updateMe({
        email: accountForm.email.trim(),
        first_name: accountForm.first_name.trim(),
        last_name: accountForm.last_name.trim(),
      });
      setSuccess("Account details saved.");
      await refreshUser();
      await load();
    } catch (e) {
      setError(formatApiErrors(e.body) || e.message);
    } finally {
      setSavingAccount(false);
    }
  }

  const landlordRecordEntries = detail
    ? [
        { label: "Profile ID", value: detail.id },
        {
          label: "Verification",
          value: detail.is_verified ? "Verified" : "Not verified",
        },
        { label: "Phone", value: detail.phone },
        { label: "Organization", value: detail.organization_name },
      ]
    : [];

  return (
    <div className="page stack">
      <div>
        <h1>Landlord profile</h1>
        <p className="module-purpose muted">
          Full account and landlord record below. Edit sections update the API separately.
        </p>
      </div>

      <FormAlert type="error" message={error} />
      <FormAlert type="success" message={success} />

      {loading ? (
        <p className="muted">Loading…</p>
      ) : detail ? (
        <>
          <ProfileDetailsPanel title="Account" entries={userDetailEntries(detail.user)} />
          <ProfileDetailsPanel title="Landlord profile record" entries={landlordRecordEntries} />

          <section>
            <h2 className="h2">Edit account</h2>
            <p className="muted" style={{ marginTop: 0 }}>
              Username and role are managed by the system; you can update email and your name.
            </p>
            <form className="form-card" onSubmit={handleAccountSubmit}>
              <label className="field">
                <span>Email</span>
                <input
                  type="email"
                  value={accountForm.email}
                  onChange={(e) => updateAccount("email", e.target.value)}
                  required
                />
              </label>
              <div className="field-row">
                <label className="field">
                  <span>First name</span>
                  <input
                    value={accountForm.first_name}
                    onChange={(e) => updateAccount("first_name", e.target.value)}
                  />
                </label>
                <label className="field">
                  <span>Last name</span>
                  <input
                    value={accountForm.last_name}
                    onChange={(e) => updateAccount("last_name", e.target.value)}
                  />
                </label>
              </div>
              <button type="submit" className="btn btn--primary" disabled={savingAccount}>
                {savingAccount ? "Saving…" : "Save account"}
              </button>
            </form>
          </section>

          <section>
            <h2 className="h2">Edit landlord profile</h2>
            <form className="form-card" onSubmit={handleProfileSubmit}>
              <label className="field">
                <span>Phone</span>
                <input
                  value={profileForm.phone}
                  onChange={(e) => updateProfile("phone", e.target.value)}
                />
              </label>
              <label className="field">
                <span>Organization name</span>
                <input
                  value={profileForm.organization_name}
                  onChange={(e) => updateProfile("organization_name", e.target.value)}
                />
              </label>
              <button type="submit" className="btn btn--primary" disabled={savingProfile}>
                {savingProfile ? "Saving…" : "Save landlord profile"}
              </button>
            </form>
          </section>
        </>
      ) : null}
    </div>
  );
}
