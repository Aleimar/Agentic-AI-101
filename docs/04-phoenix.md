# 04 · Trace your agent with Phoenix

[← Workshop](../README.md) · Source: [`workshop_tracing.py`](../agents/workshop_tracing.py)

An agent request can include several model calls and tool calls. A **trace** groups those steps; a **span** records one step's duration, attributes, and errors. We send ADK's spans to Arize Phoenix so we can debug the code behind an answer.

```mermaid
flowchart LR
    ADK[ADK agent] <-->|model requests| LiteLLM
    LiteLLM <--> Provider[Selected LLM provider]
    ADK <-->|tool arguments and results| Tools[Python functions]
    ADK -. native spans .-> Processor[BatchSpanProcessor]
    Processor --> Exporter[HTTPSpanExporter]
    Exporter --> Phoenix[Phoenix :6006]
```

## 1. Start the two processes

From the repository folder, activate `.venv` in each terminal with `source .venv/bin/activate` (macOS/Linux/WSL).

```bash
# Terminal 1
phoenix serve
```

```bash
# Terminal 2
adk web agents --port 8000
```

The root `.env` configures where the agent sends spans:

```dotenv
ENABLE_TRACING=true
PHOENIX_COLLECTOR_ENDPOINT=http://127.0.0.1:6006/v1/traces
PHOENIX_PROJECT_NAME=agentic-ai-101
```

Open ADK at <http://127.0.0.1:8000> and Phoenix at <http://127.0.0.1:6006>. `/v1/traces` is the HTTP receiver for tracing data. Restart ADK after changing `.env`.

## 2. Connect the agent to the tracing helper

Each agent imports the shared runtime, which loads `.env`, then calls the helper before constructing its `Agent`:

```python
from workshop_runtime import create_model, setup_tracing

setup_tracing()
```

Inside [`setup_tracing()`](../agents/workshop_tracing.py), these imports provide the tracing pipeline:

```python
from opentelemetry import trace
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider
from opentelemetry.sdk.trace.export import BatchSpanProcessor
from phoenix.otel import HTTPSpanExporter
```

OpenTelemetry is the tracing API and SDK. The **provider** owns the span processors. ADK Web already creates a provider for its browser trace view, so the helper retrieves that provider:

```python
provider = trace.get_tracer_provider()
```

For a plain Python runner that has no SDK provider yet, the helper creates one:

```python
provider = TracerProvider(
    resource=Resource.create({"service.name": "agentic-ai-101"})
)
trace.set_tracer_provider(provider)
```

These are excerpts; the full helper checks the existing provider type and uses a lock during setup. Reusing ADK's provider lets both browser tools receive the same spans.

## 3. Attach the exporter

This is the export configuration from the helper:

```python
exporter = HTTPSpanExporter(
    endpoint=os.getenv(
        "PHOENIX_COLLECTOR_ENDPOINT",
        "http://127.0.0.1:6006/v1/traces",
    ),
    headers={
        "x-project-name": os.getenv(
            "PHOENIX_PROJECT_NAME", "agentic-ai-101"
        )
    },
    timeout=5,
)
processor = BatchSpanProcessor(exporter, schedule_delay_millis=1000)
provider.add_span_processor(processor)
```

The **processor** queues finished spans and exports batches in the background. The **exporter** sends them using OTLP, the OpenTelemetry wire format. The `x-project-name` header routes each batch to our Phoenix project. [Phoenix project routing](https://arize.com/docs/phoenix/tracing/how-to-tracing/setup-tracing/setup-projects)

The full helper also stores a marker on the provider. If ADK reloads an agent, `setup_tracing()` sees that marker and avoids attaching a duplicate exporter. Setting `ENABLE_TRACING=false` skips this export setup.

## 4. Follow a real tool call

In ADK Web, select `tool_agent` and send:

> Use calculate_study_time for 4 lessons at 25 minutes each.

In Phoenix, open **agentic-ai-101**, select the new trace, and find `execute_tool calculate_study_time`. Its raw attributes should contain the following JSON strings when content capture is enabled:

```text
gen_ai.tool.name = calculate_study_time
gcp.vertex.agent.tool_call_args =
  {"lessons": 4, "minutes_per_lesson": 25}
gcp.vertex.agent.tool_response =
  {"status": "success", "lessons": 4, "minutes_per_lesson": 25,
   "total_minutes": 100, "total_hours": 1.67}
```

Read arguments → tool result → final answer. This separates a wrong input selected by the model from a bug in the Python function or an incorrect final explanation.

ADK creates `invoke_agent ...`, `call_llm`, `generate_content ...`, and `execute_tool ...` spans itself; our helper exports them. Multiple nested spans may describe the same model request. Their durations overlap, so adding them does not give the request's total duration.

The `gcp.vertex.agent.*` attribute names come from ADK and appear with any selected model provider. Inspect **raw attributes** when a formatted Phoenix panel is empty. This integration uses native ADK tracing; richer OpenInference panels, token fields, and cost displays depend on the attributes available. Traces record application activity, not a model's private reasoning.

## Debug from the evidence

| Symptom | Check |
| --- | --- |
| No Phoenix project | Confirm Phoenix is running, the endpoint includes `/v1/traces`, then send a new request. |
| Export connection error | Read the ADK terminal; confirm port `6006` and the `.env` endpoint match. |
| Empty tool inputs | Open raw attributes; check whether ADK content capture was disabled. |
| Slow answer | Compare the model and tool span durations. |
| Wrong answer, no exception | Read the tool arguments and returned data; a successful span does not prove correctness. |

Prompts, replies, and tool data can appear in traces. Use the sample workshop data when sharing screenshots.

Next: [move the tools into an MCP server →](05-mcp.md)
