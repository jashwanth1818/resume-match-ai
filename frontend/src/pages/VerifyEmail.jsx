import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import API from "../api";

function VerifyEmail() {
  const { uid, token } = useParams();

  const [status, setStatus] = useState("verifying");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        const response = await API.get(
          `auth/verify-email/${uid}/${token}/`
        );

        setStatus("success");
        setMessage(
          response.data.message ||
            "Your email has been verified successfully."
        );
      } catch (error) {
        setStatus("error");
        setMessage(
          error.response?.data?.error ||
            "This verification link is invalid or expired."
        );
      }
    };

    verifyEmail();
  }, [uid, token]);

  return (
    <div className="auth-shell">
      <div className="auth-bg-glow auth-bg-glow-one"></div>
      <div className="auth-bg-glow auth-bg-glow-two"></div>

      <div className="auth-card verification-card">

        <div className="auth-brand">
          <div className="brand-icon">R</div>
          <div>
            <div className="brand-name">ResumeMatch AI</div>
            <div className="brand-tagline">
              Resume intelligence platform
            </div>
          </div>
        </div>

        {status === "verifying" && (
          <div className="verification-content">
            <div className="verification-icon loading-icon">
              ⏳
            </div>

            <h1>Verifying your email</h1>

            <p>
              Please wait while we verify your
              email address.
            </p>

            <div className="verification-loader">
              <span></span>
            </div>
          </div>
        )}

        {status === "success" && (
          <div className="verification-content">
            <div className="verification-icon success-icon">
              ✓
            </div>

            <h1>Email verified!</h1>

            <p>{message}</p>

            <Link
              to="/login"
              className="auth-primary-button verification-button"
            >
              Continue to Sign In
            </Link>
          </div>
        )}

        {status === "error" && (
          <div className="verification-content">
            <div className="verification-icon error-icon">
              !
            </div>

            <h1>Verification failed</h1>

            <p>{message}</p>

            <Link
              to="/login"
              className="auth-primary-button verification-button"
            >
              Back to Sign In
            </Link>

            <Link
              to="/register"
              className="verification-secondary-link"
            >
              Create a new account
            </Link>
          </div>
        )}

      </div>
    </div>
  );
}

export default VerifyEmail;