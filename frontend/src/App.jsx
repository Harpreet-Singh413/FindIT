import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, LogoMark } from "./components/Icons.jsx";
import LandingPage from "./components/LandingPage.jsx";
import FinderPage from "./components/FinderPage.jsx";

const API_BASE = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");

function getInitialView() {
  return window.location.hash === "#/find" ? "find" : "landing";
}

export default function App() {
  const [view, setView] = useState(getInitialView);
  const [form, setForm] = useState({
    course: "",
    passout_year: new Date().getFullYear(),
    role: "",
    location: "India",
    kind: "job",
  });
  const [result, setResult] = useState(null);
  const [lastKind, setLastKind] = useState("job");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      setView(getInitialView());
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  function navigate(nextView) {
    setView(nextView);
    const nextHash = nextView === "find" ? "#/find" : "#/";
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function scrollToSteps() {
    document.getElementById("how-it-works")?.scrollIntoView({ behavior: "smooth" });
  }

  async function handleSearch(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);
    const currentKind = form.kind;
    try {
      const res = await fetch(`${API_BASE}/api/search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          passout_year: Number(form.passout_year),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : `Search failed (HTTP ${res.status}). Check your backend service and logs.`
        );
      }
      setLastKind(currentKind);
      setResult(data);
    } catch (err) {
      setError(err.message || "Unable to reach the backend API.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell">
      <div className="ambient-backdrop" aria-hidden="true">
        <div className="ambient-grid" />
        <div className="ambient-noise" />
      </div>

      <header className="navbar">
        <div className="navbar-inner">
          <button
            type="button"
            className="brand"
            onClick={() => navigate("landing")}
            aria-label="FindIT home"
          >
            <span className="brand-mark">
              <LogoMark size={17} />
            </span>
            <span>
              Find<span className="brand-it">IT</span>
            </span>
          </button>

          <nav className="nav-actions" aria-label="Primary">
            {view === "landing" ? (
              <>
                <button
                  type="button"
                  className="nav-link hide-mobile"
                  onClick={scrollToSteps}
                >
                  How it works
                </button>
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  onClick={() => navigate("find")}
                >
                  <span>Find It</span>
                  <ArrowRight size={15} />
                </button>
              </>
            ) : (
              <button
                type="button"
                className="btn-ghost"
                onClick={() => navigate("landing")}
              >
                <ArrowLeft size={15} />
                <span>Home</span>
              </button>
            )}
          </nav>
        </div>
      </header>

      {view === "landing" ? (
        <LandingPage onFindIt={() => navigate("find")} onScrollSteps={scrollToSteps} />
      ) : (
        <FinderPage
          form={form}
          setForm={setForm}
          result={result}
          lastKind={lastKind}
          error={error}
          loading={loading}
          onSubmit={handleSearch}
        />
      )}

      <footer className="footer">
        <div className="footer-inner">
          <span className="footer-brand">
            <LogoMark size={15} />
            <span>
              Find<span className="brand-it">IT</span>
            </span>
          </span>
          <span>Live career page discovery · Direct verified job links</span>
        </div>
      </footer>
    </div>
  );
}
