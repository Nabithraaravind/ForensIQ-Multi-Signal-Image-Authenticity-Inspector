"""Frequency domain analysis — GAN/diffusion grid artifact detection."""

from __future__ import annotations

from dataclasses import dataclass

import cv2
import numpy as np
from scipy import signal


@dataclass
class FFTResult:
    score: float
    spectrum_bgr: np.ndarray
    grid_score: float
    center_edge_ratio: float
    findings: list[str]
    magnitude: np.ndarray


def analyze_fft(image_bgr: np.ndarray) -> FFTResult:
    gray = cv2.cvtColor(image_bgr, cv2.COLOR_BGR2GRAY).astype(np.float64)
    h, w = gray.shape

    f = np.fft.fft2(gray)
    fshift = np.fft.fftshift(f)
    magnitude = np.log1p(np.abs(fshift))

    # Normalize for visualization
    mag_norm = magnitude / (magnitude.max() + 1e-8)
    vis = (mag_norm * 255).astype(np.uint8)
    spectrum_bgr = cv2.applyColorMap(vis, cv2.COLORMAP_MAGMA)

    cy, cx = h // 2, w // 2
    inner_r = min(h, w) // 8
    outer_r = min(h, w) // 3

    Y, X = np.ogrid[:h, :w]
    dist = np.sqrt((X - cx) ** 2 + (Y - cy) ** 2)
    center_mask = dist <= inner_r
    edge_mask = (dist > inner_r) & (dist <= outer_r)

    center_energy = float(np.mean(magnitude[center_mask]))
    edge_energy = float(np.mean(magnitude[edge_mask])) + 1e-8
    center_edge_ratio = center_energy / edge_energy

    # Autocorrelation on magnitude (excluding DC) for periodic grid
    mag_crop = magnitude[cy - outer_r : cy + outer_r, cx - outer_r : cx + outer_r]
    mag_crop = mag_crop - np.mean(mag_crop)
    corr = signal.fftconvolve(mag_crop, mag_crop[::-1, ::-1], mode="same")
    corr = corr / (np.max(np.abs(corr)) + 1e-8)

    # Look for secondary peaks away from center
    center_corr = corr[corr.shape[0] // 2, corr.shape[1] // 2]
    corr_no_dc = corr.copy()
    ch, cw = corr.shape[0] // 2, corr.shape[1] // 2
    corr_no_dc[ch - 3 : ch + 4, cw - 3 : cw + 4] = 0
    peak_secondary = float(np.max(corr_no_dc))
    grid_score = min(1.0, peak_secondary * 2.5)

    score = min(100.0, grid_score * 70 + max(0, (center_edge_ratio - 3.0)) * 8)

    findings = []
    if grid_score > 0.35:
        findings.append(
            f"Periodic frequency grid detected (grid score {grid_score:.2f}) — consistent with GAN/diffusion upsampling artifacts."
        )
    elif grid_score > 0.18:
        findings.append(
            f"Mild periodic patterns in frequency domain (grid score {grid_score:.2f}) — possible AI generation or heavy filtering."
        )
    else:
        findings.append("No strong periodic grid artifacts in frequency spectrum.")

    if center_edge_ratio > 5.0:
        findings.append(
            f"Unusual center-to-edge energy ratio ({center_edge_ratio:.1f}) — may indicate synthetic smoothness."
        )

    return FFTResult(
        score=round(score, 1),
        spectrum_bgr=spectrum_bgr,
        grid_score=round(grid_score, 3),
        center_edge_ratio=round(center_edge_ratio, 2),
        findings=findings,
        magnitude=mag_norm,
    )
