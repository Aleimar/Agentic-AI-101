# Agentic AI 101

**Build a workshop assistant. Change its code. See what happens.**

For developers who know basic Python and are new to agents. You will build on a working starter project using **Google ADK**, **LiteLLM**, **Arize Phoenix**, and **MCP**.

Start with this request:

> Calculate 4 lessons at 15 minutes each.

Your Python tool returns **60 minutes**. Then you add five-minute breaks between lessons. The result becomes **75 minutes**. Follow that same change through the agent, a different model provider, a trace, and MCP Inspector.

## What you are building

![An LLM uses instructions, memory, and tools in an agent loop coordinated by ADK.](docs/images/agent-components.svg)

ADK runs the agent and its tools. LiteLLM connects your chosen model and can route requests through a shared gateway. Phoenix shows the execution. MCP makes your Python tools available to other clients; Inspector lets you call them directly.

## Follow the build

The files are a working **starting point**. Make the edits as you go; later chapters use your changes. Each chapter ends with the next step.

| Step | You change or run | What you see |
| --- | --- | --- |
| [0. Get running](docs/00-setup.md) | `.env`, Phoenix, ADK Web | Your first reply and a 60-minute tool result |
| [1. Understand the agent](docs/01-agentic-ai.md) | Two messages in one session | The next tool call uses earlier conversation context |
| [2. Change the agent and tools](docs/02-google-adk.md) | Instructions and the calculator function | A different reply style and a 75-minute result |
| [3. Connect models and a gateway](docs/03-litellm.md) | Provider settings and a gateway alias | The same Python calculation through another model route |
| [4. See what ran in Phoenix](docs/04-phoenix.md) | A temporary delay in your tool | Arguments, results, and the slower tool span |
| [5. Explore MCP with Inspector](docs/05-mcp.md) | Tool arguments and lesson data | The same server responding to Inspector and ADK |
| [6. Run your complete application](docs/06-python-runner.md) | The Python runner's event display | A conversation, MCP calls, and traces together |

You need the supplied Python requirements and **one** provider API key: OpenAI, Gemini, or Claude. Switching vendors needs the other vendor's key. Model requests can cost money. MCP Inspector has separate Node prerequisites, explained when you reach that step.

The three agents are stages of the same example: `hello_agent` → `tool_agent` → `mcp_agent`. Select one at a time in ADK Web.

**[Start here: set up and run your first request →](docs/00-setup.md)**

[Something failed?](docs/troubleshooting.md) · [Free articles and academic papers](docs/references.md)
