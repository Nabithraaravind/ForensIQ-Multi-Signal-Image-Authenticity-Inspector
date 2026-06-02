"""Full analysis pipeline — returns API-ready dict."""

from __future__ import annotations

from datetime import datetime, timezone

from services.encode import bgr_to_base64_png
from services.explain_rules import rule_based_explanation
from services.plain_verdict import plain_verdict
from services.fingerprint import compute_fingerprint
from services.fusion import AnalysisResult, run_full_analysis, score_to_status
from services.fusion import run_full_analysis as _run


def analyze_image(image_bytes: bytes, filename: str = "") -> dict:
    result = _run(image_bytes, filename)
    fp = compute_fingerprint(image_bytes)
    explanation = rule_based_explanation(result)
    return _to_response(result, fp, filename, explanation, image_bytes)


def _to_response(result: AnalysisResult, fp, filename: str, explanation: str, image_bytes: bytes) -> dict:
    thumb_b64 = bgr_to_base64_png(result.image_bgr, max_w=200)

    def mod(name, score, findings, heatmap_bgr, extra=None):
        d = {
            "score": score,
            "status": score_to_status(score),
            "findings": findings,
            "heatmap": bgr_to_base64_png(heatmap_bgr, max_w=480) if heatmap_bgr is not None else None,
        }
        if extra:
            d.update(extra)
        return d

    return {
        "sha256": fp.sha256,
        "phash": fp.phash,
        "dhash": fp.dhash,
        "evidence_id": fp.evidence_id,
        "filename": filename,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "overall_verdict": result.verdict,
        "overall_status": result.verdict_status,
        "overall_score": result.overall_score,
        "thumbnail": thumb_b64,
        "modules": {
            "ela": mod("ela", result.module_scores["ela"], result.ela.findings, result.ela.heatmap_bgr,
                       {"suspicious_pixel_ratio": result.ela.suspicious_ratio, "mean_diff": result.ela.mean_diff}),
            "exif": {
                "score": result.module_scores["exif"],
                "status": score_to_status(result.module_scores["exif"]),
                "findings": result.exif.findings,
                "heatmap": None,
                "metadata": result.exif.metadata,
                "flags": result.exif.findings,
            },
            "fft": mod("fft", result.module_scores["fft"], result.fft.findings, result.fft.spectrum_bgr,
                       {"grid_score": result.fft.grid_score, "grid_artifact_detected": result.fft.grid_score > 0.35}),
            "noise": mod("noise", result.module_scores["noise"], result.noise.findings, result.noise.noise_map_bgr,
                         {"cv": result.noise.noise_cv, "lbp_uniformity": result.noise.lbp_uniformity}),
        },
        "localization": {
            "overlay": bgr_to_base64_png(result.localization.overlay_bgr),
            "regions": result.localization.regions,
            "findings": result.localization.findings,
        },
        "all_findings": result.all_findings,
        "explanation": explanation,
        "plain_verdict": plain_verdict(result),
        "_raw": result,
        "_fingerprint": fp,
        "_bytes": image_bytes,
    }
