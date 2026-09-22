# 🚀 0. Get your first response

**Goal:** run the starter agent, then watch it call a Python calculator.

Run commands from the repository root. The supplied environment was verified on **Python 3.14 / macOS**.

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

Keep one active `MODEL` line and fill its matching key:

| Provider | `MODEL` | API key variable |
| --- | --- | --- |
| OpenAI | `openai/gpt-5.4-mini` | `OPENAI_API_KEY` |
| Google Gemini | `gemini/gemini-3.8-flash` | `GEMINI_API_KEY` |
| Anthropic Claude | `anthropic/claude-sonnet-5` | `ANTHROPIC_API_KEY` |

For example:

```dotenv
MODEL=gemini/gemini-3.8-flash
GEMINI_API_KEY=your-api-key-here
```

Unused provider keys can stay blank. Leave `LITELLM_API_BASE` and `LITELLM_API_KEY` blank until the gateway chapter. Keep the template's tracing settings. Our runtime loads `.env`; Git ignores it. Restart ADK after changing it. [Provider references](03-litellm.md#1-switch-the-model)

```bash
python scripts/check_setup.py
```

Fix any `FIX` lines. This checks configuration and installed packages; it does not contact your provider. Without a key, use `--offline` and try the direct Python calls in chapter 2.

## 🖥️ 3. Open two terminals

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

```text
Explain a Python function tool in two sentences.
```

Now select **tool_agent**, start a session, and send:

```text
Use calculate_study_time for 4 lessons at 15 minutes each.
```

Open the tool events. Expect `lessons: 4`, `minutes_per_lesson: 15`, and a result containing `total_minutes: 60`. The reply's wording can vary; the calculation comes from Python.

In Phoenix, refresh after a few seconds. The **agentic-ai-101** project appears after the first trace export. You will inspect its contents in chapter 4.

**You have a running agent with a real tool.** To restart after an edit, press **Ctrl+C** in the ADK terminal, run the same command, and start a fresh session. Stop Phoenix with Ctrl+C when finished. [Troubleshooting](troubleshooting.md)

Next, trace the connection between the model, memory, and your code.

---

[← Course overview](../README.md) · [Next: understand the agent →](01-agentic-ai.md)
