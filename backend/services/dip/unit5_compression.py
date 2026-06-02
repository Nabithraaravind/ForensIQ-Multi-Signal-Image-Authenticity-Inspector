"""Unit V — Image compression: Huffman, RLE, JPEG quality (CS3406)."""

from __future__ import annotations

import heapq
import io
from collections import Counter

import cv2
import numpy as np
from PIL import Image

from services.dip.common import decode_image, encode_bgr, gray_from_bgr


def _huffman_encode(data: bytes) -> tuple[bytes, dict, float]:
    if not data:
        return b"", {}, 0.0
    freq = Counter(data)
    heap = [[w, [sym, ""]] for sym, w in freq.items()]
    heapq.heapify(heap)
    if len(heap) == 1:
        heap[0] = [heap[0][0], [heap[0][1][0], "0"]]
    while len(heap) > 1:
        lo = heapq.heappop(heap)
        hi = heapq.heappop(heap)
        for pair in lo[1:]:
            pair[1] = "0" + pair[1]
        for pair in hi[1:]:
            pair[1] = "1" + pair[1]
        heapq.heappush(heap, [lo[0] + hi[0]] + lo[1:] + hi[1:])
    codes = {sym: code for sym, code in heap[0][1:]}
    bits = "".join(codes[b] for b in data)
    padding = (8 - len(bits) % 8) % 8
    bits += "0" * padding
    out = int(bits[i : i + 8], 2).to_bytes(len(bits) // 8, "big")
    ratio = len(data) / max(len(out), 1)
    return out, codes, ratio


def _rle_encode(gray: np.ndarray) -> tuple[list[tuple[int, int]], float]:
    flat = gray.flatten()
    runs: list[tuple[int, int]] = []
    if len(flat) == 0:
        return runs, 0.0
    prev = int(flat[0])
    count = 1
    for px in flat[1:]:
        px = int(px)
        if px == prev and count < 255:
            count += 1
        else:
            runs.append((prev, count))
            prev = px
            count = 1
    runs.append((prev, count))
    raw_bytes = len(flat)
    rle_bytes = len(runs) * 2
    ratio = raw_bytes / max(rle_bytes, 1)
    return runs, ratio


def process_compression(image_bytes: bytes, operation: str, quality: int = 75) -> dict:
    bgr = decode_image(image_bytes)
    gray = gray_from_bgr(bgr)
    op = operation.lower().strip()
    raw_pixels = gray.tobytes()
    original_size = len(image_bytes)

    images: dict[str, str] = {"original": encode_bgr(bgr)}
    labels: dict[str, str] = {"original": "Original"}
    metrics: dict = {"operation": op, "original_file_bytes": original_size}

    if op == "huffman":
        compressed, codes, ratio = _huffman_encode(raw_pixels)
        metrics.update({
            "uncompressed_bytes": len(raw_pixels),
            "compressed_bytes": len(compressed),
            "compression_ratio": round(ratio, 3),
            "unique_symbols": len(codes),
        })
        theory = "Huffman coding assigns variable-length codes from symbol frequency (lossless)."

    elif op == "rle":
        runs, ratio = _rle_encode(gray)
        metrics.update({
            "pixel_count": gray.size,
            "run_count": len(runs),
            "compression_ratio": round(ratio, 3),
        })
        theory = "Run-Length Encoding stores (value, count) pairs for repetitive data (lossless)."

    elif op == "jpeg_sweep":
        rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
        pil = Image.fromarray(rgb)
        sweep = []
        for q in (10, 30, 50, 70, 90):
            buf = io.BytesIO()
            pil.save(buf, format="JPEG", quality=q)
            jpeg_bytes = buf.getvalue()
            buf.seek(0)
            reloaded = np.array(Image.open(buf).convert("RGB"))
            diff = np.mean(np.abs(rgb.astype(np.float32) - reloaded.astype(np.float32)))
            sweep.append({
                "quality": q,
                "size_bytes": len(jpeg_bytes),
                "mean_abs_error": round(float(diff), 2),
            })
            key = f"jpeg_q{q}"
            images[key] = encode_bgr(cv2.cvtColor(reloaded, cv2.COLOR_RGB2BGR))
            labels[key] = f"JPEG Q={q} ({len(jpeg_bytes) // 1024} KB, MAE={diff:.1f})"
        metrics["jpeg_sweep"] = sweep
        theory = "JPEG uses DCT + quantization (lossy). Higher Q preserves quality but larger files."

    elif op == "jpeg_single":
        rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
        pil = Image.fromarray(rgb)
        buf = io.BytesIO()
        pil.save(buf, format="JPEG", quality=quality)
        jpeg_bytes = buf.getvalue()
        buf.seek(0)
        reloaded = np.array(Image.open(buf).convert("RGB"))
        diff = np.abs(rgb.astype(np.float32) - reloaded.astype(np.float32))
        diff_gray = np.mean(diff, axis=2)
        heat = np.clip(diff_gray * 8, 0, 255).astype(np.uint8)
        images["jpeg_recompressed"] = encode_bgr(cv2.cvtColor(reloaded, cv2.COLOR_RGB2BGR))
        images["compression_artifact"] = encode_bgr(cv2.applyColorMap(heat, cv2.COLORMAP_JET))
        labels["jpeg_recompressed"] = f"JPEG Q={quality}"
        labels["compression_artifact"] = "Recompression difference (ELA-style)"
        metrics.update({
            "quality": quality,
            "jpeg_bytes": len(jpeg_bytes),
            "mean_abs_error": round(float(np.mean(diff)), 2),
        })
        theory = "Single JPEG quality setting — links compression to forensic ELA module."

    else:
        raise ValueError(f"Unknown compression operation: {operation}")

    return {
        "course_unit": "Unit V — Image Compression",
        "co": "CO5",
        "theory": theory,
        "images": images,
        "labels": labels,
        "metrics": metrics,
    }
