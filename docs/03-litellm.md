# 🔀 3. Change the model, keep your tools

**Goal:** run your edited calculator through a provider of your choice, then a shared LiteLLM gateway.

Continue with the break-time edit from chapter 2. Keep this request for each run:

```text
Use calculate_study_time for 4 lessons at 15 minutes each,
with 5-minute breaks between lessons.
```

The tool should return **75 minutes**, whichever model requests it.

## 1. Switch the model

Edit `.env`. Choose one provider and fill its key; keep one active `MODEL` line:

| Provider | `MODEL` | Key |
| --- | --- | --- |
| OpenAI | `openai/gpt-5.4-mini` | `OPENAI_API_KEY` |
| Google Gemini | `gemini/gemini-3.8-flash` | `GEMINI_API_KEY` |
| Anthropic Claude | `anthropic/claude-sonnet-5` | `ANTHROPIC_API_KEY` |

Keep `LITELLM_API_BASE` and `LITELLM_API_KEY` blank for direct access. Restart ADK, select **tool_agent**, and send the request above. If you have another vendor's key, switch and repeat. With one key, continue to the gateway using that provider.

Compare the tool arguments and final wording. LiteLLM translates provider interfaces; model behavior can differ. The Python calculation stays the same. [ADK LiteLLM adapter](https://adk.dev/agents/models/litellm/)

Model references: [OpenAI](https://developers.openai.com/api/docs/models/gpt-5.4-mini), [Gemini](https://ai.google.dev/gemini-api/docs/models), [Claude](https://platform.claude.com/docs/en/models/overview). Each provider needs its own API access and quota.

## 🔎 2. Find the connection in Python

Open [`agents/workshop_runtime.py`](../agents/workshop_runtime.py). All three agents use its `create_model()` function. These are its two return paths:

```python
# Direct provider connection:
return LiteLlm(model=model)

# Connection through a gateway:
return LiteLlm(model=model, api_base=api_base, api_key=api_key)
```

The helper loads `.env`, reads `MODEL`, and chooses the gateway path when `LITELLM_API_BASE` is set. Your agent definition and tools do not need a provider-specific rewrite.

## 🔌 3. Put LiteLLM Proxy between ADK and the provider

```mermaid
flowchart LR
    ADK[ADK + LiteLlm] --> Gateway[LiteLLM Proxy :4000]
    Gateway --> OpenAI[OpenAI]
    Gateway --> Gemini[Gemini]
    Gateway --> Claude[Claude]
```

The proxy accepts a **model alias** and routes it to a provider. Open [`gateway/config.yaml`](../gateway/config.yaml). For example:

```yaml
- model_name: workshop-gemini
  litellm_params:
    model: gemini/gemini-3.8-flash
    api_key: os.environ/GEMINI_API_KEY
```

`model_name` is the name your app requests. `litellm_params.model` is the actual model. The key is an environment reference. The file also includes OpenAI and Claude routes; our launcher enables only routes with configured provider keys. [LiteLLM Proxy configuration](https://docs.litellm.ai/docs/proxy/quick_start)

Edit these settings in `.env`, choosing the alias for your available key:

```dotenv
MODEL=openai/workshop-gemini
LITELLM_API_BASE=http://127.0.0.1:4000/v1
LITELLM_API_KEY=local-workshop-key
```

Use `openai/workshop-openai` for OpenAI or `openai/workshop-claude` for Claude. Keep the real provider key filled too.

Here `openai/` selects the gateway's OpenAI-compatible request format. The Gemini route still calls Google. `LITELLM_API_KEY` is the local gateway password, separate from your provider key.

In a **third terminal**, from the repository root:

```bash
source .venv/bin/activate
python scripts/start_gateway.py
```

Restart ADK. Send the same 75-minute request. Watch the gateway terminal receive the model request and ADK display the tool result.

## ✏️ 4. Give your route a new name

In `gateway/config.yaml`, rename only the `model_name` of your active route to `study-assistant`. Keep its provider settings. Then update `.env`:

```dotenv
MODEL=openai/study-assistant
```

Restart **both the gateway and ADK**. In another terminal, list the routes using the sample local password:

```bash
curl -H "Authorization: Bearer local-workshop-key" http://127.0.0.1:4000/v1/models
```

Use your own local password if you changed it. Expect `study-assistant` in the response. This lists routes without making a model request. Send the calculator prompt again: your new alias should still reach the same tool and return **75**.

Keep the gateway running for the next chapters if using it. To return to direct access, restore your provider's `MODEL`, clear the two `LITELLM_*` settings, restart ADK, and stop the gateway.

Next, inspect the model and tool execution in Phoenix.

---

[← Previous: agent and tools](02-google-adk.md) · [Course overview](../README.md) · [Next: inspect traces →](04-phoenix.md)
