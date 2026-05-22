"""Noise pattern and LBP texture analysis — regional consistency."""

from __future__ import annotations

from dataclasses import dataclass

import cv2
import numpy as np
from skimage.feature import local_binary_pattern


@dataclass
class NoiseResult:
    score: float
    noise_map_bgr: np.ndarray
    noise_cv: float
    lbp_uniformity: float
    findings: list[str]
    region_variances: np.ndarray


def analyze_noise(image_bgr: np.ndarray, grid: int = 6) -> NoiseResult:
    gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY).astype(np.float64)
    h, w = gray.shape

    blurred = cv2.GaussianBlur(gray, (5, 5), 0)
    residual = gray - blurred

    # LBP texture
    lbp = local_binary_pattern(gray.astype(np.uint8), P=8, R=1, method="uniform")
    lbp_hist, _ = np.histogram(lbp.ravel(), bins=np.arange(0, 11), density=True)
    lbp_uniformity = float(np.max(lbp_hist))

    # Regional noise variance grid
    rh, rw = h // grid, w // grid
    variances = np.zeros((grid, grid), dtype=np.float64)

    for i in range(grid):
        for j in range(grid):
            patch = residual[i * rh : (i + 1) * rh, j * rw : (j + 1) * rw]
            if patch.size > 0:
                variances[i, j] = np.var(patch)

    flat = variances.flatten()
    mean_v = float(np.mean(flat)) + 1e-8
    noise_cv = float(np.std(flat) / mean_v)

    # Build noise map (upsampled variances)
    var_up = cv2.resize(variances, (w, h), interpolation=cv2.INTER_NEAREST)
    var_norm = (var_up / (var_up.max() + 1e-8) * 255).astype(np.uint8)
    noise_map_bgr = cv2.applyColorMap(var_norm, cv2.COLORMAP_VIRIDIS)

    score = min(100.0, noise_cv * 120 + (1.0 - lbp_uniformity) * 30)

    findings = []
    if noise_cv > 0.65:
        findings.append(
            f"Severe noise inconsistency across regions (CV={noise_cv:.2f}) — foreground/background may originate from different sources."
        )
    elif noise_cv > 0.35:
        findings.append(
            f"Moderate regional noise variation (CV={noise_cv:.2f}) — possible compositing or inpainting."
        )
    else:
        findings.append(f"Noise distribution is relatively uniform (CV={noise_cv:.2f}) across image regions.")

    if lbp_uniformity > 0.55:
        findings.append(
            f"Texture patterns are unusually uniform (LBP peak={lbp_uniformity:.2f}) — often seen in AI-generated imagery."
        )

    return NoiseResult(
        score=round(score, 1),
        noise_map_bgr=noise_map_bgr,
        noise_cv=round(noise_cv, 3),
        lbp_uniformity=round(lbp_uniformity, 3),
        findings=findings,
        region_variances=variances,
    )
