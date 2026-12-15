# 🤖 Agentic AI 101

Turn a Python chatbot into a study planner that remembers earlier messages and calls tools. Follow each step in a trace.

**[Open the interactive workshop](https://aleimar.github.io/Agentic-AI-101/)** · [Setup on GitHub](docs/00-setup.md) · [Screenshots](docs/images/README.md) · [Troubleshooting](docs/troubleshooting.md)

To read the workshop as a website after cloning, open `docs/index.html` in your browser. Run the Python commands in your own terminal.

## 🎯 What you are building

[Pause or step through this example](https://aleimar.github.io/Agentic-AI-101/#what-youll-build) to see how a question becomes a Python tool call.

![A student asks how long four 15-minute lessons take. The model requests calculate_study_time(4, 15), ADK runs Python, and the model uses the result to answer 60 minutes.](docs/images/agent-components.gif)

Google’s Agent Development Kit (ADK) runs your agent and its tools. LiteLLM connects your chosen model and can route requests through a shared gateway. Phoenix shows you which steps ran and how long they took. Model Context Protocol (MCP) lets other applications discover and call your Python tools. You’ll try it with MCP Inspector.

## 🧭 Follow the build

The files are a working **starting point**. Make the edits as you go. Later chapters use your changes.

| Step | You change or run | What you see |
| --- | --- | --- |
| [🚀 0. Set up your first agent](docs/00-setup.md) | `.env`, Phoenix, ADK Web | Get your first reply and a 60-minute tool result. |
| [🧠 1. Understand the agent loop](docs/01-agentic-ai.md) | Two messages in one session | See how an earlier message shapes the next tool call. |
| [🛠️ 2. Customize your agent and tools](docs/02-google-adk.md) | Instructions and the calculator function | Add breaks to the study plan and verify the new 75-minute total. |
| [🔀 3. Connect models with LiteLLM](docs/03-litellm.md) | Provider settings and a gateway alias | Route requests through a gateway while keeping the same Python tools. |
| [🔎 4. Trace a request in Phoenix](docs/04-phoenix.md) | A temporary delay in your tool | Inspect arguments and results, then find a one-second delay. |
| [🔌 5. Share tools with MCP](docs/05-mcp.md) | Tool arguments and lesson data | Call the same tools from MCP Inspector and ADK. |
| [🏁 6. Run the complete application](docs/06-python-runner.md) | The Python runner's event display | Follow a conversation, MCP calls, and traces from a Python script. |

You’ll need basic Python and the supplied requirements. For chat, use **one** provider key from OpenAI, Gemini, or Claude. Model requests can cost money. You can also [run a local model on Apple silicon](docs/00-setup.md#local-chat-on-apple-silicon) or try the Python tools and MCP without any model. MCP Inspector needs Node.js in chapter 5.

Follow one example through three stages, from `hello_agent` to `tool_agent` to `mcp_agent`. Select one at a time in ADK Web.

[📚 Free articles and academic papers](docs/references.md)

<details>
<summary>Maintaining the workshop</summary>

Follow the [capture guide](docs/images/README.md) to refresh the ten screenshots. Run `python scripts/build_site.py` after editing the lessons. See [publishing the guide](PUBLISHING.md) for local preview and GitHub Pages setup.

</details>

Built with GPT-6 Astra.
