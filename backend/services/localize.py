"""Tampering localization — fuse ELA + noise maps into suspicious regions."""

from __future__ import annotations

from dataclasses import dataclass

import cv2
import numpy as np


@dataclass
class LocalizationResult:
    overlay_bgr: np.ndarray
    regions: list[dict]
    mask: np.ndarray
    findings: list[str]


def localize_tampering(
    image_bgr: np.ndarray,
    ela_map: np.ndarray,
    noise_variances: np.ndarray,
    min_area: int = 500,
) -> LocalizationResult:
    h, w = image_bgr.shape[:2]

    ela_norm = ela_map.astype(np.float32) / 255.0
    var_up = cv2.resize(noise_variances, (w, h), interpolation=cv2.INTER_NEAREST)
    var_norm = var_up / (var_up.max() + 1e-8)

    fused = 0.55 * ela_norm + 0.45 * var_norm
    fused = cv2.GaussianBlur(fused, (5, 5), 0)

    threshold = max(np.percentile(fused, 88), 0.35)
    binary = (fused > threshold).astype(np.uint8) * 255

    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))
    binary = cv2.morphologyEx(binary, cv2.MORPH_CLOSE, kernel)
    binary = cv2.morphologyEx(binary, cv2.MORPH_OPEN, kernel)

    num_labels, labels, stats, centroids = cv2.connectedComponentsWithStats(binary, connectivity=8)

    overlay = image_bgr.copy()
    regions: list[dict] = []

    for i in range(1, num_labels):
        area = stats[i, cv2.CC_STAT_AREA]
        if area < min_area:
            continue
        x, y, bw, bh = (
            stats[i, cv2.CC_STAT_LEFT],
            stats[i, cv2.CC_STAT_TOP],
            stats[i, cv2.CC_STAT_WIDTH],
            stats[i, cv2.CC_STAT_HEIGHT],
        )
        cx, cy = int(centroids[i][0]), int(centroids[i][1])

        cv2.rectangle(overlay, (x, y), (x + bw, y + bh), (0, 63, 255), 2)
        cv2.putText(
            overlay, f"R{len(regions)+1}", (x, y - 6),
            cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 240), 1, cv2.LINE_AA,
        )
        regions.append({
            "id": len(regions) + 1,
            "bbox": [int(x), int(y), int(bw), int(bh)],
            "area": int(area),
            "centroid": [cx, cy],
        })

    # Red tint on suspicious mask
    mask_3 = cv2.merge([binary, np.zeros_like(binary), np.zeros_like(binary)])
    overlay = cv2.addWeighted(overlay, 0.75, mask_3, 0.25, 0)

    findings = []
    if regions:
        findings.append(f"{len(regions)} suspicious region(s) localized — inspect highlighted bounding boxes.")
        for r in regions[:3]:
            findings.append(
                f"  Region R{r['id']}: bbox=({r['bbox'][0]},{r['bbox'][1]}) "
                f"size={r['bbox'][2]}×{r['bbox'][3]}px, area={r['area']}px²"
            )
    else:
        findings.append("No discrete tampering regions detected above confidence threshold.")

    return LocalizationResult(
        overlay_bgr=overlay,
        regions=regions,
        mask=binary,
        findings=findings,
    )
