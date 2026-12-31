# FindIT

Live job and internship discovery powered by **Firecrawl** and **Groq**.

FindIT takes your degree, passout year, optional target role, location, and opportunity type, scans live company career pages and ATS boards (such as Greenhouse and Lever), filters strictly by location, and returns clean cards with direct links verified against the scraped pages.

## Features

- **Live career-page search:** Generates 4 targeted web queries per search and scrapes up to 3 results per query using Firecrawl (`markdown` output).
- **LLM extraction & link verification:** Uses Groq (`openai/gpt-oss-120b` by default) to extract up to 5 open, eligible listings per page while skipping closed posts and generic homepages. Any apply link that does not appear on the scraped page is replaced with the source page URL.
- **Strict location filtering:** Filters extracted openings server-side with city/state/country alias matching (India, US, UK, UAE, and remote combinations) and rejects ambiguous locations, explicit exclusions (e.g. `US citizens only`, `Outside India`), and homonym mismatches (e.g. `Hyderabad, Pakistan`).
- **Interactive React UI:** Includes a landing page (`#/`) and a finder view (`#/find`) with quick-pick chips, job/internship toggle, staged loading progress with skeletons, result stats, client-side filtering, and direct external job cards.
- **Docker-ready backend:** Multi-stage `python:3.14-slim` image built with `uv`, non-root runtime user, dynamic `$PORT` binding, and a `/health` healthcheck (ready for platforms like Render).

## Tech Stack

- **Backend:** Python 3.14+, FastAPI, Uvicorn, `firecrawl-py`, `groq`, `python-dotenv`, `uv`
- **Frontend:** React 18, Vite 6 (Node.js 18+)

## Project Structure

```text
FindIT/
├── backend/
│   ├── main.py            # FastAPI app, search pipeline, and location filtering
│   ├── test_fc.py         # Quick Firecrawl API key & search smoke test
│   ├── Dockerfile         # Multi-stage production image using uv
│   ├── pyproject.toml     # Project metadata and dependencies (Python >= 3.14)
│   ├── uv.lock            # Locked dependency versions for uv
│   ├── requirements.txt   # Pip-compatible dependency list
│   └── .env.example       # Backend environment variable template
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── components/
    │   │   ├── LandingPage.jsx
    │   │   ├── FinderPage.jsx
    │   │   └── Icons.jsx
    │   ├── main.jsx
    │   └── style.css
    ├── index.html
    ├── package.json
    ├── vite.config.js     # Proxies /api -> http://localhost:8000 in dev
    └── .env.example       # Frontend environment variable template
```

## Prerequisites

- [Firecrawl API key](https://www.firecrawl.dev/) (`FIRECRAWL_API_KEY`)
- [Groq API key](https://console.groq.com/) (`GROQ_API_KEY`)
- Python 3.14+ (or `uv`)
- Node.js 18+

## Local Setup

### 1. Backend (Terminal 1)

Configure environment variables first:

```bash
cd backend
cp .env.example .env    # Windows: copy .env.example .env
```

Edit `backend/.env` and add your API keys.

**Option A — with `uv` (matches `uv.lock`):**

```bash
uv sync --frozen
uv run uvicorn main:app --reload
```

**Option B — with `venv` and `pip`:**

```bash
python -m venv .venv
source .venv/bin/activate    # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

The API starts at `http://localhost:8000`.

### 2. Frontend (Terminal 2)

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. During local development, leave `VITE_API_URL` unset so Vite proxies `/api` requests to `http://localhost:8000`.

### Optional: Test Firecrawl Connectivity

```bash
cd backend
python test_fc.py
```

## Environment Variables

### Backend (`backend/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `FIRECRAWL_API_KEY` | Yes | — | API key used for web search and markdown scraping. |
| `GROQ_API_KEY` | Yes | — | API key used for query generation and job extraction. |
| `GROQ_MODEL` | No | `openai/gpt-oss-120b` | Groq chat completion model name. |
| `ALLOWED_ORIGINS` | No | `*` | Comma-separated CORS origins (set to your frontend URL in production; `backend/.env.example` sets `http://localhost:5173`). |
| `RATE_LIMIT_PER_MINUTE` | No | `3` | Max `POST /api/search` requests per client IP per minute (`0` disables). |
| `RATE_LIMIT_PER_HOUR` | No | `15` | Max `POST /api/search` requests per client IP per hour (`0` disables). |
| `RATE_LIMIT_GLOBAL_PER_DAY` | No | `100` | Max `POST /api/search` requests across all users in a rolling 24-hour window (`0` disables). |
| `MAX_CONCURRENT_SEARCHES` | No | `2` | Max simultaneous in-flight searches (`0` disables). |

### Frontend (`frontend/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `VITE_API_URL` | No | `""` | Base URL of the deployed backend (no trailing slash or `/api/search`). Leave empty locally to use Vite's dev proxy. |

## API Reference

### `GET /` · `HEAD /`

Returns basic service info:

```json
{ "service": "FindIT API", "status": "ok" }
```

### `GET /health` · `HEAD /health`

Healthcheck endpoint:

```json
{ "status": "ok" }
```

### `POST /api/search`

Generates queries, scrapes live career pages, extracts matching openings, and filters strictly by location. Scans typically take 30–120 seconds.

**Request body:**

```json
{
  "course": "B.Tech CSE",
  "passout_year": 2026,
  "role": "Backend",
  "location": "India",
  "kind": "job"
}
```

- `course` (string, required, 2–80 chars)
- `passout_year` (integer, required, 2000–2040)
- `role` (string, optional, default `""`, max 80 chars)
- `location` (string, optional, default `"India"`, max 80 chars)
- `kind` (`"job"` | `"internship"`, optional, default `"job"`)

**Response:**

```json
{
  "jobs": [
    {
      "title": "Software Development Engineer I",
      "company": "Example Corp",
      "location": "Bengaluru, India",
      "eligibility": "B.Tech CSE · 2026 batch",
      "apply_url": "https://example.com/jobs/123",
      "source": "https://example.com/careers"
    }
  ],
  "pages_checked": 10,
  "pages_failed": 0,
  "filtered_out": 3
}
```

## Docker & Deployment

### Build and run the backend container

```bash
cd backend
docker build -t findit-backend .
docker run --rm -p 8000:8000 --env-file .env findit-backend
```

The container listens on `${PORT:-8000}`, runs as a non-root user, and includes a built-in Docker `HEALTHCHECK` calling `/health`.

### Build the frontend

```bash
cd frontend
npm run build
```

Deploy the built `frontend/dist` bundle with `VITE_API_URL` set to your deployed backend URL, and add the frontend origin to `ALLOWED_ORIGINS` on the backend.

## Notes

- **Do not commit `.env` files.**
- **In-memory rate limiting:** `POST /api/search` enforces per-IP minute/hour limits, a global rolling 24-hour cap, and a concurrency limit (health checks at `/` and `/health` are exempt). Because state is kept in memory, limits reset on restart and are per worker/replica—use Redis if you scale horizontally.
