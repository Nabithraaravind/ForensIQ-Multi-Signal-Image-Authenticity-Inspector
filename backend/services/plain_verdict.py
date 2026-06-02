"""Plain-language summaries for non-expert users."""

from __future__ import annotations

from services.fusion import AnalysisResult

DISCLAIMER = (
    "This is an educational forensic screening tool, not a legal or scientific certificate. "
    "Always verify with original sources and expert review when stakes are high."
)


def plain_verdict(result: AnalysisResult) -> dict:
    score = result.overall_score
    verdict = result.verdict

    if score >= 65:
        headline = "This image shows several red flags"
        summary = (
            "Multiple independent checks (compression patterns, metadata, frequency artifacts, and noise) "
            "suggest editing, re-saving, or synthetic generation. Treat as suspicious until verified."
        )
        emoji = "⚠️"
    elif score >= 35:
        headline = "Mixed signals — review recommended"
        summary = (
            "Some checks raised concerns while others looked normal. This often happens with heavy "
            "social-media compression or filters. A human should inspect highlighted regions."
        )
        emoji = "❓"
    else:
        headline = "No strong signs of manipulation found"
        summary = (
            "Our tests did not find strong evidence of tampering. That does not guarantee the image is "
            "authentic — AI-generated or expertly forged images can still pass basic checks."
        )
        emoji = "✓"

    tips = []
    if result.ela.suspicious_ratio > 0.15:
        tips.append("Uneven JPEG compression may indicate copy-paste or local edits.")
    if result.fft.grid_score > 0.35:
        tips.append("Frequency patterns resemble AI-generated grid artifacts.")
    if any("ai" in f.lower() or "software" in f.lower() for f in result.exif.findings):
        tips.append("Metadata suggests editing or AI-related software.")
    if result.noise.noise_cv > 0.4:
        tips.append("Noise levels vary across regions — possible splicing.")
    if not tips:
        tips.append("Run reverse image search (Google Lens / TinEye) to find earlier versions online.")

    return {
        "headline": headline,
        "summary": summary,
        "emoji": emoji,
        "tips": tips[:4],
        "disclaimer": DISCLAIMER,
        "score": score,
        "verdict": verdict,
    }
