# 🔎 4. See your code run in Phoenix

Your assistant now calculates **75 minutes**, including breaks. Use a trace to check which arguments reached Python, what it returned, and where the request spent its time. Then deliberately slow your function and find the delay.

A **trace** follows one request. Its **spans** record individual steps, such as a model call or a tool execution.

## 🔎 Find your calculator call

Keep the two terminals from [setup](00-setup.md) running: `phoenix serve` and `adk web agents --port 8000`. In `.env`, check:

```dotenv
ENABLE_TRACING=true
PHOENIX_COLLECTOR_ENDPOINT=http://127.0.0.1:6006/v1/traces
PHOENIX_PROJECT_NAME=agentic-ai-101
```

Restart ADK if you changed these settings. Open [ADK Web](http://127.0.0.1:8000), choose `tool_agent`, start a new session, and send:

```text ADK Web · tool_agent
Use calculate_study_time to plan 4 lessons at 15 minutes each,
with 5-minute breaks between lessons.
```

This uses your calculator edit from [chapter 2](02-google-adk.md). Complete that edit first if your function still accepts only two arguments.

Open [Phoenix](http://127.0.0.1:6006), select **agentic-ai-101**, and open **Traces**. Allow a few seconds for export, then refresh if needed. Open the newest **invocation** and select `execute_tool calculate_study_time`. Drag the left edge of the trace panel and its inner divider to make room for the timeline. Use the stopwatch icon if timings are hidden.

![Phoenix trace overview with the agent, model calls, calculator tool span, and their durations.](images/phoenix-trace-overview.png)

*The calculator runs between two model calls. Its time rounds to 0 ms here. Your model name and timings can differ.*

Choose **Attributes** on the tool span. In the table, search for `gcp.vertex.agent.tool_` and turn on row wrapping with the button next to search. With content capture enabled, the raw attributes include these JSON strings.

```text Span attributes
gcp.vertex.agent.tool_call_args =
  {"lessons": 4, "minutes_per_lesson": 15, "minutes_per_break": 5}

gcp.vertex.agent.tool_response =
  {"status": "success", "lessons": 4, "minutes_per_lesson": 15,
   "minutes_per_break": 5, "study_minutes": 60, "break_minutes": 15,
   "total_minutes": 75, "total_hours": 1.25}
```

Compare **arguments → returned data → final answer**. Wrong arguments point to the model's tool selection; correct arguments with a wrong total point to your function. Correct tool data with a wrong answer points to the final response.

![Phoenix calculator span attributes showing lessons 4, minutes_per_lesson 15, minutes_per_break 5, and total_minutes 75.](images/phoenix-tool-details.png)

*Check the call arguments for 4, 15, and 5. The response shows 75 total minutes.*

## ✏️ Make a slow tool, then find it

In [`agents/tool_agent/tools.py`](../agents/tool_agent/tools.py), add these two indented lines **inside `calculate_study_time`, immediately after its docstring**, before validation:

```python
    import time
    time.sleep(1)
```

1. Save, stop ADK with `Ctrl+C`, and run `adk web agents --port 8000` again.
2. Start a new session and repeat the same prompt.
3. Open the new trace and compare the calculator span with your previous trace. The new tool execution takes **at least one second**. The result stays **75 minutes**.
4. Remove both lines and restart ADK. Keep your break calculation.

You have traced a performance problem directly to the code you edited. Compare the **tool span**, since model latency can change between requests.

![Phoenix timeline with the delayed calculator tool span selected and a duration of at least one second.](images/phoenix-slow-tool.png)

*The yellow bar on the calculator row now lasts 1 s. The whole request took 4 s in this run.*

## ⏱️ What else can you inspect?

| Look for | What it tells you |
| --- | --- |
| `invoke_agent ...` | The agent's execution and its nested steps. |
| `call_llm` / `generate_content ...` | Model calls before and after a tool result. Check `gen_ai.request.model`; provider fields vary by span. A gateway alias can appear instead of the downstream model. |
| Tool arguments and response | Whether the model supplied the intended inputs and Python applied your rules. |
| Duration and timeline | Whether time went into model requests or tool execution. Nested spans overlap; do not add their durations. |
| Error details | Exceptions or reported failures. Also read the response body: a validation message or incorrect result needs attention even without a red error badge. |
| Usage attributes, when present | Token counts reported through the integration. Token and cost panels may be empty. |

## 🔌 Where tracing connects to our code

Every agent already calls this before constructing its `Agent`:

```python
from workshop_runtime import create_model, setup_tracing

setup_tracing()
```

[`workshop_tracing.py`](../agents/workshop_tracing.py) attaches a Phoenix exporter to ADK's OpenTelemetry provider. ADK creates the spans; our helper sends them to Phoenix. The `gcp.vertex.agent.*` attribute names also appear when using OpenAI or Claude.

Use **raw attributes** if a formatted panel is empty. If no trace arrives, check the ADK terminal for export errors and confirm Phoenix is running at the configured endpoint. Traces can contain prompts and tool data; use the sample data when sharing them.

Next, expose this same calculator through MCP and call it yourself in Inspector before connecting the agent.

---

[← Previous: LiteLLM](03-litellm.md) · [Course overview](../README.md) · [Next: MCP + Inspector →](05-mcp.md)
