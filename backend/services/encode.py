"""Image encoding utilities."""

from __future__ import annotations

import base64

import cv2
import numpy as np


def bgr_to_base64_png(bgr: np.ndarray, max_w: int = 800) -> str:
    h, w = bgr.shape[:2]
    if w > max_w:
        scale = max_w / w
        bgr = cv2.resize(bgr, (int(w * scale), int(h * scale)))
    _, buf = cv2.imencode(".png", bgr)
    return base64.b64encode(buf.tobytes()).decode("ascii")


def bytes_to_data_url(b64: str) -> str:
    return f"data:image/png;base64,{b64}"
