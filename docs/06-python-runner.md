# 🏁 6. Run the complete agent from Python

**Goal:** call your MCP agent from Python, continue a conversation, and inspect its events and traces.

Keep Phoenix running. Keep the gateway running if your `.env` uses it. ADK Web can be stopped; this script runs ADK directly. Use the calculator you edited in chapter 2.

## ▶️ 1. Send two messages to one session

From the repository root:

```bash
python scripts/run_agent.py --agent mcp \
  --prompt "I have 4 lessons." \
  --prompt "Look up MCP using your tool. Then use calculate_study_time for those lessons at 15 minutes each, with 5-minute breaks between lessons."
```

This makes model requests using your configured provider. The first reply may ask for lesson duration. In the second turn, look for:

```text Example tool calls
CALL get_workshop_info: {"topic": "mcp"}
CALL calculate_study_time: {"lessons": 4, "minutes_per_lesson": 15, "minutes_per_break": 5}
```

Order and wording can vary. The MCP result wraps the function's JSON in a `content` text block: find `total_minutes: 75` there. The answer should use that result. Open Phoenix to see the corresponding execution traces.

![Phoenix showing mcp_agent invoking get_workshop_info and calculate_study_time, with 75 total minutes in the nested MCP response.](images/phoenix-python-runner.png)

*The second turn uses both MCP tools. Inside the calculator response, follow content to text to find the 75-minute result.*

## 🔎 2. Follow the session in code

Open [`scripts/run_agent.py`](../scripts/run_agent.py). This block creates the runtime and one conversation:

```python
async with InMemoryRunner(agent=agent, app_name=agent.name) as runner:
    session = await runner.session_service.create_session(
        app_name=agent.name,
        user_id="developer",
    )
```

The script's prompt loop reuses `session.id`:

```python
async for event in runner.run_async(
    user_id=session.user_id,
    session_id=session.id,
    new_message=message,
):
    # The script reads and prints these events.
    ...
```

ADK executes the tools and includes relevant conversation history in later model requests. `user_id` is an application identifier. `google.genai.types` supplies ADK's message objects even when LiteLLM calls another provider.

The in-memory session ends with the script. Repeat the second prompt as a new command: the agent no longer has that earlier lesson count. This is conversation context, not model training or automatic cross-session memory. [ADK sessions](https://adk.dev/sessions/)

## ✏️ 3. Make the event stream yours

Inside the existing `async for event` loop, add this line **before** the `if event.error_code:` check:

```python
print(
    f"EVENT author={event.author} "
    f"calls={len(event.get_function_calls())} "
    f"results={len(event.get_function_responses())} "
    f"final={event.is_final_response()}"
)
```

Run the two-message command again. You now see which events request tools, which return results, and which finish a response. Keep the existing `CALL`, `RESULT`, and `ANSWER` output beside your new lines. ADK owns execution; printing a call is not an instruction to execute the function again. [ADK event loop](https://adk.dev/runtime/event-loop/)

In our run, these three `EVENT` lines appeared during the second turn. The model requested both tools together. Other models may spread the calls across more events.

```text Example events
EVENT author=mcp_agent calls=2 results=0 final=False
EVENT author=mcp_agent calls=0 results=2 final=False
EVENT author=mcp_agent calls=0 results=0 final=True
```

Change `--agent mcp` to `--agent tool` and rerun. The shared calculator still returns **75**. The tool result's shape changes because the direct function call does not use MCP's response wrapper.

## ✅ What you built

![The complete application: ADK coordinates the model and tools, LiteLLM connects providers, MCP exposes the tools, and Phoenix receives traces.](images/architecture.svg)

| Your edit | Where the effect appears |
| --- | --- |
| Agent instructions | The reply's style and guidance for tool selection |
| Calculator with breaks | Python returns 75 minutes |
| Provider or gateway alias | Model requests use your selected route |
| Temporary tool delay | Phoenix shows a longer tool span; remove the delay afterward |
| Lesson catalog entry | Inspector and the MCP agent read your updated data |
| Runner event display | Your application exposes the steps behind the answer |

The runner closes its MCP connection when the context manager exits and flushes queued traces before Python stops. You can now reuse this flow in an application: find a session, send a message, and consume its events.

Stop the remaining servers with Ctrl+C when finished.

---

[← Previous: MCP and Inspector](05-mcp.md) · [Course overview](../README.md) · [Explore the research →](references.md)
