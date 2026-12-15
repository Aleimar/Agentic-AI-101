"""Check the workshop environment without making a model request."""

import argparse
import os
from importlib.metadata import PackageNotFoundError, version
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
CORE_PACKAGES = (
    "google-adk", "litellm", "arize-phoenix", "arize-phoenix-otel",
    "mcp", "python-dotenv", "opentelemetry-sdk",
    "opentelemetry-exporter-otlp-proto-http",
)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--offline", action="store_true", help="Allow a missing provider key for local exercises.")
    args = parser.parse_args()
    problems = 0
    print(f"Python: {sys.version.split()[0]}")
    print(f"Interpreter: {sys.executable}")
    if sys.prefix == sys.base_prefix:
        print("FIX: Activate .venv in this terminal first (docs/00-setup.md, step 1).")
        problems += 1
    else:
        print("OK: A virtual environment is active.")
    if sys.version_info[:2] != (3, 14):
        print("NOTE: This pinned environment was checked on Python 3.14 / macOS.")

    pins = dict(line.split("==", 1) for line in (ROOT / "requirements.txt").read_text().splitlines() if "==" in line)
    for package in CORE_PACKAGES:
        try:
            installed = version(package)
        except PackageNotFoundError:
            print(f"FIX: {package} is missing. Activate the right environment; new students install requirements.txt.")
            problems += 1
        else:
            if installed != pins.get(package):
                print(f"FIX: {package} is {installed}; requirements.txt pins {pins.get(package)}.")
                problems += 1
            else:
                print(f"OK: {package} {installed}")

    try:
        from dotenv import load_dotenv
    except ImportError:
        print("Cannot check .env until python-dotenv from requirements.txt is available.")
        return 1

    if not (ROOT / ".env").is_file():
        print("FIX: Copy .env.example to .env, then edit it (docs/00-setup.md, step 2).")
        problems += 1
    load_dotenv(ROOT / ".env", override=False)
    model = os.getenv("MODEL", "openai/gpt-6.1-terra").strip()
    provider, separator, model_name = model.partition("/")
    print(f"Model: {model or '(empty)'}")
    if not separator or not provider.strip() or not model_name.strip():
        print("FIX: Set MODEL to provider/model-name; choose an example from .env.example.")
        problems += 1
    key_name = "LITELLM_API_KEY" if os.getenv("LITELLM_API_BASE", "").strip() else {
        "openai": "OPENAI_API_KEY", "anthropic": "ANTHROPIC_API_KEY", "gemini": "GEMINI_API_KEY",
    }.get(provider)
    if key_name:
        key = os.getenv(key_name, "").strip()
        if not key or key in {"your-api-key-here", "your-real-key-here", "sk-your-key-here"}:
            print(f"{'NOTE' if args.offline else 'FIX'}: Add {key_name} to .env before using chat.")
            if not args.offline:
                problems += 1
        else:
            print(f"OK: {key_name} is configured (value hidden; validity not tested).")
    else:
        print("NOTE: This provider's credentials are not checked. See its LiteLLM documentation.")

    tracing = os.getenv("ENABLE_TRACING", "true").strip().lower()
    if tracing not in {"true", "false", "1", "0", "yes", "no", "on", "off"}:
        print("FIX: Set ENABLE_TRACING to true or false.")
        problems += 1
    print("No model requests were made. No API key values were printed.")
    if problems:
        print(f"Found {problems} item(s) to fix. See docs/troubleshooting.md.")
        return 1
    print("Ready for local exercises." if args.offline else "Ready to start Phoenix and ADK. Send a chat message to test your provider access.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
