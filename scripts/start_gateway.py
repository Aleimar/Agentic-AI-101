"""Start the local LiteLLM gateway with the providers configured in .env."""

from collections.abc import Mapping
import os
from pathlib import Path
from tempfile import TemporaryDirectory

from dotenv import load_dotenv
import yaml


PROJECT_ROOT = Path(__file__).resolve().parents[1]


def load_gateway_config(environment: Mapping[str, str]) -> dict:
    """Enable routes with a provider key; keep secrets out of the YAML file."""
    if not environment.get("LITELLM_API_KEY", "").strip():
        raise ValueError("Set LITELLM_API_KEY in .env for the local gateway.")

    config = yaml.safe_load(
        (PROJECT_ROOT / "gateway" / "config.yaml").read_text(encoding="utf-8")
    )
    enabled_routes = []
    for route in config["model_list"]:
        # Example: os.environ/GEMINI_API_KEY -> GEMINI_API_KEY.
        key_name = route["litellm_params"]["api_key"].removeprefix("os.environ/")
        if environment.get(key_name, "").strip():
            enabled_routes.append(route)

    if not enabled_routes:
        raise ValueError(
            "Set at least one provider key in .env: OPENAI_API_KEY, "
            "GEMINI_API_KEY, or ANTHROPIC_API_KEY."
        )
    config["model_list"] = enabled_routes
    return config


def main() -> None:
    load_dotenv(PROJECT_ROOT / ".env", override=False)
    try:
        config = load_gateway_config(os.environ)
    except ValueError as error:
        raise SystemExit(str(error)) from error

    # Same installed entry point as `litellm --config ...`.
    from litellm import run_server

    aliases = ", ".join(route["model_name"] for route in config["model_list"])
    print(f"Enabled gateway models: {aliases}", flush=True)

    # Only environment variable references are written; cleanup runs on exit.
    with TemporaryDirectory(prefix="agentic-ai-101-gateway-") as directory:
        config_path = Path(directory) / "config.yaml"
        config_path.write_text(yaml.safe_dump(config, sort_keys=False), encoding="utf-8")
        run_server(
            args=[
                "--config", str(config_path),
                "--host", "127.0.0.1",
                "--port", "4000",
                "--telemetry", "False",
            ]
        )


if __name__ == "__main__":
    main()
