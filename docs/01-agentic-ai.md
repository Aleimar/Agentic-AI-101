# 🧠 1. Understand the agent you just ran

**Goal:** connect the agent's components to the 60-minute calculation, then see conversation memory at work.

An **LLM agent** uses a large language model to choose actions toward a goal. Your application provides the instructions, context, tools, and execution loop. Research such as [CoALA](https://arxiv.org/html/2309.02427v3) organizes these systems around memory, actions, and decision making.

![The model chooses an action, ADK runs the tool, and the result becomes context for the next decision.](images/agent-loop.svg)

## 🔎 Find the components in code

Open [`agents/tool_agent/agent.py`](../agents/tool_agent/agent.py). Its main configuration is:

```python
root_agent = Agent(
    name="tool_agent",
    model=create_model(),
    instruction="...",  # The file contains the full instructions.
    tools=[get_workshop_info, calculate_study_time],
)
```

| Component | What it does here |
| --- | --- |
| Goal and instructions | Your message asks for a calculation; `instruction` guides tool use |
| LLM | `create_model()` connects a model through LiteLLM; it interprets the request and proposes arguments |
| Working memory | Conversation messages and tool results supply context for the current task |
| Planning | The model chooses its next step: call a tool, ask for missing values, or answer |
| Tools and environment | Python functions read our lesson catalog and calculate time |
| Runtime | ADK sends model requests, executes registered tools, and updates the session |

For the calculator request, the model proposes `calculate_study_time(4, 15)`. ADK executes it. Python returns `60`, and the model uses that result in its reply.

The result feeds the next decision. This feedback pattern relates to [ReAct](https://arxiv.org/html/2210.03629v3), which studies reasoning, actions, and observations. Our example uses ADK's tool loop; it has no separately configured planner.

## ▶️ Try memory in the browser

In **tool_agent**, start a new session. Send these as two separate messages:

```text First message
I have 4 lessons.
```

```text Second message
Use calculate_study_time for those lessons at 15 minutes each.
```

Inspect the second message's tool call. It should contain `lessons: 4`, although that message never gave the number. ADK supplied the earlier conversation as context. The first reply may ask for the missing duration.

![ADK Web showing two messages and the second turn's function call with lessons 4 and minutes_per_lesson 15.](images/adk-web-memory.png)

*Select the lightning bolt on the second turn. Under Function Calls, the 4 comes from the first message and the 15 comes from the second.*

Start another new session and send only the second message. Without the earlier count, the agent should ask for it. Inspect what it actually does: instructions guide model behavior, so a guessed value is something to fix and observe in later chapters.

## 🗂️ Know what “memory” means here

| Term | Meaning |
| --- | --- |
| Model context | Information supplied to one model request |
| Session history | Saved messages, tool calls, and results from one conversation |
| Session state | Named application values in `session.state`; code or instruction templates must use them to affect model context |
| Cross-session memory | Explicitly saved and retrieved information from other conversations |

Our agent uses session history. It does not save or retrieve cross-session memories. The Python runner's sessions disappear when its process exits; ADK Web has separate storage settings. Updating history or instructions does not retrain the model. [ADK sessions and memory](https://adk.dev/sessions/)

A separate planner and long-term memory are possible additions. They are not required for this small agent. Explore those architectures later through the [visual guide and academic reading list](references.md).

Next, change the agent's instructions and give its calculator a new capability.

---

[← Previous: setup](00-setup.md) · [Course overview](../README.md) · [Next: edit the agent and tools →](02-google-adk.md)
