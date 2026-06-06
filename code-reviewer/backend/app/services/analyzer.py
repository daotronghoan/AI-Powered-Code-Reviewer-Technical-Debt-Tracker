"""Core analysis orchestrator.

Coordinates the code review workflow: validates input, calls the
Gemini client, and formats the response for the API layer.
"""

from __future__ import annotations

import logging
import time

from app.schemas.ai_output import CodeReviewResult
from app.schemas.review import ReviewRequest, ReviewResponse, TokenUsage
from app.services.gemini_client import gemini_client

logger = logging.getLogger(__name__)


async def analyze_code(request: ReviewRequest) -> ReviewResponse:
    """Run a full AI code review on the submitted code.

    Args:
        request: The review request containing code, language, and optional filename.

    Returns:
        ReviewResponse with the structured analysis result, timing, and token usage.
    """
    start_time = time.perf_counter()

    # Call Gemini for structured analysis
    result, token_usage_raw = await gemini_client.analyze_code(
        code=request.code,
        language=request.language,
        filename=request.filename,
    )

    elapsed_ms = (time.perf_counter() - start_time) * 1000

    # Build token usage if available
    token_usage = None
    if token_usage_raw:
        token_usage = TokenUsage(
            prompt_tokens=token_usage_raw.get("prompt_tokens", 0),
            completion_tokens=token_usage_raw.get("completion_tokens", 0),
            total_tokens=token_usage_raw.get("total_tokens", 0),
        )

    logger.info(
        "Analysis complete in %.0fms — Grade: %s, Score: %d/100, Issues: %d",
        elapsed_ms,
        result.overall_grade,
        result.health_score,
        len(result.issues),
    )

    return ReviewResponse(
        result=result,
        processing_time_ms=round(elapsed_ms, 1),
        token_usage=token_usage,
    )
