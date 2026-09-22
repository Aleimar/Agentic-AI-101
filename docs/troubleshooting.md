# 🧯 Something did not work. Start here.

Read the last few lines in the terminal where the failing server runs. The browser often shows less detail. Do not share API keys or private conversation text when asking for help.

## 🩺 Check the basics

From the repository root, run:

```bash
python scripts/check_setup.py
```

If you are working without a key, use `python scripts/check_setup.py --offline`. This skips the requirement for a configured key; both modes avoid model requests.

| What you see | What to try |
| --- | --- |
| `python` or `python3.14` is not found | Select Python before creating a virtual environment. This requirements file was checked on Python 3.14 / macOS. |
| `adk` or `phoenix` is not found | Activate `.venv` in **that terminal**. Check `python -c "import sys; print(sys.executable)"`; its path should point into `.venv`. |
| `No module named ...` | Check the interpreter first. If you have not installed requirements, follow [setup step 1](00-setup.md#1-activate-your-environment). |
| A dependency has no compatible distribution or fails to build | Check Python version and OS using [setup step 1](00-setup.md#1-activate-your-environment). The supplied file includes `uvloop`, which does not support native Windows. |
| You are running the commands in Windows PowerShell | The supplied requirements cannot be installed unchanged on native Windows. Open your prepared Linux/WSL environment and use its own Python and virtual environment. |
| `agents` folder not found or the selector is empty | Run `adk web agents --port 8000` from the folder containing this README. |
| “Address already in use” | Another server may already be running. Stop your previous instance with Ctrl+C, or use its existing browser tab. Do not stop an unrelated process. |
| Browser cannot connect | Keep the server terminal open and wait for its ready message. Use port 8000 for ADK and 6006 for Phoenix. |
| `401`, invalid API key, or authentication error | Edit `.env`, check the correct provider key, and restart ADK. Do not paste the key into the chat. |
| `429`, quota, or rate limit error | Check your provider's API quota/billing and wait before retrying. Repeated retries may keep failing; the checker cannot validate quota. |
| `404`, unknown model, or access denied for a model | Check `MODEL` and whether your account has access. A LiteLLM provider prefix, such as `openai/`, is part of the configured model name. |
| Your `.env` edit appears to do nothing | Restart ADK. Variables already exported in the terminal take priority over `.env`; remove the old exported setting or use a fresh terminal. |
| Agent answers without using a tool | Select `tool_agent` or `mcp_agent`, start a new session, and explicitly ask it to use the relevant tools. Check tool descriptions and instructions in Lesson 2. |
| The checker asks for a different provider key | Match the prefix in `MODEL` to the key: `openai/` → `OPENAI_API_KEY`, `gemini/` → `GEMINI_API_KEY`, `anthropic/` → `ANTHROPIC_API_KEY`. A key from one vendor does not authenticate to another. |

## 🔎 ADK works but Phoenix is empty

1. Check that `phoenix serve` is running and http://localhost:6006 opens.
2. Check `.env`: `ENABLE_TRACING=true` and `PHOENIX_COLLECTOR_ENDPOINT=http://127.0.0.1:6006/v1/traces`.
3. Restart ADK, send a new message, wait a few seconds, and refresh Phoenix.
4. Open the `agentic-ai-101` project. Adjust the time filter if necessary.
5. Read the ADK terminal for exporter errors. The Phoenix browser address alone is not the trace endpoint; HTTP export needs `/v1/traces`.

The samples attach an exporter to ADK's existing tracing provider. You do not need an extra instrumentation package. Native ADK payloads may appear in raw span attributes rather than a rich prompt/response panel. See [Lesson 4](04-phoenix.md).

To continue the chat exercise temporarily without exporting traces, set `ENABLE_TRACING=false` and restart ADK. Turn it back on for the tracing lesson.

## 🔌 MCP does not connect

Run this from the repository root:

```bash
python scripts/mcp_client.py
```

It starts our local server, discovers its tools, and calls them without a model. If this works but chat fails, investigate the model configuration or ADK terminal next.

The MCP child process uses the same Python interpreter as ADK. It does not require its own terminal or port. Do not add ordinary `print()` calls to the server's stdout: that stream carries protocol messages. Use logging to stderr when debugging the server.

If Inspector has no break argument, complete the function edit in chapter 2 and reconnect so it launches a fresh server. If Inspector itself cannot start, check its Node requirement in [chapter 5](05-mcp.md#2-open-mcp-inspector); the Python client uses the existing environment.

## 🔀 The optional gateway does not respond

Use the complete instructions in [Lesson 3](03-litellm.md). The gateway runs in its own third terminal. ADK's `LITELLM_API_KEY` must match the gateway password. Set at least one provider key: `OPENAI_API_KEY`, `GEMINI_API_KEY`, or `ANTHROPIC_API_KEY`. The launcher enables only the corresponding routes.

The alias in `MODEL` must match `model_name` in `gateway/config.yaml`. If you renamed it in chapter 3, use `MODEL=openai/study-assistant`. The `openai/` prefix describes the proxy's request format; the route's provider settings choose the actual vendor.

To return to direct access, restore your provider model (`openai/gpt-5.4-mini`, `gemini/gemini-3.8-flash`, or `anthropic/claude-sonnet-5`), clear `LITELLM_API_BASE` and `LITELLM_API_KEY`, then restart ADK.

---

[← Setup](00-setup.md) · [Course overview](../README.md)
