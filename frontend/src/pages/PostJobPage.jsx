import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const JOB_TYPES = [
  ["full_time", "Full-time"],
  ["part_time", "Part-time"],
  ["remote", "Remote"],
  ["internship", "Internship"],
  ["contract", "Contract"],
];

export default function PostJobPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "", description: "", company_name: "", location: "",
    job_type: "full_time", skills_required: "", salary_min: "", salary_max: "",
    application_deadline: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const payload = {
        ...form,
        salary_min: form.salary_min ? Number(form.salary_min) : null,
        salary_max: form.salary_max ? Number(form.salary_max) : null,
        application_deadline: form.application_deadline || null,
      };
      const { data } = await api.post("/jobs/", payload);
      navigate(`/jobs/${data.id}`);
    } catch (err) {
      const data = err.response?.data;
      setError(data ? Object.values(data).flat().join(" ") : "Couldn't post the job.");
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="container" style={{ paddingTop: 48, paddingBottom: 64, maxWidth: 640 }}>
      <h1 style={{ fontSize: "2rem" }}>Post a job</h1>
      <p className="muted" style={{ marginBottom: 28 }}>Reach candidates actively looking for their next role.</p>

      <form onSubmit={handleSubmit} className="card">
        <div className="field">
          <label htmlFor="title">Job title</label>
          <input id="title" name="title" value={form.title} onChange={handleChange} required />
        </div>
        <div className="field">
          <label htmlFor="company_name">Company name</label>
          <input id="company_name" name="company_name" value={form.company_name} onChange={handleChange} required />
        </div>
        <div className="field">
          <label htmlFor="location">Location</label>
          <input id="location" name="location" value={form.location} onChange={handleChange} required />
        </div>
        <div className="field">
          <label htmlFor="job_type">Job type</label>
          <select id="job_type" name="job_type" value={form.job_type} onChange={handleChange}>
            {JOB_TYPES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </div>
        <div style={{ display: "flex", gap: 12 }}>
          <div className="field" style={{ flex: 1 }}>
            <label htmlFor="salary_min">Salary min (optional)</label>
            <input id="salary_min" name="salary_min" type="number" value={form.salary_min} onChange={handleChange} />
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label htmlFor="salary_max">Salary max (optional)</label>
            <input id="salary_max" name="salary_max" type="number" value={form.salary_max} onChange={handleChange} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="application_deadline">Last date to apply (optional)</label>
          <input
            id="application_deadline"
            name="application_deadline"
            type="date"
            min={today}
            value={form.application_deadline}
            onChange={handleChange}
          />
        </div>
        <div className="field">
          <label htmlFor="skills_required">Skills required (comma-separated)</label>
          <input id="skills_required" name="skills_required" value={form.skills_required} onChange={handleChange} placeholder="Django, React, PostgreSQL" />
        </div>
        <div className="field">
          <label htmlFor="description">Description</label>
          <textarea id="description" name="description" rows={6} value={form.description} onChange={handleChange} required />
        </div>
        {error && <p className="error-text">{error}</p>}
        <button className="btn btn-gold" type="submit" disabled={loading} style={{ width: "100%" }}>
          {loading ? "Posting…" : "Post job"}
        </button>
      </form>
    </div>
  );
}