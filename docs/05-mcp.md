# 🔌 5. Give your tools an MCP connection

**Build:** expose your calculator to another application. **See:** its inputs and results in MCP Inspector, then use the same server from ADK.

Continue with the calculator you edited in [chapter 2](02-google-adk.md): four 15-minute lessons plus three 5-minute breaks = **75 minutes**.

```text MCP connections
Inspector ── MCP ──► server.py ──► your Python functions
ADK agent ── MCP ──► server.py ──► the same Python functions
```

**Model Context Protocol (MCP)** lets a client discover and call tools through a shared protocol. Inspector chooses the tool you click. With ADK, the LLM requests a tool and ADK calls it. LiteLLM still handles the model connection.

## 🛠️ 1. Expose the functions

Open [`mcp_server/server.py`](../mcp_server/server.py). Its core is:

```python
from mcp.server.fastmcp import FastMCP
from tool_agent.tools import calculate_study_time, get_workshop_info

server = FastMCP("Agentic AI 101 workshop tools", log_level="WARNING")
server.add_tool(get_workshop_info)
server.add_tool(calculate_study_time)

if __name__ == "__main__":
    server.run(transport="stdio")
```

The file already sets the import path. `add_tool()` turns your functions' names, docstrings, and type hints into tool descriptions and input schemas. Your Chapter 2 edit therefore changes the contract clients discover.

`stdio` carries protocol messages through the child process's input/output. The client starts this server; you do not need to run it separately. Send debug prints to `sys.stderr` so they do not interfere with protocol messages.

## 2. Open MCP Inspector

Inspector runs with Node.js, separately from `requirements.txt`. Check `node --version` first. The [Inspector guide](https://modelcontextprotocol.io/docs/tools/inspector) lists the supported versions. For Inspector 2.16.0, use Node **22.23.4+** on the 22.x line, **24.22.1+** on 24.x, or **26.12.1+**. The screenshots use Node 26.13.0.

From the repository root, in another terminal:

```bash
npx @modelcontextprotocol/inspector@2.16.0 .venv/bin/python mcp_server/server.py
```

If Inspector is missing, `npx` asks to download it into the npm cache. That is an additional download; skip this command if you want to use only the existing environment. [npm's npx documentation](https://docs.npmjs.com/cli/v11/commands/npx/)

Open the **URL printed by the terminal**, including its session token. Keep this URL private. In **Servers**, switch on **python**. The read-only notice applies to the server list. You can still run its tools. For a manual connection, choose stdio and use the absolute path to `.venv/bin/python` as the command, and the absolute path to `mcp_server/server.py` as its argument.

Open **Tools** to see `get_workshop_info` and `calculate_study_time`. Select the calculator and inspect its schema: two required integers and, after your edit, optional `minutes_per_break` with default `0`.

![MCP Inspector with both workshop tools listed and the calculator schema showing the optional minutes_per_break field.](images/mcp-inspector-tools.png)

*The two required fields have red stars. Minutes Per Break starts at 0.*

Fill the three fields with `4`, `15`, and `5`, then choose **Execute Tool**. You can also switch on **Edit as JSON** and paste the arguments.

```json
{
  "lessons": 4,
  "minutes_per_lesson": 15,
  "minutes_per_break": 5
}
```

The result should include:

```json
{
  "status": "success",
  "study_minutes": 60,
  "break_minutes": 15,
  "total_minutes": 75,
  "total_hours": 1.25
}
```

![MCP Inspector calling the calculator with 4 lessons, 15 minutes per lesson, and 5-minute breaks, and returning 75 total minutes.](images/mcp-inspector-result.png)

*Compare the three inputs with Results. The MCP server returned 75 minutes without calling a model.*

Open **Protocol** to follow discovery and the tool request/response; **Console** shows this stdio server's diagnostics. Inspector's [web guide](https://modelcontextprotocol.io/docs/2026-07-28/tools/inspector/web) explains these views.

If the break field is missing, finish Chapter 2, then disconnect and reconnect to start a fresh server process. The unchanged starter calculator accepts two arguments and returns **60**.

Now set `lessons` to `0` and call again. History can show **OK** while Results says `status: "error"` and `lessons must be a positive whole number.` The MCP exchange succeeded, but Python rejected the input. Always check the body of the result.

**Using only Python?** Run the same discovery and calls with [`scripts/mcp_client.py`](../scripts/mcp_client.py):

```bash
python scripts/mcp_client.py --break-minutes 5
```

Neither path needs an LLM key. Open the script to follow `initialize()`, `list_tools()`, and `call_tool()`.

## ✏️ 3. Edit a result and watch it change

In [`agents/tool_agent/tools.py`](../agents/tool_agent/tools.py), find the `"mcp"` entry in `WORKSHOP_TOPICS`. Change its `estimated_minutes` from `20` to `30`.

Reconnect Inspector, select `get_workshop_info`, and call it with `{"topic": "mcp"}`. Alternatively, rerun the Python client. The result should now contain **`estimated_minutes: 30`**. You changed Python data and observed it through MCP.

## 🔌 4. Let ADK use that server

Open [`agents/mcp_agent/agent.py`](../agents/mcp_agent/agent.py). The connection uses the active Python interpreter and an absolute server path:

```python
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

`Agent(..., tools=[workshop_tools])` makes those discovered tools available to the model. Inspector and ADK each launch their own server process; neither connects to the other's child process.

The tools share code, but each agent has its own instructions. In `mcp_agent/agent.py`, replace the study-time guidance with the same instructions you added to `tool_agent` in chapter 2, including the break-duration guidance.

Restart ADK after your edit, select **mcp_agent**, and start a new session. Keep Phoenix running as shown in [setup](00-setup.md). Send:

> Use your tools to look up the MCP lesson and calculate 4 lessons at 15 minutes each, with a 5-minute break between lessons.

In ADK's tool events, find the **30-minute catalog estimate** and **75-minute calculation**. In Phoenix, look for ADK's tool arguments and returned data; this repo does not instrument the separate server's internal Python execution.

Restore the catalog estimate to `20` and restart ADK before continuing. Stop Inspector with **Ctrl+C** when finished.

You now have one set of Python tools usable from both Inspector and your agent. Next, give the complete assistant a Python entry point and continue a conversation.

---

[← Previous: Phoenix](04-phoenix.md) · [Course overview](../README.md) · [Next: run your application →](06-python-runner.md)
