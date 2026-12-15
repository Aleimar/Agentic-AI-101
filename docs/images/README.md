# 📸 Workshop checkpoints

Compare the numbers and tool names with your run. Model wording, identifiers, and timings will differ.

| Lesson | Screenshots |
| --- | --- |
| [0. Setup](../00-setup.md) | [First 60-minute calculation](adk-web-first-run.png) |
| [1. Memory](../01-agentic-ai.md) | [Earlier lesson count in the next tool call](adk-web-memory.png) |
| [2. ADK](../02-google-adk.md) | [75 minutes with breaks](adk-web-tool-result.png) |
| [3. LiteLLM](../03-litellm.md) | [Gateway alias in Phoenix](phoenix-gateway.png) |
| [4. Phoenix](../04-phoenix.md) | [Trace](phoenix-trace-overview.png) · [Arguments and result](phoenix-tool-details.png) · [One-second delay](phoenix-slow-tool.png) |
| [5. MCP](../05-mcp.md) | [Discovered tools](mcp-inspector-tools.png) · [Calculator result](mcp-inspector-result.png) |
| [6. Python](../06-python-runner.md) | [Both tools in the runner trace](phoenix-python-runner.png) |

These captures use ADK Web 2.9.2, Phoenix 20.3.0, and MCP Inspector 2.16.0. LiteLLM connected to Qwen2.5-1.5B-Instruct through MLX LM 0.32.2 on this Mac. The `openai/` prefix selects the request format for that local endpoint. The gateway example used a local route named `study-assistant`.

## Refreshing the screenshots

Work in a separate checkout so students still get the two-argument calculator. Save the PNGs here using the same filenames. Rebuild the [static guide](../../PUBLISHING.md) after refreshing them.

### 1. `adk-web-first-run.png`

Follow [setup](../00-setup.md). In ADK Web, select `tool_agent`, start a session, and send:

```text
Use calculate_study_time for 4 lessons at 15 minutes each.
```

Show the selected agent, message, and **60-minute** answer. Capture this before changing the calculator in chapter 2.

### 2. `adk-web-memory.png`

Use the two messages from [lesson 1](../01-agentic-ai.md) in one session. Select the second turn's function call in **Events**, then open **Info** and scroll to **Function Calls**. Include both messages and the arguments.

### 3. `adk-web-tool-result.png`

Complete the [ADK calculator edit](../02-google-adk.md), restart ADK, and start a new `tool_agent` session. Use this prompt for the remaining calculator captures:

```text
Use calculate_study_time to plan 4 lessons at 15 minutes each,
with 5-minute breaks between lessons.
```

Open the tool event. Show arguments `4`, `15`, and `5`, plus the returned `total_minutes: 75`. Keep the answer visible if it fits.

### 4. `phoenix-gateway.png`

Follow the [gateway rename](../03-litellm.md). Open the trace in Phoenix, select a model span, and filter **Attributes** by `model` to show `openai/study-assistant`.

### 5. `phoenix-trace-overview.png`

Follow [Phoenix](../04-phoenix.md). Open the latest calculator trace in `agentic-ai-101`. Capture the span tree and timeline, showing the agent, model calls, and `execute_tool calculate_study_time`. Take this before adding the delay.

### 6. `phoenix-tool-details.png`

Select that calculator span and open its raw attributes. Show `gcp.vertex.agent.tool_call_args` with `4`, `15`, and `5`, and `gcp.vertex.agent.tool_response` with `study_minutes: 60`, `break_minutes: 15`, and `total_minutes: 75`.

### 7. `phoenix-slow-tool.png`

Add the chapter's `time.sleep(1)` edit, restart ADK, and repeat the prompt. Capture the new calculator span with its duration of **at least one second** visible. Then remove the delay and restart ADK.

### 8. `mcp-inspector-tools.png`

Follow [MCP + Inspector](../05-mcp.md). Show both discovered tools and the calculator's schema or input form: required `lessons` and `minutes_per_lesson`, plus optional `minutes_per_break` with default `0`.

### 9. `mcp-inspector-result.png`

Call the calculator in Inspector with `4`, `15`, and `5`. Show the inputs and returned **60 study minutes + 15 break minutes = 75 total minutes**.

### 10. `phoenix-python-runner.png`

Run the [two-message Python example](../06-python-runner.md) with the break edit and the original 20-minute MCP catalog entry. In Phoenix, show both tools in the second turn's trace. Select the calculator and show the nested result and arguments.

## ✨ Keep the pictures readable

Crop to the relevant application content; roughly **1200–1600 pixels wide** works well. Use a consistent theme and readable text. Hide API keys and Inspector's URL/session token. Capture real results; crop or redact private details without changing outputs.

[← Course overview](../../README.md)
