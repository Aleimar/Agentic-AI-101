"""Shared settings for the workshop agents. No model request happens here."""

import os
from pathlib import Path

from dotenv import load_dotenv

PROJECT_ROOT = Path(__file__).resolve().parents[1]
# Load settings before importing clients that read environment variables.
load_dotenv(PROJECT_ROOT / ".env", override=False)

from google.adk.models.lite_llm import LiteLlm
from workshop_tracing import setup_tracing


def create_model() -> LiteLlm:
    """Use a provider directly, or the optional local LiteLLM gateway."""
    model = os.getenv("MODEL", "openai/gpt-6.1-terra").strip()
    provider, separator, model_name = model.partition("/")
    if not separator or not provider.strip() or not model_name.strip():
        raise ValueError("Set MODEL to provider/model-name in .env; see .env.example.")

    api_base = os.getenv("LITELLM_API_BASE", "").strip()
    if api_base:
        api_key = os.getenv("LITELLM_API_KEY", "").strip()
        if not api_key:
            raise ValueError("The gateway needs LITELLM_API_KEY in .env.")
        return LiteLlm(model=model, api_base=api_base, api_key=api_key)

    # LiteLLM reads OPENAI_API_KEY, GEMINI_API_KEY, or ANTHROPIC_API_KEY
    # according to the model's provider prefix. The agent code stays the same.
    return LiteLlm(model=model)


__all__ = ["create_model", "setup_tracing"]
