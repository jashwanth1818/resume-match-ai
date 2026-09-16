import { useState } from "react";
import API from "../api";
import { jsPDF } from "jspdf";
import "./Analyze.css";

function Analyze() {
  const [resume, setResume] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragActive, setDragActive] = useState(false);

  // ================================
  // FILE HANDLING
  // ================================

  const handleFile = (file) => {
    if (!file) return;

    if (file.type !== "application/pdf") {
      setError("Please upload a PDF resume.");
      return;
    }

    setResume(file);
    setError("");
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);

    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  // ================================
  // ANALYZE
  // ================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!resume) {
      setError("Please upload your resume PDF.");
      return;
    }

    if (!jobDescription.trim()) {
      setError("Please enter the job description.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();

    formData.append("resume", resume);
    formData.append("job_description", jobDescription);

    try {
      const response = await API.post(
        "match/",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setResult(response.data);

      setTimeout(() => {
        document
          .getElementById("analysis-results")
          ?.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
      }, 100);

    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.error ||
          "Something went wrong while analyzing the resume."
      );
    } finally {
      setLoading(false);
    }
  };

  // ================================
  // MATCH LEVEL
  // ================================

  const getMatchLevel = (score) => {
    if (score >= 80) return "Excellent Match";
    if (score >= 60) return "Good Match";
    if (score >= 40) return "Moderate Match";
    return "Low Match";
  };

  // ================================
  // DOWNLOAD PDF
  // ================================

  const downloadReport = () => {
    if (!result) return;

    const doc = new jsPDF();

    const pageWidth = doc.internal.pageSize.getWidth();

    let y = 20;

    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");

    doc.text("ResumeMatch AI", 20, y);

    y += 10;

    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");

    doc.text(
      "Resume & Job Description Analysis Report",
      20,
      y
    );

    y += 15;

    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");

    doc.text("Resume:", 20, y);

    doc.setFont("helvetica", "normal");

    doc.text(
      resume?.name || "Uploaded Resume",
      45,
      y
    );

    y += 12;

    doc.setFont("helvetica", "bold");

    doc.text(
      `Overall Match Score: ${result.match_score}%`,
      20,
      y
    );

    y += 10;

    doc.setFont("helvetica", "normal");

    doc.text(
      `Skill Match: ${result.skill_score}%`,
      20,
      y
    );

    y += 8;

    doc.text(
      `Text Similarity: ${result.similarity_score}%`,
      20,
      y
    );

    y += 15;

    doc.setFont("helvetica", "bold");

    doc.text("Matching Skills", 20, y);

    y += 8;

    doc.setFont("helvetica", "normal");

    if (result.matching_skills?.length > 0) {
      result.matching_skills.forEach((skill) => {
        doc.text(`• ${skill}`, 25, y);
        y += 7;

        if (y > 275) {
          doc.addPage();
          y = 20;
        }
      });
    } else {
      doc.text(
        "No matching skills found.",
        25,
        y
      );

      y += 8;
    }

    y += 7;

    doc.setFont("helvetica", "bold");

    doc.text("Missing Skills", 20, y);

    y += 8;

    doc.setFont("helvetica", "normal");

    if (result.missing_skills?.length > 0) {
      result.missing_skills.forEach((skill) => {
        doc.text(`• ${skill}`, 25, y);
        y += 7;

        if (y > 275) {
          doc.addPage();
          y = 20;
        }
      });
    } else {
      doc.text(
        "No major missing skills found.",
        25,
        y
      );

      y += 8;
    }

    y += 7;

    doc.setFont("helvetica", "bold");

    doc.text("Resume Suggestions", 20, y);

    y += 8;

    doc.setFont("helvetica", "normal");

    result.suggestions?.forEach((suggestion) => {
      const lines = doc.splitTextToSize(
        `• ${suggestion}`,
        pageWidth - 45
      );

      doc.text(lines, 25, y);

      y += lines.length * 7 + 3;

      if (y > 275) {
        doc.addPage();
        y = 20;
      }
    });

    if (y > 250) {
      doc.addPage();
      y = 20;
    }

    y += 7;

    doc.setFont("helvetica", "bold");

    doc.text("Score Calculation", 20, y);

    y += 8;

    doc.setFont("helvetica", "normal");

    doc.text(
      `(${result.skill_score}% × 70%) + (${result.similarity_score}% × 30%)`,
      25,
      y
    );

    y += 8;

    doc.text(
      `Final Score: ${result.match_score}%`,
      25,
      y
    );

    y += 18;

    doc.setFontSize(9);

    doc.text(
      "Generated by ResumeMatch AI",
      20,
      y
    );

    doc.save(
      `ResumeMatch_Report_${result.match_score}.pdf`
    );
  };

  // ================================
  // RESET ANALYSIS
  // ================================

  const resetAnalysis = () => {
    setResume(null);
    setJobDescription("");
    setResult(null);
    setError("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <div className="analyze-page">

      {/* =================================
          HERO
      ================================= */}

      <section className="analyze-hero">

        <div className="hero-badge">
          <span className="hero-badge-dot"></span>
          AI-POWERED RESUME ANALYSIS
        </div>

        <h1>
          Analyze Your Resume
          <span> Smarter.</span>
        </h1>

        <p>
          Discover how well your resume matches a job
          description and identify the skills you need
          to improve your chances.
        </p>

      </section>


      {/* =================================
          ANALYZER CARD
      ================================= */}

      <section className="analyzer-wrapper">

        <div className="analyzer-card">

          <div className="analyzer-card-header">

            <div>
              <div className="step-label">
                STEP 01
              </div>

              <h2>
                Upload Your Resume
              </h2>

              <p>
                Upload your latest resume in PDF format.
              </p>
            </div>

            <div className="step-number">
              01
            </div>

          </div>


          <form onSubmit={handleSubmit}>

            {/* ==============================
                UPLOAD
            ============================== */}

            <div
              className={`premium-upload ${
                dragActive ? "drag-active" : ""
              } ${resume ? "has-file" : ""}`}
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => {
                setDragActive(false);
              }}
              onDrop={handleDrop}
            >

              <input
                id="resume-upload"
                type="file"
                accept=".pdf"
                onChange={(e) =>
                  handleFile(e.target.files[0])
                }
              />

              {!resume ? (
                <label htmlFor="resume-upload">

                  <div className="upload-icon-wrapper">
                    <span>↑</span>
                  </div>

                  <h3>
                    Drop your resume here
                  </h3>

                  <p>
                    or click to browse from your computer
                  </p>

                  <div className="upload-format">
                    PDF files only • Max recommended size 10MB
                  </div>

                  <span className="browse-button">
                    Choose PDF
                  </span>

                </label>
              ) : (
                <div className="selected-file">

                  <div className="file-icon">
                    PDF
                  </div>

                  <div className="file-details">

                    <strong>
                      {resume.name}
                    </strong>

                    <span>
                      {(resume.size / 1024 / 1024).toFixed(2)} MB
                    </span>

                  </div>

                  <button
                    type="button"
                    className="remove-file"
                    onClick={() => setResume(null)}
                  >
                    ×
                  </button>

                </div>
              )}

            </div>


            {/* ==============================
                JOB DESCRIPTION
            ============================== */}

            <div className="job-section">

              <div className="analyzer-card-header job-header">

                <div>
                  <div className="step-label">
                    STEP 02
                  </div>

                  <h2>
                    Add Job Description
                  </h2>

                  <p>
                    Paste the job description you want
                    to compare against your resume.
                  </p>
                </div>

                <div className="step-number">
                  02
                </div>

              </div>


              <div className="textarea-wrapper">

                <textarea
                  value={jobDescription}
                  onChange={(e) =>
                    setJobDescription(e.target.value)
                  }
                  placeholder="Paste the complete job description here..."
                  rows={12}
                />

                <div className="textarea-footer">

                  <span>
                    {jobDescription.length} characters
                  </span>

                  <span>
                    AI will analyze skills & content
                  </span>

                </div>

              </div>

            </div>


            {/* ==============================
                ERROR
            ============================== */}

            {error && (
              <div className="analyze-error">
                <span>!</span>
                {error}
              </div>
            )}


            {/* ==============================
                ACTION
            ============================== */}

            <div className="analyze-action">

              <button
                type="submit"
                className="analyze-main-button"
                disabled={loading}
              >

                {loading ? (
                  <>
                    <span className="button-spinner"></span>
                    Analyzing Resume...
                  </>
                ) : (
                  <>
                    <span>✦</span>
                    Analyze Resume
                    <span className="button-arrow">
                      →
                    </span>
                  </>
                )}

              </button>

              <p>
                Your resume is analyzed securely for
                skill and job compatibility.
              </p>

            </div>

          </form>

        </div>

      </section>


      {/* =================================
          RESULTS
      ================================= */}

      {result && (

        <section
          className="analysis-results"
          id="analysis-results"
        >

          {/* ==============================
              RESULT HEADER
          ============================== */}

          <div className="results-heading">

            <div>

              <div className="hero-badge">
                <span className="hero-badge-dot"></span>
                ANALYSIS COMPLETE
              </div>

              <h2>
                Your Resume Analysis
              </h2>

              <p>
                Here's how your resume compares with
                the job description.
              </p>

            </div>

            <button
              className="new-analysis-button"
              onClick={resetAnalysis}
            >
              + New Analysis
            </button>

          </div>


          {/* ==============================
              SCORE
          ============================== */}

          <div className="score-result-card">

            <div className="score-left">

              <div className="score-label">
                OVERALL MATCH SCORE
              </div>

              <div className="score-ring">

                <div
                  className="score-ring-progress"
                  style={{
                    "--score": `${result.match_score * 3.6}deg`,
                  }}
                ></div>

                <div className="score-ring-inner">

                  <strong>
                    {result.match_score}%
                  </strong>

                  <span>
                    Match
                  </span>

                </div>

              </div>

            </div>


            <div className="score-info">

              <span className="match-status">
                {getMatchLevel(result.match_score)}
              </span>

              <h2>
                Resume compatibility
              </h2>

              <p>
                Your resume has been compared against
                the skills, terminology and content
                found in the provided job description.
              </p>

              <div className="score-info-line">
                <span>
                  Resume
                </span>

                <strong>
                  {resume?.name}
                </strong>
              </div>

              <button
                className="download-report-button"
                onClick={downloadReport}
              >
                ↓ Download Analysis Report
              </button>

            </div>

          </div>


          {/* ==============================
              METRICS
          ============================== */}

          <div className="metric-grid">

            <div className="metric-card-new">

              <div className="metric-top">
                <span className="metric-symbol">
                  ◈
                </span>

                <span className="metric-tag">
                  SKILLS
                </span>
              </div>

              <strong>
                {result.skill_score}%
              </strong>

              <p>
                Skill Match
              </p>

              <div className="metric-bar">
                <span
                  style={{
                    width: `${result.skill_score}%`,
                  }}
                ></span>
              </div>

            </div>


            <div className="metric-card-new">

              <div className="metric-top">
                <span className="metric-symbol">
                  ◉
                </span>

                <span className="metric-tag">
                  NLP
                </span>
              </div>

              <strong>
                {result.similarity_score}%
              </strong>

              <p>
                Text Similarity
              </p>

              <div className="metric-bar">
                <span
                  style={{
                    width: `${result.similarity_score}%`,
                  }}
                ></span>
              </div>

            </div>


            <div className="metric-card-new">

              <div className="metric-top">
                <span className="metric-symbol success">
                  ✓
                </span>

                <span className="metric-tag">
                  FOUND
                </span>
              </div>

              <strong>
                {result.matching_skills?.length || 0}
              </strong>

              <p>
                Matching Skills
              </p>

              <div className="metric-text">
                Skills detected in both
              </div>

            </div>


            <div className="metric-card-new">

              <div className="metric-top">
                <span className="metric-symbol warning">
                  !
                </span>

                <span className="metric-tag">
                  IMPROVE
                </span>
              </div>

              <strong>
                {result.missing_skills?.length || 0}
              </strong>

              <p>
                Missing Skills
              </p>

              <div className="metric-text">
                Skills worth adding
              </div>

            </div>

          </div>


          {/* ==============================
              SCORE EXPLANATION
          ============================== */}

          <section className="score-explanation-new">

            <div className="explanation-heading">

              <div>
                <span>
                  HOW IT WORKS
                </span>

                <h2>
                  Score Breakdown
                </h2>

                <p>
                  Your final score combines technical
                  skill coverage and resume-to-job
                  text similarity.
                </p>
              </div>

              <div className="nlp-badge">
                ✦ NLP ANALYSIS
              </div>

            </div>


            <div className="breakdown-grid">

              <div className="breakdown-item">

                <div className="breakdown-icon">
                  🎯
                </div>

                <div className="breakdown-content">

                  <h3>
                    Skill Match
                  </h3>

                  <p>
                    Required skills detected
                    in your resume.
                  </p>

                </div>

                <div className="breakdown-value">
                  <strong>
                    {result.skill_score}%
                  </strong>

                  <span>
                    × 70%
                  </span>
                </div>

              </div>


              <div className="breakdown-item">

                <div className="breakdown-icon">
                  🧠
                </div>

                <div className="breakdown-content">

                  <h3>
                    Text Similarity
                  </h3>

                  <p>
                    Similarity between your resume
                    and the job description.
                  </p>

                </div>

                <div className="breakdown-value">
                  <strong>
                    {result.similarity_score}%
                  </strong>

                  <span>
                    × 30%
                  </span>
                </div>

              </div>

            </div>


            <div className="formula-box">

              <span>
                ({result.skill_score}% × 70%)
              </span>

              <b>+</b>

              <span>
                ({result.similarity_score}% × 30%)
              </span>

              <b>=</b>

              <strong>
                {result.match_score}%
              </strong>

            </div>

          </section>


          {/* ==============================
              SKILLS
          ============================== */}

          <div className="skills-grid">

            {/* MATCHING */}

            <section className="skills-card matching">

              <div className="skills-card-heading">

                <div className="skills-title-icon">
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


              <div className="skill-pills">

                {result.matching_skills?.length > 0 ? (
                  result.matching_skills.map(
                    (skill) => (
                      <span
                        className="skill-pill matching-pill"
                        key={skill}
                      >
                        ✓ {skill}
                      </span>
                    )
                  )
                ) : (
                  <div className="empty-state">
                    No matching skills found.
                  </div>
                )}

              </div>

            </section>


            {/* MISSING */}

            <section className="skills-card missing">

              <div className="skills-card-heading">

                <div className="skills-title-icon">
                  !
                </div>

                <div>
                  <h2>
                    Missing Skills
                  </h2>

                  <p>
                    Skills required by the job but
                    not detected in your resume.
                  </p>
                </div>

              </div>


              <div className="skill-pills">

                {result.missing_skills?.length > 0 ? (
                  result.missing_skills.map(
                    (skill) => (
                      <span
                        className="skill-pill missing-pill"
                        key={skill}
                      >
                        + {skill}
                      </span>
                    )
                  )
                ) : (
                  <div className="empty-state">
                    No major missing skills found.
                  </div>
                )}

              </div>

            </section>

          </div>


          {/* ==============================
              SUGGESTIONS
          ============================== */}

          <section className="suggestions-card">

            <div className="suggestions-header">

              <div>

                <span>
                  AI RECOMMENDATIONS
                </span>

                <h2>
                  Improve Your Resume
                </h2>

                <p>
                  Practical suggestions based on
                  the analysis results.
                </p>

              </div>

              <div className="suggestions-icon">
                ✦
              </div>

            </div>


            <div className="suggestions-list">

              {result.suggestions?.map(
                (suggestion, index) => (

                  <div
                    className="suggestion-item"
                    key={index}
                  >

                    <span className="suggestion-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <p>
                      {suggestion}
                    </p>

                    <span className="suggestion-arrow">
                      →
                    </span>

                  </div>

                )
              )}

            </div>

          </section>


          {/* ==============================
              FOOTER
          ============================== */}

          <div className="analysis-footer">

            <span>
              ✦
            </span>

            Analysis generated by
            <strong>
              ResumeMatch AI
            </strong>

          </div>

        </section>

      )}

    </div>
  );
}

export default Analyze;