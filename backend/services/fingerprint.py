"""Evidence fingerprinting — SHA256 + perceptual hashes."""

from __future__ import annotations

import hashlib
from dataclasses import dataclass

import imagehash
from PIL import Image
import io


@dataclass
class Fingerprint:
    sha256: str
    phash: str
    dhash: str
    evidence_id: str


def compute_fingerprint(image_bytes: bytes) -> Fingerprint:
    sha = hashlib.sha256(image_bytes).hexdigest()
    img = Image.open(io.BytesIO(image_bytes))
    ph = str(imagehash.phash(img))
    dh = str(imagehash.dhash(img))
    evidence_id = f"FQ-{sha[:12].upper()}-{ph[:8]}"
    return Fingerprint(sha256=sha, phash=ph, dhash=dh, evidence_id=evidence_id)
