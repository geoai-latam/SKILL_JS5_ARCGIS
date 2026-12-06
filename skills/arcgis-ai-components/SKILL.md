---
name: arcgis-ai-components
description: >
  Build agentic mapping experiences with the ArcGIS Maps SDK for JavaScript 5.2 AI
  Components (BETA): arcgis-assistant, its built-in agents (navigation, data-exploration,
  help, knowledge), allowedAgentIds / alwaysUseAgentId routing, and custom agents built
  with the agent-utils classes (FunctionAgent, LLMAgent, WorkflowAgent, the new SkillAgent,
  createSchema) or LangGraph. Use this skill whenever the user adds a conversational AI
  assistant to a map or builds natural-language data exploration. Note: 2D arcgis-map
  only, built-in agents need a web map and a signed-in user; 5.2 removed the factories.
lang: en
version: 0.4.0
status: beta
sdk_version: ">=5.2 <6.0"
created: 2026-05-31
updated: 2026-12-06
category: new-in-5.0
tags:
  - ai
  - assistant
  - agents
  - langgraph
  - natural-language
  - beta
requires:
  - arcgis-core-maps
packages:
  - "@arcgis/ai-components@5.2.12"
  - "@arcgis/map-components@^5.2"
  # Custom agents only (must use a bundler — not available via CDN):
  - "@langchain/langgraph"
  - "@langchain/core@^1.3.1"
  - "zod"
maintainer: "GeoAI LATAM"
license: MIT
---

# AI Components (Beta)

> **When to use:** Activate this skill whenever the user adds a conversational AI assistant to a map
> or builds natural-language data exploration. The whole package is **beta**.

## Overview

AI Components add a conversational assistant whose agents act on the map via natural language. Pattern:
drop `arcgis-assistant`, register agents, bind to the map. Not covered: the map itself
(`arcgis-core-maps`) or charts (`arcgis-charts`).

> ⚠️ **Beta:** the API changes between 5.x releases (5.1 changed the orchestrator↔agent contract; 5.2
> removed the `agent-utils` factory functions). Pin the exact version (`5.2.12`) and re-test on upgrade.
>
> ⚠️ **2D only:** `arcgis-assistant` binds to `arcgis-map` (MapView), **not** `arcgis-scene`. For 3D,
> see *Concept 5*.
>
> ⚠️ **Signed-in named user:** the assistant needs an ArcGIS Online org (or, from 5.2, ArcGIS Enterprise
> 12.2) with AI agents enabled. API keys can't enable it.

## Quick Start

```typescript
import "@arcgis/ai-components/components/arcgis-assistant";
import "@arcgis/ai-components/components/arcgis-assistant-navigation-agent";
// <arcgis-map id="myMap" item-id="<webmap-id>"></arcgis-map>
// <arcgis-assistant reference-element="#myMap">
//   <arcgis-assistant-navigation-agent></arcgis-assistant-navigation-agent>
// </arcgis-assistant>
// The assistant needs at least one registered agent (built-in or custom).
```

## Decision Tree

1. **Out-of-the-box chat on a 2D web map?** → `arcgis-assistant` + built-in agents (navigation,
   data-exploration, help, knowledge).
2. **Domain-specific behavior or custom tools?**
   - A deterministic action → `FunctionAgent`. One prompt to the model → `LLMAgent`.
   - Several steps → `WorkflowAgent`. Markdown instructions + SDK tools, model picks → `SkillAgent` (5.2).
   - Your own LLM or full control → hand-written LangGraph `AgentRegistration`.
3. **Must every message go to one agent, or only to some?** → `alwaysUseAgentId` / `allowedAgentIds` (5.2).
4. **3D scene?** → custom agents only, driving the `SceneView` from their tools (Concept 5).

**Default:** `arcgis-assistant` + built-in agents bound to a 2D web map. Add custom agents for domain logic.

## Import Patterns

### Direct ESM (recommended for npm/Vite/Webpack)

```typescript
import "@arcgis/ai-components/components/arcgis-assistant";
import "@arcgis/ai-components/components/arcgis-assistant-data-exploration-agent";
import { FunctionAgent } from "@arcgis/ai-components/agent-utils/FunctionAgent.js";
```

Each agent-utils class has its own module (`agent-utils/<Class>.js`). There is no `agent-utils/index.js`
in 5.2: Node rejects it with `ERR_PACKAGE_PATH_NOT_EXPORTED`.

### Dynamic Imports (CDN) — built-in agents only

```javascript
// The unified 5.x CDN includes ai-components; reference the custom elements directly.
const script = "https://js.arcgis.com/5.2/";
// ⚠️ Custom agents CANNOT be built via CDN — they need a bundler (npm/yarn).
```

## Key Concepts

### Concept 1: The assistant + agents (orchestrator pattern)

`arcgis-assistant` hosts a chat UI backed by an **LLM orchestrator**. On each prompt the orchestrator
detects intent and routes to one or more registered **agents**. Each agent = **system prompt + context
+ tools + output**.

| Component | Agent id | Capability |
|---|---|---|
| `arcgis-assistant-navigation-agent` | `navigation` | Go to places, bookmarks, layers, features, scales |
| `arcgis-assistant-data-exploration-agent` | `data-exploration` | Query attributes, statistics, proximity, **filter features** |
| `arcgis-assistant-help-agent` | `help` | In-app help |
| `arcgis-assistant-knowledge-agent` | `knowledge` | Explore knowledge-graph data |

In 5.2 the navigation, data-exploration and help agents are built with `SkillAgent` (a Markdown
skill + SDK tools). There is **no `layer-filter` agent**: filtering is done by data-exploration.

**Routing (5.2):** `allowedAgentIds` limits routing to some registered agents. `alwaysUseAgentId`
(`always-use-agent-id`) sends every message to one custom agent with no intent routing; don't point it
at an SDK agent. The two can't be combined. Also new: `userAvatarEnabled` and `slottableRequests`.

### Concept 2: Binding, sign-in and the org requirements

Bind the assistant via `reference-element` (the `arcgis-map` or its id; `"myMap"` and `"#myMap"` both
work). It is required for the built-in agents and scoped to `arcgis-map` only. Built-in agents need a
**web map** (`item-id`), and data-exploration needs **AI vector embeddings** on its feature layers
(*Item → Settings → Manage AI vector embeddings*).

Measured with 5.2.12, with no session: the assistant mounts with the notice "You need to sign in to use
the assistant chat." and a **Sign in** link. No sign-in dialog opens by itself, no `arcgisError` fires,
and `submitMessage()` resolves after adding the user message, with no reply. 5.1 opened the sign-in
dialog on the first message instead.

After sign-in the assistant checks the org: the portal's AI assistant service URL, AI agents enabled in
the org settings and, on ArcGIS Online, the user privilege to use AI assistants. Each failure shows a
notice and fires `arcgisError`. On ArcGIS Enterprise (12.2) the privilege check is skipped (read in the
5.2.12 code; not measured).

### Concept 3: Custom agents with agent-utils (5.2 classes)

In 5.2 you build agents with `new`. Each class's `.registration` is the `AgentRegistration` the
assistant expects:

```typescript
import { FunctionAgent } from "@arcgis/ai-components/agent-utils/FunctionAgent.js";
import { createSchema } from "@arcgis/ai-components/agent-utils/createSchema.js";

const mapEl = document.querySelector("arcgis-map")!;

const layerCount = new FunctionAgent({
  name: "LayerCountAgent", // id is derived: "layercountagent"
  description: "Counts the layers in the map. Use it when users ask how many layers there are.",
  inputSchema: await createSchema({
    type: "object",
    properties: { kind: { type: "string", enum: ["feature", "all"] } },
  }),
  execute: async () => `The map has ${mapEl.map?.layers.length ?? 0} layers.`, // string → chat reply
});

const agentEl = document.createElement("arcgis-assistant-agent");
agentEl.agent = layerCount.registration;
document.querySelector("arcgis-assistant")!.appendChild(agentEl);
```

- `FunctionAgent` — your `execute(state, config)`; a string ends the turn, an object feeds the next step.
- `LLMAgent` — a `prompt` + `modelTier` (`"default" | "advanced" | "fast"`) + optional `tools`.
- `WorkflowAgent` — composes agents with sequential, parallel, router, switch, loop and conditional workflows.
- `SkillAgent` (**5.2, beta**) — `systemPrompt` + `skillLoaders` returning Markdown skills (front matter
  `name`, `description`, `allowed-tools`). SDK tools such as `goToAddress`, `queryFeatures` or
  `listLayerFields` are used by name; your own tools go in `toolLoaders`.
- `createSchema()` (**5.2**) turns a JSON Schema-style object into the Zod schema for `inputSchema` /
  `outputSchema`. Use Zod directly for anything beyond string, number, boolean, array and object.

Measured with 5.2.12: a `FunctionAgent` graph runs with no LLM and returns `outputMessage`; a
`createSchema` schema rejects a missing required field and a value outside `enum`; a `SkillAgent` builds
offline and loads its skills only when it runs. The classes use Esri's hosted model.

### Concept 4: Hand-written LangGraph agents

For full control, or your own LLM behind your own backend, write the `AgentRegistration` yourself:

```typescript
import { Annotation, StateGraph } from "@langchain/langgraph/web";

const MyWorkspace = Annotation.Root({ outputMessage: Annotation<string>() });

export const MyAgent = {
  id: "my-agent",
  name: "My Agent",
  description: "…what it does + example prompts + when NOT to use…", // CRITICAL for routing
  createGraph: () =>
    new StateGraph(MyWorkspace)
      .addNode("answer", () => ({ outputMessage: "Done." }))
      .addEdge("__start__", "answer"), // return the UNCOMPILED graph
  workspace: MyWorkspace, // must expose outputMessage
};
```

Register it with `<arcgis-assistant-agent>` and pass app objects in `context`. Tools read them from
`config?.configurable?.context`. Prompt helpers live in `orchestrator/models/prompts.js`
(`invokeToolPrompt`…), signals in `orchestrator/signals.js` and the model factory in
`orchestrator/models/chatModel.js` (`createChatModel`).

### Concept 5: 3D scenes — the workaround

The assistant will not bind to `arcgis-scene`, but a custom agent's tools are your own code. Register
**only** custom agents (then `reference-element` isn't required), pass `{ scene, view: sceneView }` as
`context` and call `view.goTo(...)`, filter `SceneLayer`s, etc. from the tools. Beta and undocumented
for 3D: validate it in your build.

## Common Pitfalls (Top 3)

### Pitfall 1: 5.1 factory functions in 5.2 code

```typescript
// ❌ Anti-pattern (5.1): the factories and the agent-utils/index.js barrel are gone in 5.2
import { createFunctionAgent } from "@arcgis/ai-components/agent-utils/index.js";
const agent = await createFunctionAgent({ name: "EchoAgent", execute: async () => "echo" });
```

```typescript
// ✅ Correct (5.2)
import { FunctionAgent } from "@arcgis/ai-components/agent-utils/FunctionAgent.js";
const agent = new FunctionAgent({ name: "EchoAgent", execute: async () => "echo" });
```

**Impact:** the import fails at build time (`ERR_PACKAGE_PATH_NOT_EXPORTED`).

### Pitfall 2: Missing a registered agent (or the wrong version pin)

```jsonc
// ❌ Anti-pattern: <arcgis-assistant> with no agent child, and a floating beta range
{ "dependencies": { "@arcgis/ai-components": "^5" } }
```

```jsonc
// ✅ Correct: register ≥1 agent; pin the exact version and re-test on upgrade
{ "dependencies": { "@arcgis/ai-components": "5.2.12" } }
```

**Impact:** the assistant can't respond; beta bumps break agents (5.2 removed the factories).

### Pitfall 3: Reading silence as "it works"

```typescript
// ❌ Anti-pattern
await assistant.submitMessage("Zoom to Bogotá"); // resolves, so the agent ran?
```

```typescript
// ✅ Correct
assistant.addEventListener("arcgisResponse", (e) => console.log(e.detail));
assistant.addEventListener("arcgisError", (e) => console.error(e.detail.message));
```

**Impact:** measured with 5.2.12: with no session, `submitMessage()` resolves, no event fires and no
reply arrives. Test with a signed-in user and listen to `arcgisResponse`.

## When to Read references/

| If you need... | Read |
|---|---|
| Assistant / agent attributes, events, methods, agent-utils API | `references/api-detail.md` |
| Assistant, FunctionAgent, SkillAgent and 3D examples | `references/examples.md` |
| More pitfalls (extended) | `references/pitfalls.md` |
| Deep custom-agent (LangGraph) build guide | repo `CUSTOM_AGENTS_GUIDE.md` |

## Related Skills

- `arcgis-core-maps` — the map the assistant acts on
- `arcgis-layers` — the data it explores
- `arcgis-authentication` — the named-user sign-in it needs
- `arcgis-knowledge-graphs` — data the knowledge agent explores
- `arcgis-3d-layers` / `arcgis-scene-environment` — 3D layers/environment a custom agent can drive

## Reference Samples

- [AI components (beta) — reference](https://developers.arcgis.com/javascript/latest/references/ai-components/)
- [Intro to agentic mapping apps](https://developers.arcgis.com/javascript/latest/agentic-apps/ai-introduction/)
- [Custom agents](https://developers.arcgis.com/javascript/latest/agentic-apps/ai-custom-agents/)
- [AI Assistant sample](https://developers.arcgis.com/javascript/latest/sample-code/ai-assistant/)
- [Esri templates](https://github.com/Esri/jsapi-resources/tree/main/templates) — `ai-components-agent-utils-*`

## Changelog

- **0.4.0** (2026-12-06): SDK 5.2. Pinned `5.2.12`. Agents are built with `new FunctionAgent()` and the
  other classes (the factories and `agent-utils/index.js` are gone). Added `SkillAgent`, `createSchema`
  (JSON Schema), `allowedAgentIds` / `alwaysUseAgentId`, `userAvatarEnabled`, `slottableRequests`, the
  GPT-6 model tiers, the helper modules that replace `utils/index.js` and Enterprise 12.2. Re-measured
  sign-in: a notice on mount, and a silent `submitMessage()` with no session. CDN → 5.2.
- **0.3.0** (2026-10-27): Validated against 5.1.27. Imports moved to `components/<tag>`; added the 5.1
  `agent-utils` path, the web-map requirement of built-in agents and the `@langchain/core` pin.
- **0.2.0** (2026-07-15): Corrected agent list (no `layer-filter`; added `knowledge`), 2D-only binding,
  auth requirements, the 5.1 orchestrator↔agent contract, LangGraph custom agents, 3D workaround.
- **0.1.0** (2026-05-31): Initial release (beta).
