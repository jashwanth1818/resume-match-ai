import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "./api";
import Navbar from "./components/Navbar";

function Profile() {
  const [profile, setProfile] = useState(null);

  const [historyCount, setHistoryCount] = useState(0);
  const [savedJobsCount, setSavedJobsCount] = useState(0);

  const [fullName, setFullName] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const [profileResponse, historyResponse, jobsResponse] =
          await Promise.all([
            API.get("profile/"),
            API.get("history/"),
            API.get("saved-jobs/"),
          ]);

        setProfile(profileResponse.data);
        setFullName(profileResponse.data.full_name || "");

        setHistoryCount(
          Array.isArray(historyResponse.data)
            ? historyResponse.data.length
            : 0
        );

        setSavedJobsCount(
          Array.isArray(jobsResponse.data)
            ? jobsResponse.data.length
            : 0
        );
      } catch (err) {
        console.error("Profile loading error:", err);

        setError("Unable to load your profile.");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!fullName.trim()) {
      setError("Full name cannot be empty.");
      return;
    }

    try {
      setSaving(true);

      const response = await API.patch("profile/", {
        full_name: fullName.trim(),
      });

      setProfile((current) => ({
        ...current,
        full_name: response.data.full_name,
      }));

      setFullName(response.data.full_name);

      setMessage("Profile updated successfully.");
    } catch (err) {
      console.error("Profile update error:", err);

      setError(
        err.response?.data?.error ||
          "Unable to update your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    try {
      setChangingPassword(true);

      const response = await API.post(
        "profile/change-password/",
        {
          current_password: currentPassword,
          new_password: newPassword,
          confirm_password: confirmPassword,
        }
      );

      setMessage(
        response.data.message ||
          "Password changed successfully."
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      console.error("Password change error:", err);

      setError(
        err.response?.data?.error ||
          "Unable to change password."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />

        <main className="profile-page">
          <div className="profile-loading">
            <div className="profile-spinner"></div>
            <p>Loading your profile...</p>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="profile-page">

        {/* Header */}
        <section className="profile-heading">

          <div>
            <span className="profile-eyebrow">
              ACCOUNT
            </span>

            <h1>Your Profile</h1>

            <p>
              Manage your account information and
              security preferences.
            </p>
          </div>

          <Link
            to="/dashboard"
            className="profile-back-button"
          >
            ← Dashboard
          </Link>

        </section>

        {/* Messages */}
        {message && (
          <div className="profile-success">
            ✓ {message}
          </div>
        )}

        {error && (
          <div className="profile-error">
            {error}
          </div>
        )}

        {/* Profile Overview */}
        <section className="profile-layout">

          {/* Left */}
          <div className="profile-main">

            <div className="profile-card">

              <div className="profile-card-header">

                <div>
                  <span className="profile-section-label">
                    PERSONAL INFORMATION
                  </span>

                  <h2>Profile details</h2>

                  <p>
                    Keep your personal information up to date.
                  </p>
                </div>

                <div className="profile-avatar-large">
                  {profile?.full_name
                    ? profile.full_name.charAt(0).toUpperCase()
                    : "U"}
                </div>

              </div>

              <form
                className="profile-form"
                onSubmit={handleProfileSave}
              >

                <div className="profile-field">

                  <label>Full name</label>

                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) =>
                      setFullName(e.target.value)
                    }
                    placeholder="Enter your full name"
                  />

                </div>

                <div className="profile-field">

                  <label>Email address</label>

                  <input
                    type="email"
                    value={profile?.email || ""}
                    disabled
                  />

                  <span className="profile-field-note">
                    Your email address is used for login.
                  </span>

                </div>

                <div className="profile-form-actions">

                  <button
                    type="submit"
                    className="profile-primary-button"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : "Save Changes"}
                  </button>

                </div>

              </form>

            </div>

            {/* Password */}
            <div className="profile-card">

              <div className="profile-card-header">

                <div>
                  <span className="profile-section-label">
                    SECURITY
                  </span>

                  <h2>Change password</h2>

                  <p>
                    Use a strong password to keep your
                    account secure.
                  </p>
                </div>

                <div className="security-icon">
                  🔐
                </div>

              </div>

              <form
                className="profile-form"
                onSubmit={handlePasswordChange}
              >

                <div className="profile-field">

                  <label>Current password</label>

                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) =>
                      setCurrentPassword(e.target.value)
                    }
                    placeholder="Enter current password"
                  />

                </div>

                <div className="profile-password-row">

                  <div className="profile-field">

                    <label>New password</label>

                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) =>
                        setNewPassword(e.target.value)
                      }
                      placeholder="Minimum 8 characters"
                    />

                  </div>

                  <div className="profile-field">

                    <label>Confirm password</label>

                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) =>
                        setConfirmPassword(e.target.value)
                      }
                      placeholder="Repeat new password"
                    />

                  </div>

                </div>

                <div className="profile-form-actions">

                  <button
                    type="submit"
                    className="profile-secondary-button"
                    disabled={changingPassword}
                  >
                    {changingPassword
                      ? "Updating..."
                      : "Update Password"}
                  </button>

                </div>

              </form>

            </div>

          </div>

          {/* Right */}
          <aside className="profile-sidebar">

            <div className="profile-summary-card">

              <div className="profile-summary-avatar">
                {profile?.full_name
                  ? profile.full_name.charAt(0).toUpperCase()
                  : "U"}
              </div>

              <h2>
                {profile?.full_name || "User"}
              </h2>

              <p>
                {profile?.email}
              </p>

              <div className="profile-member">
                ✓ Account active
              </div>

            </div>

            <div className="profile-stats-card">

              <span className="profile-section-label">
                YOUR ACTIVITY
              </span>

              <div className="profile-stat">

                <div className="profile-stat-icon">
                  ◈
                </div>

                <div>
                  <strong>{historyCount}</strong>
                  <span>Resume analyses</span>
                </div>

              </div>

              <div className="profile-stat">

                <div className="profile-stat-icon">
                  ☆
                </div>

                <div>
                  <strong>{savedJobsCount}</strong>
                  <span>Saved jobs</span>
                </div>

              </div>

            </div>

            <div className="profile-tip-card">

              <span>💡</span>

              <div>
                <strong>Profile tip</strong>

                <p>
                  Keep your profile information
                  accurate so your ResumeMatch
                  workspace stays organized.
                </p>
              </div>

            </div>

          </aside>

        </section>

      </main>
    </>
  );
}

export default Profile;