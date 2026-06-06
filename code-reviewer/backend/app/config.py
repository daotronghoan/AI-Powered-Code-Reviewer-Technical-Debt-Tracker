"""Application configuration via pydantic-settings, loaded from .env file."""

from pydantic_settings import BaseSettings
from pydantic import Field


class Settings(BaseSettings):
    """Backend settings — values are read from environment variables or .env file."""

    # ─── Gemini API ──────────────────────────────────────────
    gemini_api_key: str = Field(
        default="",
        description="Google Gemini API key (required for AI analysis)",
    )
    gemini_model: str = Field(
        default="gemini-2.0-flash",
        description="Gemini model identifier",
    )

    # ─── Server ──────────────────────────────────────────────
    frontend_url: str = Field(
        default="http://localhost:3000",
        description="Frontend URL for CORS allowlist",
    )
    port: int = Field(
        default=8000,
        description="Uvicorn server port",
    )

    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8",
        "case_sensitive": False,
    }


# Singleton instance — import this wherever settings are needed
settings = Settings()
