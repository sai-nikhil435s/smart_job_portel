import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../api/axios";

const JOB_TYPE_LABELS = {
  full_time: "Full-time",
  part_time: "Part-time",
  remote: "Remote",
  internship: "Internship",
  contract: "Contract",
};

export default function JobsListPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("search") || "");

  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true);
      setError("");
      try {
        const search = searchParams.get("search");
        const { data } = await api.get("/jobs/", { params: search ? { search } : {} });
        setJobs(data.results ?? data);
      } catch (err) {
        setError("Couldn't load jobs right now. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchJobs();
  }, [searchParams]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchParams(query ? { search: query } : {});
  };

  return (
    <div className="container" style={{ paddingTop: 48, paddingBottom: 64 }}>
      <h1 style={{ fontSize: "2.2rem" }}>Find your next role</h1>
      <p className="muted" style={{ marginBottom: 28 }}>Browse open positions from companies hiring right now.</p>

      <form onSubmit={handleSearch} style={{ display: "flex", gap: 12, marginBottom: 32, maxWidth: 520 }}>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by title, company, skill, or location…"
          style={{ flex: 1, padding: "10px 14px", border: "1px solid var(--line)", borderRadius: 8 }}
        />
        <button className="btn btn-primary" type="submit">Search</button>
      </form>

      {loading && <p className="muted">Loading jobs…</p>}
      {error && <p className="error-text">{error}</p>}
      {!loading && !error && jobs.length === 0 && <p className="muted">No jobs found. Try a different search.</p>}

      <div style={{ display: "grid", gap: 16 }}>
        {jobs.map((job) => (
          <Link key={job.id} to={`/jobs/${job.id}`} className="card" style={{ textDecoration: "none", display: "block" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16 }}>
              <div>
                <h3 style={{ marginBottom: 4 }}>{job.title}</h3>
                <p className="muted" style={{ margin: 0 }}>{job.company_name} · {job.location}</p>
              </div>
              <span className="badge badge-applied">{JOB_TYPE_LABELS[job.job_type] || job.job_type}</span>
            </div>
            {job.skills_required && (
              <p className="muted" style={{ marginTop: 12, marginBottom: 0, fontSize: "0.9rem" }}>
                {job.skills_required}
              </p>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
