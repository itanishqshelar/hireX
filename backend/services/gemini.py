from openai import AsyncOpenAI, RateLimitError, APIError
from backend.config import settings
import json
import re
import asyncio
import logging

logger = logging.getLogger(__name__)

client = AsyncOpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=settings.OPENROUTER_API_KEY,
    timeout=60.0,
)

MODEL = "nvidia/nemotron-3-super-120b-a12b:free"
MAX_RETRIES = 2


def _retry_after(exc: RateLimitError) -> float:
    """Extract retry_after_seconds from OpenRouter error metadata."""
    try:
        meta = exc.body.get("error", {}).get("metadata", {})
        return float(meta.get("retry_after_seconds", 5))
    except Exception:
        return 5.0


async def _call_with_retry(prompt: str) -> str:
    last_exc = None
    for attempt in range(MAX_RETRIES):
        try:
            response = await client.chat.completions.create(
                model=MODEL,
                messages=[{"role": "user", "content": prompt}],
            )
            return response.choices[0].message.content
        except RateLimitError as e:
            last_exc = e
            wait = _retry_after(e)
            logger.warning("Rate limited, waiting %.0fs (attempt %d/%d)...", wait, attempt + 1, MAX_RETRIES)
            await asyncio.sleep(wait)
        except APIError as e:
            logger.error("OpenRouter error: %s", e)
            raise RuntimeError(f"AI API error: {e}") from e

    raise RuntimeError(f"AI service unavailable — please retry in a moment.")


async def generate(prompt: str) -> str:
    return await _call_with_retry(prompt)


async def generate_json(prompt: str) -> dict:
    text = await _call_with_retry(
        prompt + "\n\nRespond with valid JSON only. No markdown, no explanation."
    )
    text = text.strip()
    text = re.sub(r"^```(?:json)?\n?", "", text)
    text = re.sub(r"\n?```$", "", text)
    return json.loads(text)
