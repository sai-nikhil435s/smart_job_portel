import { useEffect, useState } from "react";
import api from "../api/axios";

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ full_name: "", phone: "", location: "", bio: "", skills: "" });
  const [resumeFile, setResumeFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data } = await api.get("/profiles/candidate/me/");
        setProfile(data);
        setForm({
          full_name: data.full_name || "",
          phone: data.phone || "",
          location: data.location || "",
          bio: data.bio || "",
          skills: data.skills || "",
        });
      } catch (err) {
        setError("Couldn't load your profile.");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const payload = new FormData();
      Object.entries(form).forEach(([key, value]) => payload.append(key, value));
      if (resumeFile) payload.append("resume", resumeFile);

      const { data } = await api.patch("/profiles/candidate/me/", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setProfile(data);
      setResumeFile(null);
      setMessage("Profile saved.");
    } catch (err) {
      setError("Couldn't save your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="container" style={{ paddingTop: 48 }}><p className="muted">Loading…</p></div>;

  return (
    <div className="container" style={{ paddingTop: 48, paddingBottom: 64, maxWidth: 640 }}>
      <h1 style={{ fontSize: "2rem" }}>Your profile</h1>
      <p className="muted" style={{ marginBottom: 28 }}>Keep this up to date - employers see it when you apply.</p>

      <form onSubmit={handleSubmit} className="card">
        <div className="field">
          <label htmlFor="full_name">Full name</label>
          <input id="full_name" name="full_name" value={form.full_name} onChange={handleChange} />
        </div>
        <div className="field">
          <label htmlFor="phone">Phone</label>
          <input id="phone" name="phone" value={form.phone} onChange={handleChange} />
        </div>
        <div className="field">
          <label htmlFor="location">Location</label>
          <input id="location" name="location" value={form.location} onChange={handleChange} />
        </div>
        <div className="field">
          <label htmlFor="skills">Skills (comma-separated)</label>
          <input id="skills" name="skills" value={form.skills} onChange={handleChange} placeholder="Python, Django, React" />
        </div>
        <div className="field">
          <label htmlFor="bio">Bio</label>
          <textarea id="bio" name="bio" rows={5} value={form.bio} onChange={handleChange} />
        </div>
        <div className="field">
          <label htmlFor="resume">Resume</label>
          {profile?.resume && (
            <p className="muted" style={{ fontSize: "0.9rem", margin: "0 0 6px 0" }}>
              Current file: <a href={profile.resume} target="_blank" rel="noreferrer" style={{ color: "var(--gold-deep)" }}>view resume</a>
            </p>
          )}
          <input id="resume" name="resume" type="file" accept=".pdf,.doc,.docx" onChange={(e) => setResumeFile(e.target.files[0])} />
        </div>

        {error && <p className="error-text">{error}</p>}
        {message && <p style={{ color: "var(--green)" }}>{message}</p>}

        <button className="btn btn-gold" type="submit" disabled={saving} style={{ width: "100%" }}>
          {saving ? "Saving…" : "Save profile"}
        </button>
      </form>
    </div>
  );
}
