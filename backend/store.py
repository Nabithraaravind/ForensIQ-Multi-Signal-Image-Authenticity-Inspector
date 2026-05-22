"""In-memory analysis cache."""

from __future__ import annotations

from collections import OrderedDict
from typing import Any

_MAX = 100
_cache: OrderedDict[str, dict] = OrderedDict()


def put(sha256: str, data: dict) -> None:
    if sha256 in _cache:
        _cache.move_to_end(sha256)
    _cache[sha256] = data
    while len(_cache) > _MAX:
        _cache.popitem(last=False)


def get(sha256: str) -> dict | None:
    if sha256 in _cache:
        _cache.move_to_end(sha256)
        return _cache[sha256]
    return None


def get_public(sha256: str) -> dict | None:
    """Return JSON-safe copy without internal fields."""
    data = get(sha256)
    if not data:
        return None
    return {k: v for k, v in data.items() if not k.startswith("_")}
