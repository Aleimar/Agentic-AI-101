# Agentic AI 101

**Build an agent with Google ADK. Connect OpenAI, Gemini, or Claude through LiteLLM. Trace its execution with Phoenix. Expose tools through MCP.**

A practical introduction for developers who know basic Python and are new to agents. Each chapter follows working code: what to write, how it connects, and what happens when you run it.

## What makes an agent?

An agent uses an **LLM** to decide what to do toward a goal. **Instructions** guide its behavior, **memory and context** provide information from the conversation, and **tools** let it read data or act on its environment. A decision loop connects these pieces: choose an action, run it, observe the result, and decide what comes next.

![An agent combines an LLM, instructions, memory, planning, and tools in a decision loop.](docs/images/agent-components.svg)

Our workshop helper looks up lesson information and calculates study time. It uses conversation history as context; durable memory across sessions is a separate concept explained in [chapter 1](docs/01-agentic-ai.md). We build it in three stages: `hello_agent` uses a model, `tool_agent` adds Python functions, and `mcp_agent` accesses those functions through MCP.

## How we build it

![ADK orchestrates the agent, LiteLLM connects to OpenAI, Gemini, or Claude, Python and MCP supply tools, and Phoenix receives traces.](docs/images/architecture.svg)

| Component | Responsibility | Code |
| --- | --- | --- |
| Google ADK | Coordinates model requests, tool execution, and conversation state | [agent.py](agents/tool_agent/agent.py) |
| LiteLLM | Adapts a common model interface to different providers | [workshop_runtime.py](agents/workshop_runtime.py) |
| LiteLLM Proxy | Provides a shared HTTP gateway with provider routes | [config.yaml](gateway/config.yaml) |
| Arize Phoenix | Receives and displays ADK's recorded execution spans | [workshop_tracing.py](agents/workshop_tracing.py) |
| MCP | Lets ADK discover and call tools in a separate process | [server.py](mcp_server/server.py) and [mcp_agent](agents/mcp_agent/agent.py) |

The model chooses a tool and its arguments. ADK executes that tool and returns its result to the model. LiteLLM handles the model connection throughout. Changing provider does not require rewriting the agent or its tools.

## Start here: get it running

Run commands from the repository root. This project's existing environment was verified on **Python 3.14 / macOS**. No extra packages beyond `requirements.txt` are needed.

### 1. Get the code and activate Python

```bash
git clone https://github.com/Aleimar/Agentic-AI-101.git
cd Agentic-AI-101
python3.14 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

Already have the repository and environment? Skip cloning, creating `.venv`, and installing requirements. Only activate the environment if it is not active in your terminal.

The commands above are for macOS/Linux. The pinned file includes `uvloop`, which [does not support native Windows](https://github.com/MagicStack/uvloop/blob/master/setup.py). Windows users need a prepared Linux environment such as WSL, with Python and `.venv` created inside it. Linux/WSL has not been verified with this exact requirements file.

### 2. Choose a model provider

Copy the template once. If `.env` already exists, edit it instead of overwriting it.

```bash
cp .env.example .env
```

The template includes all three providers. Keep **one active `MODEL` setting** and fill only its matching API key. Unused keys can stay blank.

| Provider | `MODEL` | Key to fill |
| --- | --- | --- |
| OpenAI | `openai/gpt-5.4-mini` | `OPENAI_API_KEY` |
| Google Gemini | `gemini/gemini-3.8-flash` | `GEMINI_API_KEY` |
| Anthropic Claude | `anthropic/claude-sonnet-5` | `ANTHROPIC_API_KEY` |

For example, a Gemini setup is:

```dotenv
MODEL=gemini/gemini-3.8-flash
GEMINI_API_KEY=your-api-key-here
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
```

An OpenAI setup uses `MODEL=openai/gpt-5.4-mini` and `OPENAI_API_KEY`. A Claude setup uses `MODEL=anthropic/claude-sonnet-5` and `ANTHROPIC_API_KEY`. Each provider needs its own API access and quota; requests may cost money. Current model references and complete configuration examples are in [the LiteLLM chapter](docs/03-litellm.md).

Leave `LITELLM_API_BASE` and `LITELLM_API_KEY` blank for this first run. This uses LiteLLM inside the ADK process. [The gateway section](docs/03-litellm.md) adds a separate LiteLLM Proxy server using the same provider keys.

Our runtime loads `.env` automatically. Git ignores this file; `.env.example` contains only shareable configuration. Restart ADK after changing settings.

### 3. Check the environment

```bash
python scripts/check_setup.py
```

Fix any `FIX` lines. This checks local packages and whether the selected provider's key is configured. It does not contact that provider or verify key validity.

Without a key, run `python scripts/check_setup.py --offline`. You can still [call the MCP tools directly](#try-the-mcp-tools-without-an-api-key).

### 4. Start Phoenix and ADK in separate terminals

Activate the same environment in **each terminal** and leave both servers running.

| Terminal | Commands from the repository root | Browser |
| --- | --- | --- |
| 1 — Phoenix | `source .venv/bin/activate` then `phoenix serve` | http://localhost:6006 |
| 2 — ADK | `source .venv/bin/activate` then `adk web agents --port 8000` | http://localhost:8000 |

### 5. Run the agent

In ADK Web, select **`tool_agent`**, start a session, and send:

```text
Use your tools to look up MCP and calculate 4 lessons at 15 minutes each.
```

The events should include `get_workshop_info` and `calculate_study_time`. The calculator returns `total_minutes: 60`. In Phoenix, open the **`agentic-ai-101`** project and inspect the latest trace. The workshop project appears after the first export; refresh after a few seconds if necessary.

Select `hello_agent` to see the version without tools, or `mcp_agent` to use the local MCP server. ADK starts that MCP process automatically.

Press **Ctrl+C** in each server terminal to stop it. Use the same commands to restart. See [troubleshooting](docs/troubleshooting.md) for setup errors.

## Read the code in this order

| Chapter | Implementation |
| --- | --- |
| [1. Agent components: model, memory, planning, and tools](docs/01-agentic-ai.md) | Connect the core ideas to the agent definition, session, and execution loop |
| [2. Build with Google ADK](docs/02-google-adk.md) | Define an agent, write a function tool, register it, and run it |
| [3. LiteLLM and the gateway](docs/03-litellm.md) | Configure OpenAI, Gemini, and Claude; route them through a proxy |
| [4. Trace execution with Phoenix](docs/04-phoenix.md) | Connect ADK's spans to an exporter and inspect tool data |
| [5. Connect tools through MCP](docs/05-mcp.md) | Write a server, connect an ADK client, and call tools |
| [6. Run from Python](docs/06-python-runner.md) | Create a session, execute the agent, and read events without ADK Web |

For the theory behind the code, see the [free articles and research papers](docs/references.md).

## Try the MCP tools without an API key

```bash
python scripts/check_mcp.py
```

This script starts the local MCP server, discovers its tools, and calls the Python functions directly. Open [the MCP chapter](docs/05-mcp.md) to follow the client code. Asking an LLM to choose those tools still requires a provider key.

Lecture preparation: [instructor guide](docs/instructor-guide.md). Writing approach: simple explanations tied to working examples, continuing [Wit.ai 101](https://github.com/Aleimar/witAI101).
