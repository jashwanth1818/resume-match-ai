import { useEffect, useState } from "react";
import API from "../api";
import "./savedjobs.css";

function SavedJobs() {
  const [jobs, setJobs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingJob, setEditingJob] = useState(null);

  const [viewingJob, setViewingJob] = useState(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [formData, setFormData] = useState({
    company: "",
    job_title: "",
    location: "",
    job_url: "",
    job_description: "",
    notes: "",
    status: "saved",
  });

  // =====================================================
  // LOAD SAVED JOBS
  // =====================================================

  const loadJobs = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await API.get("saved-jobs/");

      setJobs(response.data);
    } catch (err) {
      console.error("LOAD JOB ERROR:", err);

      setError("Unable to load saved jobs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  // =====================================================
  // FORM CHANGE
  // =====================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // =====================================================
  // OPEN ADD FORM
  // =====================================================

  const openAddForm = () => {
    setEditingJob(null);

    setFormData({
      company: "",
      job_title: "",
      location: "",
      job_url: "",
      job_description: "",
      notes: "",
      status: "saved",
    });

    setShowForm(true);
  };

  // =====================================================
  // OPEN EDIT FORM
  // =====================================================

  const openEditForm = (job) => {
    setEditingJob(job);

    setFormData({
      company: job.company || "",
      job_title: job.job_title || "",
      location: job.location || "",
      job_url: job.job_url || "",
      job_description: job.job_description || "",
      notes: job.notes || "",
      status: job.status || "saved",
    });

    setShowForm(true);
  };

  // =====================================================
  // CLOSE FORM
  // =====================================================

  const closeForm = () => {
    setShowForm(false);
    setEditingJob(null);
  };

  // =====================================================
  // SAVE / UPDATE JOB
  // =====================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (
      !formData.company.trim() ||
      !formData.job_title.trim()
    ) {
      setError("Company and job title are required.");
      return;
    }

    if (!formData.job_description.trim()) {
      setError("Please add the job description.");
      return;
    }

    try {
      if (editingJob) {
        const response = await API.put(
          `saved-jobs/${editingJob.id}/`,
          formData
        );

        setJobs((prev) =>
          prev.map((job) =>
            job.id === editingJob.id
              ? response.data
              : job
          )
        );
      } else {
        const response = await API.post(
          "saved-jobs/",
          formData
        );

        setJobs((prev) => [
          response.data,
          ...prev,
        ]);
      }

      closeForm();
    } catch (err) {
      console.error("SAVE JOB ERROR:", err);

      const data = err.response?.data;

      if (data && typeof data === "object") {
        const messages = Object.entries(data)
          .map(([field, errors]) => {
            const message = Array.isArray(errors)
              ? errors.join(", ")
              : String(errors);

            return `${field}: ${message}`;
          })
          .join(" | ");

        setError(
          messages || "Unable to save the job."
        );
      } else {
        setError("Unable to save the job.");
      }
    }
  };

  // =====================================================
  // DELETE JOB
  // =====================================================

  const deleteJob = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this saved job?"
    );

    if (!confirmed) {
      return;
    }

    try {
      await API.delete(`saved-jobs/${id}/`);

      setJobs((prev) =>
        prev.filter((job) => job.id !== id)
      );

      // Close view modal if deleted from there
      if (viewingJob?.id === id) {
        setViewingJob(null);
      }
    } catch (err) {
      console.error("DELETE JOB ERROR:", err);

      setError("Unable to delete the job.");
    }
  };

  // =====================================================
  // FILTER JOBS
  // =====================================================

  const filteredJobs = jobs.filter((job) => {
    const searchText =
      search.trim().toLowerCase();

    const matchesSearch =
      !searchText ||
      job.company
        ?.toLowerCase()
        .includes(searchText) ||
      job.job_title
        ?.toLowerCase()
        .includes(searchText) ||
      job.location
        ?.toLowerCase()
        .includes(searchText);

    const matchesStatus =
      statusFilter === "all" ||
      job.status === statusFilter;

    return (
      matchesSearch &&
      matchesStatus
    );
  });

  // =====================================================
  // STATUS LABEL
  // =====================================================

  const getStatusLabel = (status) => {
    const labels = {
      saved: "Saved",
      applied: "Applied",
      interview: "Interview",
      rejected: "Rejected",
      offer: "Offer",
    };

    return labels[status] || "Saved";
  };

  // =====================================================
  // DATE FORMAT
  // =====================================================

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString(
      "en-GB"
    );
  };

  // =====================================================
  // RETURN
  // =====================================================

  return (
    <div className="saved-jobs-page">

      {/* =================================================
          PAGE HEADER
      ================================================= */}

      <div className="saved-jobs-container">

        <div className="saved-jobs-header">

          <div>
            <div className="saved-page-eyebrow">
              JOB TRACKER
            </div>

            <h1>Saved Jobs</h1>

            <p>
              Keep track of opportunities you're
              interested in and manage your
              application progress.
            </p>
          </div>

          <button
            className="saved-add-button"
            onClick={openAddForm}
          >
            <span>+</span>
            Add Job
          </button>

        </div>


        {/* =================================================
            STATS
        ================================================= */}

        <div className="saved-jobs-stats">

          <div className="saved-stat-card">
            <span>Total Jobs</span>
            <strong>{jobs.length}</strong>
          </div>

          <div className="saved-stat-card">
            <span>Applied</span>
            <strong>
              {
                jobs.filter(
                  (job) =>
                    job.status === "applied"
                ).length
              }
            </strong>
          </div>

          <div className="saved-stat-card">
            <span>Interviews</span>
            <strong>
              {
                jobs.filter(
                  (job) =>
                    job.status === "interview"
                ).length
              }
            </strong>
          </div>

          <div className="saved-stat-card">
            <span>Offers</span>
            <strong>
              {
                jobs.filter(
                  (job) =>
                    job.status === "offer"
                ).length
              }
            </strong>
          </div>

        </div>


        {/* =================================================
            SEARCH
        ================================================= */}

        <div className="saved-jobs-toolbar">

          <div className="saved-search-box">

            <span>⌕</span>

            <input
              type="text"
              placeholder="Search company, role or location..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

          </div>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value)
            }
            className="saved-status-filter"
          >
            <option value="all">
              All Status
            </option>

            <option value="saved">
              Saved
            </option>

            <option value="applied">
              Applied
            </option>

            <option value="interview">
              Interview
            </option>

            <option value="rejected">
              Rejected
            </option>

            <option value="offer">
              Offer
            </option>
          </select>

        </div>


        {/* =================================================
            ERROR
        ================================================= */}

        {error && (
          <div className="saved-jobs-error">
            {error}
          </div>
        )}


        {/* =================================================
            LOADING
        ================================================= */}

        {loading && (
          <div className="saved-jobs-empty">

            <div className="saved-spinner"></div>

            <h3>
              Loading saved jobs...
            </h3>

          </div>
        )}


        {/* =================================================
            EMPTY
        ================================================= */}

        {!loading &&
          filteredJobs.length === 0 && (

            <div className="saved-jobs-empty">

              <div className="saved-empty-icon">
                ☆
              </div>

              <h2>
                No saved jobs yet
              </h2>

              <p>
                Save interesting job opportunities
                here so you can track them later.
              </p>

              <button
                className="saved-add-button"
                onClick={openAddForm}
              >
                <span>+</span>
                Add Your First Job
              </button>

            </div>
          )}


        {/* =================================================
            SAVED JOB LIST
        ================================================= */}

        {!loading &&
          filteredJobs.length > 0 && (

            <div className="saved-jobs-list">

              {/* TABLE HEADER */}

              <div className="saved-jobs-list-header">

                <div>JOB</div>

                <div>LOCATION</div>

                <div>STATUS</div>

                <div>SAVED</div>

                <div>ACTIONS</div>

              </div>


              {/* JOB ROWS */}

              {filteredJobs.map((job) => (

                <div
                  className="saved-job-row"
                  key={job.id}
                >

                  {/* JOB */}

                  <div className="saved-job-info">

                    <div className="saved-company-avatar">
                      {job.company
                        ?.charAt(0)
                        .toUpperCase()}
                    </div>

                    <div>
                      <h3>
                        {job.job_title}
                      </h3>

                      <p>
                        {job.company}
                      </p>
                    </div>

                  </div>


                  {/* LOCATION */}

                  <div className="saved-job-location">
                    {job.location || "—"}
                  </div>


                  {/* STATUS */}

                  <div>
                    <span
                      className={`saved-job-status status-${job.status}`}
                    >
                      {getStatusLabel(
                        job.status
                      )}
                    </span>
                  </div>


                  {/* SAVED DATE */}

                  <div className="saved-job-date">
                    {formatDate(
                      job.created_at
                    )}
                  </div>


                  {/* ACTIONS */}

                  <div className="saved-job-actions">

                    <button
                      className="saved-action view"
                      onClick={() =>
                        setViewingJob(job)
                      }
                    >
                      View
                    </button>

                    <button
                      className="saved-action edit"
                      onClick={() =>
                        openEditForm(job)
                      }
                    >
                      Edit
                    </button>

                    <button
                      className="saved-action delete"
                      onClick={() =>
                        deleteJob(job.id)
                      }
                    >
                      Delete
                    </button>

                  </div>

                </div>

              ))}

            </div>
          )}

      </div>


      {/* =================================================
          VIEW JOB MODAL
      ================================================= */}

      {viewingJob && (

        <div
          className="saved-modal-overlay"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget
            ) {
              setViewingJob(null);
            }
          }}
        >

          <div className="saved-view-modal">

            <div className="saved-view-header">

              <div>

                <div className="saved-page-eyebrow">
                  SAVED JOB
                </div>

                <h2>
                  {viewingJob.job_title}
                </h2>

                <p>
                  {viewingJob.company}
                </p>

              </div>

              <button
                className="saved-modal-close"
                onClick={() =>
                  setViewingJob(null)
                }
              >
                ×
              </button>

            </div>


            {/* JOB META */}

            <div className="saved-view-meta">

              <div>
                <span>LOCATION</span>
                <strong>
                  {viewingJob.location || "—"}
                </strong>
              </div>

              <div>
                <span>STATUS</span>

                <strong>
                  <span
                    className={`saved-job-status status-${viewingJob.status}`}
                  >
                    {getStatusLabel(
                      viewingJob.status
                    )}
                  </span>
                </strong>
              </div>

              <div>
                <span>SAVED ON</span>
                <strong>
                  {formatDate(
                    viewingJob.created_at
                  )}
                </strong>
              </div>

            </div>


            {/* DESCRIPTION */}

            <div className="saved-view-section">

              <h3>
                Job Description
              </h3>

              <div className="saved-view-description">
                {viewingJob.job_description}
              </div>

            </div>


            {/* NOTES */}

            {viewingJob.notes && (

              <div className="saved-view-section">

                <h3>
                  Notes
                </h3>

                <div className="saved-view-notes">
                  {viewingJob.notes}
                </div>

              </div>
            )}


            {/* MODAL ACTIONS */}

            <div className="saved-view-actions">

              <button
                className="saved-modal-edit"
                onClick={() => {
                  setViewingJob(null);
                  openEditForm(viewingJob);
                }}
              >
                Edit Job
              </button>

              <button
                className="saved-modal-delete"
                onClick={() =>
                  deleteJob(viewingJob.id)
                }
              >
                Delete Job
              </button>

            </div>

          </div>

        </div>
      )}


      {/* =================================================
          ADD / EDIT MODAL
      ================================================= */}

      {showForm && (

        <div
          className="saved-modal-overlay"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget
            ) {
              closeForm();
            }
          }}
        >

          <div className="saved-form-modal">

            <div className="saved-form-header">

              <div>

                <div className="saved-page-eyebrow">
                  JOB DETAILS
                </div>

                <h2>
                  {editingJob
                    ? "Edit Saved Job"
                    : "Save a Job"}
                </h2>

              </div>

              <button
                className="saved-modal-close"
                onClick={closeForm}
              >
                ×
              </button>

            </div>


            <form
              onSubmit={handleSubmit}
              className="saved-job-form"
            >

              {/* COMPANY + TITLE */}

              <div className="saved-form-row">

                <div className="saved-form-field">

                  <label>
                    Company *
                  </label>

                  <input
                    name="company"
                    value={formData.company}
                    onChange={handleChange}
                    placeholder="e.g. Microsoft"
                  />

                </div>


                <div className="saved-form-field">

                  <label>
                    Job Title *
                  </label>

                  <input
                    name="job_title"
                    value={formData.job_title}
                    onChange={handleChange}
                    placeholder="e.g. Python Developer"
                  />

                </div>

              </div>


              {/* LOCATION + STATUS */}

              <div className="saved-form-row">

                <div className="saved-form-field">

                  <label>
                    Location
                  </label>

                  <input
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="e.g. Hyderabad / Remote"
                  />

                </div>


                <div className="saved-form-field">

                  <label>
                    Application Status
                  </label>

                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >

                    <option value="saved">
                      Saved
                    </option>

                    <option value="applied">
                      Applied
                    </option>

                    <option value="interview">
                      Interview
                    </option>

                    <option value="rejected">
                      Rejected
                    </option>

                    <option value="offer">
                      Offer
                    </option>

                  </select>

                </div>

              </div>


              {/* URL */}

              <div className="saved-form-field">

                <label>
                  Job URL
                </label>

                <input
                  name="job_url"
                  type="url"
                  value={formData.job_url}
                  onChange={handleChange}
                  placeholder="https://company.com/jobs/..."
                />

              </div>


              {/* DESCRIPTION */}

              <div className="saved-form-field">

                <label>
                  Job Description *
                </label>

                <textarea
                  name="job_description"
                  value={
                    formData.job_description
                  }
                  onChange={handleChange}
                  placeholder="Paste the complete job description here..."
                  rows="8"
                />

              </div>


              {/* NOTES */}

              <div className="saved-form-field">

                <label>
                  Notes
                </label>

                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  placeholder="Add your notes..."
                  rows="3"
                />

              </div>


              {/* FORM ACTIONS */}

              <div className="saved-form-actions">

                <button
                  type="button"
                  className="saved-cancel-button"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="saved-submit-button"
                >
                  {editingJob
                    ? "Save Changes"
                    : "Save Job"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}

export default SavedJobs;