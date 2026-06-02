"""Unit IV — Morphological image processing (CS3406)."""

from __future__ import annotations

import cv2
import numpy as np

from services.dip.common import decode_image, encode_bgr, gray_from_bgr


def _binary_from_gray(gray: np.ndarray) -> np.ndarray:
    blur = cv2.GaussianBlur(gray, (5, 5), 0)
    _, binary = cv2.threshold(blur, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    return binary


def process_morphology(image_bytes: bytes, operation: str, kernel_size: int = 5) -> dict:
    bgr = decode_image(image_bytes)
    gray = gray_from_bgr(bgr)
    binary = _binary_from_gray(gray)
    k = max(3, kernel_size | 1)
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (k, k))
    op = operation.lower().strip()

    eroded = cv2.erode(binary, kernel, iterations=1)
    dilated = cv2.dilate(binary, kernel, iterations=1)
    opened = cv2.morphologyEx(binary, cv2.MORPH_OPEN, kernel)
    closed = cv2.morphologyEx(binary, cv2.MORPH_CLOSE, kernel)

    ops_map = {
        "erosion": (eroded, "Erosion — shrinks foreground"),
        "dilation": (dilated, "Dilation — expands foreground"),
        "opening": (opened, "Opening — erosion then dilation (removes noise)"),
        "closing": (closed, "Closing — dilation then erosion (fills holes)"),
    }

    if op == "all":
        images = {
            "binary": encode_bgr(cv2.cvtColor(binary, cv2.COLOR_GRAY2BGR)),
            "erosion": encode_bgr(cv2.cvtColor(eroded, cv2.COLOR_GRAY2BGR)),
            "dilation": encode_bgr(cv2.cvtColor(dilated, cv2.COLOR_GRAY2BGR)),
            "opening": encode_bgr(cv2.cvtColor(opened, cv2.COLOR_GRAY2BGR)),
            "closing": encode_bgr(cv2.cvtColor(closed, cv2.COLOR_GRAY2BGR)),
        }
        labels = {
            "binary": "Otsu binary input",
            "erosion": "Erosion",
            "dilation": "Dilation",
            "opening": "Opening",
            "closing": "Closing",
        }
        theory = "Morphological ops use structuring element on binary images (Gonzalez Ch. 9)."
    elif op in ops_map:
        out, desc = ops_map[op]
        images = {
            "binary": encode_bgr(cv2.cvtColor(binary, cv2.COLOR_GRAY2BGR)),
            "result": encode_bgr(cv2.cvtColor(out, cv2.COLOR_GRAY2BGR)),
        }
        labels = {"binary": "Otsu binary input", "result": desc}
        theory = desc
    else:
        raise ValueError(f"Unknown morphology operation: {operation}")

    return {
        "course_unit": "Unit IV — Morphological Image Processing",
        "co": "CO4",
        "theory": theory,
        "images": images,
        "labels": labels,
        "metrics": {"operation": op, "kernel_size": k},
    }
