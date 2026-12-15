# 🚀 0. Get your first response

**Goal:** run the starter agent, then watch it call a Python calculator.

Run commands in a terminal on your computer. After cloning, work from the repository root. The supplied environment was verified on **Python 3.14 / macOS**.

## 1. Activate your environment

Already have this repository and its environment? Only activate it:

```bash
source .venv/bin/activate
```

For a fresh checkout:

```bash
git clone https://github.com/Aleimar/Agentic-AI-101.git
cd Agentic-AI-101
python3.14 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

Use the supplied requirements. The pinned `uvloop` package [does not support native Windows](https://github.com/MagicStack/uvloop/blob/master/setup.py); Windows learners need Python and the environment inside Linux/WSL. This exact requirements file has not been verified on Linux/WSL.

## 🔑 2. Connect one model

Copy the template **once**. If `.env` exists, edit it instead.

```bash
cp .env.example .env
```

For hosted chat, keep one active `MODEL` line and fill its matching key. You only need one provider. Requests may incur charges. On an Apple silicon Mac, you can also [run chat locally](#local-chat-on-apple-silicon).

| Provider | `MODEL` | API key variable |
| --- | --- | --- |
| OpenAI GPT-6.1 Terra | `openai/gpt-6.1-terra` | `OPENAI_API_KEY` |
| Google Gemini 4 Hydrogen | `gemini/gemini-4-hydrogen` | `GEMINI_API_KEY` |
| Anthropic Claude Sonnet 5 | `anthropic/claude-sonnet-5` | `ANTHROPIC_API_KEY` |

The template selects Terra. To use Hydrogen instead, replace the active `MODEL` line and fill in your Google AI Studio key.

```dotenv
MODEL=gemini/gemini-4-hydrogen
GEMINI_API_KEY=your-api-key-here
```

Unused provider keys can stay blank. Leave `LITELLM_API_BASE` and `LITELLM_API_KEY` blank until the gateway chapter. Keep the template's tracing settings. Our runtime loads `.env`; Git ignores it. Restart ADK after changing it. [Provider references](03-litellm.md#1-switch-the-model)

```bash
python scripts/check_setup.py
```

Fix any `FIX` lines. This checks configuration and installed packages without contacting your provider. If you have a working key, [open the two terminals](#3-open-two-terminals).

**Working without a model?** Run `python scripts/check_setup.py --offline`, then try the [calculator edit](02-google-adk.md#edit-the-calculator-to-include-breaks) and [MCP Inspector](05-mcp.md#2-open-mcp-inspector). Both run without chat or a key.

### Local chat on Apple silicon

This optional route uses the same model as the screenshots. With [uv](https://docs.astral.sh/uv/getting-started/installation/) installed, run this in a separate terminal. The first run downloads [MLX LM](https://github.com/ml-explore/mlx-lm/blob/main/mlx_lm/SERVER.md) and about 3 GB of [model weights](https://huggingface.co/Qwen/Qwen2.5-1.5B-Instruct). Keep the server running locally during chat.

```bash
uvx --python 3.12 --from mlx-lm==0.32.2 mlx_lm.server \
  --model Qwen/Qwen2.5-1.5B-Instruct --host 127.0.0.1 --port 8080 \
  --allowed-origins http://127.0.0.1:8080
```

In `.env`, use these settings in place of the hosted model and blank gateway fields. Keep the tracing settings. The `openai/` prefix specifies the request format. The placeholder key satisfies the workshop's connection check. Leave the provider keys blank.

```dotenv
MODEL=openai/Qwen/Qwen2.5-1.5B-Instruct
LITELLM_API_BASE=http://127.0.0.1:8080/v1
LITELLM_API_KEY=local-only
```

Run `python scripts/check_setup.py` in your activated workshop terminal. Small models sometimes guess missing details. Check the tool events in every exercise. Stop the model server with **Ctrl+C** when you finish.

## 3. Open two terminals

Activate the same environment in **both terminals**, from the repository root.

**Terminal 1 — Phoenix:**

```bash
source .venv/bin/activate
phoenix serve
```

Open <http://localhost:6006>.

**Terminal 2 — ADK:**

```bash
source .venv/bin/activate
adk web agents --port 8000
```

Open <http://localhost:8000>. Leave both terminals running.

## ▶️ 4. Send a message, then run a tool

Select **hello_agent**, start a session, and send:

```text ADK Web · hello_agent
Explain a Python function tool in two sentences.
```

Now select **tool_agent**, start a session, and send:

```text ADK Web · tool_agent
Use calculate_study_time for 4 lessons at 15 minutes each.
```

In **Events**, select the lightning bolt to inspect the call, then the check mark for the response. In the **Info** panel, use the **ⓘ** icon to see the fields. Expect `lessons: 4`, `minutes_per_lesson: 15`, and a result containing `total_minutes: 60`. The reply's wording can vary.

![ADK Web with tool_agent selected, the first calculator request, and its 60-minute result.](images/adk-web-first-run.png)

*In ADK Web, the highlighted calculator event confirms that Python ran. Four lessons at 15 minutes each give 60 minutes.*

In Phoenix, refresh after a few seconds. The **agentic-ai-101** project appears after the first trace export. You will inspect its contents in chapter 4.

**You have a running agent with a real tool.** To restart after an edit, press **Ctrl+C** in the ADK terminal, run the same command, and start a fresh session. Stop Phoenix with Ctrl+C when finished. [Troubleshooting](troubleshooting.md)

Next, trace the connection between the model, memory, and your code.

---

[← Course overview](../README.md) · [Next: understand the agent →](01-agentic-ai.md)
