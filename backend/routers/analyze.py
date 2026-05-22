from __future__ import annotations

from fastapi import APIRouter, Depends, File, UploadFile, HTTPException

import store
from models import AnalyzeResponse
from routers.auth import get_current_user
from services.pipeline import analyze_image

router = APIRouter()


def _public(data: dict) -> dict:
    return {k: v for k, v in data.items() if not k.startswith("_")}


@router.post("/analyze", response_model=AnalyzeResponse)
async def analyze(
    file: UploadFile = File(...),
    user: dict = Depends(get_current_user),
):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(400, "File must be an image")
    data = await file.read()
    if len(data) > 20 * 1024 * 1024:
        raise HTTPException(400, "Image too large (max 20MB)")
    result = analyze_image(data, file.filename or "upload.jpg")
    store.put(result["sha256"], result)
    return _public(result)


@router.post("/analyze/batch")
async def analyze_batch(
    files: list[UploadFile] = File(...),
    user: dict = Depends(get_current_user),
):
    if len(files) > 20:
        raise HTTPException(400, "Maximum 20 images per batch")
    results = []
    for f in files:
        data = await f.read()
        try:
            result = analyze_image(data, f.filename or "upload.jpg")
            store.put(result["sha256"], result)
            results.append(_public(result))
        except Exception as e:
            results.append({"filename": f.filename, "error": str(e)})
    results.sort(key=lambda x: x.get("overall_score", 0) if "overall_score" in x else -1, reverse=True)
    return {"count": len(results), "results": results}
