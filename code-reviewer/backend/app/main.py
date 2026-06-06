"""FastAPI application entry point.

Configures CORS, logging, registers routers, and provides
a health check endpoint.
"""

from __future__ import annotations

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.routers.review import router as review_router

# ─── Logging ─────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s │ %(levelname)-7s │ %(name)s │ %(message)s",
    datefmt="%H:%M:%S",
)
logger = logging.getLogger(__name__)

# ─── App ─────────────────────────────────────────────────────
app = FastAPI(
    title="CodeReview AI — Backend API",
    description="AI-powered code review platform using Google Gemini with structured outputs",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ─── CORS ────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.frontend_url,
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Routers ─────────────────────────────────────────────────
app.include_router(review_router)


# ─── Health Check ────────────────────────────────────────────
@app.get("/health", tags=["system"])
async def health_check():
    """Health check endpoint to verify the backend is running."""
    return {
        "status": "healthy",
        "service": "CodeReview AI Backend",
        "gemini_model": settings.gemini_model,
        "api_key_configured": bool(settings.gemini_api_key),
    }


@app.on_event("startup")
async def startup_event():
    """Log startup information."""
    logger.info("=" * 60)
    logger.info("  CodeReview AI Backend starting up")
    logger.info("  Gemini model: %s", settings.gemini_model)
    logger.info("  API key configured: %s", "Yes" if settings.gemini_api_key else "NO — set GEMINI_API_KEY in .env")
    logger.info("  CORS origin: %s", settings.frontend_url)
    logger.info("  Docs: http://localhost:%d/docs", settings.port)
    logger.info("=" * 60)
