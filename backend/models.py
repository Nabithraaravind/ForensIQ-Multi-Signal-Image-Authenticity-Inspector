"""Pydantic API schemas."""

from __future__ import annotations

from typing import Any, Optional

from pydantic import BaseModel, Field


class ModuleResult(BaseModel):
    score: float
    status: str
    heatmap: Optional[str] = None
    findings: list[str] = Field(default_factory=list)


class LocalizationResult(BaseModel):
    overlay: Optional[str] = None
    regions: list[dict] = Field(default_factory=list)
    findings: list[str] = Field(default_factory=list)


class AnalyzeResponse(BaseModel):
    sha256: str
    phash: str
    dhash: str
    evidence_id: str
    filename: str = ""
    timestamp: str
    overall_verdict: str
    overall_status: str
    overall_score: float
    thumbnail: Optional[str] = None
    modules: dict[str, Any]
    localization: LocalizationResult
    all_findings: list[str] = Field(default_factory=list)
    explanation: str = ""


class ExplainRequest(BaseModel):
    sha256: Optional[str] = None
    overall_score: Optional[float] = None
    overall_verdict: Optional[str] = None
    module_scores: Optional[dict[str, float]] = None
    findings: Optional[list[str]] = None


class ExplainResponse(BaseModel):
    explanation: str


class ChatRequest(BaseModel):
    message: str
    context: Optional[dict] = None


class HealthResponse(BaseModel):
    status: str = "online"
    version: str = "2.0.0"
    provider: str = "rule-based"
