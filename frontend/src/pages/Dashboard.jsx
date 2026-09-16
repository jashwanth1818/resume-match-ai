import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api";


function Dashboard() {
  const navigate = useNavigate();

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("access_token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    const loadDashboard = async () => {
      try {
        const response = await api.get("history/");
        setHistory(response.data);
      } catch (err) {
        if (err.response?.status === 401) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          navigate("/login");
          return;
        }

        setError("Unable to load your dashboard.");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [token, navigate]);

  const stats = useMemo(() => {
    if (!history.length) {
      return {
        total: 0,
        average: 0,
        best: 0,
        skills: 0,
      };
    }

    const scores = history.map(
      (item) => Number(item.match_score) || 0
    );

    const average =
      scores.reduce(
        (sum, score) => sum + score,
        0
      ) / scores.length;

    const best = Math.max(...scores);

    const skills = new Set();

    history.forEach((item) => {
      (item.matching_skills || []).forEach(
        (skill) => skills.add(skill)
      );
    });

    return {
      total: history.length,
      average: Math.round(average * 10) / 10,
      best,
      skills: skills.size,
    };
  }, [history]);

  const getScoreClass = (score) => {
    if (score >= 80) {
      return "score-excellent";
    }

    if (score >= 60) {
      return "score-good";
    }

    if (score >= 40) {
      return "score-average";
    }

    return "score-low";
  };

  const getScoreLabel = (score) => {
    if (score >= 80) {
      return "Excellent match";
    }

    if (score >= 60) {
      return "Strong match";
    }

    if (score >= 40) {
      return "Moderate match";
    }

    return "Needs improvement";
  };

  return (
    <div className="dashboard-page">

      

      {/* MAIN */}
      <main className="dashboard-container">

        {/* HERO */}
        <section className="dashboard-hero">

          <div>

            <span className="dashboard-eyebrow">
              YOUR RESUME WORKSPACE
            </span>

            <h1>
              Welcome back.
              <br />
              <span>
                Let's improve your next opportunity.
              </span>
            </h1>

            <p>
              Analyze your resume against real job
              descriptions and discover exactly where
              you can improve.
            </p>

          </div>

          <Link
            to="/"
            className="dashboard-primary-button"
          >
            <span>Analyze a Resume</span>
            <span>→</span>
          </Link>

        </section>

        {/* ERROR */}
        {error && (
          <div className="dashboard-error">
            {error}
          </div>
        )}

        {/* STATS */}
        <section className="dashboard-stats">

          {/* ANALYSES */}
          <div className="dashboard-stat-card">

            <div className="stat-icon">
              ◈
            </div>

            <div>
              <span>
                ANALYSES
              </span>

              <strong>
                {loading ? "—" : stats.total}
              </strong>

              <small>
                Resume analyses completed
              </small>
            </div>

          </div>

          {/* AVERAGE SCORE */}
          <div className="dashboard-stat-card">

            <div className="stat-icon">
              %
            </div>

            <div>
              <span>
                AVERAGE SCORE
              </span>

              <strong>
                {loading
                  ? "—"
                  : `${stats.average}%`}
              </strong>

              <small>
                Across your analyses
              </small>
            </div>

          </div>

          {/* BEST MATCH */}
          <div className="dashboard-stat-card">

            <div className="stat-icon">
              ★
            </div>

            <div>
              <span>
                BEST MATCH
              </span>

              <strong>
                {loading
                  ? "—"
                  : `${stats.best}%`}
              </strong>

              <small>
                Your highest match score
              </small>
            </div>

          </div>

          {/* SKILLS */}
          <div className="dashboard-stat-card">

            <div className="stat-icon">
              ✦
            </div>

            <div>
              <span>
                SKILLS FOUND
              </span>

              <strong>
                {loading ? "—" : stats.skills}
              </strong>

              <small>
                Unique matching skills
              </small>
            </div>

          </div>

        </section>

        {/* CONTENT GRID */}
        <section className="dashboard-grid">

          {/* RECENT ANALYSES */}
          <div className="dashboard-panel">

            <div className="dashboard-panel-header">

              <div>

                <span className="panel-eyebrow">
                  ACTIVITY
                </span>

                <h2>
                  Recent analyses
                </h2>

              </div>

              <Link to="/history">
                View all →
              </Link>

            </div>

            {loading ? (

              <div className="dashboard-loading">
                Loading your analyses...
              </div>

            ) : history.length === 0 ? (

              <div className="dashboard-empty">

                <div className="empty-icon">
                  ✦
                </div>

                <h3>
                  Your workspace is ready
                </h3>

                <p>
                  Run your first resume analysis
                  to start building your insights.
                </p>

                <Link
                  to="/"
                  className="dashboard-empty-button"
                >
                  Analyze your resume →
                </Link>

              </div>

            ) : (

              <div className="recent-list">

                {history
                  .slice(0, 5)
                  .map((item) => {

                    const score =
                      Number(
                        item.match_score
                      ) || 0;

                    return (

                      <div
                        className="recent-item"
                        key={item.id}
                      >

                        <div className="recent-file-icon">
                          PDF
                        </div>

                        <div className="recent-info">

                          <h3>
                            {item.resume_name}
                          </h3>

                          <p>
                            {new Date(
                              item.created_at
                            ).toLocaleDateString(
                              undefined,
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              }
                            )}
                          </p>

                        </div>

                        <div className="recent-score">

                          <span
                            className={getScoreClass(
                              score
                            )}
                          >
                            {score}%
                          </span>

                          <small>
                            {getScoreLabel(
                              score
                            )}
                          </small>

                        </div>

                        <Link
                          to={`/history/${item.id}`}
                          className="recent-view"
                        >
                          →
                        </Link>

                      </div>

                    );
                  })}

              </div>

            )}

          </div>

          {/* QUICK ACTIONS */}
          <div className="dashboard-panel quick-panel">

            <div className="dashboard-panel-header">

              <div>

                <span className="panel-eyebrow">
                  WORKSPACE
                </span>

                <h2>
                  Quick actions
                </h2>

              </div>

            </div>

            <div className="quick-actions">

              {/* ANALYZE */}
              <Link
                to="/"
                className="quick-action primary"
              >

                <div className="quick-action-icon">
                  ✦
                </div>

                <div>

                  <strong>
                    Analyze Resume
                  </strong>

                  <span>
                    Match your resume to a job
                  </span>

                </div>

                <b>
                  →
                </b>

              </Link>

              {/* HISTORY */}
              <Link
                to="/history"
                className="quick-action"
              >

                <div className="quick-action-icon">
                  ◷
                </div>

                <div>

                  <strong>
                    Match History
                  </strong>

                  <span>
                    Review previous analyses
                  </span>

                </div>

                <b>
                  →
                </b>

              </Link>

              {/* FUTURE FEATURE */}
              <div
                className="quick-action disabled-action"
              >

                <div className="quick-action-icon">
                  ✧
                </div>

                <div>

                  <strong>
                    Resume Insights
                  </strong>

                  <span>
                    Advanced insights coming soon
                  </span>

                </div>

                <b>
                  •••
                </b>

              </div>

            </div>

            {/* TIP */}
            <div className="dashboard-tip">

              <span>
                ✦
              </span>

              <div>

                <strong>
                  Pro tip
                </strong>

                <p>
                  Compare your resume with each
                  important job before applying.
                </p>

              </div>

            </div>

          </div>

        </section>

      </main>

    </div>
  );
}

export default Dashboard;