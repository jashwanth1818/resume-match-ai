import { useEffect, useState } from "react";
import { Link } from "react-router-dom";


function Settings() {
  const [notifications, setNotifications] = useState(() => {
    return localStorage.getItem("settings_notifications") !== "false";
  });

  const [emailUpdates, setEmailUpdates] = useState(() => {
    return localStorage.getItem("settings_email_updates") !== "false";
  });

  const [autoSave, setAutoSave] = useState(() => {
    return localStorage.getItem("settings_auto_save") !== "false";
  });

  const [saved, setSaved] = useState(false);

  useEffect(() => {
    localStorage.setItem(
      "settings_notifications",
      notifications
    );

    localStorage.setItem(
      "settings_email_updates",
      emailUpdates
    );

    localStorage.setItem(
      "settings_auto_save",
      autoSave
    );
  }, [notifications, emailUpdates, autoSave]);

  const handleSave = () => {
    localStorage.setItem(
      "settings_notifications",
      notifications
    );

    localStorage.setItem(
      "settings_email_updates",
      emailUpdates
    );

    localStorage.setItem(
      "settings_auto_save",
      autoSave
    );

    setSaved(true);

    setTimeout(() => {
      setSaved(false);
    }, 2500);
  };

  return (
    <>

      <main className="settings-page">

        {/* PAGE HEADER */}

        <div className="settings-heading">

          <div>
            <span className="settings-eyebrow">
              PREFERENCES
            </span>

            <h1>Settings</h1>

            <p>
              Customize your ResumeMatch AI experience
              and manage your preferences.
            </p>
          </div>

          <Link
            to="/dashboard"
            className="settings-back-button"
          >
            ← Dashboard
          </Link>

        </div>

        {/* SUCCESS MESSAGE */}

        {saved && (
          <div className="settings-success">
            ✓ Your preferences have been saved.
          </div>
        )}

        <div className="settings-layout">

          {/* =================================================
              MAIN SETTINGS
              ================================================= */}

          <div className="settings-main">

            {/* NOTIFICATIONS */}

            <section className="settings-card">

              <div className="settings-card-header">

                <div className="settings-card-icon">
                  🔔
                </div>

                <div>
                  <span className="settings-section-label">
                    NOTIFICATIONS
                  </span>

                  <h2>Notification preferences</h2>

                  <p>
                    Choose how ResumeMatch AI keeps you
                    informed.
                  </p>
                </div>

              </div>

              <div className="settings-options">

                <div className="settings-option">

                  <div className="settings-option-text">

                    <strong>
                      In-app notifications
                    </strong>

                    <span>
                      Show important updates and analysis
                      notifications.
                    </span>

                  </div>

                  <button
                    type="button"
                    className={`settings-toggle ${
                      notifications ? "on" : ""
                    }`}
                    onClick={() =>
                      setNotifications(!notifications)
                    }
                    aria-label="Toggle in-app notifications"
                  >
                    <span />
                  </button>

                </div>

                <div className="settings-option">

                  <div className="settings-option-text">

                    <strong>
                      Email updates
                    </strong>

                    <span>
                      Receive useful updates about your
                      ResumeMatch activity.
                    </span>

                  </div>

                  <button
                    type="button"
                    className={`settings-toggle ${
                      emailUpdates ? "on" : ""
                    }`}
                    onClick={() =>
                      setEmailUpdates(!emailUpdates)
                    }
                    aria-label="Toggle email updates"
                  >
                    <span />
                  </button>

                </div>

              </div>

            </section>

            {/* ANALYSIS PREFERENCES */}

            <section className="settings-card">

              <div className="settings-card-header">

                <div className="settings-card-icon">
                  ⚡
                </div>

                <div>
                  <span className="settings-section-label">
                    ANALYSIS
                  </span>

                  <h2>Analysis preferences</h2>

                  <p>
                    Control how your resume analysis
                    workspace behaves.
                  </p>
                </div>

              </div>

              <div className="settings-options">

                <div className="settings-option">

                  <div className="settings-option-text">

                    <strong>
                      Save analysis history
                    </strong>

                    <span>
                      Keep your completed analyses available
                      in Match History.
                    </span>

                  </div>

                  <button
                    type="button"
                    className={`settings-toggle ${
                      autoSave ? "on" : ""
                    }`}
                    onClick={() =>
                      setAutoSave(!autoSave)
                    }
                    aria-label="Toggle analysis history"
                  >
                    <span />
                  </button>

                </div>

              </div>

            </section>

            {/* ACCOUNT */}

            <section className="settings-card">

              <div className="settings-card-header">

                <div className="settings-card-icon">
                  👤
                </div>

                <div>
                  <span className="settings-section-label">
                    ACCOUNT
                  </span>

                  <h2>Account settings</h2>

                  <p>
                    Manage your personal information and
                    account security.
                  </p>
                </div>

              </div>

              <div className="settings-link-list">

                <Link
                  to="/profile"
                  className="settings-link-item"
                >

                  <div className="settings-link-icon">
                    A
                  </div>

                  <div>
                    <strong>
                      Profile
                    </strong>

                    <span>
                      Update your name and account
                      information.
                    </span>
                  </div>

                  <span className="settings-arrow">
                    →
                  </span>

                </Link>

                <Link
                  to="/profile"
                  className="settings-link-item"
                >

                  <div className="settings-link-icon security">
                    🔐
                  </div>

                  <div>
                    <strong>
                      Password & security
                    </strong>

                    <span>
                      Change your password and keep your
                      account secure.
                    </span>
                  </div>

                  <span className="settings-arrow">
                    →
                  </span>

                </Link>

              </div>

            </section>

            {/* SAVE */}

            <div className="settings-actions">

              <button
                type="button"
                className="settings-save-button"
                onClick={handleSave}
              >
                Save Preferences
              </button>

            </div>

          </div>

          {/* =================================================
              SIDEBAR
              ================================================= */}

          <aside className="settings-sidebar">

            <div className="settings-summary-card">

              <div className="settings-summary-icon">
                ⚙
              </div>

              <h3>
                Workspace preferences
              </h3>

              <p>
                Your settings are stored for this browser
                and applied to your ResumeMatch workspace.
              </p>

              <div className="settings-status">
                <span className="settings-status-dot" />
                Preferences active
              </div>

            </div>

            <div className="settings-help-card">

              <span className="settings-help-icon">
                💡
              </span>

              <div>
                <strong>
                  Pro tip
                </strong>

                <p>
                  Keep analysis history enabled so you can
                  compare your resume improvements over time.
                </p>
              </div>

            </div>

            {/* DANGER ZONE */}

            <div className="settings-danger-card">

              <span className="settings-danger-label">
                ACCOUNT
              </span>

              <h3>
                Need to leave?
              </h3>

              <p>
                You can sign out safely using the button in
                the navigation bar.
              </p>

              <Link
                to="/profile"
                className="settings-danger-link"
              >
                Manage account →
              </Link>

            </div>

          </aside>

        </div>

      </main>
    </>
  );
}

export default Settings;