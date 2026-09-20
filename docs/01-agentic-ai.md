# 1. Agent components: model, memory, planning, and tools

[← README](../README.md) · [Next: build with ADK →](02-google-adk.md)

An **LLM agent** is a program that uses a language model to choose actions toward a goal. It receives information, decides what to do, uses the capabilities you provide, and uses the results to decide what comes next. The model is one component of that program.

Our example helps someone plan their workshop study time. Start with the agent's components, then the Python code that connects them.

## The parts of an agent

![A goal and instructions guide an LLM; working memory supplies context; the runtime executes selected tools against the environment and feeds observations back. Cross-session memory is an optional extension.](images/agent-components.svg)

| Component | Purpose | In our workshop helper |
| --- | --- | --- |
| Goal and instructions | Define the task and guide behavior | Help plan study time; use the calculator for arithmetic |
| LLM | Interpret messages and propose the next action or reply | OpenAI, Gemini, or Claude, connected through LiteLLM |
| Working memory | Keep information needed for the current task | Conversation messages, tool calls, and their results |
| Planning and decisions | Work out useful steps and adjust after results | Look up a lesson, calculate time, ask for missing inputs, or answer |
| Tools | Provide operations the application can execute | `get_workshop_info` and `calculate_study_time` |
| Environment | Supply information and receive actions | Our local lesson catalog and Python calculator; other apps could connect databases or APIs |
| Runtime | Coordinate model calls, tools, and session updates | Google ADK |

This is a practical teaching map. The **CoALA** research framework organizes language agents around memory, actions, and decision making. It also allows some memory components to be absent. A separate planner and durable memory are design choices, not requirements for every agent. [Sumers et al., *Cognitive Architectures for Language Agents*, §4](https://arxiv.org/html/2309.02427v3)

For another visual introduction, read Maarten Grootendorst's [*A Visual Guide to LLM Agents*](https://newsletter.maartengrootendorst.com/p/a-visual-guide-to-llm-agents). It introduces memory, tools, and planning with illustrations. The diagram here maps those ideas to this repository; it is an original illustration.

## 1. Give the model a role and capabilities

Here is a shortened version of [`agents/tool_agent/agent.py`](../agents/tool_agent/agent.py):

```python
root_agent = Agent(
    name="tool_agent",
    model=create_model(),
    instruction="""
Help a beginner plan their workshop study time.
Use get_workshop_info for lesson details.
Use calculate_study_time for equally long lessons.
Ask for missing values before calculating.
""",
    tools=[get_workshop_info, calculate_study_time],
)
```

`model=` supplies the LLM connection. Our `create_model()` reads the provider choice from `.env` and returns ADK's `LiteLlm` adapter. `instruction=` gives the model its role and operating guidance. `tools=` registers the functions ADK may execute.

The user's message supplies the immediate goal, such as “Calculate four lessons at 15 minutes each.” Instructions and messages become model input; changing them does not retrain the model. Your Python functions still enforce valid inputs and perform the actual work.

## 2. Give the agent context and memory

**Context** is the information supplied to a particular model request. **Working memory** is the application's current task information, from which that context is assembled. A saved item helps a model only when the application makes it available in a request. CoALA explicitly separates working memory from the subset used to construct a prompt. [CoALA, §4.1](https://arxiv.org/html/2309.02427v3#S4.SS1)

ADK gives us three useful building blocks:

| Building block | What it holds | Workshop behavior |
| --- | --- | --- |
| Session history | Ordered events: messages, tool calls, and results | ADK uses relevant history when continuing the same conversation |
| Session state | Named application values, such as `{"minutes_per_lesson": 15}` | Available as `session.state`; our examples do not yet write custom state |
| Memory service | Information that can be saved and searched across conversations | Our agents do not save or retrieve cross-session memories |

These are ADK's API concepts; they do not map one-to-one to every research paper's memory categories. [ADK: session, state, and memory](https://adk.dev/sessions/)

Saving a value in `session.state` does not automatically add it to model context. Your code must use it, for example through an instruction template such as `Each lesson takes {minutes_per_lesson} minutes.` [ADK state in instructions](https://adk.dev/sessions/state/#accessing-session-state-in-agent-instructions)

Our [Python runner](../scripts/run_agent.py) creates a session, then passes its ID when sending a message:

```python
session = await runner.session_service.create_session(
    app_name=agent.name,
    user_id="developer",
)

async for event in runner.run_async(
    user_id=session.user_id,
    session_id=session.id,  # Reuse this ID for the next message.
    new_message=message,
):
    # Read the model and tool events; ADK executes the tools.
    ...
```

In ADK Web, send these as **two messages in the same session**:

```text
I have 4 lessons.
Use calculate_study_time for those lessons at 15 minutes each.
```

The second message relies on the first message's context. Start a new session, and that conversation history is separate. [Chapter 6](06-python-runner.md) shows the same interaction from Python.

`InMemoryRunner` stores its sessions in the Python process; they disappear when that process exits. ADK Web has its own session storage configuration. Neither retaining a chat nor creating a memory service automatically gives an agent searchable knowledge from other conversations.

**Long-term memory** adds explicit storage and retrieval. For example, an application could save a learner's study preference, retrieve it next week, and include it in the next request. *Generative Agents* demonstrates a richer design that records experiences, retrieves relevant memories, and uses reflection and planning. That paper studies simulated human behavior; it is an example architecture, not a guarantee of reliability in other tasks. [Park et al., §4](https://arxiv.org/html/2304.03442v2)

A database or file can store memories; a vector database is one option. **RAG** (retrieval-augmented generation) means retrieving information to help generate an answer. Its source might be course documents rather than remembered interactions. Our helper currently reads a small dictionary; it has no vector search or long-term memory pipeline. [ADK memory guide](https://adk.dev/sessions/memory/)

## 3. Choose actions, observe results, and continue

**Planning** means identifying useful steps toward the goal. In this example, the model can choose its next step on each call. We have not configured a separate planner or a stored task plan.

Consider “Look up MCP and calculate four lessons at 15 minutes each.” A possible execution is:

```text
Goal        → Look up a topic and calculate study time.
Action      → get_workshop_info(topic="mcp")
Observation → Lesson information returned by Python.
Action      → calculate_study_time(lessons=4, minutes_per_lesson=15)
Observation → total_minutes: 60, total_hours: 1.0
Response    → Explain the lesson and report the calculated time.
```

These calls are independent, so the model might request them in a different order or together. An **observation** is returned information, including an error. ADK supplies it to the model so the next decision can use it.

The **ReAct** paper studies interleaving reasoning, actions, and observations. Its lesson for developers is the feedback loop: results can change what the agent does next. Our ADK tool-calling loop uses that general pattern; it does not reproduce the paper's exact prompts or expose a model's internal reasoning. [Yao et al., *ReAct*, §2](https://arxiv.org/html/2210.03629v3)

![A model requests a tool, ADK executes it, and the result returns for the next decision.](images/agent-loop.svg)

The runtime continues until the model answers, requests clarification, or execution ends through a limit or error. A general question can be answered without tools. You inspect the observable calls and results in ADK events and Phoenix. [ADK event loop](https://adk.dev/runtime/event-loop/)

## 4. Connect actions to real code

Our tools work as ordinary Python functions. From the repository root, run this in a Python shell:

```python
from agents.tool_agent.tools import calculate_study_time

result = calculate_study_time(lessons=4, minutes_per_lesson=15)
print(result["total_minutes"])  # 60
```

When the agent requests this operation, the model produces a tool name and arguments. ADK finds the registered function, executes it, and sends back its result. The docstring and type annotations describe the function to the model; the checks inside [`tools.py`](../agents/tool_agent/tools.py) enforce positive whole numbers.

Tools can read information or change something in an environment. Our tools only look up sample data and calculate. A booking application could expose a function that writes to a booking database; then the Python function must enforce the application's booking rules.

## How the components become this project's architecture

![ADK connects model calls, Python or MCP tools, and trace export through the workshop stack.](images/architecture.svg)

| Technology | Component it implements or connects |
| --- | --- |
| Google ADK | Agent definition, execution loop, tools, and sessions |
| LiteLLM | The model connection across providers; its optional Proxy adds an HTTP gateway |
| MCP | A shared protocol for discovering and calling tools in another process |
| Arize Phoenix | Tracing: records of model and tool execution for developers to inspect |

Phoenix traces are not automatically agent memory. MCP connects tools; the model and ADK still choose and execute the steps. The next chapters open the source files for each connection.

For a task with known inputs and steps, ordinary Python or a fixed workflow may be enough. An agent becomes useful when the next action depends on the request and previous results. More model calls also add time and cost. This distinction follows Anthropic's engineering discussion of [workflows and agents](https://www.anthropic.com/engineering/building-effective-agents).

Our three selectable examples teach this progression: `hello_agent` introduces the model and instructions; `tool_agent` adds Python actions; `mcp_agent` connects those actions through MCP. They run independently. A **multi-agent system** adds coordination between agents, such as a researcher passing findings to a writer; that is a further architecture to explore after one agent's loop is clear.

Continue with [the ADK code walkthrough](02-google-adk.md). For the research behind these ideas, use the annotated [free reading list](references.md).
