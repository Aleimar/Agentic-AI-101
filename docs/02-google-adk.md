# 2. Build an agent with Google ADK

[← Architecture](01-agentic-ai.md) · [Next: LiteLLM →](03-litellm.md)

Finish the [setup](../README.md) first. Run commands from the repository root with the virtual environment active.

## Read the smallest agent

Open [`agents/hello_agent/agent.py`](../agents/hello_agent/agent.py). Its structure is:

```python
from google.adk.agents import Agent
from workshop_runtime import create_model, setup_tracing

setup_tracing()

root_agent = Agent(
    name="hello_agent",
    model=create_model(),
    description="Explains agentic AI to developers attending their first workshop.",
    instruction="""
You help developers learn agentic AI.
Use short explanations and concrete Python examples.
You have no tools. Do not claim to run code or read files.
""",
)
```

This example shortens the checked-in instructions so the configuration is easy to see:

- `root_agent` is the variable ADK loads from the selected agent's `agent.py`.
- `model=create_model()` reads `.env` and returns ADK's LiteLLM adapter. Provider configuration lives in [lesson 3](03-litellm.md).
- `instruction` is guidance sent to the model with the conversation. `description` summarizes the agent's purpose.
- `setup_tracing()` connects ADK's telemetry to Phoenix, explained in [lesson 4](04-phoenix.md).

Run the development UI, select `hello_agent`, and send a message:

```bash
adk web agents --port 8000
```

```text
Show a Python example of a function an agent could use as a tool.
```

This agent can describe code. To execute our functions, register them as tools.

## Register a Python function as a tool

The existing [`tools.py`](../agents/tool_agent/tools.py) contains `calculate_study_time`. Here is its core operation, with the input checks shown:

```python
def calculate_study_time(lessons: int, minutes_per_lesson: int) -> dict:
    """Calculate study time for equally long lessons.

    Args:
        lessons: Number of lessons, as a positive whole number.
        minutes_per_lesson: Minutes for each lesson, as a positive whole number.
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

    total_minutes = lessons * minutes_per_lesson
    return {
        "status": "success",
        "lessons": lessons,
        "minutes_per_lesson": minutes_per_lesson,
        "total_minutes": total_minutes,
        "total_hours": round(total_minutes / 60, 2),
    }
```

ADK uses the function's name, docstring, and type hints to describe the tool to the model. Python still needs the checks: type hints do not enforce values at runtime. `type(value) is int` also rejects booleans, which Python otherwise treats as integers. The result is a dictionary the model can use in its answer. [ADK function tools](https://adk.dev/tools-custom/function-tools/)

In [`agents/tool_agent/agent.py`](../agents/tool_agent/agent.py), the relative import loads the functions from the same package:

```python
from .tools import calculate_study_time, get_workshop_info
```

The `Agent(...)` configuration registers them and describes when to call them:

```python
instruction="""
For this workshop's lesson details, always call get_workshop_info.
For study-time arithmetic with equally long lessons, always call
calculate_study_time. Ask for missing values before calling it.
Base workshop details and calculations on tool results. Explain tool errors.
""",
tools=[get_workshop_info, calculate_study_time],
```

`tools` exposes the functions. `instruction` guides tool selection. Keep the two aligned when changing agent capabilities.

Select `tool_agent` in ADK Web and send:

```text
Use calculate_study_time for 4 lessons at 15 minutes each.
```

Open the tool events. The call should contain `lessons: 4` and `minutes_per_lesson: 15`; the result should contain `total_minutes: 60`. A final answer alone does not show that the tool ran.

## Code change: add a break-time tool

The repository starts with two tools. The following steps modify your copy to add a third tool to `tool_agent`; they do not change the MCP server.

**1. Add this function to `agents/tool_agent/tools.py`:**

```python
def calculate_break_time(lessons: int, minutes_per_break: int) -> dict:
    """Calculate break time between lessons, with no break after the last one.

    Args:
        lessons: Number of lessons, as a positive whole number.
        minutes_per_break: Length of each break, as a nonnegative whole number.

    Returns:
        The number of breaks and total break minutes, or an input error.
    """
    if type(lessons) is not int or lessons < 1:
        return {"status": "error", "message": "lessons must be a positive integer."}
    if type(minutes_per_break) is not int or minutes_per_break < 0:
        return {"status": "error", "message": "minutes_per_break must be zero or more."}

    breaks = lessons - 1
    return {
        "status": "success",
        "breaks": breaks,
        "total_break_minutes": breaks * minutes_per_break,
    }
```

There are three gaps between four lessons, so four lessons with five-minute breaks require 15 minutes of break time. One lesson has zero breaks. Both rules are implemented in Python.

**2. Call it directly before connecting the model:**

```bash
python -c 'from agents.tool_agent.tools import calculate_break_time; print(calculate_break_time(4, 5))'
```

```text
{'status': 'success', 'breaks': 3, 'total_break_minutes': 15}
```

**3. Update the import and tool list in `agents/tool_agent/agent.py`:**

```python
from .tools import (
    calculate_break_time,
    calculate_study_time,
    get_workshop_info,
)
```

Inside `Agent(...)`, replace the existing `tools=` value:

```python
tools=[get_workshop_info, calculate_study_time, calculate_break_time],
```

**4. Add this guidance inside the existing `instruction` string:**

```text
For breaks between lessons, call calculate_break_time.
Ask for the lesson count and minutes per break if either is missing.
The tool excludes a break after the last lesson.
```

**5. Restart ADK Web, select `tool_agent`, and start a new session:**

```text
Use calculate_break_time for 4 lessons with 5-minute breaks.
```

The tool event should return three breaks and 15 minutes. The model handles the wording; your function owns the calculation and input validation.

To run an agent from your own Python application, continue to the [runner walkthrough](06-python-runner.md).
