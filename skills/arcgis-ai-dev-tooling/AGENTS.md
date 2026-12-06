# Agent Guide: arcgis-ai-dev-tooling

How to ground yourself and verify your work on an ArcGIS Maps SDK for JavaScript 5.2 project.

## Quick Decision Tree

1. **Which SDK version?** → lockfile / `kernel.fullVersion`, never the caret range alone.
2. **API name or signature?** → installed `.d.ts` → docs MCP `search_esri_developer_docs` (`focus_area: "javascript-sdk"`)
   → `fetch_esri_developer_doc` with **`url`** (not `page_url`) → `.md` twin of the page.
3. **Real geocode/route/elevation while coding?** → MCP for ArcGIS Location Services (beta, Location Platform
   key in an env var).
4. **Upgrade?** → `@arcgis/codemod` + `arcgis-migration-5x`.
5. **Done writing?** → `tsc --noEmit` → browser (Playwright) → compare fields with `layer.fields`.

## Setup Checklist

- [ ] `esri-docs` MCP server registered (`claude mcp add --transport http --scope project esri-docs https://developers-mcp.arcgis.com/mcp`).
- [ ] Location Services MCP only if needed; key via `${ARCGIS_API_KEY}`, never in a committed file.
- [ ] Esri's skills installed if wanted; order of trust written in the project instructions.
- [ ] A command the agent can run to type-check, and one to open the app in a browser.

## Anti-patterns (one-liner reminders)

- ❌ `fetch_esri_developer_doc({ page_url })`: rejected; the argument is `url`.
- ❌ A guessed field in `where`: "Failed to execute query." with no field named.
- ❌ An API key in `.mcp.json` / `.vscode/mcp.json`: use `${VAR}` or `${input:…}`.
- ❌ Calling the docs MCP from browser code: no CORS. The `.md` pages do allow it.
- ❌ Calcite `.md` URLs: 404; use the MCP tool for Calcite pages.
- ❌ Assuming Esri's skills bring the MCP server: they do not, unless installed as the plugin.
- ❌ "It compiles" as proof: HTML attributes and prose are not type-checked; run it.

## Files in This Skill

- `SKILL.md` / `SKILL.es.md` — full guides
- `references/api-detail.md` — tool schemas, focus areas, client configs, Esri skills, `.md` docs
- `references/examples.md` — curl JSON-RPC, schema-first query, Playwright check, plugin install
- `references/pitfalls.md` — 8 pitfalls
- `scripts/snippet-schema-first.ts`, `scripts/snippet-version-check.ts`
