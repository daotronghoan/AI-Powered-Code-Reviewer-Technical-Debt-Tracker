"""Review API router — POST /api/review endpoint."""

from __future__ import annotations

import logging

from fastapi import APIRouter, HTTPException

from app.schemas.review import ReviewRequest, ReviewResponse
from app.services.analyzer import analyze_code

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api", tags=["review"])


@router.post("/review", response_model=ReviewResponse)
async def submit_review(request: ReviewRequest) -> ReviewResponse:
    """Submit source code for AI-powered review.

    Accepts a code snippet with its programming language and returns a
    comprehensive structured review including grade, issues, refactored
    code, and technical debt estimates.

    Args:
        request: ReviewRequest containing code, language, and optional filename.

    Returns:
        ReviewResponse with the full analysis result.

    Raises:
        HTTPException 400: If the code is empty or invalid.
        HTTPException 500: If the AI analysis fails.
        HTTPException 503: If the Gemini API key is not configured.
    """
    # Validate non-empty code
    if not request.code.strip():
        raise HTTPException(status_code=400, detail="Code cannot be empty")

    try:
        response = await analyze_code(request)
        return response
    except RuntimeError as e:
        error_msg = str(e)
        if "GEMINI_API_KEY" in error_msg:
            logger.error("API key not configured: %s", error_msg)
            raise HTTPException(
                status_code=503,
                detail="Gemini API key is not configured. Set GEMINI_API_KEY in .env",
            )
        logger.error("Analysis failed: %s", error_msg)
        raise HTTPException(status_code=500, detail=f"Analysis failed: {error_msg}")
    except Exception as e:
        logger.exception("Unexpected error during review")
        raise HTTPException(status_code=500, detail=f"Internal server error: {e}")
