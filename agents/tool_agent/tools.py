"""Small workshop tools. These functions do not need an LLM or API key."""


WORKSHOP_TOPICS = {
    "adk": {
        "title": "Build your first agent with Google ADK",
        "summary": "Give an agent instructions, a model, and Python tools.",
        "estimated_minutes": 20,
    },
    "litellm": {
        "title": "Connect models through LiteLLM",
        "summary": "Use one model interface and try an optional local AI gateway.",
        "estimated_minutes": 15,
    },
    "phoenix": {
        "title": "Follow a request with Arize Phoenix",
        "summary": "Inspect model calls, tool calls, timing, and errors in a trace.",
        "estimated_minutes": 15,
    },
    "mcp": {
        "title": "Connect tools through MCP",
        "summary": "Let ADK discover and call tools from a separate local server.",
        "estimated_minutes": 20,
    },
}


def get_workshop_info(topic: str) -> dict:
    """Look up one topic in this workshop's local lesson catalog.

    Args:
        topic: Topic to look up: adk, litellm, phoenix, or mcp.

    Returns:
        The lesson title, summary, and estimated minutes, or an error with
        the available topics. Estimates are sample workshop data.
    """
    if not isinstance(topic, str):
        return {"status": "error", "message": "Please provide a topic as text."}

    topic = topic.strip().lower()
    if topic not in WORKSHOP_TOPICS:
        return {
            "status": "error",
            "message": "That topic is not in this workshop's catalog.",
            "available_topics": list(WORKSHOP_TOPICS),
        }

    return {"status": "success", "topic": topic, **WORKSHOP_TOPICS[topic]}


def calculate_study_time(lessons: int, minutes_per_lesson: int) -> dict:
    """Calculate study time when every lesson takes the same number of minutes.

    Args:
        lessons: Number of lessons, as a positive whole number.
        minutes_per_lesson: Minutes for each lesson, as a positive whole number.

    Returns:
        Total minutes and total hours, or a clear error for invalid inputs.
        This estimate excludes breaks.
    """
    # Type hints describe inputs, but plain Python does not enforce them.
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
