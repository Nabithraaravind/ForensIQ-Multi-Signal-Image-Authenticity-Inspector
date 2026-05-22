"""Error Level Analysis — detects compression inconsistencies."""

from __future__ import annotations

import io
from dataclasses import dataclass

import cv2
import numpy as np
from PIL import Image


@dataclass
class ELAResult:
    score: float
    heatmap_bgr: np.ndarray
    suspicious_ratio: float
    mean_diff: float
    findings: list[str]
    raw_map: np.ndarray


def analyze_ela(image_bgr: np.ndarray, quality: int = 90, amplify: int = 15) -> ELAResult:
    """Re-save at known JPEG quality and compare pixel differences."""
    rgb = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2RGB)
    pil = Image.fromarray(rgb)

    buf = io.BytesIO()
    pil.save(buf, format="JPEG", quality=quality)
    buf.seek(0)
    resaved = np.array(Image.open(buf).convert("RGB"))

    orig = rgb.astype(np.float32)
    diff = np.abs(orig - resaved.astype(np.float32))
    diff_gray = np.mean(diff, axis=2)
    amplified = np.clip(diff_gray * amplify, 0, 255).astype(np.uint8)

    threshold = max(np.percentile(amplified, 92), 25)
    suspicious_mask = amplified > threshold
    suspicious_ratio = float(np.mean(suspicious_mask))
    mean_diff = float(np.mean(amplified))

  # Score: 0-100 suspicion
    score = min(100.0, suspicious_ratio * 400 + mean_diff * 0.35)

    heatmap = cv2.applyColorMap(amplified, cv2.COLORMAP_JET)

    findings = []
    if suspicious_ratio > 0.08:
        findings.append(
            f"High compression inconsistency detected ({suspicious_ratio * 100:.1f}% of pixels show anomalous error levels)."
        )
    elif suspicious_ratio > 0.03:
        findings.append(
            f"Moderate ELA anomalies present ({suspicious_ratio * 100:.1f}% suspicious pixels) — possible localized editing."
        )
    else:
        findings.append("Compression levels appear uniform — no strong paste/splice indicators.")

    if mean_diff > 40:
        findings.append("Mean error level is elevated, suggesting re-compression or heavy post-processing.")

    return ELAResult(
        score=round(score, 1),
        heatmap_bgr=heatmap,
        suspicious_ratio=round(suspicious_ratio, 4),
        mean_diff=round(mean_diff, 2),
        findings=findings,
        raw_map=amplified,
    )
