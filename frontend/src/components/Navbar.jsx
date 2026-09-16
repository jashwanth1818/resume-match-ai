import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import API from "../api";

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);

  useEffect(() => {
    const loadUser = async () => {
      const token = localStorage.getItem("access_token");

      if (!token) {
        return;
      }

      try {
        const response = await API.get(
          "profile/"
        );

        setUser(response.data);
      } catch (error) {
        console.error(
          "Unable to load user:",
          error
        );
      }
    };

    loadUser();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("remember_me");

    navigate("/login");
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const fullName =
    user?.full_name || "User";

  const initial =
    fullName.charAt(0).toUpperCase();

  return (
    <header className="navbar">

      {/* Brand */}
      <Link
        to="/dashboard"
        className="navbar-brand"
      >
        <div className="navbar-logo">
          R
        </div>

        <span className="navbar-brand-text">
          ResumeMatch <strong>AI</strong>
        </span>
      </Link>

      {/* Navigation */}
      <nav className="navbar-nav">

        <Link
          to="/dashboard"
          className={`navbar-link ${
            isActive("/dashboard")
              ? "active"
              : ""
          }`}
        >
          Dashboard
        </Link>

        <Link
          to="/"
          className={`navbar-link ${
            isActive("/")
              ? "active"
              : ""
          }`}
        >
          Analyze
        </Link>

        <Link
          to="/saved-jobs"
          className={`navbar-link ${
            isActive("/saved-jobs")
              ? "active"
              : ""
          }`}
        >
          Saved Jobs
        </Link>

        <Link
          to="/history"
          className={`navbar-link ${
            isActive("/history")
              ? "active"
              : ""
          }`}
        >
          History
        </Link>
        <Link
  to="/settings"
  className={`navbar-link ${
    isActive("/settings")
      ? "active"
      : ""
  }`}
>
  Settings
</Link>


      </nav>

      {/* Right side */}
      <div className="navbar-right">

        {/* Profile */}
        <Link
          to="/profile"
          className={`navbar-user-profile ${
            isActive("/profile")
              ? "profile-active"
              : ""
          }`}
        >
          <div className="navbar-avatar">
            {initial}
          </div>

          <span className="navbar-user-name">
            {fullName}
          </span>
        </Link>

        {/* Sign out */}
        <button
          type="button"
          className="navbar-signout"
          onClick={handleLogout}
        >
          Sign out
        </button>

      </div>

    </header>
  );
}

export default Navbar;