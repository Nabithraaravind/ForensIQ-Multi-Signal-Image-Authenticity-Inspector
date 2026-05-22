from __future__ import annotations

import io
import zipfile

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import Response

import store
from routers.auth import get_current_user
from services.report_generator import generate_pdf

router = APIRouter()


@router.get("/report/{sha256}")
def get_report(sha256: str, user: dict = Depends(get_current_user)):
    cached = store.get(sha256)
    if not cached:
        raise HTTPException(404, "Analysis not found")
    result = cached["_raw"]
    fp = cached["_fingerprint"]
    pdf = generate_pdf(result, fp, cached.get("filename", "evidence.jpg"), cached.get("explanation", ""))
    return Response(
        content=pdf,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="ForensIQ_{fp.evidence_id}.pdf"'},
    )


@router.get("/report/batch")
def batch_reports(
    ids: str = Query(..., description="Comma-separated SHA256 hashes"),
    user: dict = Depends(get_current_user),
):
    sha_list = [s.strip() for s in ids.split(",") if s.strip()]
    if not sha_list:
        raise HTTPException(400, "No IDs provided")
    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
        for sha in sha_list:
            cached = store.get(sha)
            if not cached:
                continue
            result = cached["_raw"]
            fp = cached["_fingerprint"]
            pdf = generate_pdf(result, fp, cached.get("filename", "evidence.jpg"), cached.get("explanation", ""))
            zf.writestr(f"ForensIQ_{fp.evidence_id}.pdf", pdf)
    buf.seek(0)
    return Response(
        content=buf.read(),
        media_type="application/zip",
        headers={"Content-Disposition": 'attachment; filename="ForensIQ_Batch_Reports.zip"'},
    )
