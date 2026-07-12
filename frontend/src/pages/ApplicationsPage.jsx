import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const STATUS_OPTIONS = ["applied", "reviewed", "shortlisted", "rejected", "hired"];

function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) +
    " · " + d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
}

export default function ApplicationsPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [openJobId, setOpenJobId] = useState(null);

  const fetchApplications = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/applications/");
      setApplications(data.results ?? data);
    } catch (err) {
      setError("Couldn't load applications right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchApplications(); }, []);

  const handleStatusChange = async (appId, status) => {
    setUpdatingId(appId);
    try {
      await api.patch(`/applications/${appId}/`, { status });
      setApplications((prev) => prev.map((a) => (a.id === appId ? { ...a, status } : a)));
    } catch (err) {
      alert("Couldn't update the status. Please try again.");
    } finally {
      setUpdatingId(null);
    }
  };

  const isEmployer = user?.role === "employer";

  const groupedByJob = applications.reduce((acc, app) => {
    const jobId = app.job;
    if (!acc[jobId]) acc[jobId] = { jobDetail: app.job_detail, apps: [] };
    acc[jobId].apps.push(app);
    return acc;
  }, {});

  const renderEmployerApplicantRow = (app) => (
    <div key={app.id} className="card" style={{ marginBottom: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16 }}>
        <div>
          <p style={{ margin: 0, fontWeight: 600, fontSize: "1.05rem" }}>{app.candidate_username}</p>
          <p className="muted" style={{ margin: "2px 0 0 0", fontSize: "0.9rem" }}>{app.candidate_email}</p>
          <p style={{ margin: "6px 0 0 0" }}>
            {app.candidate_resume ? (
              <a href={app.candidate_resume} target="_blank" rel="noreferrer" style={{ color: "var(--gold-deep)", fontWeight: 600 }}>
                View resume
              </a>
            ) : (
              <span className="muted" style={{ fontSize: "0.9rem" }}>No resume on file</span>
            )}
          </p>
          <p className="muted" style={{ margin: "6px 0 0 0", fontSize: "0.85rem" }}>
            Applied: {formatDate(app.applied_at)}
            {app.updated_at && app.updated_at !== app.applied_at && <> · Updated: {formatDate(app.updated_at)}</>}
          </p>
        </div>
        <span className={`badge badge-${app.status}`}>{app.status}</span>
      </div>

      {app.cover_letter && (
        <p style={{ marginTop: 12, marginBottom: 0, whiteSpace: "pre-wrap" }}>{app.cover_letter}</p>
      )}

      <div style={{ marginTop: 16, display: "flex", gap: 8, alignItems: "center" }}>
        <label className="muted" style={{ fontSize: "0.85rem" }}>Update status:</label>
        <select
          value={app.status}
          disabled={updatingId === app.id}
          onChange={(e) => handleStatusChange(app.id, e.target.value)}
          style={{ padding: "6px 10px", border: "1px solid var(--line)", borderRadius: 6 }}
        >
          {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
    </div>
  );

  const renderCandidateApplicationCard = (app) => (
    <div key={app.id} className="card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16 }}>
        <div>
          <h3 style={{ marginBottom: 4 }}>
            <Link to={`/jobs/${app.job}`} style={{ textDecoration: "none" }}>{app.job_detail.title}</Link>
          </h3>
          <p className="muted" style={{ margin: 0 }}>{app.job_detail.company_name} · {app.job_detail.location}</p>
          <p className="muted" style={{ margin: "4px 0 0 0", fontSize: "0.85rem" }}>
            Applied: {formatDate(app.applied_at)}
            {app.updated_at && app.updated_at !== app.applied_at && <> · Updated: {formatDate(app.updated_at)}</>}
          </p>
        </div>
        <span className={`badge badge-${app.status}`}>{app.status}</span>
      </div>
      {app.cover_letter && (
        <p style={{ marginTop: 12, marginBottom: 0, whiteSpace: "pre-wrap" }}>{app.cover_letter}</p>
      )}
    </div>
  );

  return (
    <div className="container" style={{ paddingTop: 48, paddingBottom: 64 }}>
      <h1 style={{ fontSize: "2rem" }}>{isEmployer ? "Applications received" : "My applications"}</h1>
      <p className="muted" style={{ marginBottom: 28 }}>
        {isEmployer
          ? "Review candidates who applied to your job postings."
          : "Track the status of every job you've applied to."}
      </p>

      {loading && <p className="muted">Loading…</p>}
      {error && <p className="error-text">{error}</p>}
      {!loading && !error && applications.length === 0 && (
        <p className="muted">
          {isEmployer ? "No applications yet." : (
            <>You haven't applied to anything yet. <Link to="/jobs" style={{ color: "var(--gold-deep)", fontWeight: 600 }}>Browse jobs</Link>.</>
          )}
        </p>
      )}

      {isEmployer ? (
        <div style={{ display: "grid", gap: 12 }}>
          {Object.values(groupedByJob).map(({ jobDetail, apps }) => {
            const isOpen = openJobId === jobDetail.id;
            return (
              <div key={jobDetail.id} className="card" style={{ padding: 0, overflow: "hidden" }}>
                <button
                  onClick={() => setOpenJobId(isOpen ? null : jobDetail.id)}
                  style={{
                    width: "100%", textAlign: "left", padding: "20px 24px", border: "none",
                    background: "transparent", cursor: "pointer", display: "flex",
                    justifyContent: "space-between", alignItems: "center",
                  }}
                >
                  <div>
                    <h2 style={{ fontSize: "1.2rem", margin: 0 }}>{jobDetail.title}</h2>
                    <p className="muted" style={{ margin: "4px 0 0 0", fontSize: "0.9rem" }}>
                      {jobDetail.company_name} · {jobDetail.location} · {apps.length} applicant{apps.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                  <span style={{ fontSize: "1.2rem" }}>{isOpen ? "▲" : "▼"}</span>
                </button>
                {isOpen && (
                  <div style={{ padding: "0 24px 24px 24px" }}>
                    {apps.map(renderEmployerApplicantRow)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{ display: "grid", gap: 16 }}>
          {applications.map(renderCandidateApplicationCard)}
        </div>
      )}
    </div>
  );
}