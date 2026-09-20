"""Run a workshop conversation and print its tool events and answers."""

import argparse
import asyncio
from importlib import import_module
import json
from pathlib import Path
import sys

from google.adk.runners import InMemoryRunner
from google.genai import types
from opentelemetry import trace
from opentelemetry.sdk.trace import TracerProvider


PROJECT_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT_ROOT / "agents"))


async def run(agent_name: str, prompts: list[str]) -> None:
    """Send messages sequentially in one session, then close its resources."""
    # Importing the agent loads .env, creates its model, and sets up tracing.
    agent = import_module(f"{agent_name}_agent.agent").root_agent

    try:
        async with InMemoryRunner(agent=agent, app_name=agent.name) as runner:
            session = await runner.session_service.create_session(
                app_name=agent.name,
                user_id="developer",
            )
            # Reuse the session so later messages can refer to earlier turns.
            for prompt in prompts:
                print(f"USER: {prompt}")
                message = types.Content(
                    role="user",
                    parts=[types.Part(text=prompt)],
                )

                async for event in runner.run_async(
                    user_id=session.user_id,
                    session_id=session.id,
                    new_message=message,
                ):
                    if event.error_code:
                        raise RuntimeError(f"{event.error_code}: {event.error_message}")

                    for call in event.get_function_calls():
                        print(f"CALL {call.name}: {json.dumps(call.args)}")
                    for result in event.get_function_responses():
                        print(f"RESULT {result.name}: {json.dumps(result.response)}")

                    if event.is_final_response() and event.content:
                        answer = "".join(
                            part.text
                            for part in event.content.parts or []
                            if part.text and not part.thought
                        )
                        if answer:
                            print(f"ANSWER: {answer}")
        # The async context manager awaits runner.close(), including MCP tools.
    finally:
        # A short-lived script must send queued spans before Python exits.
        provider = trace.get_tracer_provider()
        if isinstance(provider, TracerProvider):
            provider.force_flush(timeout_millis=5000)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--agent", choices=("hello", "tool", "mcp"), default="tool",
        help="Which example to run (default: tool).",
    )
    parser.add_argument(
        "--prompt", required=True, action="append",
        help="Message sent to the agent. Repeat to continue the same conversation.",
    )
    args = parser.parse_args()
    if any(not prompt.strip() for prompt in args.prompt):
        parser.error("every --prompt must contain a message")
    asyncio.run(run(args.agent, args.prompt))


if __name__ == "__main__":
    main()
