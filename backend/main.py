"""ForensIQ API — Cyber Forensics Command Center."""

from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles

from routers import analyze, auth, chat, demo, dip, explain, health, report

load_dotenv()

FRONTEND_DIST = Path(__file__).resolve().parent.parent / "frontend" / "dist"

app = FastAPI(
    title="ForensIQ API",
    description="Explainable Multi-Signal Digital Forensics Platform",
    version="2.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api", tags=["health"])
app.include_router(auth.router, prefix="/api", tags=["auth"])
app.include_router(analyze.router, prefix="/api", tags=["analyze"])
app.include_router(explain.router, prefix="/api", tags=["explain"])
app.include_router(chat.router, prefix="/api", tags=["chat"])
app.include_router(report.router, prefix="/api", tags=["report"])
app.include_router(dip.router, prefix="/api", tags=["dip"])
app.include_router(demo.router, prefix="/api", tags=["demo"])


def _frontend_ready() -> bool:
    return (FRONTEND_DIST / "index.html").is_file()


def _serve_index():
    index = FRONTEND_DIST / "index.html"
    if not index.is_file():
        raise HTTPException(
            status_code=503,
            detail="Frontend not built. Run: cd frontend && npm install && npm run build",
        )
    return FileResponse(index)


@app.get("/api")
def api_root():
    return {"service": "ForensIQ API", "docs": "/docs", "health": "/api/health", "ui": "/"}


@app.get("/")
def root():
    if _frontend_ready():
        return _serve_index()
    return RedirectResponse(url="http://localhost:5173", status_code=302)


# React Router paths — same index.html for all
for _path in (
    "/login",
    "/signup",
    "/batch",
    "/compare",
    "/history",
    "/assistant",
    "/dip",
    "/dip/fundamentals",
    "/dip/enhancement",
    "/dip/segmentation",
    "/dip/morphology",
    "/dip/compression",
    "/demo",
    "/dashboard",
    "/quick",
    "/analyze",
):
    app.add_api_route(_path, _serve_index, methods=["GET"])


# Static JS/CSS from Vite build
if (FRONTEND_DIST / "assets").is_dir():
    app.mount("/assets", StaticFiles(directory=FRONTEND_DIST / "assets"), name="frontend-assets")
