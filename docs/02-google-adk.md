# 🛠️ 2. Give your agent a useful tool

Edit the workshop assistant so it can include breaks in a study plan, then watch ADK call your updated Python function.

## 🧩 Start with the working agent

This repository gives you working code to change. Complete [setup](00-setup.md), keep Phoenix and ADK Web running, and run commands from the repository root with your virtual environment active.

Open [`agents/tool_agent/agent.py`](../agents/tool_agent/agent.py). These are the parts you will work with:

```python
root_agent = Agent(
    name="tool_agent",
    model=create_model(),
    description="Looks up workshop lessons and calculates study time using tools.",
    instruction="...",  # Keep the existing instructions for now.
    tools=[get_workshop_info, calculate_study_time],
)
```

`name` identifies the agent. `model` connects it to the provider in `.env`. `instruction` defines its role and behavior. `tools` lists the functions ADK can execute when the model requests them. The file already imports those functions from `tools.py`.

For a quick behavior change, open [`agents/hello_agent/agent.py`](../agents/hello_agent/agent.py) and add this line inside its existing `instruction` string:

```text Agent instruction
Answer using exactly three short numbered points.
```

Restart ADK Web, select `hello_agent`, start a new session, and ask `What is an AI agent?` Compare the response with the earlier version. Instructions influence the model's output; they do not change its weights or guarantee every response format.

## ▶️ Run the calculator before changing it

Select `tool_agent` and send:

```text ADK Web · tool_agent
Use calculate_study_time for 4 lessons at 15 minutes each.
```

Open the tool call and response in ADK Web. The arguments should contain `lessons: 4` and `minutes_per_lesson: 15`; the result should contain `total_minutes: 60`. These events show that your code ran.

## Edit the calculator to include breaks

Open [`agents/tool_agent/tools.py`](../agents/tool_agent/tools.py). **Replace the existing `calculate_study_time` function** with this version. Leave `get_workshop_info` unchanged.

```python
def calculate_study_time(
    lessons: int,
    minutes_per_lesson: int,
    minutes_per_break: int = 0,
) -> dict:
    """Calculate lesson time plus breaks between lessons.

    Args:
        lessons: Number of lessons, as a positive whole number.
        minutes_per_lesson: Minutes per lesson, as a positive whole number.
        minutes_per_break: Minutes between lessons; zero means no breaks.
    """
    for name, value in (
        ("lessons", lessons),
        ("minutes_per_lesson", minutes_per_lesson),
    ):
        if type(value) is not int or value <= 0:
            return {
                "status": "error",
                "message": f"{name} must be a positive whole number.",
            }

    if type(minutes_per_break) is not int or minutes_per_break < 0:
        return {
            "status": "error",
            "message": "minutes_per_break must be a nonnegative whole number.",
        }

    study_minutes = lessons * minutes_per_lesson
    break_minutes = (lessons - 1) * minutes_per_break
    total_minutes = study_minutes + break_minutes
    return {
        "status": "success",
        "lessons": lessons,
        "minutes_per_lesson": minutes_per_lesson,
        "minutes_per_break": minutes_per_break,
        "study_minutes": study_minutes,
        "break_minutes": break_minutes,
        "total_minutes": total_minutes,
        "total_hours": round(total_minutes / 60, 2),
    }
```

Four lessons have three gaps between them. Five-minute breaks add 15 minutes, so the new total is **75 minutes**. The default `0` keeps the original two-argument call working.

ADK uses the function name, docstring, and type hints to describe the tool to the model. Type hints do not validate Python inputs; the checks reject invalid values, including booleans. [ADK function tools](https://adk.dev/tools-custom/function-tools/)

Call your function directly; this needs no API key:

```bash
python -c 'from agents.tool_agent.tools import calculate_study_time; print(calculate_study_time(4, 15, 5))'
```

```text Expected result
{'status': 'success', 'lessons': 4, 'minutes_per_lesson': 15, 'minutes_per_break': 5, 'study_minutes': 60, 'break_minutes': 15, 'total_minutes': 75, 'total_hours': 1.25}
```

Try changing the call to `(1, 15, 5)` and then `(4, 15, -5)`. One lesson returns 15 minutes with no break; a negative break returns an error. These rules belong to your function.

## 🔌 Connect the change to the agent

In [`agents/tool_agent/agent.py`](../agents/tool_agent/agent.py), replace only the study-time guidance inside the existing `instruction` string with:

```text Agent instruction
For study-time arithmetic with equally long lessons, always call
calculate_study_time. Ask for the lesson count and minutes per lesson
if either is missing. Use zero minutes per break unless the user requests
breaks. If they request breaks without a duration, ask for the duration.
Use the tool's total_minutes in your answer.
```

The function already appears in `tools=[...]`, so its registration stays the same. Stop ADK Web with `Ctrl+C`, restart it, and start a new `tool_agent` session:

```bash
adk web agents --port 8000
```

```text ADK Web · tool_agent
Use calculate_study_time to plan 4 lessons at 15 minutes each, with 5-minute breaks between lessons.
```

| Look at | Expected change |
|---|---|
| Tool arguments | `minutes_per_break: 5` alongside `4` lessons and `15` minutes |
| Tool result | `study_minutes: 60`, `break_minutes: 15`, `total_minutes: 75` |
| Final response | A 75-minute plan based on the result |

![ADK Web showing the edited calculator's tool response: 60 study minutes, 15 break minutes, and 75 total minutes.](images/adk-web-tool-result.png)

*Select the checked calculator event and scroll to Function Responses in Info. Look for 60 study minutes, 15 break minutes, and 75 total minutes.*

Start a **new session** and send `Use calculate_study_time for 4 lessons at 15 minutes each, without breaks.` The total returns to 60. Keep your edit: Phoenix will let you inspect this call, and the MCP server imports this same function.

Next, keep this agent and switch the model connection through LiteLLM.

---

[← Previous: agent components](01-agentic-ai.md) · [Course overview](../README.md) · [Next: LiteLLM →](03-litellm.md)
