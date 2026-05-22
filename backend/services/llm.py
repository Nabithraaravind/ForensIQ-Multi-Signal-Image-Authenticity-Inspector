"""Provider-agnostic LLM router: Anthropic > OpenAI > rule-based FAQ."""

from __future__ import annotations

import json
import os
from typing import AsyncIterator, Optional

from dotenv import load_dotenv

load_dotenv()

FAQ = {
    "ela unreliable": (
        "ELA is unreliable on low-quality JPEGs because heavy compression already introduces "
        "uniform error levels. Always combine ELA with noise and FFT signals."
    ),
    "fft grid": (
        "A high FFT grid score indicates periodic spikes in the frequency spectrum, often from "
        "GAN/diffusion upsampling. Real camera photos rarely show regular grid patterns."
    ),
    "diffusion artifacts": (
        "Diffusion models leave subtle grid artifacts in frequency space and unnaturally smooth "
        "noise textures. FFT + noise CV together are strong indicators."
    ),
    "noise cv": (
        "Coefficient of variation (CV) across image patches measures noise consistency. "
        "Real sensors produce CV < 0.35; composites and AI often exceed 0.5."
    ),
    "exif": (
        "Missing camera make/model or AI software tags in EXIF strongly suggest export from "
        "generative tools or social media pipelines that strip metadata."
    ),
}


def pick_provider() -> str:
    if os.getenv("ANTHROPIC_API_KEY", "").strip():
        return "anthropic"
    if os.getenv("OPENAI_API_KEY", "").strip():
        return "openai"
    return "rule-based"


def rule_based_chat(message: str, context: Optional[dict] = None) -> str:
    lower = message.lower()
    for key, answer in FAQ.items():
        if key in lower or any(w in lower for w in key.split()):
            base = answer
            break
    else:
        base = (
            "ForensIQ fuses four forensic signals: ELA (compression), EXIF (metadata), "
            "FFT (frequency artifacts), and noise texture analysis. Upload an image on the "
            "Analyze page for a full multi-signal verdict."
        )

    if context:
        score = context.get("overall_score")
        verdict = context.get("overall_verdict")
        if score is not None:
            base += f"\n\n[CONTEXT] Last analysis: {verdict} at {score}% suspicion."
    return base


async def stream_chat(message: str, context: Optional[dict] = None) -> AsyncIterator[str]:
    provider = pick_provider()
    if provider == "anthropic":
        async for chunk in _stream_anthropic(message, context):
            yield chunk
        return
    if provider == "openai":
        async for chunk in _stream_openai(message, context):
            yield chunk
        return
    text = rule_based_chat(message, context)
    for i, ch in enumerate(text):
        yield ch
        if i % 3 == 0:
            import asyncio
            await asyncio.sleep(0.01)


async def _stream_anthropic(message: str, context: Optional[dict]) -> AsyncIterator[str]:
    try:
        import anthropic
        client = anthropic.AsyncAnthropic()
        system = _system_prompt(context)
        async with client.messages.stream(
            model=os.getenv("ANTHROPIC_MODEL", "claude-3-5-haiku-latest"),
            max_tokens=600,
            system=system,
            messages=[{"role": "user", "content": message}],
        ) as stream:
            async for text in stream.text_stream:
                yield text
    except Exception:
        for ch in rule_based_chat(message, context):
            yield ch


async def _stream_openai(message: str, context: Optional[dict]) -> AsyncIterator[str]:
    try:
        from openai import AsyncOpenAI
        client = AsyncOpenAI()
        system = _system_prompt(context)
        stream = await client.chat.completions.create(
            model=os.getenv("OPENAI_MODEL", "gpt-4o-mini"),
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": message},
            ],
            stream=True,
            max_tokens=600,
        )
        async for chunk in stream:
            delta = chunk.choices[0].delta.content
            if delta:
                yield delta
    except Exception:
        for ch in rule_based_chat(message, context):
            yield ch


def _system_prompt(context: Optional[dict]) -> str:
    base = (
        "You are ForensIQ, a digital forensics AI assistant. Answer questions about "
        "image authenticity, ELA, FFT, noise analysis, and AI-generated media. Be concise and professional."
    )
    if context:
        base += f"\n\nLast analysis context:\n{json.dumps(context, indent=2)[:2000]}"
    return base
