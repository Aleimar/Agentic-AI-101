# 📚 Free reading: the ideas behind the code

All the material below is free to read. Start with the visual guide, then follow the paper that matches the component you want to understand. You can read the suggested sections without working through every equation.

## 🗺️ Visual and engineering explanations

**[A Visual Guide to LLM Agents — Maarten Grootendorst (2025)](https://newsletter.maartengrootendorst.com/p/a-visual-guide-to-llm-agents)** introduces the relationship between an LLM, memory, tools, and planning through illustrations. Start with the opening architecture and memory sections. This is an educational article, useful before the academic papers below.

**[Building effective agents — Anthropic (2024)](https://www.anthropic.com/engineering/building-effective-agents)** explains when to use fixed workflows and when to let a model choose the next action. Start with “What are agents?” and “Building block: The augmented LLM.” This is an engineering article based on implementation experience.

## 📄 Three academic foundations

**[Cognitive Architectures for Language Agents — Sumers et al., TMLR 2024](https://arxiv.org/html/2309.02427v3)** provides a framework for connecting memory, actions, and decision making. Start with Figure 4, §4.1 on memory, and §4.6 on decision making. The original preprint appeared in 2023.

**[ReAct: Synergizing Reasoning and Acting in Language Models — Yao et al., ICLR 2023](https://arxiv.org/html/2210.03629v3)** explains how reasoning, actions, and observations can work together. Start with Figure 1 and §2. Relate its feedback loop to our model calls and tool results; our workshop does not reproduce its prompting method.

**[Generative Agents: Interactive Simulacra of Human Behavior — Park et al., UIST 2023](https://arxiv.org/html/2304.03442v2)** demonstrates memory retrieval, reflection, and planning in a simulated town. Start with Figure 5 and §4.1–4.3. This is a concrete example of a richer agent architecture; our workshop has no equivalent long-term memory system.

These papers explain particular frameworks and experiments. Use them to understand design choices, and read their results in the context of the tasks they studied.

## 🔗 Official documentation beside the source code

| Technology | Where to start | Connect it to this repository |
| --- | --- | --- |
| Google ADK | [Session, state, and memory](https://adk.dev/sessions/), then the [event loop](https://adk.dev/runtime/event-loop/) | Follow how [`run_agent.py`](../scripts/run_agent.py) creates a session and receives events. |
| LiteLLM | [Getting started](https://docs.litellm.ai/): compare the Python SDK and Proxy Server | Read [`workshop_runtime.py`](../agents/workshop_runtime.py), then the optional [`gateway/config.yaml`](../gateway/config.yaml). |
| Arize Phoenix | [Tracing tutorial](https://arize.com/docs/phoenix/tracing/tutorial): start with “Your First Traces” | Follow the export setup in [`workshop_tracing.py`](../agents/workshop_tracing.py) and inspect model and tool spans using [chapter 4](04-phoenix.md). |
| MCP | [Architecture overview](https://modelcontextprotocol.io/docs/learn/architecture): start with participants, then tool discovery and execution | Compare the client in [`mcp_agent/agent.py`](../agents/mcp_agent/agent.py) with [`mcp_server/server.py`](../mcp_server/server.py). |

Use this repository's setup instructions and existing `requirements.txt` for the workshop. The linked documentation also covers capabilities beyond our examples.

---

[← Previous: your Python application](06-python-runner.md) · [Course overview](../README.md) · [Revisit agent components →](01-agentic-ai.md)
