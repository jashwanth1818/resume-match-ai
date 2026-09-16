import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import API from "./api";

function History() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [scoreFilter, setScoreFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const response = await API.get("history/");
        setHistory(response.data);
      } catch (err) {
        console.error("History loading error:", err);
        setError("Unable to load match history.");
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, []);

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this analysis?"
    );

    if (!confirmed) return;

    try {
      await API.delete(`history/${id}/`);

      setHistory((currentHistory) =>
        currentHistory.filter((item) => item.id !== id)
      );
    } catch (err) {
      console.error("Delete error:", err);
      setError("Unable to delete this analysis.");
    }
  };

  const filteredHistory = useMemo(() => {
    let results = [...history];

    if (search.trim()) {
      results = results.filter((item) =>
        item.resume_name
          .toLowerCase()
          .includes(search.toLowerCase().trim())
      );
    }

    if (scoreFilter === "excellent") {
      results = results.filter(
        (item) => Number(item.match_score) >= 80
      );
    } else if (scoreFilter === "good") {
      results = results.filter(
        (item) =>
          Number(item.match_score) >= 60 &&
          Number(item.match_score) < 80
      );
    } else if (scoreFilter === "moderate") {
      results = results.filter(
        (item) =>
          Number(item.match_score) >= 40 &&
          Number(item.match_score) < 60
      );
    } else if (scoreFilter === "low") {
      results = results.filter(
        (item) => Number(item.match_score) < 40
      );
    }

    if (sortBy === "newest") {
      results.sort(
        (a, b) =>
          new Date(b.created_at) -
          new Date(a.created_at)
      );
    } else if (sortBy === "oldest") {
      results.sort(
        (a, b) =>
          new Date(a.created_at) -
          new Date(b.created_at)
      );
    } else if (sortBy === "highest") {
      results.sort(
        (a, b) =>
          Number(b.match_score) -
          Number(a.match_score)
      );
    } else if (sortBy === "lowest") {
      results.sort(
        (a, b) =>
          Number(a.match_score) -
          Number(b.match_score)
      );
    }

    return results;
  }, [history, search, scoreFilter, sortBy]);

  const getScoreClass = (score) => {
    const value = Number(score);

    if (value >= 80) return "history-score-excellent";
    if (value >= 60) return "history-score-good";
    if (value >= 40) return "history-score-moderate";

    return "history-score-low";
  };

  return (
    <div className="history-page">

      <main className="history-container">

        {/* Page Header */}
        <section className="history-hero">

          <div>
            <p className="history-eyebrow">
              ANALYSIS ACTIVITY
            </p>

            <h1>Match History</h1>

            <p className="history-hero-description">
              Review your previous resume analyses,
              compare match scores, and track your progress.
            </p>
          </div>

          <Link
            to="/"
            className="history-analyze-button"
          >
            <span>＋</span>
            Analyze Resume
          </Link>

        </section>

        {/* Loading */}
        {loading && (
          <div className="history-state-card">
            <div className="history-spinner"></div>

            <h3>Loading your analyses</h3>

            <p>
              Please wait while we retrieve your match history.
            </p>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="history-error">
            <span>⚠</span>
            {error}
          </div>
        )}

        {!loading && !error && (
          <>

            {/* Filters */}
            <section className="history-toolbar">

              <div className="history-search">

                <span className="history-search-icon">
                  🔍
                </span>

                <input
                  type="text"
                  placeholder="Search by resume name..."
                  value={search}
                  onChange={(e) =>
                    setSearch(e.target.value)
                  }
                />

                {search && (
                  <button
                    className="history-clear-search"
                    onClick={() => setSearch("")}
                    type="button"
                  >
                    ×
                  </button>
                )}

              </div>

              <select
                value={scoreFilter}
                onChange={(e) =>
                  setScoreFilter(e.target.value)
                }
                className="history-select"
              >
                <option value="all">
                  All Scores
                </option>

                <option value="excellent">
                  Excellent — 80%+
                </option>

                <option value="good">
                  Good — 60–79%
                </option>

                <option value="moderate">
                  Moderate — 40–59%
                </option>

                <option value="low">
                  Low — Below 40%
                </option>
              </select>

              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value)
                }
                className="history-select"
              >
                <option value="newest">
                  Newest First
                </option>

                <option value="oldest">
                  Oldest First
                </option>

                <option value="highest">
                  Highest Score
                </option>

                <option value="lowest">
                  Lowest Score
                </option>
              </select>

            </section>

            {/* Result Count */}
            <div className="history-count">

              <span>
                Showing
              </span>

              <strong>
                {filteredHistory.length}
              </strong>

              <span>
                of
              </span>

              <strong>
                {history.length}
              </strong>

              <span>
                analyses
              </span>

            </div>

            {/* Empty */}
            {history.length === 0 && (
              <div className="history-state-card">

                <div className="history-empty-icon">
                  ✨
                </div>

                <h3>
                  No analyses yet
                </h3>

                <p>
                  Analyze your resume against a job
                  description to see your results here.
                </p>

                <Link
                  to="/"
                  className="history-primary-button"
                >
                  Analyze Your First Resume →
                </Link>

              </div>
            )}

            {/* No filter results */}
            {history.length > 0 &&
              filteredHistory.length === 0 && (
                <div className="history-state-card">

                  <div className="history-empty-icon">
                    🔍
                  </div>

                  <h3>
                    No matching analyses
                  </h3>

                  <p>
                    Try changing your search or score filters.
                  </p>

                  <button
                    className="history-secondary-button"
                    onClick={() => {
                      setSearch("");
                      setScoreFilter("all");
                    }}
                  >
                    Clear Filters
                  </button>

                </div>
              )}

            {/* History List */}
            {filteredHistory.length > 0 && (
              <section className="history-list">

                {filteredHistory.map((item) => (

                  <article
                    className="history-item"
                    key={item.id}
                  >

                    {/* File information */}
                    <div className="history-file">

                      <div className="history-icon">
                        📄
                      </div>

                      <div className="history-file-info">

                        <h3>
                          {item.resume_name}
                        </h3>

                        <p className="history-date">
                          {new Date(
                            item.created_at
                          ).toLocaleString()}
                        </p>

                        <div className="history-skills">

                          <span className="matching-skill-count">
                            ✓ {item.matching_skills.length} matching skills
                          </span>

                          <span className="missing-skill-count">
                            {item.missing_skills.length} missing skills
                          </span>

                        </div>

                      </div>

                    </div>

                    {/* Right side */}
                    <div className="history-actions">

                      <div className="history-score-box">

                        <span>
                          MATCH SCORE
                        </span>

                        <strong
                          className={getScoreClass(
                            item.match_score
                          )}
                        >
                          {item.match_score}%
                        </strong>

                      </div>

                      <Link
                        to={`/history/${item.id}`}
                        className="history-view-button"
                      >
                        View Analysis →
                      </Link>

                      <button
                        className="history-delete-button"
                        onClick={() =>
                          handleDelete(item.id)
                        }
                      >
                        Delete
                      </button>

                    </div>

                  </article>

                ))}

              </section>
            )}

          </>
        )}

      </main>

    </div>
  );
}

export default History;