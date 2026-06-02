"""Unit III — Segmentation: edges, Hough, thresholding, watershed (CS3406)."""

from __future__ import annotations

import cv2
import numpy as np

from services.dip.common import decode_image, encode_bgr, gray_from_bgr


def process_segmentation(
    image_bytes: bytes,
    operation: str,
    threshold: int = 127,
    canny_low: int = 50,
    canny_high: int = 150,
) -> dict:
    bgr = decode_image(image_bytes)
    gray = gray_from_bgr(bgr)
    op = operation.lower().strip()

    images: dict[str, str] = {"original": encode_bgr(bgr)}
    labels: dict[str, str] = {"original": "Original"}
    metrics: dict = {"operation": op}

    if op == "canny":
        edges = cv2.Canny(gray, canny_low, canny_high)
        overlay = bgr.copy()
        overlay[edges > 0] = (0, 255, 255)
        images["edges"] = encode_bgr(cv2.cvtColor(edges, cv2.COLOR_GRAY2BGR))
        images["overlay"] = encode_bgr(overlay)
        labels["edges"] = f"Canny edges ({canny_low}, {canny_high})"
        labels["overlay"] = "Edges on original"
        theory = "Canny: gradient-based edge detector with hysteresis thresholding."
        metrics["edge_pixel_ratio"] = round(float(np.mean(edges > 0)), 4)

    elif op == "sobel":
        sx = cv2.Sobel(gray, cv2.CV_64F, 1, 0, ksize=3)
        sy = cv2.Sobel(gray, cv2.CV_64F, 0, 1, ksize=3)
        mag = np.sqrt(sx ** 2 + sy ** 2)
        mag = np.clip(mag / (mag.max() + 1e-8) * 255, 0, 255).astype(np.uint8)
        images["edges"] = encode_bgr(cv2.cvtColor(mag, cv2.COLOR_GRAY2BGR))
        labels["edges"] = "Sobel gradient magnitude"
        theory = "Sobel approximates first derivatives for edge strength."

    elif op == "hough_lines":
        edges = cv2.Canny(gray, 50, 150)
        lines = cv2.HoughLinesP(edges, 1, np.pi / 180, threshold=80, minLineLength=40, maxLineGap=10)
        out = bgr.copy()
        count = 0
        if lines is not None:
            for line in lines[:50]:
                x1, y1, x2, y2 = line[0]
                cv2.line(out, (x1, y1), (x2, y2), (0, 255, 0), 2)
                count += 1
        images["edges"] = encode_bgr(cv2.cvtColor(edges, cv2.COLOR_GRAY2BGR))
        images["overlay"] = encode_bgr(out)
        labels["edges"] = "Canny (input to Hough)"
        labels["overlay"] = f"Hough lines detected ({count})"
        theory = "Hough transform maps edge points to parameter space for line detection."
        metrics["lines_detected"] = count

    elif op == "threshold_otsu":
        blur = cv2.GaussianBlur(gray, (5, 5), 0)
        otsu_val, binary = cv2.threshold(blur, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
        manual_val, manual = cv2.threshold(blur, threshold, 255, cv2.THRESH_BINARY)
        images["otsu"] = encode_bgr(cv2.cvtColor(binary, cv2.COLOR_GRAY2BGR))
        images["manual"] = encode_bgr(cv2.cvtColor(manual, cv2.COLOR_GRAY2BGR))
        labels["otsu"] = f"Otsu threshold (T={int(otsu_val)})"
        labels["manual"] = f"Manual threshold (T={threshold})"
        theory = "Thresholding segments image by intensity; Otsu minimizes intra-class variance."
        metrics["otsu_threshold"] = int(otsu_val)

    elif op == "watershed":
        blur = cv2.GaussianBlur(gray, (5, 5), 0)
        _, binary = cv2.threshold(blur, 0, 255, cv2.THRESH_BINARY_INV + cv2.THRESH_OTSU)
        kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3))
        sure_bg = cv2.dilate(binary, kernel, iterations=3)
        dist = cv2.distanceTransform(binary, cv2.DIST_L2, 5)
        _, sure_fg = cv2.threshold(dist, 0.4 * dist.max(), 255, 0)
        sure_fg = sure_fg.astype(np.uint8)
        unknown = cv2.subtract(sure_bg, sure_fg)
        _, markers = cv2.connectedComponents(sure_fg)
        markers = markers + 1
        markers[unknown == 255] = 0
        ws_input = bgr.copy()
        markers_ws = cv2.watershed(ws_input, markers)
        result = bgr.copy()
        result[markers_ws == -1] = (0, 0, 255)
        images["binary"] = encode_bgr(cv2.cvtColor(binary, cv2.COLOR_GRAY2BGR))
        images["distance"] = encode_bgr(cv2.applyColorMap(
            (dist / (dist.max() + 1e-8) * 255).astype(np.uint8), cv2.COLORMAP_VIRIDIS))
        images["watershed"] = encode_bgr(result)
        labels["binary"] = "Inverted Otsu (foreground)"
        labels["distance"] = "Distance transform"
        labels["watershed"] = "Watershed boundaries (red)"
        theory = "Morphological watershed grows from markers separated by dams on gradient."
        metrics["regions"] = int(markers_ws.max()) - 1

    else:
        raise ValueError(f"Unknown segmentation operation: {operation}")

    return {
        "course_unit": "Unit III — Image Segmentation",
        "co": "CO3",
        "theory": theory,
        "images": images,
        "labels": labels,
        "metrics": metrics,
    }
