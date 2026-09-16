import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import API from "./api";

function HistoryDetails() {
  const { id } = useParams();

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDetails = async () => {
      try {
        const response = await API.get(
          `history/${id}/details/`
        );

        setResult(response.data);
      } catch (err) {
        console.error("Details loading error:", err);

        setError("Unable to load analysis details.");
      } finally {
        setLoading(false);
      }
    };

    loadDetails();
  }, [id]);

  const getScoreClass = (score) => {
    const value = Number(score);

    if (value >= 80) return "details-score-excellent";
    if (value >= 60) return "details-score-good";
    if (value >= 40) return "details-score-moderate";

    return "details-score-low";
  };

  const getScoreMessage = (score) => {
    const value = Number(score);

    if (value >= 80) {
      return "Excellent match. Your resume aligns strongly with this role.";
    }

    if (value >= 60) {
      return "Good match. A few improvements could make your resume stronger.";
    }

    if (value >= 40) {
      return "Moderate match. Consider improving your resume for this role.";
    }

    return "Low match. Focus on the missing skills and requirements below.";
  };

  if (loading) {
    return (
      <div className="details-page">
        <main className="details-container">
          <div className="details-state-card">
            <div className="details-spinner"></div>

            <h3>Loading analysis</h3>

            <p>
              Preparing your resume analysis details...
            </p>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className="details-page">
        <main className="details-container">
          <div className="details-state-card details-error-state">

            <div className="details-error-icon">
              ⚠
            </div>

            <h3>
              Unable to load analysis
            </h3>

            <p>
              {error}
            </p>

            <Link
              to="/history"
              className="details-primary-button"
            >
              ← Back to History
            </Link>

          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="details-page">

      <main className="details-container">

        {/* =================================================
            PAGE HEADER
            ================================================= */}

        <section className="details-hero">

          <div className="details-hero-left">

            <Link
              to="/history"
              className="details-back-link"
            >
              ← Back to Match History
            </Link>

            <p className="details-eyebrow">
              ANALYSIS REPORT
            </p>

            <h1>
              {result.resume_name}
            </h1>

            <p className="details-date">
              Analyzed on{" "}
              {new Date(
                result.created_at
              ).toLocaleString()}
            </p>

          </div>

          <Link
            to="/"
            className="details-analyze-button"
          >
            ＋ Analyze Another
          </Link>

        </section>

        {/* =================================================
            SCORE HERO
            ================================================= */}

        <section className="details-score-card">

          <div className="details-score-info">

            <p className="details-score-eyebrow">
              OVERALL MATCH SCORE
            </p>

            <h2>
              {result.match_score}%
            </h2>

            <div
              className={`details-score-status ${getScoreClass(
                result.match_score
              )}`}
            >
              {Number(result.match_score) >= 80
                ? "Excellent Match"
                : Number(result.match_score) >= 60
                ? "Good Match"
                : Number(result.match_score) >= 40
                ? "Moderate Match"
                : "Needs Improvement"}
            </div>

            <p className="details-score-message">
              {getScoreMessage(result.match_score)}
            </p>

          </div>

          <div className="details-score-visual">

            <div
              className={`details-score-ring ${getScoreClass(
                result.match_score
              )}`}
              style={{
                "--score": result.match_score
              }}
            >
              <div className="details-score-ring-inner">
                <strong>
                  {result.match_score}%
                </strong>

                <span>
                  Match
                </span>
              </div>
            </div>

          </div>

        </section>

        {/* =================================================
            QUICK STATS
            ================================================= */}

        <section className="details-stats">

          <div className="details-stat">

            <div className="details-stat-icon matching">
              ✓
            </div>

            <div>
              <span>
                MATCHING SKILLS
              </span>

              <strong>
                {result.matching_skills.length}
              </strong>

              <small>
                Skills found
              </small>
            </div>

          </div>

          <div className="details-stat">

            <div className="details-stat-icon missing">
              !
            </div>

            <div>
              <span>
                MISSING SKILLS
              </span>

              <strong>
                {result.missing_skills.length}
              </strong>

              <small>
                Skills to consider
              </small>
            </div>

          </div>

          <div className="details-stat">

            <div className="details-stat-icon suggestions">
              ✦
            </div>

            <div>
              <span>
                SUGGESTIONS
              </span>

              <strong>
                {result.suggestions.length}
              </strong>

              <small>
                Improvement ideas
              </small>
            </div>

          </div>

        </section>

        {/* =================================================
            TWO COLUMN SKILLS
            ================================================= */}

        <section className="details-two-column">

          {/* Matching Skills */}

          <article className="details-content-card">

            <div className="details-card-heading">

              <div className="details-heading-icon matching">
                ✓
              </div>

              <div>
                <h2>
                  Matching Skills
                </h2>

                <p>
                  Skills found in both your resume
                  and the job description.
                </p>
              </div>

            </div>

            {result.matching_skills.length > 0 ? (

              <div className="details-skill-list">

                {result.matching_skills.map(
                  (skill) => (
                    <span
                      className="details-skill matching"
                      key={skill}
                    >
                      ✓ {skill}
                    </span>
                  )
                )}

              </div>

            ) : (

              <div className="details-empty-inline">
                No matching skills found.
              </div>

            )}

          </article>

          {/* Missing Skills */}

          <article className="details-content-card">

            <div className="details-card-heading">

              <div className="details-heading-icon missing">
                !
              </div>

              <div>
                <h2>
                  Missing Skills
                </h2>

                <p>
                  Skills required by the job but not
                  detected in your resume.
                </p>
              </div>

            </div>

            {result.missing_skills.length > 0 ? (

              <div className="details-skill-list">

                {result.missing_skills.map(
                  (skill) => (
                    <span
                      className="details-skill missing"
                      key={skill}
                    >
                      + {skill}
                    </span>
                  )
                )}

              </div>

            ) : (

              <div className="details-empty-inline success">
                ✓ No major missing skills found.
              </div>

            )}

          </article>

        </section>

        {/* =================================================
            SUGGESTIONS
            ================================================= */}

        <section className="details-content-card details-suggestions-card">

          <div className="details-card-heading">

            <div className="details-heading-icon suggestions">
              ✦
            </div>

            <div>
              <h2>
                Resume Improvement Suggestions
              </h2>

              <p>
                Recommendations based on the
                identified gaps in your resume.
              </p>
            </div>

          </div>

          {result.suggestions.length > 0 ? (

            <div className="details-suggestion-list">

              {result.suggestions.map(
                (suggestion, index) => (

                  <div
                    className="details-suggestion"
                    key={index}
                  >

                    <div className="suggestion-number">
                      {index + 1}
                    </div>

                    <p>
                      {suggestion}
                    </p>

                  </div>

                )
              )}

            </div>

          ) : (

            <div className="details-empty-inline success">
              ✓ No additional suggestions at this time.
            </div>

          )}

        </section>

        {/* =================================================
            JOB DESCRIPTION
            ================================================= */}

        <section className="details-content-card">

          <div className="details-card-heading">

            <div className="details-heading-icon job">
              JD
            </div>

            <div>
              <h2>
                Job Description
              </h2>

              <p>
                The job description used for this analysis.
              </p>
            </div>

          </div>

          <div className="details-job-description">
            {result.job_description}
          </div>

        </section>

        {/* =================================================
            BOTTOM ACTIONS
            ================================================= */}

        <div className="details-bottom-actions">

          <Link
            to="/history"
            className="details-secondary-button"
          >
            ← Back to History
          </Link>

          <Link
            to="/"
            className="details-primary-button"
          >
            Analyze Another Resume →
          </Link>

        </div>

      </main>

    </div>
  );
}

export default HistoryDetails;