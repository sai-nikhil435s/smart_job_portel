import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function JobDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [coverLetter, setCoverLetter] = useState("");
  const [applying, setApplying] = useState(false);
  const [applyMessage, setApplyMessage] = useState("");
  const [applyError, setApplyError] = useState("");

  useEffect(() => {
    const fetchJob = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/jobs/${id}/`);
        setJob(data);
      } catch (err) {
        setError("This job couldn't be found.");
      } finally {
        setLoading(false);
      }
    };
    fetchJob();
  }, [id]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }
    setApplying(true);
    setApplyError("");
    setApplyMessage("");
    try {
      await api.post(`/applications/apply/${id}/`, { cover_letter: coverLetter });
      setApplyMessage("Application submitted! You can track its status under My Applications.");
      setCoverLetter("");
    } catch (err) {
      const detail = err.response?.data?.[0] || err.response?.data?.detail || "Couldn't submit your application.";
      setApplyError(detail);
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <div className="container" style={{ paddingTop: 48 }}><p className="muted">Loading…</p></div>;
  if (error) return <div className="container" style={{ paddingTop: 48 }}><p className="error-text">{error}</p></div>;

  return (
    <div className="container" style={{ paddingTop: 48, paddingBottom: 64, maxWidth: 760 }}>
      <h1 style={{ fontSize: "2rem" }}>{job.title}</h1>
      <p className="muted" style={{ fontSize: "1.05rem", marginBottom: 24 }}>
        {job.company_name} · {job.location} · {job.job_type.replace("_", " ")}
      </p>

      {(job.salary_min || job.salary_max) && (
        <p style={{ fontWeight: 600, marginBottom: 8 }}>
          ${job.salary_min ?? "?"} – ${job.salary_max ?? "?"} / year
        </p>
      )}

      <p className="muted" style={{ fontSize: "0.9rem", marginBottom: 24 }}>
        Posted: {new Date(job.posted_at).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}
        {job.application_deadline && (
          <> · Apply by: {new Date(job.application_deadline).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" })}</>
        )}
      </p>

      <div className="card" style={{ marginBottom: 24 }}>
        <h3>About this role</h3>
        <p style={{ whiteSpace: "pre-wrap" }}>{job.description}</p>
        {job.skills_required && (
          <>
            <h3 style={{ marginTop: 20 }}>Skills</h3>
            <p className="muted">{job.skills_required}</p>
          </>
        )}
      </div>

      {(!user || user.role === "candidate") && (
        <div className="card">
          <h3>Apply for this role</h3>
          <form onSubmit={handleApply}>
            <div className="field">
              <label htmlFor="cover_letter">Cover letter (optional)</label>
              <textarea
                id="cover_letter"
                rows={3}
                style={{ resize: "vertical", maxHeight: 160 }}
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                placeholder="Tell the employer why you're a great fit…"
              />
            </div>
            {applyError && <p className="error-text">{applyError}</p>}
            {applyMessage && <p style={{ color: "var(--green)" }}>{applyMessage}</p>}
            <button className="btn btn-gold" type="submit" disabled={applying}>
              {applying ? "Submitting…" : user ? "Submit application" : "Log in to apply"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
