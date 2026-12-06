# ArcGIS JS 5 Skills

[Español](./README.es.md) · English

A bilingual (ES/EN) library of **Agent Skills** for the
[ArcGIS Maps SDK for JavaScript 5.2](https://developers.arcgis.com/javascript/). Each skill
gives an AI coding agent (Claude Code, Cursor, GitHub Copilot, Codex, OpenCode) accurate,
up-to-date guidance for building web mapping applications with the SDK.

## Why

The SDK 5.0 release (February 2026) changed a lot: a unified CDN, ESM-only imports via
`$arcgis.import()`, **all widgets deprecated** in favor of Map Components, the removal of the
`__esri` type namespace, and new layers like `GaussianSplatLayer`. These skills encode those
patterns so agents stop suggesting 4.x idioms.

## How the bilingual model works

Agent Skills activate on **`SKILL.md`** — that is the file the runtime (Claude Code, etc.) reads,
and its `description` is the trigger. `SKILL.md` is in English, so the agent **selects and reasons
from the English skill** and can answer the user in Spanish (or any language) as usual.

`SKILL.es.md` is a **synchronized Spanish companion** for human readers and reviewers — it is not a
second auto-activating skill. The `bilingual-sync` check keeps both files structurally aligned
(same heading shape, same code blocks). In short: **the docs are bilingual; activation is driven by
the English `SKILL.md`.**

## Status

**v2.0.0 — 39 skills, all validated against SDK 5.2.12** (Calcite 5.2.2). Every skill of v1.2.0 was moved to 5.2
and three were added: `arcgis-migration-5x` (4.x/5.0/5.1 → 5.2 and the road to 6.0), `arcgis-ai-dev-tooling`
(Esri's docs MCP server, the Location Services MCP (beta), Esri's official agent skills, `SkillAgent`) and
`arcgis-calcite` (Calcite 5.2 alongside the map components). Each skill was checked one by one:

- **Nothing deprecated is taught.** 5.2 removes `arcgis-measurement` and the popup `promises`/`fetchFeatures`, and
  deprecates the `xOperator.execute` style (now named exports such as `bufferExecute`), the view popup (now
  `popupElement`/`openPopup()` on the component), `arcgis-time-slider` (now `arcgis-time-bar`), `MapNotesLayer`
  (now `SketchLayer`), `esriConfig.workers` and the `intl` bundles. Code blocks, prose and HTML were swept; the old
  names only appear in blocks marked ❌. The full 5.1 → 5.2 inventory, with the betas and the 6.0 roadmap, is
  [`docs/validacion/cambios-sdk-5.2.md`](./docs/validacion/cambios-sdk-5.2.md).
- **It compiles.** Every code block in the skills (1274) is type-checked against the real 5.2.12 types, with
  `@deprecated` APIs flagged as errors, and every `@arcgis/*` import is checked against the package `exports`.
  The 71 snippets compile as well.
- **It runs.** Each skill has a runtime case in `tests/runtime/casos/` that executes what the skill claims in
  Chromium, against public Esri services, and reads the result (pixels, for the visualization skills). Every
  "Measured with …" claim was re-measured on 5.2.12. The full run on 5.2.12 (38 cases): **497 checks pass**; the one
  that fails does so on purpose (it shows a getter that throws).
- **It is not filler.** Pitfalls that no longer happen in 5.2 were removed; the silent failures found were added
  with their measurement.

What could not be measured is listed too: anything that needs a signed-in user or an API key (assistant LLM
answers, utility network traces, knowledge graph queries, print export, the Location Services MCP). The 5.2
per-skill records are in [`docs/validacion/5.2/`](./docs/validacion/5.2/); the 5.1 report, in Spanish, is
[`docs/validacion/INFORME.md`](./docs/validacion/INFORME.md). The catalog is [`skills/README.md`](./skills/README.md).

### Esri's own AI resources

Esri publishes official agent skills at
[Esri/esri-developer-agent-skills](https://github.com/Esri/esri-developer-agent-skills) (Apache-2.0, one broad
skill per SDK, version-agnostic) and a free docs MCP server at `https://developers-mcp.arcgis.com/mcp`. They
complement this library: this one goes deep on the JS SDK 5.2, with every claim measured. `arcgis-ai-dev-tooling`
explains how to use both together. A community catalog with the same skill names,
SaschaBrunnerCH/arcgis-maps-sdk-js-ai-context (SDK 5.0), is no longer online; a snapshot survives at
[GeoDaoyu/arcgis-maps-sdk-js-ai-context](https://github.com/GeoDaoyu/arcgis-maps-sdk-js-ai-context).

## Install

```bash
# All skills, via the Skills CLI
npx skills add geoai-latam/SKILL_JS5_ARCGIS

# A specific skill
npx skills add geoai-latam/SKILL_JS5_ARCGIS --skill arcgis-starter-app

# Claude Code marketplace (requires a .claude-plugin/marketplace.json — see below)
# /plugin marketplace add geoai-latam/SKILL_JS5_ARCGIS
```

## Develop

```bash
pnpm install            # installs tooling + the SDK (shared by smoke tests)
pnpm new-skill arcgis-xyz --category=core
pnpm run validate-all   # validate-skills + lint-frontmatter + bilingual-sync
pnpm run smoke          # type-checks all snippets against the real SDK types
pnpm run test:unit      # validator unit tests
pnpm run lint           # markdownlint
```

## Repository layout

- `skills/` — one folder per skill (`SKILL.md`, `SKILL.es.md`, `AGENTS.md`, `references/`, `scripts/`)
- `scripts/` — validators and the smoke/eval runners
- `.skills-cli/` — the `new-skill` generator and its templates
- `tests/` — `unit/` (validators), `evals/` (triggering prompts), `integration/` (Playwright)
- `docs/planning/v2.md` — the master plan

## License

[MIT](./LICENSE) © GeoAI LATAM
