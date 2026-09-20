# Lecture demo guide

[Back to README](../README.md)

Keep the editor, ADK Web, and Phoenix visible. Teach by changing code, running it, and inspecting the result.

| Demo | Open this code | Show |
| --- | --- | --- |
| Agent components | [Chapter 1](01-agentic-ai.md), `agents/tool_agent/agent.py`, and `scripts/run_agent.py` | Map the LLM, instructions, session context, decisions, and tools to code; distinguish conversation history from durable memory |
| Agent definition | `agents/hello_agent/agent.py` | How `model`, `instruction`, and `root_agent` form an ADK app |
| Function tool | `agents/tool_agent/tools.py` and `agent.py` | A typed function, its registration in `tools`, the requested arguments, and the result |
| Provider switch | `.env.example` and `agents/workshop_runtime.py` | The same agent with OpenAI, Gemini, or Claude; change `MODEL` and its key, then restart |
| Gateway | `gateway/config.yaml` and `scripts/start_gateway.py` | Friendly aliases mapped to provider models; one endpoint for applications |
| Trace export | `agents/workshop_tracing.py` | ADK spans passing through a processor and HTTP exporter to Phoenix |
| MCP | `mcp_server/server.py` and `agents/mcp_agent/agent.py` | Register the same functions in another process and connect with `McpToolset` |
| Python runner | `scripts/run_agent.py` | Session creation, the event stream, final output, and cleanup |

Before presenting, activate the existing environment, configure one provider, and run:

```bash
python scripts/check_setup.py
python scripts/check_mcp.py
```

Start `phoenix serve` and `adk web agents --port 8000` in separate terminals. Make one real tool request and confirm its trace before class. To demonstrate an actual provider switch, both selected providers need valid API access; one key cannot authenticate to another vendor.

Without a provider key, demonstrate the MCP client discovering and calling the local tools. Follow the request from the client to the server and back to the Python result. The model-driven agent demo needs a valid provider key.

The pinned environment was checked on Python 3.14 / macOS. Linux/WSL and a fresh installation of the full requirements file have not been verified. No packages were installed while preparing this repository.
