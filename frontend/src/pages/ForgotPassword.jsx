import { useState } from "react";
import { Link } from "react-router-dom";
import API from "../api";

function ForgotPassword() {
  const [email, setEmail] = useState("");

  const [loading, setLoading] = useState(false);

  const [success, setSuccess] = useState(false);

  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess(false);

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setError("Please enter your email address.");
      return;
    }

    try {
      setLoading(true);

      const response = await API.post(
        "auth/forgot-password/",
        {
          email: cleanEmail,
        }
      );

      setSuccess(true);

    } catch (err) {

      setError(
        err.response?.data?.error ||
        "Unable to process your request. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">

      <div className="auth-bg-glow auth-bg-glow-one"></div>
      <div className="auth-bg-glow auth-bg-glow-two"></div>

      <div className="auth-card">

        {/* BRAND */}

        <div className="auth-brand">

          <div className="brand-icon">
            R
          </div>

          <div>

            <div className="brand-name">
              ResumeMatch AI
            </div>

            <div className="brand-tagline">
              Resume intelligence platform
            </div>

          </div>

        </div>


        {!success ? (

          <>
            {/* HEADER */}

            <div className="auth-header">

              <h1>
                Forgot your password?
              </h1>

              <p>
                Enter your email and we'll send
                you a secure password reset link.
              </p>

            </div>


            {/* ERROR */}

            {error && (
              <div className="auth-error">

                <span className="auth-error-icon">
                  !
                </span>

                <span>
                  {error}
                </span>

              </div>
            )}


            {/* FORM */}

            <form
              className="auth-form"
              onSubmit={handleSubmit}
            >

              <div className="auth-field">

                <label htmlFor="email">
                  Email Address
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                  autoComplete="email"
                  disabled={loading}
                />

              </div>


              <button
                type="submit"
                className="auth-primary-button"
                disabled={loading}
              >

                {loading ? (
                  <>
                    <span className="button-spinner"></span>
                    Sending reset email...
                  </>
                ) : (
                  "Send Reset Link"
                )}

              </button>

            </form>


            {/* BACK TO LOGIN */}

            <div className="auth-footer">

              <span>
                Remember your password?
              </span>

              <Link to="/login">
                Sign in
              </Link>

            </div>

          </>

        ) : (

          /* SUCCESS */

          <div className="verification-content">

            <div className="verification-icon success-icon">
              ✓
            </div>

            <h1>
              Check your email
            </h1>

            <p>
              If an account exists for
              <strong> {email.trim()} </strong>,
              we've sent a password reset link
              to that address.
            </p>

            <p>
              Open the email and click the
              reset link to create a new password.
            </p>

            <Link
              to="/login"
              className="auth-primary-button verification-button"
            >
              Back to Sign In
            </Link>

          </div>

        )}

      </div>

    </div>
  );
}

export default ForgotPassword;