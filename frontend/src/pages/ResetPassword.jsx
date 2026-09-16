import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import API from "../api";
import "../auth/Auth.css";

function ResetPassword() {
  const navigate = useNavigate();

  const { uid, token } = useParams();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const resetPassword = async (e) => {
    e.preventDefault();

    setError("");

    if (password.length < 8) {
      setError(
        "Password must contain at least 8 characters."
      );
      return;
    }

    if (password !== confirmPassword) {
      setError(
        "Passwords do not match."
      );
      return;
    }

    setLoading(true);

    try {
      await API.post(
        `auth/reset-password/${uid}/${token}/`,
        {
          password,
          confirm_password: confirmPassword,
        }
      );

      setSuccess(true);

      setTimeout(() => {
        navigate("/login");
      }, 2200);

    } catch (err) {
      setError(
        err.response?.data?.error ||
          "This reset link is invalid or expired."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">

      <div className="auth-orb auth-orb-one"></div>
      <div className="auth-orb auth-orb-two"></div>

      <header className="auth-topbar">

        <div className="auth-brand">

          <span className="brand-mark">
            R
          </span>

          <span>
            ResumeMatch
            <strong> AI</strong>
          </span>

        </div>

        <div className="secure-badge">
          <span className="secure-dot"></span>
          Secure workspace
        </div>

      </header>


      <main className="auth-main">

        <section className="auth-visual">

          <div className="visual-badge">
            <span>✦</span>
            SECURE PASSWORD RESET
          </div>

          <h1>
            Choose a new
            <br />
            <span>password.</span>
          </h1>

          <p>
            Create a strong password to protect your
            ResumeMatch AI workspace.
          </p>

          <div className="visual-stats">

            <div>
              <strong>8+</strong>
              <span>Characters</span>
            </div>

            <div>
              <strong>SECURE</strong>
              <span>Token Protected</span>
            </div>

            <div>
              <strong>24/7</strong>
              <span>Workspace Access</span>
            </div>

          </div>

        </section>


        <section className="auth-panel">

          <div className="auth-card-premium">

            <div className="auth-card-glow"></div>

            {!success ? (
              <>

                <div className="auth-icon">
                  ✦
                </div>

                <div className="auth-heading">

                  <span className="eyebrow">
                    NEW PASSWORD
                  </span>

                  <h2>
                    Reset your password
                  </h2>

                  <p>
                    Choose a strong password for your account.
                  </p>

                </div>


                {error && (
                  <div className="auth-error">
                    <span>!</span>
                    {error}
                  </div>
                )}


                <form
                  className="auth-form"
                  onSubmit={resetPassword}
                >

                  <div className="field">

                    <div className="field-label-row">

                      <label>
                        New password
                      </label>

                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() =>
                          setShowPassword(
                            !showPassword
                          )
                        }
                      >
                        {showPassword
                          ? "Hide"
                          : "Show"}
                      </button>

                    </div>

                    <div className="input-shell">

                      <span className="input-icon">
                        •••
                      </span>

                      <input
                        type={
                          showPassword
                            ? "text"
                            : "password"
                        }
                        placeholder="Create a new password"
                        value={password}
                        onChange={(e) =>
                          setPassword(e.target.value)
                        }
                        autoFocus
                        autoComplete="new-password"
                        required
                      />

                    </div>

                  </div>


                  <div className="field">

                    <div className="field-label-row">

                      <label>
                        Confirm password
                      </label>

                      <button
                        type="button"
                        className="password-toggle"
                        onClick={() =>
                          setShowConfirmPassword(
                            !showConfirmPassword
                          )
                        }
                      >
                        {showConfirmPassword
                          ? "Hide"
                          : "Show"}
                      </button>

                    </div>

                    <div className="input-shell">

                      <span className="input-icon">
                        •••
                      </span>

                      <input
                        type={
                          showConfirmPassword
                            ? "text"
                            : "password"
                        }
                        placeholder="Repeat your password"
                        value={confirmPassword}
                        onChange={(e) =>
                          setConfirmPassword(
                            e.target.value
                          )
                        }
                        autoComplete="new-password"
                        required
                      />

                    </div>

                  </div>


                  <button
                    className="premium-button"
                    type="submit"
                    disabled={loading}
                  >
                    <span>
                      {loading
                        ? "Updating password..."
                        : "Set new password"}
                    </span>

                    {!loading && (
                      <span className="button-arrow">
                        →
                      </span>
                    )}

                  </button>

                </form>

              </>
            ) : (

              <div className="reset-success">

                <div className="success-large">
                  ✓
                </div>

                <span className="eyebrow">
                  PASSWORD UPDATED
                </span>

                <h2>
                  You're all set.
                </h2>

                <p>
                  Your password has been changed successfully.
                </p>

                <div className="reset-redirect">
                  Returning to sign in...
                </div>

              </div>

            )}

          </div>

          <div className="auth-footer">
            © 2026 ResumeMatch AI
          </div>

        </section>

      </main>

    </div>
  );
}

export default ResetPassword;