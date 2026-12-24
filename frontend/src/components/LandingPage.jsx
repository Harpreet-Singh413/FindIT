import { ArrowRight, ArrowUpRight, CheckCircle, MapPin, SparkleIcon } from "./Icons.jsx";

const PREVIEW_CARDS = [
  {
    initials: "RP",
    bg: "linear-gradient(135deg, rgba(212,249,89,0.22), rgba(52,211,153,0.12))",
    color: "#d4f959",
    company: "Razorpay",
    host: "jobs.lever.co",
    title: "Software Development Engineer I",
    location: "Bengaluru",
    kind: "Job",
    elig: "B.Tech CSE / IT · 2025 & 2026 batch",
  },
  {
    initials: "ST",
    bg: "linear-gradient(135deg, rgba(56,189,248,0.22), rgba(99,102,241,0.14))",
    color: "#7dd3fc",
    company: "Stripe",
    host: "stripe.com/jobs",
    title: "Backend Engineering Intern",
    location: "Remote · India",
    kind: "Internship",
    elig: "Final-year CS students · Summer cohort",
  },
  {
    initials: "AT",
    bg: "linear-gradient(135deg, rgba(52,211,153,0.22), rgba(16,185,129,0.1))",
    color: "#6ee7b7",
    company: "Atlassian",
    host: "boards.greenhouse.io",
    title: "Graduate Software Engineer",
    location: "Bengaluru / Hybrid",
    kind: "Job",
    elig: "2026 passout · Full-time opening",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Share your profile",
    body: "Pick your course, passout year, target role, preferred city, and whether you want full-time jobs or internships.",
  },
  {
    num: "02",
    title: "Live career-page scan",
    body: "FindIT queries company career pages, Greenhouse, Lever, and job boards in real time and skips expired listings.",
  },
  {
    num: "03",
    title: "Click straight to apply",
    body: "Every result renders as a crisp, scannable card with verified eligibility notes and a direct link to the real posting.",
  },
];

export default function LandingPage({ onFindIt, onScrollSteps }) {
  return (
    <main className="landing">
      <section className="hero">
        <div className="hero-copy">
          <div className="status-pill">
            <span className="pulse-dot" aria-hidden="true" />
            <span>Live career page scanner · Zero stale listings</span>
          </div>

          <h1 className="hero-title">
            Stop digging through <br />
            <span className="highlight">dead job boards.</span>
          </h1>

          <p className="hero-subtitle">
            Enter your degree, batch year, and dream role. FindIT scans live company
            career pages and applicant trackers, checks eligibility, and surfaces
            clean cards that take you straight to the real opening.
          </p>

          <div className="hero-cta-row">
            <button type="button" className="btn-primary btn-lg" onClick={onFindIt}>
              <span>Find It</span>
              <ArrowRight size={19} />
            </button>
            <button type="button" className="btn-secondary" onClick={onScrollSteps}>
              How it works
            </button>
          </div>

          <div className="hero-meta">
            <div className="meta-item">
              <span className="meta-value">Direct links</span>
              <span className="meta-label">Verified against scraped pages</span>
            </div>
            <div className="meta-item">
              <span className="meta-value">Batch-aware</span>
              <span className="meta-label">Filtered to your passout year</span>
            </div>
            <div className="meta-item">
              <span className="meta-value">Jobs &amp; Interns</span>
              <span className="meta-label">Switch tracks in one click</span>
            </div>
          </div>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <div className="visual-label">
            <SparkleIcon size={13} />
            <span>Sample opening card preview</span>
          </div>

          {PREVIEW_CARDS.map((card) => (
            <div className="preview-card" key={card.title}>
              <div className="preview-top">
                <div className="preview-company">
                  <div
                    className="company-avatar"
                    style={{ background: card.bg, color: card.color }}
                  >
                    {card.initials}
                  </div>
                  <div>
                    <div className="company-name">{card.company}</div>
                    <div className="company-host">{card.host}</div>
                  </div>
                </div>
                <div className="external-badge">
                  <ArrowUpRight size={15} />
                </div>
              </div>

              <div className="preview-title">{card.title}</div>

              <div className="job-tags" style={{ marginBottom: "0.75rem" }}>
                <span className="tag">
                  <MapPin size={12} />
                  <span>{card.location}</span>
                </span>
                <span className="tag tag-kind">{card.kind}</span>
              </div>

              <div className="preview-footer">
                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                  <CheckCircle size={13} />
                  {card.elig}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="steps-section">
        <div className="section-header">
          <div>
            <span className="section-kicker">How it works</span>
            <h2 className="section-title">From profile to live listing in three steps.</h2>
          </div>
        </div>

        <div className="steps-grid">
          {STEPS.map((s) => (
            <article className="step-card" key={s.num}>
              <span className="step-num">{s.num}</span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="cta-band">
        <div>
          <h2>Ready to see what&apos;s open for your batch?</h2>
          <p>Select your details and launch a live scan across company career pages.</p>
        </div>
        <button type="button" className="btn-primary btn-lg" onClick={onFindIt}>
          <span>Find It</span>
          <ArrowRight size={18} />
        </button>
      </section>
    </main>
  );
}
