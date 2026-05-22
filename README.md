# ForensIQ — Cyber Forensics Command Center

**Explainable Multi-Signal Digital Forensics Platform**

Four independent forensic signals fused into one explainable verdict, with court-ready PDF reporting.

## Stack

| Layer | Tech |
|-------|------|
| Frontend | React + Vite + Tailwind CSS + Framer Motion + Recharts |
| Backend | Python + FastAPI |
| Analysis | OpenCV, NumPy, SciPy, scikit-image, piexif, imagehash |
| Reports | ReportLab PDF |

## Quick Start

### 1. Backend (port 8000)

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # Windows
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 2. Frontend

**Development (recommended):**
```bash
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173** — this is the Cyber Forensics dashboard.

**Sign in first:** create an account at `/signup`, then log in at `/login`. Analysis endpoints require a valid session token.

**Single URL (production-style):** build the frontend, then use port 8000 for everything:
```bash
cd frontend && npm run build
cd ../backend && uvicorn main:app --reload --port 8000
```
Open **http://localhost:8000** — dashboard + API on one port.

| URL | What you see |
|-----|----------------|
| http://localhost:5173 | Dashboard (dev) |
| http://localhost:8000 | Dashboard (after `npm run build`) |
| http://localhost:8000/docs | Swagger API docs only — **not the UI** |

### Optional: AI Assistant

```bash
cd backend
copy .env.example .env
# Add ANTHROPIC_API_KEY and/or OPENAI_API_KEY
```

Without keys, the assistant uses an offline rule-based forensic FAQ.

## Authentication

- `POST /api/auth/register` — create investigator profile (email + password)
- `POST /api/auth/login` — returns JWT bearer token (24h)
- `GET /api/auth/me` — current user (requires `Authorization: Bearer <token>`)

Set `JWT_SECRET_KEY` in `backend/.env` for production.

## Pages

- **Analyze** — Single image, 4 modules, heatmaps, PDF export (login required)
- **Batch** — Up to 20 images, ranked table, ZIP export
- **Compare** — Reference vs suspect, radar chart, metadata diff
- **History** — localStorage investigation timeline
- **Assistant** — Forensic Q&A with last-analysis context

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| U | Focus upload |
| H | History |
| C | Compare |
| ? | Shortcuts help |

## Hackathon Demo

1. DSLR photo → AUTHENTIC (green)
2. Photoshop edit → ELA + localization fire
3. Midjourney → FFT + noise flag AI artifacts
4. Zoom heatmap → inspect regions
5. Export PDF → hand to judges
6. Assistant → explain methodology

## Pitch

> ForensIQ is not a fake image detector — it is a forensic reasoning engine. Four independent analysis signals, fused into one explainable verdict, with court-ready PDF reporting.

## License

MIT
