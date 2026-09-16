import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    confirm_password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    const fullName = formData.full_name.trim();
    const email = formData.email.trim().toLowerCase();

    // -----------------------------
    // FRONTEND VALIDATION
    // -----------------------------

    if (!fullName) {
      setError("Please enter your full name.");
      return;
    }

    if (!email) {
      setError("Please enter your email address.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (formData.password !== formData.confirm_password) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        "http://127.0.0.1:8000/api/matcher/auth/register/",
        {
          full_name: fullName,
          email: email,
          password: formData.password,
          confirm_password: formData.confirm_password,
        }
      );

      // -----------------------------
      // REGISTRATION SUCCESS
      // -----------------------------

      navigate("/login", {
        state: {
          message:
            response.data.message ||
            "Account created successfully. Please check your email and verify your account before signing in.",
        },
      });

    } catch (err) {
      // -----------------------------
      // ERROR HANDLING
      // -----------------------------

      const data = err.response?.data;

      if (data?.error) {
        setError(data.error);
      } else if (data?.email) {
        setError(
          Array.isArray(data.email)
            ? data.email[0]
            : data.email
        );
      } else if (data?.password) {
        setError(
          Array.isArray(data.password)
            ? data.password[0]
            : data.password
        );
      } else if (data?.confirm_password) {
        setError(
          Array.isArray(data.confirm_password)
            ? data.confirm_password[0]
            : data.confirm_password
        );
      } else {
        setError(
          "Unable to create your account. Please try again."
        );
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">

      {/* Background effects */}
      <div className="auth-bg-glow auth-bg-glow-one"></div>
      <div className="auth-bg-glow auth-bg-glow-two"></div>

      <div className="auth-card">

        {/* --------------------------------
            BRAND
        --------------------------------- */}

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

        {/* --------------------------------
            HEADER
        --------------------------------- */}

        <div className="auth-header">

          <h1>
            Create your account
          </h1>

          <p>
            Start optimizing your resume
            for your next opportunity.
          </p>

        </div>

        {/* --------------------------------
            ERROR
        --------------------------------- */}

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

        {/* --------------------------------
            FORM
        --------------------------------- */}

        <form
          className="auth-form"
          onSubmit={handleSubmit}
        >

          {/* Full Name */}

          <div className="auth-field">

            <label htmlFor="full_name">
              Full Name
            </label>

            <input
              id="full_name"
              name="full_name"
              type="text"
              placeholder="Enter your full name"
              value={formData.full_name}
              onChange={handleChange}
              autoComplete="name"
              disabled={loading}
            />

          </div>

          {/* Email */}

          <div className="auth-field">

            <label htmlFor="email">
              Email Address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter your email address"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              disabled={loading}
            />

          </div>

          {/* Password */}

          <div className="auth-field">

            <div className="field-label-row">

              <label htmlFor="password">
                Password
              </label>

            </div>

            <div className="password-wrapper">

              <input
                id="password"
                name="password"
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                disabled={loading}
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowPassword(
                    !showPassword
                  )
                }
                disabled={loading}
              >
                {showPassword
                  ? "Hide"
                  : "Show"}
              </button>

            </div>

          </div>

          {/* Confirm Password */}

          <div className="auth-field">

            <div className="field-label-row">

              <label htmlFor="confirm_password">
                Confirm Password
              </label>

            </div>

            <div className="password-wrapper">

              <input
                id="confirm_password"
                name="confirm_password"
                type={
                  showConfirmPassword
                    ? "text"
                    : "password"
                }
                placeholder="Confirm your password"
                value={
                  formData.confirm_password
                }
                onChange={handleChange}
                autoComplete="new-password"
                disabled={loading}
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowConfirmPassword(
                    !showConfirmPassword
                  )
                }
                disabled={loading}
              >
                {showConfirmPassword
                  ? "Hide"
                  : "Show"}
              </button>

            </div>

          </div>

          {/* Password requirement */}

          <div className="password-hint">
            Use at least 8 characters for
            your password.
          </div>

          {/* Submit */}

          <button
            type="submit"
            className="auth-primary-button"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="button-spinner"></span>
                Creating account...
              </>
            ) : (
              "Create Account"
            )}
          </button>

        </form>

        {/* --------------------------------
            LOGIN LINK
        --------------------------------- */}

        <div className="auth-footer">

          <span>
            Already have an account?
          </span>

          <Link to="/login">
            Sign in
          </Link>

        </div>

        {/* --------------------------------
            EMAIL VERIFICATION NOTE
        --------------------------------- */}

        <div className="verification-note">

          <span className="verification-note-icon">
            ✉
          </span>

          <span>
            You'll receive a verification
            email after creating your account.
          </span>

        </div>

      </div>
    </div>
  );
}

export default Register;