"""Request and response schemas for the /api/review endpoint."""

from __future__ import annotations

from typing import Optional
from pydantic import BaseModel, Field

from app.schemas.ai_output import CodeReviewResult


class ReviewRequest(BaseModel):
    """Incoming code review request from the frontend."""

    code: str = Field(
        min_length=1,
        description="Source code to review",
    )
    language: str = Field(
        default="python",
        description="Programming language of the source code",
    )
    filename: Optional[str] = Field(
        default=None,
        description="Optional filename for context",
    )


class TokenUsage(BaseModel):
    """Token usage statistics from the Gemini API call."""

    prompt_tokens: int
    completion_tokens: int
    total_tokens: int


class ReviewResponse(BaseModel):
    """Response returned to the frontend after analysis."""

    result: CodeReviewResult
    processing_time_ms: float
    token_usage: Optional[TokenUsage] = None
