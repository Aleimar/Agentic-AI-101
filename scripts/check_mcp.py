"""Check local MCP discovery and tool calls without a key or network request."""

import asyncio
from datetime import timedelta
import json
import os
from pathlib import Path
import sys

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client


PROJECT_ROOT = Path(__file__).resolve().parents[1]
EXPECTED_TOOLS = {"get_workshop_info", "calculate_study_time"}


async def check_mcp_client() -> None:
    """Use the MCP SDK directly so every protocol step is visible in Python."""
    parameters = StdioServerParameters(
        command=sys.executable,
        args=[str(PROJECT_ROOT / "mcp_server" / "server.py")],
    )
    async with stdio_client(parameters) as (read, write):
        async with ClientSession(
            read, write, read_timeout_seconds=timedelta(seconds=20)
        ) as session:
            await session.initialize()
            print("PASS: connected to the local MCP server")

            tools = await session.list_tools()
            names = {tool.name for tool in tools.tools}
            if names != EXPECTED_TOOLS:
                raise RuntimeError(f"Unexpected MCP tools: {sorted(names)}")
            print("PASS: discovered calculate_study_time, get_workshop_info")

            lesson = await session.call_tool("get_workshop_info", {"topic": "mcp"})
            data = json.loads(lesson.content[0].text)
            if lesson.isError or data.get("topic") != "mcp":
                raise RuntimeError("The lesson lookup did not return the MCP topic.")
            print("PASS: get_workshop_info returned the MCP lesson")

            estimate = await session.call_tool(
                "calculate_study_time", {"lessons": 4, "minutes_per_lesson": 15}
            )
            data = json.loads(estimate.content[0].text)
            if estimate.isError or data.get("total_minutes") != 60:
                raise RuntimeError("The study-time tool did not return 60 minutes.")
            print("PASS: calculate_study_time returned 60 minutes")


async def check_adk_toolset() -> None:
    """Load the real agent's toolset and let ADK discover the same tools."""
    sys.path.insert(0, str(PROJECT_ROOT / "agents"))
    from mcp_agent.agent import workshop_tools

    try:
        tools = await workshop_tools.get_tools()
        if {tool.name for tool in tools} != EXPECTED_TOOLS:
            raise RuntimeError("ADK did not discover both workshop tools.")
        print("PASS: ADK discovered both tools through its MCP toolset")
    finally:
        await workshop_tools.close()


async def main() -> None:
    # Keep this smoke check offline even if .env enables tracing or a gateway.
    # No model inference is performed; these values apply to this process only.
    os.environ["ENABLE_TRACING"] = "false"
    os.environ["LITELLM_LOCAL_MODEL_COST_MAP"] = "True"
    os.environ["LITELLM_API_BASE"] = ""
    os.environ["MODEL"] = "openai/gpt-5.4-mini"

    async with asyncio.timeout(45):
        await check_mcp_client()
        await check_adk_toolset()
    print("MCP check complete. No model API key was used.")


def explain_error(error: BaseException) -> str:
    """Show the useful inner message when async tasks group an error."""
    if isinstance(error, BaseExceptionGroup):
        return "; ".join(explain_error(child) for child in error.exceptions)
    return f"{type(error).__name__}: {error}"


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except Exception as error:
        print(f"FAIL: {explain_error(error)}", file=sys.stderr)
        print(
            "Activate the project's virtual environment and see docs/05-mcp.md.",
            file=sys.stderr,
        )
        raise SystemExit(1)
