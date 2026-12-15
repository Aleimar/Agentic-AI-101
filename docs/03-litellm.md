# 🔀 3. Change the model, keep your tools

**Goal:** run your edited calculator through a provider of your choice, then a shared LiteLLM gateway.

Continue with the break-time edit from chapter 2. Keep this request for each run:

```text ADK Web · tool_agent
Use calculate_study_time for 4 lessons at 15 minutes each,
with 5-minute breaks between lessons.
```

The tool should return **75 minutes**, whichever model requests it.

Using the [local MLX setup](00-setup.md#local-chat-on-apple-silicon)? Keep that server running. You can [try the local gateway route](#use-a-local-model-with-the-proxy) or keep the direct local connection and [continue to Phoenix](04-phoenix.md).

## 1. Switch the model

Edit `.env`. Choose one provider and fill its key; keep one active `MODEL` line:

| Provider | `MODEL` | Key |
| --- | --- | --- |
| [OpenAI GPT-6.1 Terra](https://developers.openai.com/api/docs/models/gpt-6.1-terra) | `openai/gpt-6.1-terra` | `OPENAI_API_KEY` |
| [Google Gemini 4 Hydrogen](https://aistudio.google.com/docs/models/gemini-4-hydrogen) | `gemini/gemini-4-hydrogen` | `GEMINI_API_KEY` |
| [Anthropic Claude Sonnet 5](https://platform.claude.com/docs/en/models/sonnet-5/overview) | `anthropic/claude-sonnet-5` | `ANTHROPIC_API_KEY` |

Keep `LITELLM_API_BASE` and `LITELLM_API_KEY` blank for direct access. Restart ADK, select **tool_agent**, and send the request above. If you have another vendor's key, switch and repeat. With one key, continue to the gateway using that provider.

Compare the tool arguments and final wording. The [ADK LiteLLM adapter](https://adk.dev/agents/models/litellm/) lets the agent use different provider APIs. For example, LiteLLM routes Terra tool calls through OpenAI’s Responses API. Your Python calculator stays the same.

Each provider needs its own API access and quota. If a model is unavailable in your project, pick a tool-capable model you can access. Keep the provider prefix in `MODEL`. If you use the gateway below, update the corresponding route in `gateway/config.yaml` too.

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
    model: gemini/gemini-4-hydrogen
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

Restart ADK. Send the same 75-minute request. Watch the gateway terminal receive the model request and ADK display the tool result. With a hosted provider, [continue to step 4](#4-give-your-route-a-new-name).

### Use a local model with the proxy

For the optional MLX setup, add this route under `model_list` in `gateway/config.yaml`. Match the indentation of the existing routes and leave them in place.

```yaml
  - model_name: workshop-local
    litellm_params:
      model: openai/Qwen/Qwen2.5-1.5B-Instruct
      api_base: http://127.0.0.1:8080/v1
      api_key: os.environ/LOCAL_MODEL_KEY
```

Use these four lines in `.env`. Both keys here are local examples. In another terminal with the workshop environment active, start the gateway with `python scripts/start_gateway.py`. Restart ADK and send the calculator prompt. ADK now calls the proxy on port 4000, which forwards to MLX on 8080.

```dotenv
MODEL=openai/workshop-local
LOCAL_MODEL_KEY=local-only
LITELLM_API_BASE=http://127.0.0.1:4000/v1
LITELLM_API_KEY=local-workshop-key
```

## 4. Give your route a new name

In `gateway/config.yaml`, rename only the `model_name` of your active route to `study-assistant`. Keep its provider settings. Then update `.env`:

```dotenv
MODEL=openai/study-assistant
```

Restart **both the gateway and ADK**. In another terminal, list the routes using the sample local password:

```bash
curl -H "Authorization: Bearer local-workshop-key" http://127.0.0.1:4000/v1/models
```

Use your own local password if you changed it. Expect `study-assistant` in the response. This lists routes without making a model request. Send the calculator prompt again: your new alias should still reach the same tool and return **75**.

To check the alias, open the newest trace in Phoenix, select a `generate_content` span, and search **Attributes** for `model`. The next chapter walks through the trace view.

![Phoenix trace with two generate_content calls using openai/study-assistant and the calculator between them.](images/phoenix-gateway.png)

*The request model shows the gateway alias. The route configuration tells you which model actually answered.*

Keep the gateway running for the next chapters if using it. To return to direct hosted access, restore your provider's `MODEL`, clear the two `LITELLM_*` settings, restart ADK, and stop the gateway. For direct local access, restore the [local chat settings](00-setup.md#local-chat-on-apple-silicon), remove `LOCAL_MODEL_KEY`, restart ADK, and stop the gateway.

Next, inspect the model and tool execution in Phoenix.

---

[← Previous: agent and tools](02-google-adk.md) · [Course overview](../README.md) · [Next: inspect traces →](04-phoenix.md)
