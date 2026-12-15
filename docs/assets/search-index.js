window.workshopSearch = [
 [
  "Set up your first agent",
  "Get your first response",
  "00-setup.html",
  "  Goal:  run the starter agent, then watch it call a Python calculator. Run commands in a terminal on your computer. After cloning, work from the repository root. The supplied environment was verified on  Python 3.14 / macOS ."
 ],
 [
  "Set up your first agent",
  "1. Activate your environment",
  "00-setup.html#step-1-activate-your-environment",
  " 1. Activate your environment Already have this repository and its environment? Only activate it: bash source .venv/bin/activate\n For a fresh checkout: bash git clone https://github.com/Aleimar/Agentic-AI-101.git\ncd Agentic-AI-101\npython3.14 -m venv .venv\nsource .venv/bin/activate\npython -m pip install -r requirements.txt\n Use the supplied requirements. The pinned  uvloop  package  does not support native Windows ; Windows learners need Python and the environment inside Linux/WSL. This exact requirements file has not been verified on Linux/WSL."
 ],
 [
  "Set up your first agent",
  "2. Connect one model",
  "00-setup.html#step-2-connect-one-model",
  " 2. Connect one model Copy the template  once . If  .env  exists, edit it instead. bash cp .env.example .env\n For hosted chat, keep one active  MODEL  line and fill its matching key. You only need one provider. Requests may incur charges. On an Apple silicon Mac, you can also  run chat locally . Provider MODEL API key variable OpenAI GPT-6.1 Terra openai/gpt-6.1-terra OPENAI_API_KEY Google Gemini 4 Hydrogen gemini/gemini-4-hydrogen GEMINI_API_KEY Anthropic Claude Sonnet 5 anthropic/claude-sonnet-5 ANTHROPIC_API_KEY The template selects Terra. To use Hydrogen instead, replace the active  MODEL  line and fill in your Google AI Studio key. dotenv MODEL=gemini/gemini-4-hydrogen\nGEMINI_API_KEY=your-api-key-here\n Unused provider keys can stay blank. Leave  LITELLM_API_BASE  and  LITELLM_API_KEY  blank until the gateway chapter. Keep the template's tracing settings. Our runtime loads  .env ; Git ignores it. Restart ADK after changing it.  Provider references bash python scripts/check_setup.py\n Fix any  FIX  lines. This checks configuration and installed packages without contacting your provider. If you have a working key,  open the two terminals .  Working without a model?  Run  python scripts/check_setup.py --offline , then try the  calculator edit  and  MCP Inspector . Both run without chat or a key."
 ],
 [
  "Set up your first agent",
  "Local chat on Apple silicon",
  "00-setup.html#local-chat-on-apple-silicon",
  " Local chat on Apple silicon This optional route uses the same model as the screenshots. With  uv  installed, run this in a separate terminal. The first run downloads  MLX LM  and about 3 GB of  model weights . Keep the server running locally during chat. bash uvx --python 3.12 --from mlx-lm==0.32.2 mlx_lm.server \\\n  --model Qwen/Qwen2.5-1.5B-Instruct --host 127.0.0.1 --port 8080 \\\n  --allowed-origins http://127.0.0.1:8080\n In  .env , use these settings in place of the hosted model and blank gateway fields. Keep the tracing settings. The  openai/  prefix specifies the request format. The placeholder key satisfies the workshop's connection check. Leave the provider keys blank. dotenv MODEL=openai/Qwen/Qwen2.5-1.5B-Instruct\nLITELLM_API_BASE=http://127.0.0.1:8080/v1\nLITELLM_API_KEY=local-only\n Run  python scripts/check_setup.py  in your activated workshop terminal. Small models sometimes guess missing details. Check the tool events in every exercise. Stop the model server with  Ctrl+C  when you finish."
 ],
 [
  "Set up your first agent",
  "3. Open two terminals",
  "00-setup.html#step-3-open-two-terminals",
  " 3. Open two terminals Activate the same environment in  both terminals , from the repository root.  Terminal 1 — Phoenix:  bash source .venv/bin/activate\nphoenix serve\n Open  http://localhost:6006 .  Terminal 2 — ADK:  bash source .venv/bin/activate\nadk web agents --port 8000\n Open  http://localhost:8000 . Leave both terminals running."
 ],
 [
  "Set up your first agent",
  "4. Send a message, then run a tool",
  "00-setup.html#step-4-send-a-message-then-run-a-tool",
  " 4. Send a message, then run a tool Select  hello_agent , start a session, and send: text ADK Web · hello_agent Explain a Python function tool in two sentences.\n Now select  tool_agent , start a session, and send: text ADK Web · tool_agent Use calculate_study_time for 4 lessons at 15 minutes each.\n In  Events , select the lightning bolt to inspect the call, then the check mark for the response. In the  Info  panel, use the  ⓘ  icon to see the fields. Expect  lessons: 4 ,  minutes_per_lesson: 15 , and a result containing  total_minutes: 60 . The reply's wording can vary. In Phoenix, refresh after a few seconds. The  agentic-ai-101  project appears after the first trace export. You will inspect its contents in chapter 4.  You have a running agent with a real tool.  To restart after an edit, press  Ctrl+C  in the ADK terminal, run the same command, and start a fresh session. Stop Phoenix with Ctrl+C when finished.  Troubleshooting Next, trace the connection between the model, memory, and your code."
 ],
 [
  "Understand the agent loop",
  "Understand the agent you just ran",
  "01-agentic-ai.html",
  "  Goal:  connect the agent's components to the 60-minute calculation, then see conversation memory at work. An  LLM agent  uses a large language model to choose actions toward a goal. Your application provides the instructions, context, tools, and execution loop. Research such as  CoALA  organizes these systems around memory, actions, and decision making."
 ],
 [
  "Understand the agent loop",
  "Find the components in code",
  "01-agentic-ai.html#find-the-components-in-code",
  " Find the components in code Open  agents/tool_agent/agent.py . Its main configuration is: python root_agent = Agent(\n    name=\"tool_agent\",\n    model=create_model(),\n    instruction=\"...\",  # The file contains the full instructions.\n    tools=[get_workshop_info, calculate_study_time],\n)\n Component What it does here Goal and instructions Your message asks for a calculation;  instruction  guides tool use LLM create_model()  connects a model through LiteLLM; it interprets the request and proposes arguments Working memory Conversation messages and tool results supply context for the current task Planning The model chooses its next step: call a tool, ask for missing values, or answer Tools and environment Python functions read our lesson catalog and calculate time Runtime ADK sends model requests, executes registered tools, and updates the session For the calculator request, the model proposes  calculate_study_time(4, 15) . ADK executes it. Python returns  60 , and the model uses that result in its reply. The result feeds the next decision. This feedback pattern relates to  ReAct , which studies reasoning, actions, and observations. Our example uses ADK's tool loop; it has no separately configured planner."
 ],
 [
  "Understand the agent loop",
  "Try memory in the browser",
  "01-agentic-ai.html#try-memory-in-the-browser",
  " Try memory in the browser In  tool_agent , start a new session. Send these as two separate messages: text First message I have 4 lessons.\n text Second message Use calculate_study_time for those lessons at 15 minutes each.\n Inspect the second message's tool call. It should contain  lessons: 4 , although that message never gave the number. ADK supplied the earlier conversation as context. The first reply may ask for the missing duration. Start another new session and send only the second message. Without the earlier count, the agent should ask for it. Inspect what it actually does: instructions guide model behavior, so a guessed value is something to fix and observe in later chapters."
 ],
 [
  "Understand the agent loop",
  "Know what “memory” means here",
  "01-agentic-ai.html#know-what-memory-means-here",
  " Know what “memory” means here Term Meaning Model context Information supplied to one model request Session history Saved messages, tool calls, and results from one conversation Session state Named application values in  session.state ; code or instruction templates must use them to affect model context Cross-session memory Explicitly saved and retrieved information from other conversations Our agent uses session history. It does not save or retrieve cross-session memories. The Python runner's sessions disappear when its process exits; ADK Web has separate storage settings. Updating history or instructions does not retrain the model.  ADK sessions and memory A separate planner and long-term memory are possible additions. They are not required for this small agent. Explore those architectures later through the  visual guide and academic reading list . Next, change the agent's instructions and give its calculator a new capability."
 ],
 [
  "Customize your agent and tools",
  "Give your agent a useful tool",
  "02-google-adk.html",
  " Edit the workshop assistant so it can include breaks in a study plan, then watch ADK call your updated Python function."
 ],
 [
  "Customize your agent and tools",
  "Start with the working agent",
  "02-google-adk.html#start-with-the-working-agent",
  " Start with the working agent This repository gives you working code to change. Complete  setup , keep Phoenix and ADK Web running, and run commands from the repository root with your virtual environment active. Open  agents/tool_agent/agent.py . These are the parts you will work with: python root_agent = Agent(\n    name=\"tool_agent\",\n    model=create_model(),\n    description=\"Looks up workshop lessons and calculates study time using tools.\",\n    instruction=\"...\",  # Keep the existing instructions for now.\n    tools=[get_workshop_info, calculate_study_time],\n)\n name  identifies the agent.  model  connects it to the provider in  .env .  instruction  defines its role and behavior.  tools  lists the functions ADK can execute when the model requests them. The file already imports those functions from  tools.py . For a quick behavior change, open  agents/hello_agent/agent.py  and add this line inside its existing  instruction  string: text Agent instruction Answer using exactly three short numbered points.\n Restart ADK Web, select  hello_agent , start a new session, and ask  What is an AI agent?  Compare the response with the earlier version. Instructions influence the model's output; they do not change its weights or guarantee every response format."
 ],
 [
  "Customize your agent and tools",
  "Run the calculator before changing it",
  "02-google-adk.html#run-the-calculator-before-changing-it",
  " Run the calculator before changing it Select  tool_agent  and send: text ADK Web · tool_agent Use calculate_study_time for 4 lessons at 15 minutes each.\n Open the tool call and response in ADK Web. The arguments should contain  lessons: 4  and  minutes_per_lesson: 15 ; the result should contain  total_minutes: 60 . These events show that your code ran."
 ],
 [
  "Customize your agent and tools",
  "Edit the calculator to include breaks",
  "02-google-adk.html#edit-the-calculator-to-include-breaks",
  " Edit the calculator to include breaks Open  agents/tool_agent/tools.py .  Replace the existing  calculate_study_time  function  with this version. Leave  get_workshop_info  unchanged. python def calculate_study_time(\n    lessons: int,\n    minutes_per_lesson: int,\n    minutes_per_break: int = 0,\n) -> dict:\n    \"\"\"Calculate lesson time plus breaks between lessons.\n\n    Args:\n        lessons: Number of lessons, as a positive whole number.\n        minutes_per_lesson: Minutes per lesson, as a positive whole number.\n        minutes_per_break: Minutes between lessons; zero means no breaks.\n    \"\"\"\n    for name, value in (\n        (\"lessons\", lessons),\n        (\"minutes_per_lesson\", minutes_per_lesson),\n    ):\n        if type(value) is not int or value <= 0:\n            return {\n                \"status\": \"error\",\n                \"message\": f\"{name} must be a positive whole number.\",\n            }\n\n    if type(minutes_per_break) is not int or minutes_per_break < 0:\n        return {\n            \"status\": \"error\",\n            \"message\": \"minutes_per_break must be a nonnegative whole number.\",\n        }\n\n    study_minutes = lessons * minutes_per_lesson\n    break_minutes = (lessons - 1) * minutes_per_break\n    total_minutes = study_minutes + break_minutes\n    return {\n        \"status\": \"success\",\n        \"lessons\": lessons,\n        \"minutes_per_lesson\": minutes_per_lesson,\n        \"minutes_per_break\": minutes_per_break,\n        \"study_minutes\": study_minutes,\n        \"break_minutes\": break_minutes,\n        \"total_minutes\": total_minutes,\n        \"total_hours\": round(total_minutes / 60, 2),\n    }\n Four lessons have three gaps between them. Five-minute breaks add 15 minutes, so the new total is  75 minutes . The default  0  keeps the original two-argument call working. ADK uses the function name, docstring, and type hints to describe the tool to the model. Type hints do not validate Python inputs; the checks reject invalid values, including booleans.  ADK function tools Call your function directly; this needs no API key: bash python -c 'from agents.tool_agent.tools import calculate_study_time; print(calculate_study_time(4, 15, 5))'\n text Expected result {'status': 'success', 'lessons': 4, 'minutes_per_lesson': 15, 'minutes_per_break': 5, 'study_minutes': 60, 'break_minutes': 15, 'total_minutes': 75, 'total_hours': 1.25}\n Try changing the call to  (1, 15, 5)  and then  (4, 15, -5) . One lesson returns 15 minutes with no break; a negative break returns an error. These rules belong to your function."
 ],
 [
  "Customize your agent and tools",
  "Connect the change to the agent",
  "02-google-adk.html#connect-the-change-to-the-agent",
  " Connect the change to the agent In  agents/tool_agent/agent.py , replace only the study-time guidance inside the existing  instruction  string with: text Agent instruction For study-time arithmetic with equally long lessons, always call\ncalculate_study_time. Ask for the lesson count and minutes per lesson\nif either is missing. Use zero minutes per break unless the user requests\nbreaks. If they request breaks without a duration, ask for the duration.\nUse the tool's total_minutes in your answer.\n The function already appears in  tools=[...] , so its registration stays the same. Stop ADK Web with  Ctrl+C , restart it, and start a new  tool_agent  session: bash adk web agents --port 8000\n text ADK Web · tool_agent Use calculate_study_time to plan 4 lessons at 15 minutes each, with 5-minute breaks between lessons.\n Look at Expected change Tool arguments minutes_per_break: 5  alongside  4  lessons and  15  minutes Tool result study_minutes: 60 ,  break_minutes: 15 ,  total_minutes: 75 Final response A 75-minute plan based on the result Start a  new session  and send  Use calculate_study_time for 4 lessons at 15 minutes each, without breaks.  The total returns to 60. Keep your edit: Phoenix will let you inspect this call, and the MCP server imports this same function. Next, keep this agent and switch the model connection through LiteLLM."
 ],
 [
  "Connect models with LiteLLM",
  "Change the model, keep your tools",
  "03-litellm.html",
  "  Goal:  run your edited calculator through a provider of your choice, then a shared LiteLLM gateway. Continue with the break-time edit from chapter 2. Keep this request for each run: text ADK Web · tool_agent Use calculate_study_time for 4 lessons at 15 minutes each,\nwith 5-minute breaks between lessons.\n The tool should return  75 minutes , whichever model requests it. Using the  local MLX setup ? Keep that server running. You can  try the local gateway route  or keep the direct local connection and  continue to Phoenix ."
 ],
 [
  "Connect models with LiteLLM",
  "1. Switch the model",
  "03-litellm.html#step-1-switch-the-model",
  " 1. Switch the model Edit  .env . Choose one provider and fill its key; keep one active  MODEL  line: Provider MODEL Key OpenAI GPT-6.1 Terra openai/gpt-6.1-terra OPENAI_API_KEY Google Gemini 4 Hydrogen gemini/gemini-4-hydrogen GEMINI_API_KEY Anthropic Claude Sonnet 5 anthropic/claude-sonnet-5 ANTHROPIC_API_KEY Keep  LITELLM_API_BASE  and  LITELLM_API_KEY  blank for direct access. Restart ADK, select  tool_agent , and send the request above. If you have another vendor's key, switch and repeat. With one key, continue to the gateway using that provider. Compare the tool arguments and final wording. The  ADK LiteLLM adapter  lets the agent use different provider APIs. For example, LiteLLM routes Terra tool calls through OpenAI’s Responses API. Your Python calculator stays the same. Each provider needs its own API access and quota. If a model is unavailable in your project, pick a tool-capable model you can access. Keep the provider prefix in  MODEL . If you use the gateway below, update the corresponding route in  gateway/config.yaml  too."
 ],
 [
  "Connect models with LiteLLM",
  "2. Find the connection in Python",
  "03-litellm.html#step-2-find-the-connection-in-python",
  " 2. Find the connection in Python Open  agents/workshop_runtime.py . All three agents use its  create_model()  function. These are its two return paths: python # Direct provider connection:\nreturn LiteLlm(model=model)\n\n# Connection through a gateway:\nreturn LiteLlm(model=model, api_base=api_base, api_key=api_key)\n The helper loads  .env , reads  MODEL , and chooses the gateway path when  LITELLM_API_BASE  is set. Your agent definition and tools do not need a provider-specific rewrite."
 ],
 [
  "Connect models with LiteLLM",
  "3. Put LiteLLM Proxy between ADK and the provider",
  "03-litellm.html#step-3-put-litellm-proxy-between-adk-and-the-provider",
  " 3. Put LiteLLM Proxy between ADK and the provider mermaid flowchart LR\n    ADK[ADK + LiteLlm] --> Gateway[LiteLLM Proxy :4000]\n    Gateway --> OpenAI[OpenAI]\n    Gateway --> Gemini[Gemini]\n    Gateway --> Claude[Claude]\n The proxy accepts a  model alias  and routes it to a provider. Open  gateway/config.yaml . For example: yaml - model_name: workshop-gemini\n  litellm_params:\n    model: gemini/gemini-4-hydrogen\n    api_key: os.environ/GEMINI_API_KEY\n model_name  is the name your app requests.  litellm_params.model  is the actual model. The key is an environment reference. The file also includes OpenAI and Claude routes; our launcher enables only routes with configured provider keys.  LiteLLM Proxy configuration Edit these settings in  .env , choosing the alias for your available key: dotenv MODEL=openai/workshop-gemini\nLITELLM_API_BASE=http://127.0.0.1:4000/v1\nLITELLM_API_KEY=local-workshop-key\n Use  openai/workshop-openai  for OpenAI or  openai/workshop-claude  for Claude. Keep the real provider key filled too. Here  openai/  selects the gateway's OpenAI-compatible request format. The Gemini route still calls Google.  LITELLM_API_KEY  is the local gateway password, separate from your provider key. In a  third terminal , from the repository root: bash source .venv/bin/activate\npython scripts/start_gateway.py\n Restart ADK. Send the same 75-minute request. Watch the gateway terminal receive the model request and ADK display the tool result. With a hosted provider,  continue to step 4 ."
 ],
 [
  "Connect models with LiteLLM",
  "Use a local model with the proxy",
  "03-litellm.html#use-a-local-model-with-the-proxy",
  " Use a local model with the proxy For the optional MLX setup, add this route under  model_list  in  gateway/config.yaml . Match the indentation of the existing routes and leave them in place. yaml   - model_name: workshop-local\n    litellm_params:\n      model: openai/Qwen/Qwen2.5-1.5B-Instruct\n      api_base: http://127.0.0.1:8080/v1\n      api_key: os.environ/LOCAL_MODEL_KEY\n Use these four lines in  .env . Both keys here are local examples. In another terminal with the workshop environment active, start the gateway with  python scripts/start_gateway.py . Restart ADK and send the calculator prompt. ADK now calls the proxy on port 4000, which forwards to MLX on 8080. dotenv MODEL=openai/workshop-local\nLOCAL_MODEL_KEY=local-only\nLITELLM_API_BASE=http://127.0.0.1:4000/v1\nLITELLM_API_KEY=local-workshop-key\n"
 ],
 [
  "Connect models with LiteLLM",
  "4. Give your route a new name",
  "03-litellm.html#step-4-give-your-route-a-new-name",
  " 4. Give your route a new name In  gateway/config.yaml , rename only the  model_name  of your active route to  study-assistant . Keep its provider settings. Then update  .env : dotenv MODEL=openai/study-assistant\n Restart  both the gateway and ADK . In another terminal, list the routes using the sample local password: bash curl -H \"Authorization: Bearer local-workshop-key\" http://127.0.0.1:4000/v1/models\n Use your own local password if you changed it. Expect  study-assistant  in the response. This lists routes without making a model request. Send the calculator prompt again: your new alias should still reach the same tool and return  75 . To check the alias, open the newest trace in Phoenix, select a  generate_content  span, and search  Attributes  for  model . The next chapter walks through the trace view. Keep the gateway running for the next chapters if using it. To return to direct hosted access, restore your provider's  MODEL , clear the two  LITELLM_*  settings, restart ADK, and stop the gateway. For direct local access, restore the  local chat settings , remove  LOCAL_MODEL_KEY , restart ADK, and stop the gateway. Next, inspect the model and tool execution in Phoenix."
 ],
 [
  "Trace a request in Phoenix",
  "See your code run in Phoenix",
  "04-phoenix.html",
  " Your assistant now calculates  75 minutes , including breaks. Use a trace to check which arguments reached Python, what it returned, and where the request spent its time. Then deliberately slow your function and find the delay. A  trace  follows one request. Its  spans  record individual steps, such as a model call or a tool execution."
 ],
 [
  "Trace a request in Phoenix",
  "Find your calculator call",
  "04-phoenix.html#find-your-calculator-call",
  " Find your calculator call Keep the two terminals from  setup  running:  phoenix serve  and  adk web agents --port 8000 . In  .env , check: dotenv ENABLE_TRACING=true\nPHOENIX_COLLECTOR_ENDPOINT=http://127.0.0.1:6006/v1/traces\nPHOENIX_PROJECT_NAME=agentic-ai-101\n Restart ADK if you changed these settings. Open  ADK Web , choose  tool_agent , start a new session, and send: text ADK Web · tool_agent Use calculate_study_time to plan 4 lessons at 15 minutes each,\nwith 5-minute breaks between lessons.\n This uses your calculator edit from  chapter 2 . Complete that edit first if your function still accepts only two arguments. Open  Phoenix , select  agentic-ai-101 , and open  Traces . Allow a few seconds for export, then refresh if needed. Open the newest  invocation  and select  execute_tool calculate_study_time . Drag the left edge of the trace panel and its inner divider to make room for the timeline. Use the stopwatch icon if timings are hidden. Choose  Attributes  on the tool span. In the table, search for  gcp.vertex.agent.tool_  and turn on row wrapping with the button next to search. With content capture enabled, the raw attributes include these JSON strings. text Span attributes gcp.vertex.agent.tool_call_args =\n  {\"lessons\": 4, \"minutes_per_lesson\": 15, \"minutes_per_break\": 5}\n\ngcp.vertex.agent.tool_response =\n  {\"status\": \"success\", \"lessons\": 4, \"minutes_per_lesson\": 15,\n   \"minutes_per_break\": 5, \"study_minutes\": 60, \"break_minutes\": 15,\n   \"total_minutes\": 75, \"total_hours\": 1.25}\n Compare  arguments → returned data → final answer . Wrong arguments point to the model's tool selection; correct arguments with a wrong total point to your function. Correct tool data with a wrong answer points to the final response."
 ],
 [
  "Trace a request in Phoenix",
  "Make a slow tool, then find it",
  "04-phoenix.html#make-a-slow-tool-then-find-it",
  " Make a slow tool, then find it In  agents/tool_agent/tools.py , add these two indented lines  inside  calculate_study_time , immediately after its docstring , before validation: python     import time\n    time.sleep(1)\n Save, stop ADK with  Ctrl+C , and run  adk web agents --port 8000  again. Start a new session and repeat the same prompt. Open the new trace and compare the calculator span with your previous trace. The new tool execution takes  at least one second . The result stays  75 minutes . Remove both lines and restart ADK. Keep your break calculation. You have traced a performance problem directly to the code you edited. Compare the  tool span , since model latency can change between requests."
 ],
 [
  "Trace a request in Phoenix",
  "What else can you inspect?",
  "04-phoenix.html#what-else-can-you-inspect",
  " What else can you inspect? Look for What it tells you invoke_agent ... The agent's execution and its nested steps. call_llm  /  generate_content ... Model calls before and after a tool result. Check  gen_ai.request.model ; provider fields vary by span. A gateway alias can appear instead of the downstream model. Tool arguments and response Whether the model supplied the intended inputs and Python applied your rules. Duration and timeline Whether time went into model requests or tool execution. Nested spans overlap; do not add their durations. Error details Exceptions or reported failures. Also read the response body: a validation message or incorrect result needs attention even without a red error badge. Usage attributes, when present Token counts reported through the integration. Token and cost panels may be empty."
 ],
 [
  "Trace a request in Phoenix",
  "Where tracing connects to our code",
  "04-phoenix.html#where-tracing-connects-to-our-code",
  " Where tracing connects to our code Every agent already calls this before constructing its  Agent : python from workshop_runtime import create_model, setup_tracing\n\nsetup_tracing()\n workshop_tracing.py  attaches a Phoenix exporter to ADK's OpenTelemetry provider. ADK creates the spans; our helper sends them to Phoenix. The  gcp.vertex.agent.*  attribute names also appear when using OpenAI or Claude. Use  raw attributes  if a formatted panel is empty. If no trace arrives, check the ADK terminal for export errors and confirm Phoenix is running at the configured endpoint. Traces can contain prompts and tool data; use the sample data when sharing them. Next, expose this same calculator through MCP and call it yourself in Inspector before connecting the agent."
 ],
 [
  "Share tools with MCP",
  "Give your tools an MCP connection",
  "05-mcp.html",
  "  Build:  expose your calculator to another application.  See:  its inputs and results in MCP Inspector, then use the same server from ADK. Continue with the calculator you edited in  chapter 2 : four 15-minute lessons plus three 5-minute breaks =  75 minutes . text MCP connections Inspector ── MCP ──► server.py ──► your Python functions\nADK agent ── MCP ──► server.py ──► the same Python functions\n  Model Context Protocol (MCP)  lets a client discover and call tools through a shared protocol. Inspector chooses the tool you click. With ADK, the LLM requests a tool and ADK calls it. LiteLLM still handles the model connection."
 ],
 [
  "Share tools with MCP",
  "1. Expose the functions",
  "05-mcp.html#step-1-expose-the-functions",
  " 1. Expose the functions Open  mcp_server/server.py . Its core is: python from mcp.server.fastmcp import FastMCP\nfrom tool_agent.tools import calculate_study_time, get_workshop_info\n\nserver = FastMCP(\"Agentic AI 101 workshop tools\", log_level=\"WARNING\")\nserver.add_tool(get_workshop_info)\nserver.add_tool(calculate_study_time)\n\nif __name__ == \"__main__\":\n    server.run(transport=\"stdio\")\n The file already sets the import path.  add_tool()  turns your functions' names, docstrings, and type hints into tool descriptions and input schemas. Your Chapter 2 edit therefore changes the contract clients discover. stdio  carries protocol messages through the child process's input/output. The client starts this server; you do not need to run it separately. Send debug prints to  sys.stderr  so they do not interfere with protocol messages."
 ],
 [
  "Share tools with MCP",
  "2. Open MCP Inspector",
  "05-mcp.html#step-2-open-mcp-inspector",
  " 2. Open MCP Inspector Inspector runs with Node.js, separately from  requirements.txt . Check  node --version  first. The  Inspector guide  lists the supported versions. For Inspector 2.16.0, use Node  22.23.4+  on the 22.x line,  24.22.1+  on 24.x, or  26.12.1+ . The screenshots use Node 26.13.0. From the repository root, in another terminal: bash npx @modelcontextprotocol/inspector@2.16.0 .venv/bin/python mcp_server/server.py\n If Inspector is missing,  npx  asks to download it into the npm cache. That is an additional download; skip this command if you want to use only the existing environment.  npm's npx documentation Open the  URL printed by the terminal , including its session token. Keep this URL private. In  Servers , switch on  python . The read-only notice applies to the server list. You can still run its tools. For a manual connection, choose stdio and use the absolute path to  .venv/bin/python  as the command, and the absolute path to  mcp_server/server.py  as its argument. Open  Tools  to see  get_workshop_info  and  calculate_study_time . Select the calculator and inspect its schema: two required integers and, after your edit, optional  minutes_per_break  with default  0 . Fill the three fields with  4 ,  15 , and  5 , then choose  Execute Tool . You can also switch on  Edit as JSON  and paste the arguments. json {\n  \"lessons\": 4,\n  \"minutes_per_lesson\": 15,\n  \"minutes_per_break\": 5\n}\n The result should include: json {\n  \"status\": \"success\",\n  \"study_minutes\": 60,\n  \"break_minutes\": 15,\n  \"total_minutes\": 75,\n  \"total_hours\": 1.25\n}\n Open  Protocol  to follow discovery and the tool request/response;  Console  shows this stdio server's diagnostics. Inspector's  web guide  explains these views. If the break field is missing, finish Chapter 2, then disconnect and reconnect to start a fresh server process. The unchanged starter calculator accepts two arguments and returns  60 . Now set  lessons  to  0  and call again. History can show  OK  while Results says  status: \"error\"  and  lessons must be a positive whole number.  The MCP exchange succeeded, but Python rejected the input. Always check the body of the result.  Using only Python?  Run the same discovery and calls with  scripts/mcp_client.py : bash python scripts/mcp_client.py --break-minutes 5\n Neither path needs an LLM key. Open the script to follow  initialize() ,  list_tools() , and  call_tool() ."
 ],
 [
  "Share tools with MCP",
  "3. Edit a result and watch it change",
  "05-mcp.html#step-3-edit-a-result-and-watch-it-change",
  " 3. Edit a result and watch it change In  agents/tool_agent/tools.py , find the  \"mcp\"  entry in  WORKSHOP_TOPICS . Change its  estimated_minutes  from  20  to  30 . Reconnect Inspector, select  get_workshop_info , and call it with  {\"topic\": \"mcp\"} . Alternatively, rerun the Python client. The result should now contain  estimated_minutes: 30 . You changed Python data and observed it through MCP."
 ],
 [
  "Share tools with MCP",
  "4. Let ADK use that server",
  "05-mcp.html#step-4-let-adk-use-that-server",
  " 4. Let ADK use that server Open  agents/mcp_agent/agent.py . The connection uses the active Python interpreter and an absolute server path: python workshop_tools = McpToolset(\n    connection_params=StdioConnectionParams(\n        server_params=StdioServerParameters(\n            command=sys.executable,\n            args=[str(PROJECT_ROOT / \"mcp_server\" / \"server.py\")],\n        ),\n        timeout=20,\n    ),\n    tool_filter=[\"get_workshop_info\", \"calculate_study_time\"],\n)\n Agent(..., tools=[workshop_tools])  makes those discovered tools available to the model. Inspector and ADK each launch their own server process; neither connects to the other's child process. The tools share code, but each agent has its own instructions. In  mcp_agent/agent.py , replace the study-time guidance with the same instructions you added to  tool_agent  in chapter 2, including the break-duration guidance. Restart ADK after your edit, select  mcp_agent , and start a new session. Keep Phoenix running as shown in  setup . Send: Use your tools to look up the MCP lesson and calculate 4 lessons at 15 minutes each, with a 5-minute break between lessons. In ADK's tool events, find the  30-minute catalog estimate  and  75-minute calculation . In Phoenix, look for ADK's tool arguments and returned data; this repo does not instrument the separate server's internal Python execution. Restore the catalog estimate to  20  and restart ADK before continuing. Stop Inspector with  Ctrl+C  when finished. You now have one set of Python tools usable from both Inspector and your agent. Next, give the complete assistant a Python entry point and continue a conversation."
 ],
 [
  "Run the complete application",
  "Run the complete agent from Python",
  "06-python-runner.html",
  "  Goal:  call your MCP agent from Python, continue a conversation, and inspect its events and traces. Keep Phoenix running. Keep the gateway running if your  .env  uses it. ADK Web can be stopped; this script runs ADK directly. Use the calculator you edited in chapter 2."
 ],
 [
  "Run the complete application",
  "1. Send two messages to one session",
  "06-python-runner.html#step-1-send-two-messages-to-one-session",
  " 1. Send two messages to one session From the repository root: bash python scripts/run_agent.py --agent mcp \\\n  --prompt \"I have 4 lessons.\" \\\n  --prompt \"Look up MCP using your tool. Then use calculate_study_time for those lessons at 15 minutes each, with 5-minute breaks between lessons.\"\n This makes model requests using your configured provider. The first reply may ask for lesson duration. In the second turn, look for: text Example tool calls CALL get_workshop_info: {\"topic\": \"mcp\"}\nCALL calculate_study_time: {\"lessons\": 4, \"minutes_per_lesson\": 15, \"minutes_per_break\": 5}\n Order and wording can vary. The MCP result wraps the function's JSON in a  content  text block: find  total_minutes: 75  there. The answer should use that result. Open Phoenix to see the corresponding execution traces."
 ],
 [
  "Run the complete application",
  "2. Follow the session in code",
  "06-python-runner.html#step-2-follow-the-session-in-code",
  " 2. Follow the session in code Open  scripts/run_agent.py . This block creates the runtime and one conversation: python async with InMemoryRunner(agent=agent, app_name=agent.name) as runner:\n    session = await runner.session_service.create_session(\n        app_name=agent.name,\n        user_id=\"developer\",\n    )\n The script's prompt loop reuses  session.id : python async for event in runner.run_async(\n    user_id=session.user_id,\n    session_id=session.id,\n    new_message=message,\n):\n    # The script reads and prints these events.\n    ...\n ADK executes the tools and includes relevant conversation history in later model requests.  user_id  is an application identifier.  google.genai.types  supplies ADK's message objects even when LiteLLM calls another provider. The in-memory session ends with the script. Repeat the second prompt as a new command: the agent no longer has that earlier lesson count. This is conversation context, not model training or automatic cross-session memory.  ADK sessions"
 ],
 [
  "Run the complete application",
  "3. Make the event stream yours",
  "06-python-runner.html#step-3-make-the-event-stream-yours",
  " 3. Make the event stream yours Inside the existing  async for event  loop, add this line  before  the  if event.error_code:  check: python print(\n    f\"EVENT author={event.author} \"\n    f\"calls={len(event.get_function_calls())} \"\n    f\"results={len(event.get_function_responses())} \"\n    f\"final={event.is_final_response()}\"\n)\n Run the two-message command again. You now see which events request tools, which return results, and which finish a response. Keep the existing  CALL ,  RESULT , and  ANSWER  output beside your new lines. ADK owns execution; printing a call is not an instruction to execute the function again.  ADK event loop In our run, these three  EVENT  lines appeared during the second turn. The model requested both tools together. Other models may spread the calls across more events. text Example events EVENT author=mcp_agent calls=2 results=0 final=False\nEVENT author=mcp_agent calls=0 results=2 final=False\nEVENT author=mcp_agent calls=0 results=0 final=True\n Change  --agent mcp  to  --agent tool  and rerun. The shared calculator still returns  75 . The tool result's shape changes because the direct function call does not use MCP's response wrapper."
 ],
 [
  "Run the complete application",
  "What you built",
  "06-python-runner.html#what-you-built",
  " What you built Your edit Where the effect appears Agent instructions The reply's style and guidance for tool selection Calculator with breaks Python returns 75 minutes Provider or gateway alias Model requests use your selected route Temporary tool delay Phoenix shows a longer tool span; remove the delay afterward Lesson catalog entry Inspector and the MCP agent read your updated data Runner event display Your application exposes the steps behind the answer The runner closes its MCP connection when the context manager exits and flushes queued traces before Python stops. You can now reuse this flow in an application: find a session, send a message, and consume its events. Stop the remaining servers with Ctrl+C when finished."
 ],
 [
  "Troubleshooting",
  "Something did not work. Start here.",
  "troubleshooting.html",
  " Read the last few lines in the terminal where the failing server runs. The browser often shows less detail. Do not share API keys or private conversation text when asking for help."
 ],
 [
  "Troubleshooting",
  "Check the basics",
  "troubleshooting.html#check-the-basics",
  " Check the basics From the repository root, run: bash python scripts/check_setup.py\n If you are working without a key, use  python scripts/check_setup.py --offline . This skips the requirement for a configured key; both modes avoid model requests. What you see What to try python  or  python3.14  is not found Select Python before creating a virtual environment. This requirements file was checked on Python 3.14 / macOS. adk  or  phoenix  is not found Activate  .venv  in  that terminal . Check  python -c \"import sys; print(sys.executable)\" ; its path should point into  .venv . No module named ... Check the interpreter first. If you have not installed requirements, follow  setup step 1 . A dependency has no compatible distribution or fails to build Check Python version and OS using  setup step 1 . The supplied file includes  uvloop , which does not support native Windows. You are running the commands in Windows PowerShell The supplied requirements cannot be installed unchanged on native Windows. Open your prepared Linux/WSL environment and use its own Python and virtual environment. agents  folder not found or the selector is empty Run  adk web agents --port 8000  from the folder containing this README. “Address already in use” Another server may already be running. Stop your previous instance with Ctrl+C, or use its existing browser tab. Do not stop an unrelated process. Browser cannot connect Keep the server terminal open and wait for its ready message. Use port 8000 for ADK and 6006 for Phoenix. Invalid or expired key even though the checker said OK The checker only verifies that a key is present. Replace an expired key in your private  .env  and restart ADK. Never paste it into chat. You can also try the  local model option . 429 , quota, or rate limit error Check your provider's API quota/billing and wait before retrying. Repeated retries may keep failing; the checker cannot validate quota. 404 , unknown model, or access denied for a model Check  MODEL  and whether your account has access. A LiteLLM provider prefix, such as  openai/ , is part of the configured model name. Your  .env  edit appears to do nothing Restart ADK. Variables already exported in the terminal take priority over  .env ; remove the old exported setting or use a fresh terminal. Agent answers without using a tool Select  tool_agent  or  mcp_agent , start a new session, and explicitly ask it to use the relevant tools. Check tool descriptions and instructions in Lesson 2. The checker asks for a different provider key Match the prefix in  MODEL  to the key:  openai/  →  OPENAI_API_KEY ,  gemini/  →  GEMINI_API_KEY ,  anthropic/  →  ANTHROPIC_API_KEY . A key from one vendor does not authenticate to another."
 ],
 [
  "Troubleshooting",
  "My answer differs from the screenshot",
  "troubleshooting.html#my-answer-differs-from-the-screenshot",
  " My answer differs from the screenshot Compare the tool events first. The model can phrase the reply differently or even misread a correct result. In ADK Web, select the lightning bolt for the function call. Look under  Info  for  lessons: 4  and  minutes_per_lesson: 15 . After the  calculator edit , also check for  minutes_per_break: 5 . Select the check mark for the function response. The starter total is 60. The edited calculator adds three breaks, so the new total is 75. If it still says 60, check the arguments and restart ADK in a fresh session. If Python returns 75 but the reply disagrees, check the agent's instruction to use  total_minutes . A wrong reply is possible even when the tool succeeds. Compare the  arguments and response in Phoenix . For local MLX chat, keep the model terminal running on port 8080. With the  optional local gateway , ADK uses port 4000 and the gateway connects to 8080. Keep the example  LOCAL_MODEL_KEY  set while you use that route."
 ],
 [
  "Troubleshooting",
  "ADK works but Phoenix is empty",
  "troubleshooting.html#adk-works-but-phoenix-is-empty",
  " ADK works but Phoenix is empty Check that  phoenix serve  is running and http://localhost:6006 opens. Check  .env :  ENABLE_TRACING=true  and  PHOENIX_COLLECTOR_ENDPOINT=http://127.0.0.1:6006/v1/traces . Restart ADK, send a new message, wait a few seconds, and refresh Phoenix. Open the  agentic-ai-101  project. Adjust the time filter if necessary. Read the ADK terminal for exporter errors. The Phoenix browser address alone is not the trace endpoint; HTTP export needs  /v1/traces . The samples attach an exporter to ADK's existing tracing provider. You do not need an extra instrumentation package. Native ADK payloads may appear in raw span attributes rather than a rich prompt/response panel. See  Lesson 4 . To continue the chat exercise temporarily without exporting traces, set  ENABLE_TRACING=false  and restart ADK. Turn it back on for the tracing lesson."
 ],
 [
  "Troubleshooting",
  "MCP does not connect",
  "troubleshooting.html#mcp-does-not-connect",
  " MCP does not connect Run this from the repository root: bash python scripts/mcp_client.py\n It starts our local server, discovers its tools, and calls them without a model. If this works but chat fails, investigate the model configuration or ADK terminal next. The MCP child process uses the same Python interpreter as ADK. It does not require its own terminal or port. Do not add ordinary  print()  calls to the server's stdout: that stream carries protocol messages. Use logging to stderr when debugging the server. If Inspector has no break argument, complete the function edit in chapter 2 and reconnect so it launches a fresh server. If Inspector itself cannot start, check its Node requirement in  chapter 5 ; the Python client uses the existing environment."
 ],
 [
  "Troubleshooting",
  "The optional gateway does not respond",
  "troubleshooting.html#the-optional-gateway-does-not-respond",
  " The optional gateway does not respond Use the complete instructions in  Lesson 3 . The gateway runs in its own terminal. ADK's  LITELLM_API_KEY  must match the gateway password. For a hosted model, set at least one provider key from  OPENAI_API_KEY ,  GEMINI_API_KEY , or  ANTHROPIC_API_KEY . The launcher enables only the corresponding routes. The alias in  MODEL  must match  model_name  in  gateway/config.yaml . If you renamed it in chapter 3, use  MODEL=openai/study-assistant . The  openai/  prefix describes the proxy's request format; the route's provider settings choose the actual vendor. To return to direct access, restore your provider model ( openai/gpt-6.1-terra ,  gemini/gemini-4-hydrogen , or  anthropic/claude-sonnet-5 ), clear  LITELLM_API_BASE  and  LITELLM_API_KEY , then restart ADK."
 ],
 [
  "Resources",
  "Free reading: the ideas behind the code",
  "references.html",
  " All the material below is free to read. Start with the visual guide, then follow the paper that matches the component you want to understand. You can read the suggested sections without working through every equation."
 ],
 [
  "Resources",
  "Visual and engineering explanations",
  "references.html#visual-and-engineering-explanations",
  " Visual and engineering explanations  A Visual Guide to LLM Agents — Maarten Grootendorst (2025)  introduces the relationship between an LLM, memory, tools, and planning through illustrations. Start with the opening architecture and memory sections. This is an educational article, useful before the academic papers below.  Building effective agents — Anthropic (2024)  explains when to use fixed workflows and when to let a model choose the next action. Start with “What are agents?” and “Building block: The augmented LLM.” This is an engineering article based on implementation experience."
 ],
 [
  "Resources",
  "Three academic foundations",
  "references.html#three-academic-foundations",
  " Three academic foundations  Cognitive Architectures for Language Agents — Sumers et al., TMLR 2024  provides a framework for connecting memory, actions, and decision making. Start with Figure 4, §4.1 on memory, and §4.6 on decision making. The original preprint appeared in 2023.  ReAct: Synergizing Reasoning and Acting in Language Models — Yao et al., ICLR 2023  explains how reasoning, actions, and observations can work together. Start with Figure 1 and §2. Relate its feedback loop to our model calls and tool results; our workshop does not reproduce its prompting method.  Generative Agents: Interactive Simulacra of Human Behavior — Park et al., UIST 2023  demonstrates memory retrieval, reflection, and planning in a simulated town. Start with Figure 5 and §4.1–4.3. This is a concrete example of a richer agent architecture; our workshop has no equivalent long-term memory system. These papers explain particular frameworks and experiments. Use them to understand design choices, and read their results in the context of the tasks they studied."
 ],
 [
  "Resources",
  "Official documentation beside the source code",
  "references.html#official-documentation-beside-the-source-code",
  " Official documentation beside the source code Technology Where to start Connect it to this repository Google ADK Session, state, and memory , then the  event loop Follow how  run_agent.py  creates a session and receives events. LiteLLM Getting started : compare the Python SDK and Proxy Server Read  workshop_runtime.py , then the optional  gateway/config.yaml . Arize Phoenix Tracing tutorial : start with “Your First Traces” Follow the export setup in  workshop_tracing.py  and inspect model and tool spans using  chapter 4 . MCP Architecture overview : start with participants, then tool discovery and execution Compare the client in  mcp_agent/agent.py  with  mcp_server/server.py . Use this repository's setup instructions and existing  requirements.txt  for the workshop. The linked documentation also covers capabilities beyond our examples."
 ],
 [
  "Checkpoints",
  "First calculator result",
  "00-setup.html#adk-web-first-run",
  "In ADK Web, the highlighted calculator event confirms that Python ran. Four lessons at 15 minutes each give 60 minutes."
 ],
 [
  "Checkpoints",
  "Memory across two messages",
  "01-agentic-ai.html#adk-web-memory",
  "Select the lightning bolt on the second turn. Under Function Calls, the 4 comes from the first message and the 15 comes from the second."
 ],
 [
  "Checkpoints",
  "Study time with breaks",
  "02-google-adk.html#adk-web-tool-result",
  "Select the checked calculator event and scroll to Function Responses in Info. Look for 60 study minutes, 15 break minutes, and 75 total minutes."
 ],
 [
  "Checkpoints",
  "Gateway alias",
  "03-litellm.html#phoenix-gateway",
  "The request model shows the gateway alias. The route configuration tells you which model actually answered."
 ],
 [
  "Checkpoints",
  "Calculator trace",
  "04-phoenix.html#phoenix-trace-overview",
  "The calculator runs between two model calls. Its time rounds to 0 ms here. Your model name and timings can differ."
 ],
 [
  "Checkpoints",
  "Tool arguments and result",
  "04-phoenix.html#phoenix-tool-details",
  "Check the call arguments for 4, 15, and 5. The response shows 75 total minutes."
 ],
 [
  "Checkpoints",
  "One-second delay",
  "04-phoenix.html#phoenix-slow-tool",
  "The yellow bar on the calculator row now lasts 1 s. The whole request took 4 s in this run."
 ],
 [
  "Checkpoints",
  "Tools in MCP Inspector",
  "05-mcp.html#mcp-inspector-tools",
  "The two required fields have red stars. Minutes Per Break starts at 0."
 ],
 [
  "Checkpoints",
  "Direct MCP result",
  "05-mcp.html#mcp-inspector-result",
  "Compare the three inputs with Results. The MCP server returned 75 minutes without calling a model."
 ],
 [
  "Checkpoints",
  "Python runner trace",
  "06-python-runner.html#phoenix-python-runner",
  "The second turn uses both MCP tools. Inside the calculator response, follow content to text to find the 75-minute result."
 ]
];
