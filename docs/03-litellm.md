# 3. Connect providers through LiteLLM

[← ADK](02-google-adk.md) · [Next: Phoenix →](04-phoenix.md)

LiteLLM gives ADK one model interface for different vendors. We use it in two forms: a Python adapter inside our agent, and an optional HTTP gateway that several applications can share.

## 1. Select a provider in code

ADK's `LiteLlm` class wraps the LiteLLM library:

```python
from google.adk.models.lite_llm import LiteLlm

# Choose one of these model configurations.
openai_model = LiteLlm(model="openai/gpt-5.4-mini")
gemini_model = LiteLlm(model="gemini/gemini-3.8-flash")
claude_model = LiteLlm(model="anthropic/claude-sonnet-5")
```

Pass the selected object to `Agent(model=...)`. The prefix tells LiteLLM which provider to call. Creating these objects configures the connections; inference happens when the agent sends a request.

```mermaid
flowchart LR
    Agent[ADK agent] --> Adapter[LiteLlm adapter]
    Adapter --> OpenAI[OpenAI]
    Adapter --> Gemini[Google Gemini]
    Adapter --> Claude[Anthropic Claude]
```

Only the configured route is called. LiteLLM translates request and response formats, including tool calls. It does not make every model choose identical tools or produce identical answers. [ADK LiteLLM integration](https://adk.dev/agents/models/litellm/)

ADK may print a `GEMINI_VIA_LITELLM` advisory suggesting its native Gemini adapter. This workshop deliberately uses LiteLLM for the common provider interface; the advisory is not a connection failure.

## 2. Move that choice into `.env`

The repository reads `MODEL` instead of hardcoding a vendor in every agent. Use **one** of these configurations; keep unused keys blank.

**OpenAI:**

```dotenv
MODEL=openai/gpt-5.4-mini
OPENAI_API_KEY=your-api-key-here
```

**Google Gemini:**

```dotenv
MODEL=gemini/gemini-3.8-flash
GEMINI_API_KEY=your-api-key-here
```

**Anthropic Claude:**

```dotenv
MODEL=anthropic/claude-sonnet-5
ANTHROPIC_API_KEY=your-api-key-here
```

All three choices appear in [`.env.example`](../.env.example). You need only the selected vendor's key. For direct access, keep `LITELLM_API_BASE` and `LITELLM_API_KEY` blank. After changing `.env`, restart ADK and use the same agent and prompt.

The model IDs above are documented examples checked on September 20, 2026: [OpenAI GPT-5.4 mini](https://developers.openai.com/api/docs/models/gpt-5.4-mini), [Gemini models](https://ai.google.dev/gemini-api/docs/models), and [Claude models](https://platform.claude.com/docs/en/models/overview). Account access and quota are separate from model configuration. LiteLLM documents the [Gemini key](https://docs.litellm.ai/docs/providers/gemini) and [Anthropic key](https://docs.litellm.ai/docs/providers/anthropic) conventions.

## 3. Read the shared model factory

[`agents/workshop_runtime.py`](../agents/workshop_runtime.py) first loads the root `.env`:

```python
PROJECT_ROOT = Path(__file__).resolve().parents[1]
load_dotenv(PROJECT_ROOT / ".env", override=False)
```

The absolute path makes loading independent of the shell's current folder. `override=False` preserves values already exported in the terminal. The file is loaded before importing clients that read environment variables.

The model factory has two routes:

```python
def create_model() -> LiteLlm:
    model = os.getenv("MODEL", "openai/gpt-5.4-mini").strip()
    provider, separator, model_name = model.partition("/")
    if not separator or not provider.strip() or not model_name.strip():
        raise ValueError("Set MODEL to provider/model-name in .env; see .env.example.")

    api_base = os.getenv("LITELLM_API_BASE", "").strip()
    if api_base:
        api_key = os.getenv("LITELLM_API_KEY", "").strip()
        if not api_key:
            raise ValueError("The gateway needs LITELLM_API_KEY in .env.")
        return LiteLlm(model=model, api_base=api_base, api_key=api_key)

    return LiteLlm(model=model)
```

With no `api_base`, LiteLLM selects the provider endpoint and reads its matching key. With `api_base`, the request goes to the specified server using the gateway credential. Every included agent calls `create_model()`, so provider changes stay in configuration.

## 4. Add a shared AI gateway

LiteLLM Proxy is a separate server. Applications call it with a model alias; the proxy maps that alias to a provider and credential.

```mermaid
flowchart LR
    ADK[ADK + LiteLlm] --> Proxy[LiteLLM Proxy :4000]
    Proxy -->|workshop-openai| OpenAI[OpenAI]
    Proxy -->|workshop-gemini| Gemini[Google Gemini]
    Proxy -->|workshop-claude| Claude[Anthropic Claude]
```

[`gateway/config.yaml`](../gateway/config.yaml) declares the three routes:

```yaml
model_list:
  - model_name: workshop-openai
    litellm_params:
      model: openai/gpt-5.4-mini
      api_key: os.environ/OPENAI_API_KEY

  - model_name: workshop-gemini
    litellm_params:
      model: gemini/gemini-3.8-flash
      api_key: os.environ/GEMINI_API_KEY

  - model_name: workshop-claude
    litellm_params:
      model: anthropic/claude-sonnet-5
      api_key: os.environ/ANTHROPIC_API_KEY

general_settings:
  master_key: os.environ/LITELLM_API_KEY
```

`model_name` is the name applications request. `litellm_params.model` selects the actual provider model. `os.environ/GEMINI_API_KEY` is a reference to an environment variable; the real key stays out of YAML.

The launcher reads this config and enables only routes whose keys are present:

```python
enabled_routes = []
for route in config["model_list"]:
    key_name = route["litellm_params"]["api_key"].removeprefix("os.environ/")
    if environment.get(key_name, "").strip():
        enabled_routes.append(route)
config["model_list"] = enabled_routes
```

A developer with only `GEMINI_API_KEY` gets the Gemini route. Adding an Anthropic key enables the Claude route too. The launcher writes this filtered configuration to a temporary file containing environment references, then starts the installed proxy CLI. It removes the temporary file when the proxy exits. See [`scripts/start_gateway.py`](../scripts/start_gateway.py).

## 5. Route the agent through the gateway

For a Gemini-backed gateway, keep `GEMINI_API_KEY` filled and set:

```dotenv
MODEL=openai/workshop-gemini
LITELLM_API_BASE=http://127.0.0.1:4000/v1
LITELLM_API_KEY=local-workshop-key
```

Here `openai/` selects the proxy's **OpenAI-compatible HTTP format**. The destination is the local proxy, and `workshop-gemini` maps to Google. It does not require an OpenAI account.

Use `openai/workshop-openai` or `openai/workshop-claude` for the other configured routes. `LITELLM_API_KEY` is a local gateway password, separate from the provider keys.

Open a third terminal in the repository root:

```bash
source .venv/bin/activate
python scripts/start_gateway.py
```

The launcher prints its enabled aliases and serves on `127.0.0.1:4000`. You can inspect the routes without calling a model:

```bash
curl -H "Authorization: Bearer local-workshop-key" http://127.0.0.1:4000/v1/models
```

If you changed the local password, use that value in the header. Restart ADK, select `tool_agent`, and send the same calculator request. The gateway terminal should record the model request; ADK still executes the Python tool.

To return to direct access, restore your provider's original `MODEL`, clear `LITELLM_API_BASE` and `LITELLM_API_KEY`, and restart ADK. Stop the proxy with Ctrl+C.

A shared gateway centralizes provider credentials and model routes. LiteLLM also supports controls such as budgets and routing policies, but those require configuration beyond this example. [LiteLLM Proxy documentation](https://docs.litellm.ai/docs/proxy/quick_start)
