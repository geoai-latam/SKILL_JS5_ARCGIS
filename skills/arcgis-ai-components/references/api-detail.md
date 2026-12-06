# API Reference: AI Components (Beta)

> Checked against the `@arcgis/ai-components` 5.2.12 typings. Beta: the API changes between releases.
> Pin the exact version.

## Table of Contents

- [arcgis-assistant](#arcgis-assistant)
- [Built-in agents](#built-in-agents)
- [arcgis-assistant-agent (custom agents)](#arcgis-assistant-agent-custom-agents)
- [agent-utils (5.2 classes)](#agent-utils-52-classes)
- [AgentRegistration (custom agent shape)](#agentregistration-custom-agent-shape)
- [Requirements & auth](#requirements--auth)
- [5.1 → 5.2 changes](#51--52-changes)
- [5.1 breaking change: structured contract](#51-breaking-change-structured-contract)
- [Notes](#notes)

---

## arcgis-assistant

`@arcgis/ai-components/components/arcgis-assistant`

Chat UI backed by an LLM **orchestrator** that routes prompts to registered agents. Requires **≥1
registered agent** (built-in or custom) as a child.

### Properties / attributes

| Property | Attribute | Type | Notes |
|---|---|---|---|
| `referenceElement` | `reference-element` | `ArcgisMap \| string \| null` | The map (or its `id`) the assistant acts on. **Only scoped to `arcgis-map` — no SceneView.** Required when ArcGIS built-in agents are registered. |
| `heading` | `heading` | `string \| undefined` | Title at the top |
| `description` | `description` | `string \| undefined` | Context text below the heading |
| `entryMessage` | `entry-message` | `string \| undefined` | Welcome/guidance message on load |
| `suggestedPrompts` | — | `string[]` | Initial prompt suggestions (2–3 recommended) |
| `keepSuggestedPrompts` | `keep-suggested-prompts` | `boolean` | Keep suggestions after first submit |
| `messages` | — | `Collection<ChatMessage>` | Chat history |
| `copyEnabled` | `copy-enabled` | `boolean` | Copy-to-clipboard on messages |
| `feedbackEnabled` | `feedback-enabled` | `boolean` | Thumbs up/down |
| `logEnabled` | `log-enabled` | `boolean` | Detailed log (debugging) |
| `assistantAvatarEnabled` | `assistant-avatar-enabled` | `boolean` | Toggle avatar (5.1+) |
| `streamingDisabled` | `streaming-disabled` | `boolean` | Disable progressive streaming (5.1+) |
| `awaitingResponse` | readonly | `boolean` | Processing indicator (5.1+) |
| `awaitingResponseStep` | readonly | `string` | Current status message (5.1+) |
| `interrupt` | readonly | `Interrupt \| null` | Active human-in-the-loop interrupt (5.1+) |
| `allowedAgentIds` | — | `readonly string[] \| undefined` | Route only to these agent ids (5.2). Not with `alwaysUseAgentId` |
| `alwaysUseAgentId` | `always-use-agent-id` | `string \| undefined` | Send every message to this custom agent, no intent routing (5.2) |
| `userAvatarEnabled` | `user-avatar-enabled` | `boolean` | Show the user avatar (5.2) |
| `slottableRequests` | readonly | `readonly AssistantSlottableRequest[]` | Current requests for custom block content; fill each with a child whose `slot` is its `slotName` (5.2) |

### Methods

- `submitMessage(message)` → `Promise` — submit a user message programmatically
- `clearChatHistory()` → `Promise` — clear all messages
- `componentOnReady()` → `Promise<this>` — resolves when loaded
- `submitInterrupt(response)` / `cancelInterrupt()` — human-in-the-loop (5.1+)

### Events

`arcgisReady`, `arcgisSubmit` (string), `arcgisResponse` (AssistantMessage, 5.1+), `arcgisError`
(Error), `arcgisCancel`, `arcgisFeedback` (AssistantMessage), `arcgisPromptSelect` (5.1+),
`arcgisInterrupt` / `arcgisInterruptSubmit` / `arcgisInterruptCancel` (5.1+), `arcgisSlottableRequest`
(5.1+).

### Slots

`header-actions-start` / `header-actions-end`, `message-starter`, `messages`, `message-loading`,
`entry-message`, `interrupt`, `chat-entry`, `entry-actions-start` / `entry-actions-end`,
`footer-content`.

---

## Built-in agents

| Component | Agent id | Capability |
|---|---|---|
| `arcgis-assistant-navigation-agent` | `navigation` | Go to addresses, bookmarks, layers, features, extents, scales, viewpoints |
| `arcgis-assistant-data-exploration-agent` | `data-exploration` | Query attributes, statistics (count/avg/min/max/sum, top-N), spatial proximity, **filter features** |
| `arcgis-assistant-help-agent` | `help` | In-app help |
| `arcgis-assistant-knowledge-agent` | `knowledge` | Explore knowledge-graph data (services, maps, link charts) — 5.1+ |

In 5.2.12 the navigation, data-exploration and help agents are `SkillAgent`s: a Markdown skill plus the
SDK tools listed under `SkillAgent` below. The ids are the ones `allowedAgentIds` takes.

**data-exploration limits:** 2D web maps + feature layers only. Cannot access external data or user
location, create charts/renderers/new layers, export results, or change symbology. Text responses +
feature filtering only. It CAN change map state by filtering.

> ⚠️ **No `layer-filter` agent exists.** Earlier drafts referenced one; filtering lives in
> data-exploration.

---

## arcgis-assistant-agent (custom agents)

`@arcgis/ai-components/components/arcgis-assistant-agent`

An **unrendered** wrapper that registers a custom agent to `arcgis-assistant`. Must be a child of the
assistant.

| Property | Type | Notes |
|---|---|---|
| `agent` | `AgentRegistration` | Required. The custom agent definition (must include a LangGraph `StateGraph`). |
| `context` | `TContext \| (() => Promise<TContext \| undefined>) \| undefined` | App/user context. Reaches tools via `config.configurable.context`. Static value or async resolver. |

Method: `componentOnReady()` → `Promise<this>`.

Register imperatively:

```javascript
const assistant = document.querySelector("arcgis-assistant");
const agentEl = document.createElement("arcgis-assistant-agent");
agentEl.agent = myCustomAgent;
assistant.appendChild(agentEl);
```

Or declaratively (React 19 / JSX):

```tsx
<arcgis-assistant-agent agent={myCustomAgent} context={{ map, view, graphicsLayer }} />
```

> Measured with 5.2.12: on the CDN, `$arcgis.import("@arcgis/ai-components/agent-utils/FunctionAgent.js")`
> works and the agent's graph runs. `@langchain/langgraph` is not on the CDN (`$arcgis.import` fails with
> a `scriptError`), so hand-written LangGraph agents need a bundler.

---

## agent-utils (5.2 classes)

`@arcgis/ai-components/agent-utils/<Class>.js`. Create them with `new`; `.registration` is the
`AgentRegistration` to pass to `arcgis-assistant-agent`. The package is beta, so all of them are beta.

| Class | Since | Required | Other properties |
|---|---|---|---|
| `FunctionAgent` | 5.1 | `name`, `execute(state, config)` (string → chat reply; object → next step) | `id` (derived from `name` in lowercase), `description`, `inputSchema` / `outputSchema` (Zod), `middlewares` (lifecycle middleware) |
| `LLMAgent` | 5.1 | `name`, `prompt` (template with `{variables}` from the state) | `modelTier`, `tools` (`FunctionTool` or LangChain tools), `inputSchema` / `outputSchema`, `middlewares` |
| `WorkflowAgent` | 5.1 | a workflow: `SequentialWorkflow`, `ParallelWorkflow`, `RouterWorkflow`, `SwitchWorkflow`, `LoopWorkflow`, `ConditionalWorkflow` (`agent-utils/workflows/*.js`) | — |
| `SkillAgent` | 5.2 | `id`, `name`, `description`, `systemPrompt`, `skillLoaders` (one or more `async () => markdown`) | `toolLoaders` (your tools, by name), `modelTier`, `runtimeContextLoader` (extra system-prompt context per run), `instructions` |

All share `generate()` (5.2): rebuilds the graph after you change a property used to build it.

**`SkillAgent` skills** are Markdown with front matter `name`, `description` and optional
space-separated `allowed-tools` (no other fields). With one skill its instructions are active from the
start; with several, the model sees names and descriptions and opens the one it needs. SDK tools used
by name: `clearFilters`, `resetMap`, `setFeatureEffect`, `goToAddress`, `goToBookmark`, `goToFeatures`,
`goToFullExtent`, `goToHomeExtent`, `goToLayer`, `goToScale`, `goToViewpoint`, `goToZoom`,
`findRelevantFields`, `findRelevantLayers` (both need web map embeddings), `listLayerFields`,
`listSharedResources`, `getAttribute`, `getStatistics`, `getTopFeatures`, `queryFeatures`.

**`createSchema(definition)`** (`agent-utils/createSchema.js`, 5.2) returns `Promise<ZodObject>` from
`{ type: "object", properties, required? }`. Field types: `string` (with optional `enum`), `number`,
`boolean`, `array` (`items`) and `object` (`properties`, `required`), each with an optional
`description`. Anything else: write Zod.

**Tools:** `FunctionTool` (`agent-utils/tools/FunctionTool.js`). `MCPToolProvider` and
`WebMCPToolProvider` (`agent-utils/tools/`) ship in 5.2.12 but are marked `@internal`: don't build on
them yet.

**Middlewares** (`agent-utils/middlewares/`):

- `humanInTheLoop.js`: `createHumanInTheLoopMiddleware` pauses an agent for a confirmation;
  `getHumanInTheLoopPayload(config)` reads the answer. `createHumanInTheLoopToolMiddleware` does the same
  for a tool.
- `middleware.js`: `createAgentLifecycleMiddleware` (5.2; the kind `FunctionAgent` takes) and
  `createAgentMiddleware` (also wraps model and tool calls; the kind `LLMAgent` takes).
- `trace.js`: `createAgentTraceMiddleware`, `createToolTraceMiddleware` (5.2).

Interrupts have `kind` `"booleanChoice" | "singleSelection" | "multipleSelection" | "textInput"`; 5.2 adds
`showOtherOption` (a built-in "Other" choice for the two selection kinds).

**Model tiers** (`ChatModelTier`, `orchestrator/models/chatModel.js`): in 5.2 `default` = `gpt-6-sol`,
`advanced` = `gpt-6-astra`, `fast` = `gpt-6-luna`. The typings warn that the models behind a tier change
between versions and that providers retire them, so re-test prompts on every upgrade.
`createChatModel({ modelTier })` returns a LangChain `ChatOpenAI` bound to Esri's AI utility service.

Measured with 5.2.12: a `FunctionAgent`'s compiled graph runs without an LLM and its final state has
`agentExecutionContext`, `outputMessage`, `summary`, `status`; a `FunctionAgent` with a `createSchema`
`inputSchema` reads the field from the state; `createSchema` rejects a missing required field and a value
outside `enum`; a `SkillAgent` builds offline (`modelTier` = `default`) and does not call its
`skillLoaders` until it runs. `LLMAgent`, `SkillAgent` runs and the workflows were not run: they need
Esri's model and a signed-in user.

---

## AgentRegistration (custom agent shape)

| Field | Type | Role |
|---|---|---|
| `id` | `string` | Unique id (snake-case) |
| `name` | `string` | Human-readable; may appear in tooling/output |
| `description` | `string` | **Critical for routing** — purpose, capabilities, example prompts, and explicit "do NOT use for…" clauses. Write in English. |
| `createGraph` | `() => StateGraph` | Returns an **uncompiled** LangGraph `StateGraph`. The orchestrator calls `createGraph().compile().invoke()`. Returning a compiled graph fails. |
| `workspace` | `AnnotationRoot` | LangGraph state schema. **Must expose `outputMessage`** — the orchestrator reads `state.outputMessage` to render the chat reply. |

Canonical two-node graph (`agentLLM → conditional → agentTools`):

```typescript
createGraph: () => new StateGraph(MyWorkspace)
  .addNode("agentLLM",   agentLLM)      // invokeToolPrompt() → decides tool calls
  .addNode("agentTools", agentTools)    // ToolNode(tools) → executes them
  .addEdge("__start__",  "agentLLM")
  .addConditionalEdges("agentLLM", hasToolCalls)  // "agentTools" | "__end__"
  .addEdge("agentTools", "__end__") as any
```

Tools are `tool()` fns from `@langchain/core/tools` with a Zod schema; they read the map via
`config?.configurable?.context` and return a **string** (shown in chat). Helpers, each in its own
module in 5.2:

| Module | Exports |
|---|---|
| `orchestrator/models/prompts.js` | `invokeTextPrompt`, `invokeStructuredPrompt`, `invokeToolPrompt` |
| `orchestrator/models/chatModel.js` | `createChatModel`, `ChatModelTier` |
| `orchestrator/signals.js` | `sendTraceMessage`, `sendUXSuggestion` |
| `orchestrator/embeddings/getEmbeddings.js` | `getEmbeddings` |
| `orchestrator/types.js` | `AgentRegistration`, `ChatHistory`, `AgentExecutionContext`, `UiInterrupt` |
| `orchestrator/state/types.js` | `SharedResource`, `SharedResourceInput`, `SharedResourceKind` |

`utils/index.js` still re-exports most of them, marked `@deprecated` ("use the corresponding export
from its owning module").

Install (custom agents): `npm i @arcgis/ai-components@5.2.12 @langchain/langgraph @langchain/core zod`.
`@arcgis/ai-components@5.2.12` depends on `@langchain/core ^1.2.9`, `@langchain/langgraph ^1.4.14`,
`langchain ^1.5.10` and `zod ^4.4.3`. Measured with 5.2.12 and pnpm, with `@langchain/core@^1.3.1` as a
direct dependency: one copy of `@langchain/core` 1.3.1 in the store, shared by ai-components,
`langgraph` 1.5.3, `langchain` 1.5.20 and `@langchain/openai` 1.8.6. Keep that direct dependency: on 5.1
pnpm paired `langchain@1.5` with core 1.1 and Vite failed with `Missing "./utils/gateway" specifier`.

You may use **your own LLM** only with a hand-written LangGraph agent and your own backend; built-in
agents and the `agent-utils` classes use Esri's hosted model.

See the repo `CUSTOM_AGENTS_GUIDE.md` for the full pattern (workspace reducers, `ToolNode`,
`sendTraceMessage`, layer fuzzy-matching, geometry-operator `load()`).

---

## Requirements & auth

- Signed-in **named user** (no anonymous use, even for public web maps). **API keys cannot** enable it.
- What the 5.2.12 assistant checks after sign-in (read in its code; each failure shows a notice and
  fires `arcgisError`):
  1. the portal has an AI assistant service URL (`helperServices.aiAssistantServices.url`), else "The AI
     Assistant Service URL setting for your organization is missing or incorrect.";
  2. AI features and AI agents are enabled in the org settings;
  3. on ArcGIS Online only, the user has the privilege `portal:user:useAIAssistants`.
- **ArcGIS Enterprise 12.2** is supported from 5.2. Per the 5.2 release notes the Enterprise org must
  enable AI agents and provide credentials for an ArcGIS Online org that supplies the models. The code
  skips check 3 on Enterprise. Not measured: no Enterprise 12.2 portal was available.
- **Shared resources** (5.2): an agent returns `sharedResourceAdditions` (`SharedResourceInput[]`,
  kinds `point`, `polyline`, `polygon`, `extent`, `custom`) and other agents' tools can use them (the SDK
  tool `listSharedResources` lists them). Not measured (needs a signed-in run).
- Built-in agents need a **web map** (`item-id`). Measured with 5.1.27: on a map with only `basemap=`,
  `arcgisError("WebMap portal item is missing.")` and `submitMessage()` rejected. With 5.2.12 and no
  session the sign-in notice comes first, so this was not re-measured.
- Measured with 5.2.12 and no session (built-in or only custom agents): the assistant shows "You need to
  sign in to use the assistant chat." with a **Sign in** link on mount. No dialog opens, no
  `arcgisReady` or `arcgisError` fires, and `submitMessage()` resolves with only the user message.

---

## 5.1 → 5.2 changes

| 5.1 | 5.2 |
|---|---|
| `createFunctionAgent()`, `createLLMAgent()`, `createWorkflowAgent()`, `create*Workflow()` and `createFunctionTool()` from `agent-utils/index.js` | `new FunctionAgent()`, `new LLMAgent()`… from `agent-utils/<Class>.js`; the barrel is not exported (`ERR_PACKAGE_PATH_NOT_EXPORTED`) |
| `createSchema` from the barrel | `agent-utils/createSchema.js`, JSON Schema-style input |
| Helpers from `utils/index.js` | Owning modules (table above); `utils/index.js` re-exports are `@deprecated` |
| Built-in agents as hand-built graphs | `SkillAgent`s (navigation, data-exploration, help) |
| Models `gpt-5.6-sol` / `-terra` / `-luna` (5.1.27 bundle) | `default` = `gpt-6-sol`, `advanced` = `gpt-6-astra`, `fast` = `gpt-6-luna` |
| Sign-in dialog on the first message | Sign-in notice with a link on mount |
| ArcGIS Online only | Online or Enterprise 12.2 |

`arcgis-assistant-message-read-aloud`, `arcgis-assistant-speech-input` and the
`arcgis-assistant-observation-*` components (inspector, latency, panel, run, usage) exist in 5.2.12 but
are `@internal`; so are `arcgis-assistant-layer-styling-agent` and the assistant's `arcgisRuntime` event.
Don't build on them.

---

## 5.1 breaking change: structured contract

The orchestrator↔agent contract moved from message-only exchanges to **structured inputs/outputs**.
Agents now read from **`agentExecutionContext`** and return a structured **`AgentResult`** (with
`status` and `summary`). 5.0 agents may break on upgrade — migrate accordingly. 5.1 also adds new
agent utility classes/functions and assistant primitives for richer structured responses.

---

## Notes

- The package is **beta** — pin the version and re-test on upgrades.
- The unified CDN (`https://js.arcgis.com/5.2/`) includes `ai-components`: components and agent-utils.
- `reference-element` accepts **`arcgis-map` only** — no `arcgis-scene`/SceneView. For 3D, drive a
  SceneView from a custom agent's tools (see SKILL Concept 4).
- Review what data/agents the assistant can access before shipping.
