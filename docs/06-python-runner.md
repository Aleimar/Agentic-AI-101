# 6. Run the agent from Python

[← MCP](05-mcp.md) · [README](../README.md)

ADK Web is convenient while developing. [`scripts/run_agent.py`](../scripts/run_agent.py) shows how to call the same agent from your own code and read its events.

## Run it

Keep your chosen provider and API key in `.env`. The script uses the same [LiteLLM configuration](03-litellm.md) as ADK Web, including the optional gateway. Keep Phoenix running if `ENABLE_TRACING=true`; ADK Web is not needed for this script.

```bash
python scripts/run_agent.py --agent hello --prompt "Show one Python tool example."

python scripts/run_agent.py --agent tool --prompt "Use calculate_study_time for 4 lessons at 15 minutes each."

python scripts/run_agent.py --agent mcp --prompt "Use get_workshop_info to look up the MCP lesson."
```

These commands make real model requests using your provider's API quota. `--help` only displays usage:

```bash
python scripts/run_agent.py --help
```

For the calculator request, expect events shaped like this; wording and tool choices can vary:

```text
USER: Use calculate_study_time for 4 lessons at 15 minutes each.
CALL calculate_study_time: {"lessons": 4, "minutes_per_lesson": 15}
RESULT calculate_study_time: {"status": "success", "lessons": 4, "minutes_per_lesson": 15, "total_minutes": 60, "total_hours": 1.0}
ANSWER: Your study time is 60 minutes, or 1 hour.
```

With `--agent mcp`, the result also includes MCP's `content` wrapper; its text block contains the function's JSON. The runner prints the response as ADK received it.

## Continue a conversation: memory in action

Repeat `--prompt` to send two messages through the **same session**:

```bash
python scripts/run_agent.py --agent tool \
  --prompt "I have 4 lessons." \
  --prompt "Use calculate_study_time for those lessons at 15 minutes each."
```

The second message omits the number of lessons. ADK includes relevant conversation history, so the model can use the earlier value. Look for `lessons: 4` in the calculator's arguments and `total_minutes: 60` in its result. The first reply may ask for the missing lesson duration.

This demonstrates conversation memory. The model receives earlier messages as context; its weights are not updated. Each new script execution starts a new session, so running those prompts as two separate commands would not share their history.

## 1. Load the selected agent

```python
PROJECT_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT_ROOT / "agents"))

agent = import_module(f"{agent_name}_agent.agent").root_agent
```

`--agent tool` becomes the module `tool_agent.agent`. Adding `agents/` to Python's import path also lets its code import `workshop_runtime`. The argument parser limits the choices to the three included examples.

Importing the selected module runs its setup: `workshop_runtime` loads the root `.env`, `create_model()` configures LiteLLM, and `setup_tracing()` connects telemetry. No separate provider-specific code is needed in the runner.

## 2. Create a runner and session

```python
async with InMemoryRunner(agent=agent, app_name=agent.name) as runner:
    session = await runner.session_service.create_session(
        app_name=agent.name,
        user_id="developer",
    )
```

The **runner** coordinates the agent's work. The **session** holds this conversation. `user_id` identifies its owner inside the application; it is not a provider API credential.

`InMemoryRunner` keeps this data in the current process. Each script execution starts a new conversation. We create the session once, outside the prompt loop, so every `--prompt` in that execution uses its history. Choose persistent session storage when conversations must survive a restart. Searchable memory across separate conversations needs additional save/retrieval logic. [ADK sessions and memory](https://adk.dev/sessions/)

## 3. Build the message and consume events

```python
for prompt in prompts:
    print(f"USER: {prompt}")
    message = types.Content(
        role="user",
        parts=[types.Part(text=prompt)],
    )

    async for event in runner.run_async(
        user_id=session.user_id,
        session_id=session.id,
        new_message=message,
    ):
        for call in event.get_function_calls():
            print(f"CALL {call.name}: {json.dumps(call.args)}")

        for result in event.get_function_responses():
            print(f"RESULT {result.name}: {json.dumps(result.response)}")
```

ADK uses `google.genai.types` for message objects even when LiteLLM calls OpenAI or Claude. This import does not select the model provider.

The outer loop sends messages in order. It consumes all events for one message before sending the next, using the same `session.id` each time.

`run_async()` yields events as the agent works. A function-call event contains the tool name and arguments. A function-response event contains the returned data. ADK executes registered tools inside its runtime; this loop displays their events. It should not call the functions again. [ADK event loop](https://adk.dev/runtime/event-loop/)

## 4. Print the final response

Keep this block **inside the `async for event` loop**, after printing tool calls and results:

```python
if event.is_final_response() and event.content:
    answer = "".join(
        part.text
        for part in event.content.parts or []
        if part.text and not part.thought
    )
    if answer:
        print(f"ANSWER: {answer}")
```

The script joins the visible text parts of the final response. It also raises an error if ADK emits an event with `error_code`; that run should not appear successful just because earlier tool events printed.

## 5. Close connections and flush traces

Leaving `async with InMemoryRunner(...)` awaits `runner.close()`. This matters for `mcp_agent`: its toolset owns a connection to a child Python process.

The outer `finally` block sends any queued spans before the script exits:

```python
provider = trace.get_tracer_provider()
if isinstance(provider, TracerProvider):
    provider.force_flush(timeout_millis=5000)
```

Phoenix exports run in batches. Flushing gives a short script time to send its last spans, including when an agent call fails. With tracing disabled, the default tracer provider has nothing to export.

The entry point parses `--agent` and repeatable `--prompt` arguments. `action="append"` collects prompts into a list; all are checked for blank text before the first request. Then `asyncio.run(...)` starts the asynchronous runner. These are the same pieces you would put behind an API endpoint: choose an agent, find or create a session, pass a message, and consume the resulting events.
