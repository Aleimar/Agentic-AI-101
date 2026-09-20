"""Start here: instructions + a model = our first ADK assistant."""

from google.adk.agents import Agent

from workshop_runtime import create_model, setup_tracing


setup_tracing()

root_agent = Agent(
    name="hello_agent",
    model=create_model(),
    description="Explains agentic AI to developers attending their first workshop.",
    instruction="""
You are a friendly helper for an Agentic AI 101 developer workshop.
Assume the learner understands basic Python but is new to AI agents.
Use simple English, short explanations, and one concrete programming example.
Define unfamiliar terms before using them.
You have no tools. Do not claim to read files, run code, access the workshop
catalog, browse the internet, or check current facts. If someone asks for
the workshop's exact lesson details, explain that tool_agent can look them up.
When unsure, say so. Changing your instructions does not train the model.
""",
)
