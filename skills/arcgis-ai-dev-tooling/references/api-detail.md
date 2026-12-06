# API Reference: AI Dev Tooling

> Probed live on 2026-12-06 with JSON-RPC 2.0 over curl (`Accept: application/json, text/event-stream`).
> No API key was used or stored anywhere.

## Table of Contents

- [Esri docs MCP server](#esri-docs-mcp-server)
- [MCP for ArcGIS Location Services (beta)](#mcp-for-arcgis-location-services-beta)
- [Client configuration](#client-configuration)
- [Esri developer agent skills](#esri-developer-agent-skills)
- [Docs as Markdown](#docs-as-markdown)
- [@arcgis/codemod](#arcgiscodemod)
- [Runtime facts an agent can read](#runtime-facts-an-agent-can-read)

---

## Esri docs MCP server

| | |
|---|---|
| URL | `https://developers-mcp.arcgis.com/mcp` |
| Transport | Streamable HTTP; answers as `text/event-stream` (`event: message` / `data: {…}`) |
| Server | `mcp-server-for-esri-developer-documentation` 3.3.1, protocol `2025-06-18` |
| Auth | none; no `Mcp-Session-Id` header returned (stateless: `tools/list` works without `initialize`) |
| Capabilities | tools, resources, prompts, logging (`listChanged: true`) |
| Resource | `resource://focus-areas` (`focus-area-list`, `text/markdown`) |
| Browser | not callable from a web page: CORS preflight fails (measured) |

### Tools (from `tools/list`)

```json
[
  { "name": "fetch_esri_developer_focus_areas", "inputSchema": { "properties": {} } },
  { "name": "search_esri_developer_docs",
    "inputSchema": { "properties": { "search_term": { "type": "string" }, "focus_area": { "type": "string", "default": "developers" } },
                     "required": ["search_term"] } },
  { "name": "fetch_esri_developer_doc",
    "inputSchema": { "properties": { "url": { "type": "string" } }, "required": ["url"] } }
]
```

`additionalProperties: false` on all three: an unknown argument (`page_url`) is an error.

### Focus areas (27)

`app-builders`, `arcgis-rest-js`, `calcite-design-system`, `cesiumjs`, `developers`, `esri-leaflet`,
`experience-builder`, `flutter-sdk`, `javascript-sdk`, `kotlin-sdk`, `maplibre-arcgis-plugin`,
`mapping-and-location-services`, `net-sdk`, `offline-mapping-apps`, `openlayers`, `portal-and-data-services`,
`python-api`, `qt-sdk`, `security-and-authentication`, `spatial-analysis-services`, `swift-sdk`, `unity-sdk`,
`unreal-engine-sdk`, `pro-sdk`, `geoanalytics-engine`, `geoanalytics-fabric`, `r-bridge`.

## MCP for ArcGIS Location Services (beta)

| | |
|---|---|
| URL | `https://location-services-mcp.arcgis.com/v1/mcp` |
| Auth | `Authorization: Bearer <API key or OAuth token>`; OAuth metadata at `/.well-known/oauth-protected-resource` (authorization server `https://www.arcgis.com`) |
| Account | ArcGIS Location Platform only |
| Without token | HTTP 401, `{"error":{"code":499,"message":"Token Required."}}` (measured) |
| Bad token | HTTP 401, code 498 "Token Invalid." (measured) |

| Tool | Key privilege |
|---|---|
| `find_address_candidates`, `reverse_geocode` | geocoding |
| `solve_route` | routing |
| `solve_service_area` | service area |
| `elevation_at_locations` | elevation |
| `map_with_overlay` (static map image) | static basemap tiles |
| `get_topic_fields`, `describe_location` (demographics) | GeoEnrichment |
| `buffer` | "Allow beta access" |

The tool list above comes from Esri's docs page; it could not be listed live without a key.

## Client configuration

Claude Code (CLI writes the config; `--scope project` → `.mcp.json` at the repo root):

```sh
claude mcp add --transport http --scope project esri-docs https://developers-mcp.arcgis.com/mcp
claude mcp add --transport http arcgis-location https://location-services-mcp.arcgis.com/v1/mcp \
  --header "Authorization: Bearer ${ARCGIS_API_KEY}"
claude mcp list
```

`.mcp.json` (Claude Code expands `${VAR}` from the environment):

```json
{
  "mcpServers": {
    "esri-docs": { "type": "http", "url": "https://developers-mcp.arcgis.com/mcp" },
    "arcgis-location": {
      "type": "http",
      "url": "https://location-services-mcp.arcgis.com/v1/mcp",
      "headers": { "Authorization": "Bearer ${ARCGIS_API_KEY}" }
    }
  }
}
```

Cursor (`.cursor/mcp.json`):

```json
{ "mcpServers": { "esri-docs": { "url": "https://developers-mcp.arcgis.com/mcp" } } }
```

VS Code (`.vscode/mcp.json`; the key is prompted once and stored by VS Code, not in the file):

```json
{
  "inputs": [{ "type": "promptString", "id": "arcgis-key", "description": "ArcGIS Location Platform API key", "password": true }],
  "servers": {
    "esri-docs": { "type": "http", "url": "https://developers-mcp.arcgis.com/mcp" },
    "arcgis-location": {
      "type": "http",
      "url": "https://location-services-mcp.arcgis.com/v1/mcp",
      "headers": { "Authorization": "Bearer ${input:arcgis-key}" }
    }
  }
}
```

Clients without HTTP headers: `npx mcp-remote https://location-services-mcp.arcgis.com/v1/mcp --header Authorization:${AUTH_HEADER}`
with `AUTH_HEADER="Bearer …"` in the environment.

Esri's plugin ships the docs server as Agent Plugins `mcp.json` (`"type": "streamable-http"`). Installing only the
skills does **not** register the server.

## Esri developer agent skills

`https://github.com/Esri/esri-developer-agent-skills`, Apache-2.0, synced 2026-12-04, plugin
`arcgis-sdks-and-apis-plugin` 1.0.0 (Agent Plugins 1.0; marketplace `esri-developer-agent-skills`).

| Skill | Use next to this library for |
|---|---|
| `gather-arcgis-application-requirements` | first step: purpose, scope, audience, product (Location Platform / Online / Enterprise) |
| `follow-arcgis-authentication-patterns` | app type × product × auth type matrix |
| `build-with-arcgis-maps-sdk-for-javascript` | broad JS guidance; references `cdn.md`, `package-managed.md`, `sharing-data.md`, `saved-layer-configuration.md` |
| `build-with-calcite-design-system` | Calcite in general (see also `arcgis-calcite`) |
| `build-with-arcgis-rest-js` | REST calls without the SDK |
| 10 more | MapLibre, OpenLayers, CesiumJS, Python, .NET, Flutter, Kotlin, Swift, Unity, Unreal |

Install: `npx skills add Esri/esri-developer-agent-skills` (pick skills), or as a plugin. In Claude Code:
`/plugin marketplace add Esri/esri-developer-agent-skills`, then `/plugin install arcgis-sdks-and-apis-plugin@esri-developer-agent-skills`.

## Docs as Markdown

| Page | `.md` twin | Measured |
|---|---|---|
| `…/javascript/latest/references/map-components/components/arcgis-time-bar/` | `…/arcgis-time-bar.md` | 200, `text/markdown`, front matter `name: arcgis-time-bar` |
| `…/calcite-design-system/releases/v5-2/` | `…/v5-2.md` | 404 (HTML "not found"); use `fetch_esri_developer_doc` |
| `https://developers.arcgis.com/llms.txt` | — | 404 |

## @arcgis/codemod

`npx @arcgis/codemod run <geometry-operator-renames | refactor-out-esri-namespace | normalize-calcite-icon-names> [dir]`
and `npx @arcgis/codemod deprecations audit-usages [dir]`. Node 24, TypeScript only for `run`. Details and measured
before/after: `arcgis-migration-5x`.

## Runtime facts an agent can read

| What | How |
|---|---|
| SDK version running | `import { version, fullVersion } from "@arcgis/core/kernel.js"` → `"5.2"`, `"5.2.12"` |
| Layer schema | `await layer.load(); layer.fields`, `layer.displayField`, `layer.objectIdField` |
| Component props/attributes | `node_modules/@arcgis/map-components/dist/components/<tag>/customElement.d.ts` |
| Deprecations | `@deprecated` in the `.d.ts`; console `🛑 DEPRECATED` (minority, see `arcgis-migration-5x`) |
