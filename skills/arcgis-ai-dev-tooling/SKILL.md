---
name: arcgis-ai-dev-tooling
description: >
  How a coding agent working on an ArcGIS Maps SDK for JavaScript 5.2 app grounds itself
  and checks its work, and what Esri ships for that: the Esri docs MCP server
  (developers-mcp.arcgis.com, its three tools, focus areas, the `url` parameter) with
  configs for Claude Code, Cursor and VS Code; MCP for ArcGIS Location Services (beta,
  Bearer key, Location Platform only); Esri's official agent skills and how they coexist
  with this library; docs pages as Markdown (.md); @arcgis/codemod; and a validation loop
  (installed .d.ts, real browser with Playwright, read the layer schema before querying).
  Use this skill when setting up an agent, an MCP server or a verification workflow for ArcGIS JS.
lang: en
version: 0.1.0
status: stable
sdk_version: ">=5.2 <6.0"
created: 2026-12-06
updated: 2026-12-06
category: specialized
tags:
  - mcp
  - agents
  - documentation
  - validation
  - playwright
requires:
  - arcgis-migration-5x
packages:
  - "@arcgis/core@^5.2"
maintainer: "GeoAI LATAM"
license: MIT
---

# AI Dev Tooling

> **When to use:** Activate this skill when the user sets up a coding agent (Claude Code, Cursor, Copilot, Codex…)
> for an ArcGIS JS project, asks about Esri's MCP servers or agent skills, or wants the agent to verify what it wrote.

## Overview

An agent writing ArcGIS JS code fails in three predictable ways: it writes an API from an older version, it invents a
property or field name, and it declares victory because the code compiles. Esri now ships tools for the first
problem (a docs MCP server, Markdown docs, official skills, a codemod); the other two need a validation loop.

- **Problem it solves:** answers grounded in the docs and the installed types, and code checked in a real browser.
- **Who it serves:** developers configuring an agent, and the agent itself.
- **Pattern it teaches:** read the version → ground in docs / `.d.ts` → write → type-check → run in a browser →
  read the data schema before querying.
- **What it does NOT cover:** agents *inside* the map app (`@arcgis/ai-components`): see `arcgis-ai-components`.

## Quick Start

```sh
# Claude Code: Esri's docs MCP server (Streamable HTTP, free, no key), shared with the repo via .mcp.json
claude mcp add --transport http --scope project esri-docs https://developers-mcp.arcgis.com/mcp
# Esri's official skills next to this library
npx skills add Esri/esri-developer-agent-skills
```

```json
{
  "mcpServers": {
    "esri-docs": { "type": "http", "url": "https://developers-mcp.arcgis.com/mcp" }
  }
}
```

Measured on 2026-12-06 with JSON-RPC over curl: `initialize` → `mcp-server-for-esri-developer-documentation`
3.3.1 (protocol `2025-06-18`, no session header); `tools/list` → 3 tools; 27 focus areas.

## Decision Tree

1. **Need an API name, signature or version fact?** → installed `.d.ts` first (`node_modules/@arcgis/*`), then the
   docs MCP (`search_esri_developer_docs` with `focus_area: "javascript-sdk"`), then a docs page as `.md`.
2. **Need real geocoding, routing, elevation or demographics while coding?** → MCP for ArcGIS Location Services
   (beta, Location Platform key). Not for the app at runtime: the app calls the SDK.
3. **Upgrading?** → `@arcgis/codemod` and `arcgis-migration-5x`.
4. **Wrote code?** → `tsc --noEmit`, then a real browser (Playwright), then compare queried fields with `layer.fields`.

**Default:** the installed types win over any doc, skill or memory when they disagree.

## Import Patterns

### Direct ESM (recommended for npm/Vite/Webpack)

```typescript
import { version, fullVersion } from "@arcgis/core/kernel.js";
console.log(version, fullVersion); // "5.2" "5.2.12" (measured): the SDK actually running
```

### Dynamic Imports (CDN)

```javascript
const kernel = await $arcgis.import("@arcgis/core/kernel.js");
console.log(kernel.fullVersion); // compare with the version in the <script src="https://js.arcgis.com/5.2/">
```

### Map Components (recommended for new projects)

```typescript
import "@arcgis/map-components/components/arcgis-map";
// Component docs as Markdown: https://developers.arcgis.com/javascript/latest/references/map-components/components/arcgis-map.md
```

## Key Concepts

### Concept 1: The Esri docs MCP server

`https://developers-mcp.arcgis.com/mcp`, Streamable HTTP, no auth. It searches and fetches docs; it makes no ArcGIS
service calls.

| Tool | Arguments | Returns |
|---|---|---|
| `fetch_esri_developer_focus_areas` | none | the 27 valid `focus_area` values |
| `search_esri_developer_docs` | `search_term` (required), `focus_area` (default `"developers"`) | JSON `results[]` with `title`, `url`, `text_context` |
| `fetch_esri_developer_doc` | `url` (required) | the whole page as Markdown |

Focus areas for a JS app: `javascript-sdk`, `calcite-design-system`, `arcgis-rest-js`,
`security-and-authentication`, `portal-and-data-services`, `spatial-analysis-services`. Measured: a search for
`arcgis-time-bar` in `javascript-sdk` returned 2 results; fetching its reference page returned 41 831 characters in ~1 s.

### Concept 2: MCP for ArcGIS Location Services (beta)

`https://location-services-mcp.arcgis.com/v1/mcp`, header `Authorization: Bearer <key or OAuth token>`. Needs an
**ArcGIS Location Platform** account (not Online/Enterprise) and a key with the matching privileges. Tools:
`find_address_candidates`, `reverse_geocode`, `solve_route`, `solve_service_area`, `elevation_at_locations`,
`map_with_overlay`, `get_topic_fields`, `describe_location`, `buffer` (needs "Allow beta access"). Measured without
a key: HTTP 401, `WWW-Authenticate: Bearer … error="token_required"`, body code 499 "Token Required"; a bogus token →
401 "Token Invalid" (498). Tool calls consume the account's location-service usage.

### Concept 3: Esri's official agent skills and this library

`Esri/esri-developer-agent-skills` (Apache-2.0, plugin `arcgis-sdks-and-apis-plugin` 1.0.0, 15 skills) is broad and
version-agnostic: it tells the agent to read the version from `package.json` and to look things up. This library is
narrow and measured against 5.2.12. They coexist (no name clashes: theirs are `build-with-*`, `gather-*`, `follow-*`).
Use theirs for requirements gathering and the product/auth matrix; use these for measured pitfalls. When they
disagree, check the `.d.ts`: e.g. their JS skill says `page_url`, the live tool takes `url`.

### Concept 4: Docs as Markdown

Every JS SDK docs page has a Markdown twin: replace the trailing `/` with `.md`
(`…/components/arcgis-time-bar/` → `…/components/arcgis-time-bar.md`). Measured: `200 text/markdown`, 55 860 chars,
and it is CORS-readable from a browser page. The Calcite site does **not** (`…/releases/v5-2.md` → 404): use
`fetch_esri_developer_doc` for it. `https://developers.arcgis.com/llms.txt` → 404.

### Concept 5: The validation loop

1. **Version:** read `package.json` (or the CDN URL) and, at runtime, `kernel.fullVersion`.
2. **Types:** `npx tsc --noEmit` against the installed `.d.ts`; a strike-through is a deprecation (see
   `arcgis-migration-5x`). Prose and HTML attributes are not type-checked: grep them against `customElement.d.ts`.
3. **Browser:** load the page with Playwright, wait for `viewOnReady()`, collect `console` warnings and errors.
4. **Data:** `await layer.load()` and read `layer.fields` before writing a `where` or `outFields`.

## Common Pitfalls (Top 3)

### Pitfall 1: Calling the docs tool with `page_url`

```json
{ "name": "fetch_esri_developer_doc", "arguments": { "page_url": "https://developers.arcgis.com/javascript/latest/references/map-components/components/arcgis-time-bar/" } }
```

```json
{ "name": "fetch_esri_developer_doc", "arguments": { "url": "https://developers.arcgis.com/javascript/latest/references/map-components/components/arcgis-time-bar/" } }
```

**Impact:** measured: `page_url` (as Esri's own JS skill says) returns a validation error, "url Missing required
argument … page_url Unexpected keyword argument", as tool text rather than a protocol error, so an agent may read it
as page content.

### Pitfall 2: Querying a field name you guessed

```typescript
// ❌ Anti-pattern
const layer = new FeatureLayer({ url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/0" });
const n = await layer.queryFeatureCount({ where: "POPULATION > 1000000" });
```

```typescript
// ✅ Correct
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";

const layer = new FeatureLayer({ url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/0" });
await layer.load();
const pop = layer.fields.find((f) => /pop/i.test(f.name))?.name; // "pop2000"
const n = pop ? await layer.queryFeatureCount({ where: `${pop} > 1000000` }) : 0;
```

**Impact:** measured: the guessed name rejects with only "Failed to execute query." (no field named); after reading
the 7 fields, `pop2000 > 1000000` → 9 cities.

### Pitfall 3: Putting an API key in the MCP config

```json
{ "mcpServers": { "arcgis-location": { "type": "http", "url": "https://location-services-mcp.arcgis.com/v1/mcp",
  "headers": { "Authorization": "Bearer <the real key, committed to git>" } } } }
```

```json
{ "mcpServers": { "arcgis-location": { "type": "http", "url": "https://location-services-mcp.arcgis.com/v1/mcp",
  "headers": { "Authorization": "Bearer ${ARCGIS_API_KEY}" } } } }
```

**Impact:** `.mcp.json` is meant to be committed. Claude Code expands `${VAR}` in it from the environment; keep the
key in the shell or a secret manager, scoped to the location-service privileges only.

## When to Read references/

| If you need... | Read |
|---|---|
| Tool schemas, focus areas, configs for Claude Code, Cursor, VS Code, `mcp-remote` | `references/api-detail.md` |
| curl JSON-RPC session, Playwright check, schema-first query, plugin install | `references/examples.md` |
| More pitfalls (8, measured) | `references/pitfalls.md` |

## Related Skills

- `arcgis-migration-5x` — the codemod and the deprecation audit
- `arcgis-ai-components` — agents inside the map app (SkillAgent; MCPToolProvider exists but is
  `@internal` in 5.2.12)
- `arcgis-authentication` — API keys and OAuth for the app itself
- `arcgis-layers` — querying once you know the schema
- `arcgis-starter-app` — a project the agent can type-check and run

## Reference Samples

- [ArcGIS agentic developer toolkit](https://developers.arcgis.com/ai/arcgis-agentic-developer-toolkit/)
- [MCP for ArcGIS Location Services](https://developers.arcgis.com/ai/mcp-arcgis-location-services/)
- [Esri developer agent skills](https://github.com/Esri/esri-developer-agent-skills)

## Changelog

- **0.1.0** (2026-12-06): Initial release, SDK 5.2.12. Both MCP servers probed live with JSON-RPC over curl (docs
  server 3.3.1: 3 tools, 27 focus areas, `url` accepted and `page_url` rejected; Location Services: 401 without a
  token). `tests/runtime/casos/arcgis-ai-dev-tooling.ts`: `kernel.fullVersion` 5.2.12, guessed field rejects with
  a generic message, `.md` docs CORS-readable, docs MCP not callable from a browser page (no CORS).
