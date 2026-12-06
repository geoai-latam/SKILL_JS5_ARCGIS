# Extended Pitfalls: AI Components (Beta)

> Extends the Top 3 in SKILL.md. Format: Anti-pattern / Correct / Impact / Diagnosis.

## Pitfall 1: Built-in agents on a map that is not a web map

### Anti-pattern

```html
<arcgis-map id="myMap" basemap="osm" center="-74,4.6" zoom="5"></arcgis-map>
<arcgis-assistant reference-element="myMap">
  <arcgis-assistant-navigation-agent></arcgis-assistant-navigation-agent>
</arcgis-assistant>
```

### Correct

```html
<arcgis-map id="myMap" item-id="<webmap-id>"></arcgis-map>
<arcgis-assistant reference-element="myMap">
  <arcgis-assistant-navigation-agent></arcgis-assistant-navigation-agent>
</arcgis-assistant>
```

### Impact

Measured with 5.1.27 (signed in): the assistant renders, emits `arcgisError("WebMap portal item is
missing.")` on mount, and every `submitMessage()` rejects with `Orchestrator not initialized yet.`
Not re-measured with 5.2.12: with no session the sign-in notice comes first and hides it.

### Diagnosis

The chat UI looks fine but never answers → listen to `arcgisError`; load the map from a web map item
(with AI vector embeddings for data-exploration).

---

## Pitfall 2: Importing from `dist/components`

### Anti-pattern

```typescript
import "@arcgis/ai-components/dist/components/arcgis-assistant";
```

### Correct

```typescript
import "@arcgis/ai-components/components/arcgis-assistant";
```

### Impact

The `dist/...` path is not in the package's `exports`: Vite fails with `Missing
"./dist/components/arcgis-assistant" specifier` and Node with `ERR_PACKAGE_PATH_NOT_EXPORTED`.
`tsc` resolves it by directory and reports nothing, so the error only shows at build time.

### Diagnosis

Type-checks but the dev server or build fails on the import → use `components/<tag>`.

---

## Pitfall 3: pnpm pairs incompatible LangChain packages

### Anti-pattern

```jsonc
// package.json — relying on @arcgis/ai-components' own ranges
{ "dependencies": { "@arcgis/ai-components": "5.2.12" } }
```

### Correct

```jsonc
{ "dependencies": { "@arcgis/ai-components": "5.2.12", "@langchain/core": "^1.3.1" } }
```

### Impact

On 5.1.27, pnpm installed `langchain@1.5.20` (wants `@langchain/core ^1.3.0`) next to
`@langchain/core@1.1.48`, and Vite failed with `Missing "./utils/gateway" specifier in "@langchain/core"`.
Measured with 5.2.12 and the direct dependency: a single `@langchain/core` 1.3.1, shared by
ai-components, `langchain` 1.5.20, `@langchain/langgraph` 1.5.3 and `@langchain/openai` 1.8.6. 5.2.12
asks for `^1.2.9`; the install without the direct dependency was not measured.

### Diagnosis

The error names `@langchain/core` from inside `langchain` → add `@langchain/core@^1.3.0` as a direct
dependency and reinstall. Check with `pnpm why @langchain/core` that only one version is left.

---

## Pitfall 4: Expecting the assistant to work on a 3D scene

### Anti-pattern

```html
<!-- arcgis-scene is NOT a valid reference-element -->
<arcgis-assistant reference-element="#myScene"> … </arcgis-assistant>
```

### Correct

```tsx
<arcgis-assistant>
  {/* 3D: register ONLY custom agents; drive the SceneView from tools via context */}
  <arcgis-assistant-agent agent={SceneAgent} context={{ scene, view: sceneView }} />
</arcgis-assistant>
```

### Impact

`reference-element` is scoped to `arcgis-map` only; built-in agents silently do nothing on a scene.

### Diagnosis

Assistant loads but navigation/data-exploration never affect the 3D view → move logic into a custom
agent's tools (SKILL Concept 4).

---

## Pitfall 5: Wrong auth model (API key / anonymous / old Enterprise)

### Anti-pattern

```typescript
esriConfig.apiKey = "…"; // API keys do NOT enable AI components in public apps
// or pointing the app at an ArcGIS Enterprise portal older than 12.2
```

### Correct

```typescript
// OAuth2 named-user sign-in to an ArcGIS Online org, or (5.2+) an ArcGIS Enterprise 12.2 portal,
// with AI features and AI agents enabled.
```

### Impact

The assistant fails to initialize or refuses to respond.

### Diagnosis

Measured with 5.2.12 and no session: the assistant shows "You need to sign in to use the assistant chat."
with a **Sign in** link on mount; no dialog opens, no event fires and `submitMessage()` resolves without
a reply. After sign-in, the org checks show their own notice and fire `arcgisError`: a missing AI
assistant service URL, AI agents not enabled, or (ArcGIS Online) a role without the AI-assistant
privilege. Keep a non-AI path for essential tasks: anonymous visitors cannot use it.

---

## Pitfall 6: Custom agent returns a blank chat reply

### Anti-pattern

```typescript
// workspace has no `outputMessage`, or graph nodes never set it
function respond(state: { messages: unknown[] }, response: { content?: unknown }) {
  return { messages: [...state.messages, response] };
}
```

### Correct

```typescript
function respond(state: { messages: unknown[] }, response: { content?: unknown }) {
  return { messages: [...state.messages, response], outputMessage: String(response.content ?? "") };
}
```

### Impact

The agent runs but the orchestrator renders an empty message (it reads `state.outputMessage`).

### Diagnosis

Tool executes / map updates but chat is blank → add `outputMessage` to the `AnnotationRoot` and set
it in every node. Also return the **uncompiled** graph from `createGraph`, or use a `FunctionAgent` /
`LLMAgent`, which wire `outputMessage` for you.

---

## Pitfall 7: Helpers imported from the deprecated `utils/index.js`

### Anti-pattern

```typescript
import { invokeToolPrompt, sendTraceMessage } from "@arcgis/ai-components/utils/index.js";
```

### Correct

```typescript
import { invokeToolPrompt } from "@arcgis/ai-components/orchestrator/models/prompts.js";
import { sendTraceMessage } from "@arcgis/ai-components/orchestrator/signals.js";
```

### Impact

In 5.2.12 the re-exports in `utils/index.js` are `@deprecated` ("use the corresponding export from its
owning module"). They still work; expect them to go in a later beta.

### Diagnosis

Your editor strikes through the import → move it to the module in the table of `api-detail.md`.

---

## Pitfall 8: Trusting a resolved `submitMessage()`

### Anti-pattern

```typescript
const assistant = document.querySelector("arcgis-assistant")!;
await assistant.submitMessage("How many parcels are there?");
console.log("Answered"); // nothing was answered
```

### Correct

```typescript
const assistant = document.querySelector("arcgis-assistant")!;
assistant.addEventListener("arcgisResponse", (e) => console.log(e.detail.content ?? ""));
assistant.addEventListener("arcgisError", (e) => console.error(e.detail.message));
await assistant.submitMessage("How many parcels are there?");
```

### Impact

Measured with 5.2.12: with no session, `submitMessage()` resolved, `messages` held only the user message,
and neither `arcgisResponse` nor `arcgisError` fired. 5.1 kept it pending behind a sign-in dialog.

### Diagnosis

The chat shows the question and nothing else → look at the notice at the top of the assistant (sign-in
or an org check) and listen to `arcgisResponse` / `arcgisError`.
