"""Share the workshop's Python tools over a local MCP connection."""

import sys
from pathlib import Path

from mcp.server.fastmcp import FastMCP


PROJECT_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT_ROOT / "agents"))

from tool_agent.tools import calculate_study_time, get_workshop_info


# FastMCP is included in the installed mcp package.
server = FastMCP("Agentic AI 101 workshop tools", log_level="WARNING")

# Reuse the exact functions from Lesson 2, including their descriptions.
server.add_tool(get_workshop_info)
server.add_tool(calculate_study_time)


if __name__ == "__main__":
    # ADK starts this process. Standard input/output carry MCP messages.
    # Send any debug messages to stderr; ordinary print() would break MCP.
    server.run(transport="stdio")
