"""Unit I — Image fundamentals: channels, DFT, DCT (CS3406)."""

from __future__ import annotations

import cv2
import numpy as np

from services.dip.common import decode_image, encode_bgr, gray_from_bgr, pad_pow2, spectrum_bgr


def process_fundamentals(image_bytes: bytes) -> dict:
    bgr = decode_image(image_bytes)
    h, w = bgr.shape[:2]
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)

    r = np.zeros_like(bgr)
    g = np.zeros_like(bgr)
    b = np.zeros_like(bgr)
    r[:, :, 2] = bgr[:, :, 2]
    g[:, :, 1] = bgr[:, :, 1]
    b[:, :, 0] = bgr[:, :, 0]

    hh = np.zeros_like(bgr)
    hh[:, :, 0] = hsv[:, :, 0]
    ss = np.zeros_like(bgr)
    ss[:, :, 1] = hsv[:, :, 1]
    vv = np.zeros_like(bgr)
    vv[:, :, 2] = hsv[:, :, 2]

    gray = gray_from_bgr(bgr).astype(np.float64)
    padded, oh, ow = pad_pow2(gray)

    f = np.fft.fft2(padded)
    fshift = np.fft.fftshift(f)
    dft_mag = np.abs(fshift)
    dft_vis = spectrum_bgr(dft_mag)

    dct_coeffs = cv2.dct(padded)
    dct_vis = spectrum_bgr(np.fft.fftshift(np.abs(dct_coeffs)))

    return {
        "course_unit": "Unit I — Image Fundamentals",
        "co": "CO1",
        "info": {
            "width": w,
            "height": h,
            "channels": 3,
            "total_pixels": int(h * w),
            "aspect_ratio": round(w / h, 3),
            "dtype": "uint8",
        },
        "theory": (
            "RGB separates additive color channels. HSV approximates HSI (Hue, Saturation, Intensity) "
            "for intuitive color analysis. DFT reveals frequency content; DCT concentrates energy for JPEG compression."
        ),
        "images": {
            "original": encode_bgr(bgr),
            "channel_r": encode_bgr(r),
            "channel_g": encode_bgr(g),
            "channel_b": encode_bgr(b),
            "hsv_hue": encode_bgr(hh),
            "hsv_saturation": encode_bgr(ss),
            "hsv_value": encode_bgr(vv),
            "dft_spectrum": encode_bgr(dft_vis),
            "dct_spectrum": encode_bgr(dct_vis),
        },
        "labels": {
            "channel_r": "Red channel",
            "channel_g": "Green channel",
            "channel_b": "Blue channel",
            "hsv_hue": "Hue (HSV ≈ HSI)",
            "hsv_saturation": "Saturation",
            "hsv_value": "Value / Intensity",
            "dft_spectrum": "2D DFT magnitude (log scale)",
            "dct_spectrum": "2D DCT coefficient magnitude",
        },
    }
