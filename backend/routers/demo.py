"""Guest demo — limited analysis without account."""

from __future__ import annotations

import time
from collections import defaultdict

from fastapi import APIRouter, File, HTTPException, Request, UploadFile

import store
from services.pipeline import analyze_image

router = APIRouter()

# Simple in-memory rate limit: 10 analyses per IP per hour
_ip_hits: dict[str, list[float]] = defaultdict(list)
MAX_PER_HOUR = 10


def _check_rate_limit(ip: str) -> None:
    now = time.time()
    window = _ip_hits[ip]
    _ip_hits[ip] = [t for t in window if now - t < 3600]
    if len(_ip_hits[ip]) >= MAX_PER_HOUR:
        raise HTTPException(429, "Demo limit reached. Create a free account for unlimited access.")
    _ip_hits[ip].append(now)


def _public(data: dict) -> dict:
    out = {k: v for k, v in data.items() if not k.startswith("_")}
    out["demo_mode"] = True
    return out


@router.post("/demo/analyze")
async def demo_analyze(request: Request, file: UploadFile = File(...)):
    client = request.client.host if request.client else "unknown"
    _check_rate_limit(client)

    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(400, "File must be an image")
    data = await file.read()
    if len(data) > 10 * 1024 * 1024:
        raise HTTPException(400, "Demo max file size is 10MB")

    result = analyze_image(data, file.filename or "demo.jpg")
    store.put(result["sha256"], result)
    return _public(result)
