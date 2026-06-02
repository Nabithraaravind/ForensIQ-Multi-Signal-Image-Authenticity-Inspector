"""Shared helpers for DIP lab modules."""

from __future__ import annotations

import cv2
import numpy as np

from services.encode import bgr_to_base64_png


def decode_image(data: bytes) -> np.ndarray:
    nparr = np.frombuffer(data, np.uint8)
    bgr = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if bgr is None:
        raise ValueError("Could not decode image")
    return bgr


def encode_bgr(bgr: np.ndarray, max_w: int = 640) -> str:
    return bgr_to_base64_png(bgr, max_w=max_w)


def gray_from_bgr(bgr: np.ndarray) -> np.ndarray:
    return cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)


def spectrum_bgr(magnitude: np.ndarray) -> np.ndarray:
    mag = magnitude / (magnitude.max() + 1e-8)
    vis = (np.log1p(mag * 255) / np.log1p(255) * 255).astype(np.uint8)
    return cv2.applyColorMap(vis, cv2.COLORMAP_MAGMA)


def pad_pow2(gray: np.ndarray) -> tuple[np.ndarray, int, int]:
    h, w = gray.shape
    ph = 1 << int(np.ceil(np.log2(h)))
    pw = 1 << int(np.ceil(np.log2(w)))
    padded = np.zeros((ph, pw), dtype=np.float64)
    padded[:h, :w] = gray
    return padded, h, w
