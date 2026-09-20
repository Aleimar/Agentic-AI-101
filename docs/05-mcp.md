# 05 · Connect Python tools through MCP

[← Workshop](../README.md) · Sources: [`server.py`](../mcp_server/server.py), [`mcp_agent/agent.py`](../agents/mcp_agent/agent.py), [`check_mcp.py`](../scripts/check_mcp.py)

**Model Context Protocol (MCP)** gives applications a common way to discover and call tools. We will expose the same Python functions from Lesson 2 through a separate process, then connect ADK to it.

```mermaid
flowchart LR
    Agent[ADK agent: host] <-->|model requests| LiteLLM
    LiteLLM <--> Provider[Selected LLM provider]
    Agent --> Client[McpToolset: client]
    Client <-->|MCP over stdio| Server[server.py: child process]
    Server --> Tools[Existing Python functions]
```

LiteLLM handles the model connection. MCP handles tool discovery and execution. Our MCP server does not call an LLM.

## 1. Register the existing functions

[`mcp_server/server.py`](../mcp_server/server.py) is a small executable Python program:

```python
import sys
from pathlib import Path
from mcp.server.fastmcp import FastMCP

PROJECT_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT_ROOT / "agents"))

from tool_agent.tools import calculate_study_time, get_workshop_info

server = FastMCP("Agentic AI 101 workshop tools", log_level="WARNING")
server.add_tool(get_workshop_info)
server.add_tool(calculate_study_time)

if __name__ == "__main__":
    server.run(transport="stdio")
```

`Path(__file__)` locates this file, so the imports work regardless of the launching directory. `add_tool()` reads each function's name, docstring, and type hints to describe it to clients. `FastMCP` comes from the existing `mcp` package.

`stdio` means the client and server exchange messages through standard input/output. ADK launches this process automatically; no extra server terminal or port is needed. Debug output must go to `sys.stderr`, because stdout carries protocol messages. [MCP transports](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)

## 2. Inspect the tool contract

The server exposes a schema derived from `calculate_study_time(lessons: int, minutes_per_lesson: int)`. The important fields returned by `tools/list` are:

```json
{
  "name": "calculate_study_time",
  "inputSchema": {
    "type": "object",
    "properties": {
      "lessons": {"type": "integer"},
      "minutes_per_lesson": {"type": "integer"}
    },
    "required": ["lessons", "minutes_per_lesson"]
  }
}
```

Descriptions and generated titles are omitted here. The schema describes input types; our Python function also rejects zero and negative values. Another MCP client can discover the same contract without importing our Python code.

## 3. Call the server without a model

From the repository folder with `.venv` active, run:

```bash
python scripts/check_mcp.py
```

The checker starts the server, discovers both tools, verifies a lookup and a calculation, then checks ADK's toolset. It closes its connections automatically and needs no provider key or running Phoenix/ADK server.

Here is its core client flow, with the result checks shortened:

```python
from datetime import timedelta
import json
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

# Inside check_mcp_client(); PROJECT_ROOT points to the repository.
parameters = StdioServerParameters(
    command=sys.executable,
    args=[str(PROJECT_ROOT / "mcp_server" / "server.py")],
)
async with stdio_client(parameters) as (read, write):
    async with ClientSession(
        read, write, read_timeout_seconds=timedelta(seconds=20)
    ) as session:
        await session.initialize()
        tools = await session.list_tools()
        estimate = await session.call_tool(
            "calculate_study_time", {"lessons": 4, "minutes_per_lesson": 15}
        )
        data = json.loads(estimate.content[0].text)
        assert not estimate.isError and data["total_minutes"] == 60
```

`initialize()` negotiates the connection. `list_tools()` returns names and schemas. `call_tool()` sends arguments and receives the function's result in an MCP response. The script chooses the function directly, so no model request is involved.

## 4. Give ADK the MCP connection

[`agents/mcp_agent/agent.py`](../agents/mcp_agent/agent.py) imports the connection classes:

```python
from google.adk.tools.mcp_tool.mcp_session_manager import StdioConnectionParams
from google.adk.tools.mcp_tool.mcp_toolset import McpToolset
from mcp import StdioServerParameters

PROJECT_ROOT = Path(__file__).resolve().parents[2]
workshop_tools = McpToolset(
    connection_params=StdioConnectionParams(
        server_params=StdioServerParameters(
            command=sys.executable,
            args=[str(PROJECT_ROOT / "mcp_server" / "server.py")],
        ),
        timeout=20,
    ),
    tool_filter=["get_workshop_info", "calculate_study_time"],
)
```

`sys.executable` uses the Python interpreter running ADK, including its virtual environment. `parents[2]` finds the repository from the agent's deeper directory. `tool_filter` selects which discovered tools ADK makes available to this agent. [ADK MCP tools](https://adk.dev/tools-custom/mcp-tools/)

The agent then sets `tools=[workshop_tools]` in its `Agent(...)` constructor. Its model still comes from `create_model()` and its tracing still starts with `setup_tracing()`.

## 5. Run the complete flow

Keep `phoenix serve` and `adk web agents --port 8000` running in their two terminals. With a key configured for your selected provider, open <http://127.0.0.1:8000>, select **mcp_agent**, and send:

> Use your tools to tell me what MCP covers and calculate 4 lessons at 15 minutes each.

The call flows through these steps:

```text
ADK discovers server tools → sends tool descriptions to the model
Model requests calculate_study_time({lessons: 4, minutes_per_lesson: 15})
ADK's MCP client sends tools/call → server runs the Python function
Server returns {status: "success", ..., total_minutes: 60, total_hours: 1.0}
ADK sends the result to the model → model writes the reply
```

Inspect the tool event in ADK and the trace in Phoenix. To change the behavior, edit the shared functions in [`tools.py`](../agents/tool_agent/tools.py), then restart ADK so its child process reloads them. Both `tool_agent` and `mcp_agent` use that file.

| Symptom | Check |
| --- | --- |
| MCP timeout | Run `python scripts/check_mcp.py`; inspect server errors and accidental stdout prints. |
| MCP passes but chat fails | Check the selected provider's key, model access, and quota. |
| Function returns an error | Inspect the result data as well as MCP's `isError`; our functions can return `status: "error"`. |

Next: [run the agent from Python →](06-python-runner.md)
