import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import "../auth/Auth.css";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/api/matcher/auth/login/",
        {
          email: email.trim().toLowerCase(),
          password,
        }
      );

      localStorage.setItem(
        "access_token",
        response.data.access
      );

      localStorage.setItem(
        "refresh_token",
        response.data.refresh
      );

      if (rememberMe) {
        localStorage.setItem(
          "remember_me",
          "true"
        );
      } else {
        localStorage.removeItem("remember_me");
      }

      navigate("/dashboard");
    } catch (err) {
      const data = err.response?.data;

      setError(
        data?.detail ||
          data?.error ||
          "Invalid email or password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">

      <div className="auth-orb auth-orb-one"></div>
      <div className="auth-orb auth-orb-two"></div>

      {/* TOP BAR */}
      <header className="auth-topbar">

        <Link to="/login" className="auth-brand">

          <span className="brand-mark">
            R
          </span>

          <span>
            ResumeMatch
            <strong> AI</strong>
          </span>

        </Link>

        <div className="secure-badge">
          <span className="secure-dot"></span>
          Secure workspace
        </div>

      </header>


      {/* MAIN */}
      <main className="auth-main">

        {/* LEFT SIDE */}
        <section className="auth-visual">

          <div className="visual-badge">
            <span>✦</span>
            AI Resume Intelligence
          </div>

          <h1>
            Turn your resume
            <br />
            into your next
            <br />
            <span>opportunity.</span>
          </h1>

          <p>
            Understand how your resume matches real
            job requirements, discover missing skills,
            and make smarter career decisions.
          </p>

          <div className="visual-stats">

            <div>
              <strong>AI</strong>
              <span>Powered Analysis</span>
            </div>

            <div>
              <strong>NLP</strong>
              <span>Smart Matching</span>
            </div>

            <div>
              <strong>100%</strong>
              <span>Private Workspace</span>
            </div>

          </div>

          <div className="analysis-preview">

            <div className="preview-top">

              <div className="preview-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>

              <span>
                Resume Analysis
              </span>

              <strong>
                LIVE
              </strong>

            </div>

            <div className="preview-content">

              <div className="preview-score">
                <div className="preview-score-circle">
                  <span>87%</span>
                </div>
              </div>

              <div className="preview-info">

                <strong>
                  Strong Match
                </strong>

                <span>
                  Python Developer
                </span>

              </div>

            </div>

            <div className="preview-bars">

              <div>
                <span>Technical Skills</span>
                <i style={{ width: "82%" }}></i>
              </div>

              <div>
                <span>Text Similarity</span>
                <i style={{ width: "74%" }}></i>
              </div>

              <div>
                <span>Experience</span>
                <i style={{ width: "78%" }}></i>
              </div>

            </div>

          </div>

        </section>


        {/* LOGIN CARD */}
        <section className="auth-panel">

          <div className="auth-card-premium">

            <div className="auth-card-glow"></div>

            <div className="auth-icon">
              ✦
            </div>

            <div className="auth-heading">

              <span className="eyebrow">
                WELCOME BACK
              </span>

              <h2>
                Sign in to your workspace
              </h2>

              <p>
                Enter your account details to continue.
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
              onSubmit={handleSubmit}
            >

              {/* EMAIL */}
              <div className="field">

                <label>
                  Email address
                </label>

                <div className="input-shell">

                  <span className="input-icon">
                    @
                  </span>

                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) =>
                      setEmail(e.target.value)
                    }
                    autoComplete="email"
                    required
                  />

                </div>

              </div>


              {/* PASSWORD */}
              <div className="field">

                <div className="field-label-row">

                  <label>
                    Password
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
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    autoComplete="current-password"
                    required
                  />

                </div>

              </div>


              {/* OPTIONS */}
              <div className="auth-options">

                <label className="remember-option">

                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) =>
                      setRememberMe(
                        e.target.checked
                      )
                    }
                  />

                  <span>
                    Remember me
                  </span>

                </label>

                <Link
                  to="/forgot-password"
                  className="forgot-password"
                >
                  Forgot password?
                </Link>

              </div>


              {/* BUTTON */}
              <button
                type="submit"
                className="premium-button"
                disabled={loading}
              >

                <span>
                  {loading
                    ? "Signing in..."
                    : "Sign in"}
                </span>

                {!loading && (
                  <span className="button-arrow">
                    →
                  </span>
                )}

              </button>

            </form>


            <div className="auth-divider">

              <span></span>

              <small>
                OR
              </small>

              <span></span>

            </div>


            <p className="create-account">

              New to ResumeMatch AI?

              <Link to="/register">
                Create an account
              </Link>

            </p>


            <p className="secure-note">
              <span>✓</span>
              Your account is protected with secure authentication.
            </p>

          </div>

          <div className="auth-footer">
            © 2026 ResumeMatch AI
          </div>

        </section>

      </main>

    </div>
  );
}

export default Login;