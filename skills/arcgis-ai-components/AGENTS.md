# Agent Guide: arcgis-ai-components (BETA)

Quick-reference for AI Components. Read before adding an assistant. SDK 5.2 (`@arcgis/ai-components` 5.2.12, beta).

## Quick Decision Tree

1. **Chat assistant on a 2D web map?** → `arcgis-assistant` + built-in agents.
2. **Capabilities?** → navigation / data-exploration / help / knowledge. *(No `layer-filter`: filtering is in data-exploration.)*
3. **Domain logic, custom tools, or a 3D scene?** → custom agent: `new FunctionAgent()`, `new LLMAgent()`,
   `new WorkflowAgent()`, `new SkillAgent()` (5.2, Markdown skills) or a hand-written LangGraph graph.
4. **Routing control?** → `allowedAgentIds` (only these agents) or `alwaysUseAgentId` (always this one) — 5.2.

## Setup Checklist

- [ ] Pin `@arcgis/ai-components` exactly: `5.2.12` (beta; 5.2 removed the agent-utils factories).
- [ ] Import from `@arcgis/ai-components/components/<tag>` — `dist/components/...` is not exported (Vite fails).
- [ ] Built-in agents need a **web map** (`item-id`): otherwise `WebMap portal item is missing.`
- [ ] Import agent-utils classes from their own modules (`agent-utils/FunctionAgent.js`…), helpers from
  `orchestrator/models/prompts.js`, `orchestrator/signals.js`, `orchestrator/models/chatModel.js`.
- [ ] With pnpm, add `@langchain/core@^1.3.1` directly; `pnpm why @langchain/core` shows one version.
- [ ] Register **≥1 agent** (built-in or custom) — the assistant needs one to work.
- [ ] Bind built-in agents via `reference-element` → **`arcgis-map` only (2D, no SceneView)**.
- [ ] Auth: named-user OAuth sign-in to ArcGIS Online, or ArcGIS Enterprise 12.2 (5.2+), with AI
  features and AI agents enabled. No API keys. Without a session the assistant shows a sign-in notice.
- [ ] data-exploration needs **AI vector embeddings** generated on the web map's layers.
- [ ] agent-utils classes work from npm and from the CDN (`$arcgis.import`). Hand-written LangGraph agents
  need a bundler: `createGraph` returns an **uncompiled** graph; the workspace exposes `outputMessage`.
- [ ] Schemas: `createSchema({ type: "object", properties, required })` or Zod.
- [ ] Listen to `arcgisResponse` / `arcgisError`: a resolved `submitMessage()` proves nothing.
- [ ] Scope/guard the data the assistant can access.

## Anti-patterns (one-liner reminders)

- ❌ Expecting `arcgis-scene`/SceneView to work with `reference-element` (2D only).
- ❌ Floating beta versions (`^5`).
- ❌ 5.1 factories (`createFunctionAgent`…) or `agent-utils/index.js` (gone in 5.2).
- ❌ Helpers from `utils/index.js` (deprecated re-exports in 5.2).
- ❌ Building on `@internal` pieces: MCP tool providers, observation components, read-aloud, speech input.
- ❌ `import "@arcgis/ai-components/dist/components/..."` (type-checks, fails in Vite/Node).
- ❌ Built-in agents on a map with only `basemap=` (no web map → orchestrator never initializes).
- ❌ Assistant with no registered agent.
- ❌ Assuming API keys, anonymous users or Enterprise before 12.2 work for the assistant.
- ❌ Custom agent whose workspace/nodes don't set `outputMessage` (blank chat).

## 3D scenes (workaround)

The assistant won't bind a scene, but a **custom agent's tools are your own code**. Register only
custom agents (so `reference-element` isn't required), pass the `SceneView` in `context`, and drive
it from tools. See SKILL Concept 5 + `examples.md` Example 4.

## Files in This Skill

- `SKILL.md` / `SKILL.es.md` — full guides
- `references/api-detail.md` — assistant / agents / custom-agent API
- `references/examples.md` — setup + custom-agent + 3D examples
- `references/pitfalls.md` — extended troubleshooting
- `scripts/snippet-assistant.ts`
- (repo) `CUSTOM_AGENTS_GUIDE.md` — deep LangGraph build guide
