"""Rule-based forensic explanation."""

from __future__ import annotations

from services.fusion import AnalysisResult


def rule_based_explanation(result: AnalysisResult) -> str:
    lines = [
        f"FORENSIC ASSESSMENT — Overall suspicion: {result.overall_score}% ({result.verdict})",
        "",
        "ERROR LEVEL ANALYSIS (ELA):",
    ]
    for f in result.ela.findings:
        lines.append(f"  • {f}")

    lines += ["", "EXIF METADATA:"]
    for f in result.exif.findings:
        lines.append(f"  • {f}")

    lines += ["", "FREQUENCY DOMAIN (FFT):"]
    for f in result.fft.findings:
        lines.append(f"  • {f}")

    lines += ["", "NOISE & TEXTURE:"]
    for f in result.noise.findings:
        lines.append(f"  • {f}")

    lines += ["", "TAMPERING LOCALIZATION:"]
    for f in result.localization.findings:
        lines.append(f"  • {f}")

    lines += ["", "INVESTIGATOR CONCLUSION:"]
    if result.overall_score >= 65:
        lines.append(
            "Multiple independent forensic signals converge on manipulation or synthetic generation. "
            "Recommend treating this media as inauthentic pending expert verification."
        )
    elif result.overall_score >= 35:
        lines.append(
            "Signals are mixed. A human examiner should review highlighted regions before a final determination."
        )
    else:
        lines.append(
            "No strong multi-signal evidence of tampering. Absence of evidence is not proof of authenticity."
        )

    return "\n".join(lines)
