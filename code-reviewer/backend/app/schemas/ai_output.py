"""Pydantic schemas for the Gemini AI structured output.

These models are passed directly to the Gemini API's `response_schema`
parameter, guaranteeing that the LLM returns valid, parseable JSON that
matches our frontend's TypeScript interfaces exactly.
"""

from __future__ import annotations

from typing import Literal, Optional, List
from pydantic import BaseModel, Field


class CodeIssue(BaseModel):
    """A single issue detected during code review."""

    line_number: int = Field(
        description="The 1-indexed line number where the issue occurs"
    )
    issue_type: Literal["logic", "security", "style", "performance", "solid"] = Field(
        description="Category of the issue"
    )
    severity: Literal["critical", "warning", "info"] = Field(
        description="Severity level of the issue"
    )
    title: str = Field(
        description="Short, descriptive title of the issue"
    )
    description: str = Field(
        description="Detailed explanation of the issue and why it matters"
    )
    owasp_category: Optional[str] = Field(
        default=None,
        description="OWASP Top 10:2025 category if applicable, e.g. 'A05:2025 – Injection'"
    )
    suggested_fix: str = Field(
        description="Concrete code snippet or instruction showing how to fix the issue"
    )


class DebtBreakdown(BaseModel):
    """Per-category quality scores (0-100, higher is better)."""

    security: int = Field(description="Security score 0-100")
    logic: int = Field(description="Logic correctness score 0-100")
    style: int = Field(description="Code style and readability score 0-100")
    performance: int = Field(description="Performance score 0-100")
    solid: int = Field(description="SOLID principles adherence score 0-100")


class CodeReviewResult(BaseModel):
    """Complete result of an AI code review — the top-level Gemini output schema."""

    overall_grade: Literal["A", "B", "C", "D", "F"] = Field(
        description="Overall code quality grade"
    )
    health_score: int = Field(
        description="Overall health score from 0 (worst) to 100 (best)"
    )
    summary: str = Field(
        description="Human-readable summary of the review findings"
    )
    issues: List[CodeIssue] = Field(
        description="List of all detected issues"
    )
    refactored_code: str = Field(
        description="Complete refactored version of the input code with all fixes applied"
    )
    debt_hours: float = Field(
        description="Estimated hours required to remediate all issues"
    )
    breakdown: DebtBreakdown = Field(
        description="Per-category quality breakdown scores"
    )
