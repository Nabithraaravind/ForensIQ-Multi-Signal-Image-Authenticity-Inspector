"""EXIF metadata analysis — software signatures, camera fields, timestamps."""

from __future__ import annotations

import io
from dataclasses import dataclass, field
from datetime import datetime

import piexif
from PIL import Image
from PIL.ExifTags import TAGS

AI_SOFTWARE_KEYWORDS = [
    "midjourney", "dall-e", "dalle", "stable diffusion", "stablediffusion",
    "firefly", "leonardo", "ideogram", "comfyui", "automatic1111",
    "openai", "runway", "sora", "bing image", "copilot", "flux",
    "generative", "ai generated", "artificial intelligence",
]

EDITING_SOFTWARE = [
    "photoshop", "gimp", "lightroom", "affinity", "paint.net",
    "snapseed", "canva", "pixlr", "fotor",
]


@dataclass
class EXIFResult:
    score: float
    findings: list[str]
    metadata: dict[str, str] = field(default_factory=dict)
    ai_software_hit: bool = False
    editing_software_hit: bool = False
    missing_camera: bool = False


def _decode_exif(image_bytes: bytes) -> dict[str, str]:
    meta: dict[str, str] = {}
    img = Image.open(io.BytesIO(image_bytes))

    exif_data = img._getexif() if hasattr(img, "_getexif") else None
    if exif_data:
        for tag_id, value in exif_data.items():
            tag = TAGS.get(tag_id, str(tag_id))
            try:
                meta[tag] = str(value)
            except Exception:
                pass

    try:
        exif_dict = piexif.load(image_bytes)
        if exif_dict.get("0th"):
            for k, v in exif_dict["0th"].items():
                name = piexif.TAGS["0th"].get(k, str(k))
                try:
                    val = v.decode() if isinstance(v, bytes) else str(v)
                    meta[name] = val
                except Exception:
                    pass
        if exif_dict.get("Exif"):
            for k, v in exif_dict["Exif"].items():
                name = piexif.TAGS["Exif"].get(k, str(k))
                try:
                    val = v.decode() if isinstance(v, bytes) else str(v)
                    meta[name] = val
                except Exception:
                    pass
    except Exception:
        pass

    return meta


def analyze_exif(image_bytes: bytes, filename: str = "") -> EXIFResult:
    findings: list[str] = []
    meta = _decode_exif(image_bytes)
    score = 0.0
    ai_hit = False
    edit_hit = False

    software = ""
    for key in ("Software", "ProcessingSoftware", "HostComputer"):
        if key in meta:
            software = meta[key].lower()
            break

    make = meta.get("Make", "")
    model = meta.get("Model", "")
    datetime_original = meta.get("DateTimeOriginal", meta.get("DateTime", ""))

    all_text = " ".join(meta.values()).lower() + " " + software + " " + filename.lower()

    for kw in AI_SOFTWARE_KEYWORDS:
        if kw in all_text:
            ai_hit = True
            findings.append(f"AI generator signature detected: '{kw}' in metadata or filename.")
            score = max(score, 85.0)
            break

    for kw in EDITING_SOFTWARE:
        if kw in all_text:
            edit_hit = True
            findings.append(f"Editing software detected: '{kw}' — image may have been post-processed.")
            score = max(score, 55.0)
            break

    missing_camera = not (make or model)
    if missing_camera and not meta:
        findings.append("No EXIF metadata found — common for screenshots, exports, and AI-generated images.")
        score = max(score, 45.0)
    elif missing_camera:
        findings.append("Camera make/model missing — atypical for original camera captures.")
        score = max(score, 35.0)
    else:
        findings.append(f"Camera metadata present: {make} {model}".strip())

    if "GPS" in str(meta) or any("GPS" in k for k in meta):
        findings.append("GPS coordinates embedded in metadata.")

    if datetime_original:
        findings.append(f"Timestamp: {datetime_original}")
        try:
            dt = datetime.strptime(datetime_original, "%Y:%m:%d %H:%M:%S")
            if dt.year > datetime.now().year:
                findings.append("Timestamp is in the future — possible metadata tampering.")
                score = max(score, 60.0)
        except ValueError:
            pass

    if not findings:
        findings.append("Metadata appears consistent with an unmodified camera capture.")

    if score == 0:
        score = 15.0 if meta else 40.0

    return EXIFResult(
        score=round(min(100.0, score), 1),
        findings=findings,
        metadata=meta,
        ai_software_hit=ai_hit,
        editing_software_hit=edit_hit,
        missing_camera=missing_camera,
    )
