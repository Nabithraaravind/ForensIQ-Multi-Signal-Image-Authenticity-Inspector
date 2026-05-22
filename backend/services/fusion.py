"""Multi-signal fusion — weighted verdict from all forensic modules."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

import cv2
import numpy as np

from services.ela import analyze_ela
from services.exif import analyze_exif
from services.fft import analyze_fft
from services.localize import localize_tampering
from services.noise import analyze_noise
from services.ela import ELAResult
from services.exif import EXIFResult
from services.fft import FFTResult
from services.noise import NoiseResult
from services.localize import LocalizationResult


WEIGHTS = {"ela": 0.30, "exif": 0.20, "fft": 0.25, "noise": 0.25}


@dataclass
class AnalysisResult:
    overall_score: float
    verdict: str
    verdict_status: str
    module_scores: dict[str, float]
    ela: ELAResult
    exif: EXIFResult
    fft: FFTResult
    noise: NoiseResult
    localization: LocalizationResult
    all_findings: list[str] = field(default_factory=list)
    image_bgr: Any = None
    filename: str = ""


def score_to_status(score: float) -> str:
    if score < 35:
        return "AUTHENTIC"
    if score <= 65:
        return "UNCERTAIN"
    return "SUSPICIOUS"


def _verdict(score: float) -> tuple[str, str]:
    if score < 35:
        return "AUTHENTIC", "AUTHENTIC"
    if score <= 65:
        return "UNCERTAIN", "UNCERTAIN"
    if score >= 75:
        return "AI-GENERATED", "SUSPICIOUS"
    return "MANIPULATED", "SUSPICIOUS"


def run_full_analysis(image_bytes: bytes, filename: str = "") -> AnalysisResult:
    nparr = np.frombuffer(image_bytes, np.uint8)
    image_bgr = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if image_bgr is None:
        raise ValueError("Could not decode image")

    ela = analyze_ela(image_bgr)
    exif = analyze_exif(image_bytes, filename)
    fft = analyze_fft(image_bgr)
    noise = analyze_noise(image_bgr)
    loc = localize_tampering(image_bgr, ela.raw_map, noise.region_variances)

    scores = {
        "ela": ela.score,
        "exif": exif.score,
        "fft": fft.score,
        "noise": noise.score,
    }

    overall = sum(scores[k] * WEIGHTS[k] for k in WEIGHTS)
    if exif.ai_software_hit:
        overall = max(overall, 85.0)

    verdict_label, verdict_status = _verdict(overall)

    all_findings = (
        [f"[ELA] {f}" for f in ela.findings]
        + [f"[EXIF] {f}" for f in exif.findings]
        + [f"[FFT] {f}" for f in fft.findings]
        + [f"[NOISE] {f}" for f in noise.findings]
        + [f"[LOCALIZE] {f}" for f in loc.findings]
    )

    return AnalysisResult(
        overall_score=round(overall, 1),
        verdict=verdict_label,
        verdict_status=verdict_status,
        module_scores=scores,
        ela=ela,
        exif=exif,
        fft=fft,
        noise=noise,
        localization=loc,
        all_findings=all_findings,
        image_bgr=image_bgr,
        filename=filename,
    )
