"""Discover and call the workshop's MCP tools directly, without an LLM."""

import argparse
import asyncio
from datetime import timedelta
import json
from pathlib import Path
import sys

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client


PROJECT_ROOT = Path(__file__).resolve().parents[1]


async def run(topic: str, calculator_args: dict) -> None:
    """Connect, show the tool contracts, then call each tool with our inputs."""
    parameters = StdioServerParameters(
        command=sys.executable,
        args=[str(PROJECT_ROOT / "mcp_server" / "server.py")],
    )
    async with stdio_client(parameters) as (read, write):
        async with ClientSession(
            read, write, read_timeout_seconds=timedelta(seconds=20)
        ) as session:
            await session.initialize()
            discovered = await session.list_tools()
            for tool in discovered.tools:
                print(f"TOOL {tool.name}: {json.dumps(tool.inputSchema)}")

            for name, arguments in (
                ("get_workshop_info", {"topic": topic}),
                ("calculate_study_time", calculator_args),
            ):
                print(f"CALL {name}: {json.dumps(arguments)}")
                result = await session.call_tool(name, arguments)
                print(f"RESULT {name}: isError={result.isError}")
                for content in result.content:
                    if content.type == "text":
                        print(content.text)
    # Context managers close the session and the child server process.


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--topic", default="mcp")
    parser.add_argument("--lessons", type=int, default=4)
    parser.add_argument("--minutes", type=int, default=15)
    parser.add_argument(
        "--break-minutes", type=int,
        help="Pass minutes_per_break after making the calculator edit in chapter 2.",
    )
    args = parser.parse_args()
    calculator_args = {"lessons": args.lessons, "minutes_per_lesson": args.minutes}
    if args.break_minutes is not None:
        calculator_args["minutes_per_break"] = args.break_minutes
    asyncio.run(run(args.topic, calculator_args))


if __name__ == "__main__":
    main()
