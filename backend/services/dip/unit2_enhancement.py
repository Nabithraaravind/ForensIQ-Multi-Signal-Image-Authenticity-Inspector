"""Unit II — Image enhancement: histogram, spatial & frequency filters (CS3406)."""

from __future__ import annotations

import cv2
import numpy as np

from services.dip.common import decode_image, encode_bgr, gray_from_bgr, pad_pow2, spectrum_bgr


def _freq_filter(gray: np.ndarray, mask: np.ndarray) -> np.ndarray:
    padded, h, w = pad_pow2(gray)
    f = np.fft.fft2(padded)
    fshift = np.fft.fftshift(f)
    filtered = fshift * mask
    inv = np.fft.ifft2(np.fft.ifftshift(filtered))
    result = np.real(inv)[:h, :w]
    result = np.clip(result, 0, 255).astype(np.uint8)
    return result


def _ideal_mask(shape: tuple[int, int], d0: float, highpass: bool) -> np.ndarray:
    rows, cols = shape
    cy, cx = rows // 2, cols // 2
    y, x = np.ogrid[:rows, :cols]
    dist = np.sqrt((x - cx) ** 2 + (y - cy) ** 2)
    if highpass:
        mask = (dist > d0).astype(np.float64)
    else:
        mask = (dist <= d0).astype(np.float64)
    return mask


def _butterworth_mask(shape: tuple[int, int], d0: float, n: int, highpass: bool) -> np.ndarray:
    rows, cols = shape
    cy, cx = rows // 2, cols // 2
    y, x = np.ogrid[:rows, :cols]
    dist = np.sqrt((x - cx) ** 2 + (y - cy) ** 2) + 1e-8
    if highpass:
        mask = 1.0 / (1.0 + (d0 / dist) ** (2 * n))
    else:
        mask = 1.0 / (1.0 + (dist / d0) ** (2 * n))
    return mask


def _gaussian_mask(shape: tuple[int, int], d0: float, highpass: bool) -> np.ndarray:
    rows, cols = shape
    cy, cx = rows // 2, cols // 2
    y, x = np.ogrid[:rows, :cols]
    dist2 = (x - cx) ** 2 + (y - cy) ** 2
    low = np.exp(-dist2 / (2 * (d0 ** 2)))
    return (1.0 - low) if highpass else low


def _homomorphic(gray: np.ndarray, d0: float = 30.0) -> np.ndarray:
    gray_f = gray.astype(np.float64) + 1.0
    log_img = np.log(gray_f)
    padded, h, w = pad_pow2(log_img)
    f = np.fft.fftshift(np.fft.fft2(padded))
    mask = _gaussian_mask(padded.shape, d0, highpass=False)
  # high-frequency emphasis
    emph = 1.5 - 0.5 * mask
    filtered = f * emph
    inv = np.real(np.fft.ifft2(np.fft.ifftshift(filtered)))[:h, :w]
    result = np.exp(inv) - 1.0
    result = np.clip(result, 0, 255).astype(np.uint8)
    return result


def process_enhancement(image_bytes: bytes, operation: str, d0: float = 40.0) -> dict:
    bgr = decode_image(image_bytes)
    gray = gray_from_bgr(bgr)
    op = operation.lower().strip()

    images: dict[str, str] = {"original": encode_bgr(bgr)}
    labels: dict[str, str] = {"original": "Original"}
    metrics: dict = {"operation": op, "cutoff_d0": d0}

    if op == "histogram":
        eq = cv2.equalizeHist(gray)
        hist_orig = _draw_histogram(gray)
        hist_eq = _draw_histogram(eq)
        images["histogram_original"] = encode_bgr(hist_orig)
        images["histogram_equalized_image"] = encode_bgr(cv2.cvtColor(eq, cv2.COLOR_GRAY2BGR))
        images["histogram_equalized_hist"] = encode_bgr(hist_eq)
        labels.update({
            "histogram_original": "Original histogram",
            "histogram_equalized_image": "Histogram equalized image",
            "histogram_equalized_hist": "Equalized histogram",
        })
        theory = "Histogram equalization spreads intensity for better contrast (spatial domain)."

    elif op == "blur_gaussian":
        out = cv2.GaussianBlur(bgr, (9, 9), 1.5)
        images["filtered"] = encode_bgr(out)
        labels["filtered"] = "Gaussian smoothing (spatial)"
        theory = "Low-pass spatial filter reduces noise and fine detail."

    elif op == "sharpen_laplacian":
        lap = cv2.Laplacian(gray, cv2.CV_64F)
        sharp = np.clip(gray.astype(np.float64) - lap, 0, 255).astype(np.uint8)
        images["filtered"] = encode_bgr(cv2.cvtColor(sharp, cv2.COLOR_GRAY2BGR))
        labels["filtered"] = "Laplacian sharpening"
        theory = "High-pass spatial emphasis via Laplacian (unsharp masking form)."

    elif op.startswith("freq_"):
        padded, h, w = pad_pow2(gray.astype(np.float64))
        shape = padded.shape
        parts = op.split("_")
        kind = parts[1] if len(parts) > 1 else "ideal"
        mode = parts[2] if len(parts) > 2 else "low"

        highpass = mode == "high"
        if kind == "ideal":
            mask = _ideal_mask(shape, d0, highpass)
        elif kind == "butterworth":
            mask = _butterworth_mask(shape, d0, n=2, highpass=highpass)
        else:
            mask = _gaussian_mask(shape, d0, highpass=highpass)

        filtered_gray = _freq_filter(gray.astype(np.float64), mask)
        f_vis = spectrum_bgr(mask * 255)
        images["frequency_mask"] = encode_bgr(f_vis)
        images["filtered"] = encode_bgr(cv2.cvtColor(filtered_gray, cv2.COLOR_GRAY2BGR))
        labels["frequency_mask"] = f"{kind.title()} {'high' if highpass else 'low'}-pass mask (D0={d0})"
        labels["filtered"] = "Filtered image (frequency domain)"
        theory = "Filtering in DFT domain: multiply spectrum by Ideal, Butterworth, or Gaussian mask."

    elif op == "homomorphic":
        out = _homomorphic(gray, d0=d0)
        images["filtered"] = encode_bgr(cv2.cvtColor(out, cv2.COLOR_GRAY2BGR))
        labels["filtered"] = "Homomorphic filter output"
        theory = "Homomorphic filtering compresses dynamic range in log-frequency domain."

    else:
        raise ValueError(f"Unknown enhancement operation: {operation}")

    return {
        "course_unit": "Unit II — Image Enhancement",
        "co": "CO2",
        "theory": theory,
        "images": images,
        "labels": labels,
        "metrics": metrics,
    }


def _draw_histogram(gray: np.ndarray, size: tuple[int, int] = (256, 200)) -> np.ndarray:
    hist = cv2.calcHist([gray], [0], None, [256], [0, 256]).flatten()
    canvas = np.zeros((size[1], size[0], 3), dtype=np.uint8)
    hist = hist / (hist.max() + 1e-8)
    for i, v in enumerate(hist):
        h_px = int(v * (size[1] - 10))
        cv2.line(canvas, (i, size[1]), (i, size[1] - h_px), (0, 245, 255), 1)
    return canvas
