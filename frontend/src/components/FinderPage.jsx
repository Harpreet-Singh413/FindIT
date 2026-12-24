import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  CalendarIcon,
  CheckCircle,
  ClockIcon,
  GraduationCap,
  LayersIcon,
  MapPin,
  SearchIcon,
} from "./Icons.jsx";

const COURSE_SUGGESTIONS = ["B.Tech CSE", "B.Tech ECE", "BCA", "MCA", "B.Sc CS", "MBA"];
const ROLE_SUGGESTIONS = [
  "Backend Developer",
  "Frontend Engineer",
  "Full Stack",
  "SDE",
  "Data Analyst",
  "ML Engineer",
];
const LOCATION_SUGGESTIONS = ["India", "Remote", "Bengaluru", "Hyderabad", "Pune", "Delhi NCR"];

const LOADING_STAGES = [
  "Generating targeted search queries…",
  "Scanning company career pages, Greenhouse & Lever…",
  "Reading job descriptions & checking eligibility…",
  "Verifying direct apply links from each page…",
];

const AVATAR_PALETTES = [
  { bg: "linear-gradient(135deg, rgba(212,249,89,0.22), rgba(52,211,153,0.12))", fg: "#d4f959" },
  { bg: "linear-gradient(135deg, rgba(56,189,248,0.22), rgba(99,102,241,0.12))", fg: "#7dd3fc" },
  { bg: "linear-gradient(135deg, rgba(52,211,153,0.24), rgba(16,185,129,0.12))", fg: "#6ee7b7" },
  { bg: "linear-gradient(135deg, rgba(251,191,36,0.22), rgba(245,158,11,0.1))", fg: "#fcd34d" },
  { bg: "linear-gradient(135deg, rgba(244,114,182,0.22), rgba(192,132,252,0.12))", fg: "#f9a8d4" },
  { bg: "linear-gradient(135deg, rgba(129,140,248,0.24), rgba(56,189,248,0.12))", fg: "#a5b4fc" },
];

function getInitials(company) {
  const clean = (company || "CO").trim();
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return (words[0][0] + words[1][0]).toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
}

function getPalette(company) {
  const str = company || "";
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTES[hash % AVATAR_PALETTES.length];
}

function getHostname(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "External listing";
  }
}

export default function FinderPage({
  form,
  setForm,
  result,
  lastKind,
  error,
  loading,
  onSubmit,
}) {
  const [stageIndex, setStageIndex] = useState(0);
  const [filterText, setFilterText] = useState("");

  const currentYear = new Date().getFullYear();
  const yearSuggestions = useMemo(
    () => [currentYear - 1, currentYear, currentYear + 1, currentYear + 2],
    [currentYear]
  );

  useEffect(() => {
    if (!loading) {
      setStageIndex(0);
      return undefined;
    }
    const timer = window.setInterval(() => {
      setStageIndex((prev) => (prev + 1) % LOADING_STAGES.length);
    }, 3600);
    return () => window.clearInterval(timer);
  }, [loading]);

  const filteredJobs = useMemo(() => {
    if (!result?.jobs) return [];
    const q = filterText.trim().toLowerCase();
    if (!q) return result.jobs;
    return result.jobs.filter((j) =>
      [j.title, j.company, j.location, j.eligibility, j.apply_url]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [result, filterText]);

  const bind = (name) => ({
    value: form[name],
    onChange: (e) => setForm((prev) => ({ ...prev, [name]: e.target.value })),
  });

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  function handleFormSubmit(e) {
    setFilterText("");
    onSubmit(e);
  }

  return (
    <main className="finder">
      <header className="finder-header">
        <div>
          <span className="section-kicker">Finder</span>
          <h1 className="finder-title">Tailor your live search.</h1>
          <p className="finder-subtitle">
            Choose your details below and click any returned card to open the actual listing.
          </p>
        </div>
      </header>

      <form className="form-panel" onSubmit={handleFormSubmit}>
        <div className="form-top-bar">
          <span className="form-top-label">What are you looking for?</span>
          <div className="segmented" role="group" aria-label="Opportunity type">
            <button
              type="button"
              className={`seg-btn ${form.kind === "job" ? "active" : ""}`}
              aria-pressed={form.kind === "job"}
              onClick={() => setField("kind", "job")}
            >
              <Briefcase size={15} />
              <span>Jobs</span>
            </button>
            <button
              type="button"
              className={`seg-btn ${form.kind === "internship" ? "active" : ""}`}
              aria-pressed={form.kind === "internship"}
              onClick={() => setField("kind", "internship")}
            >
              <GraduationCap size={15} />
              <span>Internships</span>
            </button>
          </div>
        </div>

        <div className="form-grid">
          <div className="field">
            <label className="field-label" htmlFor="course-input">
              <GraduationCap size={15} />
              <span>Course / Degree</span>
            </label>
            <input
              id="course-input"
              className="field-input"
              required
              minLength={2}
              maxLength={80}
              placeholder="e.g. B.Tech CSE"
              {...bind("course")}
            />
            <div className="chips-row" aria-label="Course quick picks">
              {COURSE_SUGGESTIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`chip ${form.course === item ? "selected" : ""}`}
                  onClick={() => setField("course", item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="year-input">
              <CalendarIcon size={15} />
              <span>Passout Year</span>
            </label>
            <input
              id="year-input"
              className="field-input"
              required
              type="number"
              min={2000}
              max={2040}
              {...bind("passout_year")}
            />
            <div className="chips-row" aria-label="Year quick picks">
              {yearSuggestions.map((year) => (
                <button
                  key={year}
                  type="button"
                  className={`chip ${Number(form.passout_year) === year ? "selected" : ""}`}
                  onClick={() => setField("passout_year", year)}
                >
                  {year}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="role-input">
              <Briefcase size={15} />
              <span>Preferred Role</span>
              <span className="field-optional">Optional</span>
            </label>
            <input
              id="role-input"
              className="field-input"
              maxLength={80}
              placeholder="e.g. Backend developer"
              {...bind("role")}
            />
            <div className="chips-row" aria-label="Role quick picks">
              {ROLE_SUGGESTIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`chip ${form.role === item ? "selected" : ""}`}
                  onClick={() => setField("role", item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="location-input">
              <MapPin size={15} />
              <span>Location</span>
            </label>
            <input
              id="location-input"
              className="field-input"
              maxLength={80}
              placeholder="e.g. India, Remote, Bengaluru"
              {...bind("location")}
            />
            <div className="chips-row" aria-label="Location quick picks">
              {LOCATION_SUGGESTIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className={`chip ${form.location === item ? "selected" : ""}`}
                  onClick={() => setField("location", item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="form-actions">
          <div className="form-hint">
            <ClockIcon size={14} />
            <span>Scans live career pages — usually takes 30–120 seconds.</span>
          </div>

          <div className="form-submit-group">
            <button type="submit" className="btn-primary btn-lg" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner-dark" aria-hidden="true" />
                  <span>Scanning pages…</span>
                </>
              ) : (
                <>
                  <span>Find It</span>
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      <div aria-live="polite">
        {loading && (
          <section aria-label="Scanning progress">
            <div className="loading-banner">
              <div className="loading-left">
                <span className="spinner" aria-hidden="true" />
                <div>
                  <div className="loading-stage">{LOADING_STAGES[stageIndex]}</div>
                  <div className="loading-note">
                    Reading live career pages in real time. Hang tight — fresh openings are on the way.
                  </div>
                </div>
              </div>
            </div>

            <div className="skeleton-grid" aria-hidden="true">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div className="skeleton-card" key={idx}>
                  <div className="skel-row">
                    <div className="skel-line skel-avatar" />
                    <div style={{ flex: 1, display: "grid", gap: "0.45rem" }}>
                      <div className="skel-line" style={{ width: "45%" }} />
                      <div className="skel-line" style={{ width: "30%", height: "9px" }} />
                    </div>
                  </div>
                  <div className="skel-line" style={{ width: "80%", height: "18px" }} />
                  <div className="skel-line" style={{ width: "55%" }} />
                  <div className="skel-line" style={{ width: "100%", height: "38px" }} />
                </div>
              ))}
            </div>
          </section>
        )}

        {!loading && error && (
          <div className="error-card" role="alert">
            <div className="error-body">
              <AlertCircle size={19} />
              <div>
                <p className="error-title">Couldn&apos;t complete the search</p>
                <p className="error-msg">{error}</p>
              </div>
            </div>
          </div>
        )}

        {!loading && !error && result && (
          <section aria-label="Search results">
            <div className="results-toolbar">
              <div className="results-stats">
                <span className="results-count">
                  {result.jobs.length} {result.jobs.length === 1 ? "opening" : "openings"}
                </span>
                <span className="stat-pill">
                  {result.pages_checked} pages checked
                </span>
                {result.pages_failed > 0 && (
                  <span className="stat-pill warn">
                    {result.pages_failed} failed
                  </span>
                )}
              </div>

              {result.jobs.length > 0 && (
                <div className="filter-wrap">
                  <SearchIcon size={15} />
                  <input
                    type="search"
                    className="filter-input"
                    placeholder="Filter by role, company, city…"
                    aria-label="Filter returned openings"
                    value={filterText}
                    onChange={(e) => setFilterText(e.target.value)}
                  />
                </div>
              )}
            </div>

            {result.jobs.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <LayersIcon size={22} />
                </div>
                <h3>No matching openings found</h3>
                <p>
                  Try broadening your preferred role, switching location to{" "}
                  <strong>India</strong> or <strong>Remote</strong>, or searching again.
                </p>
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">
                  <SearchIcon size={20} />
                </div>
                <h3>No cards match &ldquo;{filterText}&rdquo;</h3>
                <p>Clear your filter text to view all {result.jobs.length} openings.</p>
              </div>
            ) : (
              <div className="jobs-grid">
                {filteredJobs.map((job, idx) => {
                  const palette = getPalette(job.company);
                  const host = getHostname(job.apply_url);
                  const elig = (job.eligibility || "").trim();
                  const isUnstated = !elig || elig.toLowerCase() === "not stated";

                  return (
                    <a
                      key={`${job.title}-${job.company}-${job.apply_url}-${idx}`}
                      className="job-card"
                      href={job.apply_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ animationDelay: `${Math.min(idx * 45, 360)}ms` }}
                    >
                      <div className="job-card-head">
                        <div className="company-group">
                          <div
                            className="company-avatar"
                            style={{ background: palette.bg, color: palette.fg }}
                            aria-hidden="true"
                          >
                            {getInitials(job.company)}
                          </div>
                          <div className="company-meta">
                            <div className="company-name">
                              {job.company || "Company"}
                            </div>
                            <div className="company-host">{host}</div>
                          </div>
                        </div>
                        <span className="external-badge" aria-hidden="true">
                          <ArrowUpRight size={15} />
                        </span>
                      </div>

                      <h2 className="job-title">{job.title || "Open Position"}</h2>

                      <div className="job-tags">
                        {job.location && (
                          <span className="tag" title={job.location}>
                            <MapPin size={12} />
                            <span className="tag-text">{job.location}</span>
                          </span>
                        )}
                        <span className="tag tag-kind">{lastKind || form.kind}</span>
                      </div>

                      <div className={`job-eligibility ${isUnstated ? "muted-elig" : ""}`}>
                        <CheckCircle size={15} />
                        <span>
                          <span className="elig-label">Eligibility: </span>
                          {isUnstated ? "Not stated on listing" : elig}
                        </span>
                      </div>

                      <div className="job-card-footer">
                        <span className="verified-dot">Direct listing</span>
                        <span className="open-label">
                          <span>Open job</span>
                          <ArrowUpRight size={14} />
                        </span>
                      </div>
                    </a>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {!loading && !error && !result && (
          <div className="empty-state">
            <div className="empty-icon">
              <SearchIcon size={21} />
            </div>
            <h3>Ready when you are</h3>
            <p>
              Select your course, passout year, and optional role above, then hit{" "}
              <strong>Find It</strong> to discover live openings as interactive cards.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
