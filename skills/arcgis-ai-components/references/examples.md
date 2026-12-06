# Examples: AI Components (Beta)

## Example 1: Add the assistant (2D web map)

**Use case:** a chat assistant bound to a 2D web map.

```html
<arcgis-map id="myMap" item-id="<webmap-id>"></arcgis-map>
<arcgis-assistant reference-element="#myMap"
  heading="My Assistant"
  description="Explore and navigate this map using natural language">
  <arcgis-assistant-navigation-agent></arcgis-assistant-navigation-agent>
  <arcgis-assistant-data-exploration-agent></arcgis-assistant-data-exploration-agent>
</arcgis-assistant>
```

```typescript
import "@arcgis/ai-components/components/arcgis-assistant";
import "@arcgis/ai-components/components/arcgis-assistant-navigation-agent";
import "@arcgis/ai-components/components/arcgis-assistant-data-exploration-agent";
import "@arcgis/map-components/components/arcgis-map";
```

**Notes:**

- `reference-element` accepts only `arcgis-map` (2D). It's required when built-in agents are registered.
- The assistant needs ≥1 registered agent. Enable only the ones you need — fewer = more predictable.
- For data-exploration, generate AI vector embeddings on the web map's feature layers in ArcGIS Online.

---

## Example 2: The four built-in agents

**Use case:** enable navigation + data-exploration + help + knowledge.

```html
<arcgis-assistant reference-element="#myMap">
  <arcgis-assistant-navigation-agent></arcgis-assistant-navigation-agent>
  <arcgis-assistant-data-exploration-agent></arcgis-assistant-data-exploration-agent>
  <arcgis-assistant-help-agent></arcgis-assistant-help-agent>
  <arcgis-assistant-knowledge-agent></arcgis-assistant-knowledge-agent>
</arcgis-assistant>
```

**Notes:**

- `knowledge` (5.1+) explores knowledge-graph data. There is **no** `layer-filter` agent — filtering
  is done by data-exploration.

---

## Example 3: Register a custom agent (LangGraph)

**Use case:** add domain tools the built-in agents don't cover.

```tsx
// React 19 / JSX
<arcgis-assistant reference-element="#myMap">
  <arcgis-assistant-data-exploration-agent></arcgis-assistant-data-exploration-agent>
  <arcgis-assistant-agent agent={MyAgent} context={{ map, view, graphicsLayer }} />
</arcgis-assistant>
```

```typescript
// MyAgent.ts (shape only — see CUSTOM_AGENTS_GUIDE.md for the full graph)
import { StateGraph } from "@langchain/langgraph/web";

export const MyAgent = {
  id:          "my-agent",
  name:        "My Agent",
  description: "Executes X on map layers. Use ONLY for X. Do NOT use for attribute queries or navigation. " +
               "Examples: 'do X on the parcels layer'.",
  createGraph: () => new StateGraph(MyWorkspace)
    .addNode("agentLLM", agentLLM)
    .addNode("agentTools", agentTools)
    .addEdge("__start__", "agentLLM")
    .addConditionalEdges("agentLLM", hasToolCalls)
    .addEdge("agentTools", "__end__") as any,
  workspace: MyWorkspace, // AnnotationRoot exposing `messages` + `outputMessage`
};
```

**Notes:**

- `description` drives orchestrator routing — be specific, add examples and "do NOT use" clauses.
- `createGraph` returns an **uncompiled** graph. `workspace` must expose `outputMessage`.
- Needs a bundler + `@langchain/langgraph @langchain/core zod`: LangGraph is not on the CDN.

---

## Example 4: Custom agent driving a 3D scene (digital-twin pattern)

**Use case:** the assistant controls a `SceneView` (no built-in ArcGIS agents).

```tsx
<>
  <arcgis-scene id="myScene" item-id="<webscene-id>"></arcgis-scene>
  <arcgis-assistant heading="Digital Twin Assistant">
    {/* No reference-element and no built-in ArcGIS agents → 3D is possible */}
    <arcgis-assistant-agent agent={SceneAgent} context={{ scene, view: sceneView, graphicsLayer }} />
  </arcgis-assistant>
</>
```

**Notes:**

- The assistant won't bind a scene via `reference-element`, but a **custom agent's tools are your own
  code** — pass the `SceneView` in `context` and drive it (`view.goTo(...)`, filter `SceneLayer`s,
  toggle floors, set daylight/weather, highlight 3D objects).
- Register **only** custom agents so `reference-element` isn't required. Validate — beta, undocumented for 3D.

---

## Example 5: Pin the beta version

**Use case:** stable builds against a moving beta.

```jsonc
// package.json
{ "dependencies": { "@arcgis/ai-components": "5.2.12", "@langchain/core": "^1.3.1" } }
```

**Notes:**

- Avoid floating ranges for beta packages. Re-test when bumping: 5.1 changed the orchestrator↔agent
  contract and 5.2 removed the agent-utils factories. Esri's own 5.2 templates use `^5.2.1`; pin anyway.
- The direct `@langchain/core` is insurance for pnpm. Measured with 5.2.12: with it, pnpm keeps one copy
  (1.3.1) shared by ai-components, LangGraph and LangChain. On 5.1, without it, pnpm paired
  `langchain@1.5` with core 1.1 and Vite failed (`Missing "./utils/gateway" specifier`).

---

## Example 6: A custom agent with `FunctionAgent` (no hand-written graph)

**Use case:** a deterministic action the assistant can route to, without writing LangGraph.

```typescript
import "@arcgis/ai-components/components/arcgis-assistant";
import "@arcgis/ai-components/components/arcgis-assistant-agent";
import { FunctionAgent } from "@arcgis/ai-components/agent-utils/FunctionAgent.js";

const mapEl = document.querySelector("arcgis-map")!;
await mapEl.viewOnReady();
const home = mapEl.view.viewpoint.clone(); // the view the app opened with

const zoomHome = new FunctionAgent({
  name: "ZoomHomeAgent",
  description: "Returns the map to its initial extent. Use it when users ask to go back or reset the view.",
  execute: async () => {
    await mapEl.view.goTo(home);
    return "Back to the initial view.";
  },
});

const assistant = document.querySelector("arcgis-assistant")!;
const agentEl = document.createElement("arcgis-assistant-agent");
agentEl.agent = zoomHome.registration;
assistant.appendChild(agentEl);
```

**Notes:**

- `execute` returning a string ends the turn with that reply; returning an object passes it to the next
  step of a workflow. Add `inputSchema` / `outputSchema` (Zod) to validate.
- The `id` is the name in lowercase (`zoomhomeagent`). The `description` drives routing, as with any agent.
- Still needs a signed-in named user: the orchestrator runs on Esri's model.

---

## Example 7: A `SkillAgent` with a Markdown skill and SDK tools (5.2, beta)

**Use case:** describe the agent's job in Markdown and reuse the tools of the SDK agents.

```typescript
import { SkillAgent } from "@arcgis/ai-components/agent-utils/SkillAgent.js";

const fieldsSkill = `---
name: summarize-layer
description: Summarizes the fields of a map layer.
allowed-tools: listLayerFields getStatistics
---
When asked about a layer, call listLayerFields, then getStatistics for the numeric fields the user names.
Answer in two or three sentences.`;

const layerSummary = new SkillAgent({
  id: "layer-summary",
  name: "Layer Summary",
  description: "Summarizes the fields and value ranges of a map layer. Use it for 'what is in this layer?'.",
  systemPrompt: "You answer questions about the fields of the layers in the user's web map.",
  skillLoaders: [async () => fieldsSkill],
  modelTier: "fast",
});

const agentEl = document.createElement("arcgis-assistant-agent");
agentEl.agent = layerSummary.registration;
document.querySelector("arcgis-assistant")!.appendChild(agentEl);
```

**Notes:**

- Front matter accepts only `name`, `description` and `allowed-tools` (space-separated). SDK tools are
  used by name; your own go in `toolLoaders: { myTool: async () => myFunctionTool }`.
- With several `skillLoaders`, the model first sees only names and descriptions and opens the skill it
  needs. Measured with 5.2.12: building the agent does not call the loaders.
- `getStatistics`, `findRelevantLayers` and the other data tools need the web map (and some, embeddings).

---

## Example 8: Route only to some agents, or always to one (5.2)

**Use case:** keep the orchestrator away from agents a page doesn't need, or hand every message to your
own parent agent.

```typescript
const assistant = document.querySelector("arcgis-assistant")!;

// Only these registered agents can be picked by intent routing:
assistant.allowedAgentIds = ["navigation", "help"];
```

```html
<!-- Or: every message goes to this custom agent, which orchestrates its own sub-agents -->
<arcgis-assistant always-use-agent-id="my-parent-agent"> … </arcgis-assistant>
```

**Notes:**

- SDK agent ids: `navigation`, `data-exploration`, `help`, `knowledge`. A custom agent's id is its `id`,
  or its `name` in lowercase.
- The typings say the two can't be combined and that `alwaysUseAgentId` must not point to an SDK agent.
  Not measured: without a session the orchestrator never starts, so neither has an observable effect.

---

## Example 9: `FunctionAgent` from the CDN (5.2)

**Use case:** a no-build page that adds a deterministic agent.

```html
<script type="module" src="https://js.arcgis.com/5.2/"></script>
<arcgis-map id="myMap" item-id="<webmap-id>"></arcgis-map>
<arcgis-assistant reference-element="#myMap">
  <arcgis-assistant-navigation-agent></arcgis-assistant-navigation-agent>
</arcgis-assistant>
<script type="module">
  const { FunctionAgent } = await $arcgis.import("@arcgis/ai-components/agent-utils/FunctionAgent.js");
  const hello = new FunctionAgent({
    name: "HelloAgent",
    description: "Greets the user. Use it only when the user says hello.",
    execute: async () => "Hello! Ask me to go somewhere on the map.",
  });
  const agentEl = document.createElement("arcgis-assistant-agent");
  agentEl.agent = hello.registration;
  document.querySelector("arcgis-assistant").appendChild(agentEl);
</script>
```

**Notes:**

- Measured with 5.2.12: `$arcgis.import` returns the class and its graph runs (`outputMessage` set).
- `@langchain/langgraph` is not on the CDN; a hand-written LangGraph agent still needs a bundler.
