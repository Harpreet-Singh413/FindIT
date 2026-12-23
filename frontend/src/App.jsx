import { useState } from "react";

export default function App() {
  const [form, setForm] = useState({
    course: "", passout_year: new Date().getFullYear(), role: "", location: "India", kind: "job",
  });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const bind = (name) => ({
    value: form[name],
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, passout_year: Number(form.passout_year) }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Search failed. Check the backend terminal.");
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <h1>Find openings for your batch</h1>
      <form onSubmit={submit}>
        <label>Course<input required minLength="2" placeholder="B.Tech CSE" {...bind("course")} /></label>
        <label>Passout year<input required type="number" min="2000" max="2040" {...bind("passout_year")} /></label>
        <label>Preferred role<input placeholder="Backend developer" {...bind("role")} /></label>
        <label>Location<input {...bind("location")} /></label>
        <label>Looking for
          <select {...bind("kind")}>
            <option value="job">Jobs</option>
            <option value="internship">Internships</option>
          </select>
        </label>
        <button disabled={loading}>{loading ? "Searching…" : "Find openings"}</button>
      </form>

      <div aria-live="polite">
        {loading && <p>Reading career pages. This can take a few minutes.</p>}
        {error && <p className="error">{error}</p>}
        {result && (
          <p>
            {result.jobs.length} openings from {result.pages_checked} pages.
            {result.pages_failed > 0 && ` ${result.pages_failed} pages could not be processed.`}
            {result.jobs.length === 0 && " Try a broader role or location."}
          </p>
        )}
      </div>

      <ul>
        {result?.jobs.map((j, i) => (
          <li key={i}>
            <div>
              <h2>{j.title}</h2>
              <p>{j.company}, {j.location}</p>
              <p className="muted">Eligibility: {j.eligibility}</p>
            </div>
            <a href={j.apply_url} target="_blank" rel="noreferrer">View opening</a>
          </li>
        ))}
      </ul>
    </main>
  );
}
