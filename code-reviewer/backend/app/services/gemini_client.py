"""Gemini API client wrapper.

Handles initialization, structured output generation, rate limiting,
and error recovery for the Google Gemini API.
"""

from __future__ import annotations

import logging
from typing import Optional

from google import genai
from google.genai.types import GenerateContentConfig

from app.config import settings
from app.schemas.ai_output import CodeReviewResult
from app.prompts.templates import SYSTEM_INSTRUCTION, build_review_prompt

logger = logging.getLogger(__name__)


class GeminiClient:
    """Wrapper around the Google GenAI SDK for structured code review."""

    def __init__(self) -> None:
        self._client: Optional[genai.Client] = None
        self._model: str = settings.gemini_model

    @property
    def client(self) -> genai.Client:
        """Lazy-initialize the Gemini client (requires valid API key)."""
        if self._client is None:
            if not settings.gemini_api_key:
                raise RuntimeError(
                    "GEMINI_API_KEY is not set. "
                    "Copy .env.example to .env and add your API key."
                )
            self._client = genai.Client(api_key=settings.gemini_api_key)
            logger.info("Gemini client initialized with model: %s", self._model)
        return self._client

    async def analyze_code(
        self,
        code: str,
        language: str,
        filename: str | None = None,
    ) -> tuple[CodeReviewResult, dict]:
        """Send code to Gemini for structured review.

        Args:
            code: Source code to analyze.
            language: Programming language identifier.
            filename: Optional filename for context.

        Returns:
            A tuple of (CodeReviewResult, token_usage_dict).

        Raises:
            RuntimeError: If the API key is missing or the API call fails.
        """
        prompt = build_review_prompt(code, language, filename)

        logger.info(
            "Sending review request to Gemini (%s) — %d chars of %s code",
            self._model, len(code), language,
        )

        try:
            response = self.client.models.generate_content(
                model=self._model,
                contents=prompt,
                config=GenerateContentConfig(
                    system_instruction=SYSTEM_INSTRUCTION,
                    response_mime_type="application/json",
                    response_schema=CodeReviewResult,
                    temperature=0.3,
                ),
            )
        except Exception as e:
            logger.error("Gemini API call failed: %s", e)
            raise RuntimeError(f"Gemini API error: {e}") from e

        # Parse the structured response
        if not response.text:
            raise RuntimeError("Gemini returned an empty response")

        result = CodeReviewResult.model_validate_json(response.text)

        # Extract token usage if available
        token_usage = {}
        if response.usage_metadata:
            token_usage = {
                "prompt_tokens": response.usage_metadata.prompt_token_count or 0,
                "completion_tokens": response.usage_metadata.candidates_token_count or 0,
                "total_tokens": response.usage_metadata.total_token_count or 0,
            }

        logger.info(
            "Review complete — Grade: %s, Issues: %d, Tokens: %s",
            result.overall_grade,
            len(result.issues),
            token_usage.get("total_tokens", "N/A"),
        )

        return result, token_usage


# Singleton instance
gemini_client = GeminiClient()
