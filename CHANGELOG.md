# Changelog

All notable changes to this project are documented here. The format is based on
[Keep a Changelog](https://keepachangelog.com/) and the project follows semantic versioning.

## [2.0.0] - 2026-12-06

SDK 5.2. Every skill was moved to ArcGIS Maps SDK for JavaScript **5.2.12** (Calcite **5.2.2**) and re-validated one
by one: code blocks type-checked, snippets compiled, and a runtime case per skill run in Chromium against public Esri
services. Major version because skills now teach APIs that do not exist in 5.1 and drop ones that 5.2 removed.
Changes from 5.1 to 5.2: `docs/validacion/cambios-sdk-5.2.md`. Per-skill logs: `docs/validacion/5.2/`.

### Added

- `arcgis-migration-5x`: upgrading a 4.x / 5.0 / 5.1 app to 5.2 and preparing for 6.0 (Q1 2027). Covers the official
  `@arcgis/codemod` (run on a fixture; two bugs in its README examples found), the deprecation map, and which deprecated
  APIs warn at runtime (4 of 13 do).
- `arcgis-ai-dev-tooling`: grounding a coding agent with Esri's tools. Covers the docs MCP server
  (`developers-mcp.arcgis.com/mcp`, checked live; its doc tool takes `url`, not `page_url`), the Location Services MCP
  (beta), Esri's official agent skills, docs pages as Markdown, and a validation loop.
- `arcgis-calcite`: Calcite 5.2 around map components. Covers version pairing, layout, `light-dark()` theming, icon
  names, Calcite 5.2 deprecations, the 5.2 map focus region and localization.
- `@arcgis/common-components` as a dev dependency (`arcgis-value-picker` moved there in 5.2).
- `tests/runtime/embebido-5.2.mjs` and `cdn-5.2.mjs`.

### Changed

- All 37 existing skills: `sdk_version: ">=5.2 <6.0"`, version bump (0.3.0; `arcgis-ai-components` 0.4.0;
  `arcgis-parquet` and `hello-world` 0.2.0). Every "measured with 5.1.27" claim was re-measured on 5.2.12.
- Breaking for readers of 5.1 skills:
  - `arcgis-map-tools` no longer teaches `arcgis-measurement`, removed in 5.2.
  - `arcgis-time-animation` is rewritten on `arcgis-time-bar`, because `arcgis-time-slider` is deprecated.
  - Geometry operators use the 5.2 named exports (`bufferExecute`, `projectLoad`…).
  - The popup is driven from the map component (`popupElement`, `openPopup()`), not the view.
  - `arcgis-ai-components` builds agents with classes (`new FunctionAgent()`, `SkillAgent`).
  - Charts use the 5.2 renames.
  - Widget view models give way to the `*Model` classes and `-next` components.
- 5.2 features added where they belong:
  - layers: `SketchLayer`, `GeospatialPDFLayer`, `Query.outDistance`, `timeInfo` overrides,
    `DynamicWorkspaceLayer`, `reload()`, Parquet 5.2;
  - interaction: selection toolbar and list, the sketch 5.2 API, `ViewOptions`, `DynamicChoiceInput`;
  - map: focus region, label formatting tags, CIM callouts, time-series smart mapping;
  - 3D: global illumination, scene time zone;
  - utility networks: trace subcomponents and `traverseAssociations()`;
  - charts saved in web maps;
  - `using` / `Symbol.dispose` and ESM workers.
- `arcgis-starter-app`: the scaffold failed under pnpm 10.34 (`ERR_PNPM_IGNORED_BUILDS` from a dependency of
  `@arcgis/core` 5.2). It now writes `allowBuilds`.
- `arcgis-custom-rendering`: in 5.2.12, `consumes` declared in `RenderNode.createSubclass()` is ignored and nothing
  draws. The skill now uses `new Node({ view, consumes, produces })`.
- `arcgis-charts`: the Calcite `~5.1.2` pin is gone; charts 5.2.12 draw with Calcite 5.2.2.
- `scripts/check-code-blocks.mjs`: a temp directory per process, so parallel runs do not collide.
- `tests/runtime/correr.mjs`: `PORT` and a Vite cache per port, to run casos in parallel.
- The catalog lists 39 skills plus `hello-world` (`CATALOG` and its unit test).

## [1.2.0] - 2026-10-28

### Added

- `arcgis-parquet` 0.1.0 (beta): `ParquetLayer` with `data` (`ParquetFilesData`, `ParquetPortalItemData`),
  `geometryEncoding` for GeoParquet, WKB and x/y columns, the host requirements and what the layer cannot do.
  Measured in `tests/runtime/casos/arcgis-parquet.ts` (32 checks, all green) against Esri's public sample file and
  generated files. Silent failures found: an encoding without `spatialReference` gives `null` geometries; queries
  stop at 8000 rows with `exceededTransferLimit: false`; a WKB or custom x/y file without an encoding loads as a
  table; files with different schemas fail on query; pandas `timestamp[us]` becomes a `big-integer`.
- `tests/runtime/correr.mjs`: `/sin-rango/` and `/sin-head/` hosts, to measure a server without Range or HEAD.
- `tests/runtime/generar-parquet.py` and the 13 small `.parquet` fixtures it writes.

### Changed

- `scripts/check-code-blocks.mjs`: a free `layer` in `arcgis-parquet` blocks is a `ParquetLayer`. 1110 blocks,
  none failing.
- The catalog lists 36 skills (`CATALOG` in `scripts/lib/skill-utils.js` and its unit test).

## [1.1.0] - 2026-10-27

### Changed

- All 35 skills updated to ArcGIS Maps SDK for JavaScript 5.1.27 and validated one by one: code
  blocks type-checked (1059), a runtime case per skill in Chromium, false pitfalls removed and
  measured silent failures added. Report: `docs/validacion/INFORME.md`.
- Component imports use `<package>/components/<tag>` (the 5.x path).
- `arcgis-ai-components` 0.3.0: web-map requirement, `agent-utils` (`FunctionAgent`), pnpm pairing
  of `@langchain/core`.

### Added

- `scripts/check-code-blocks.mjs`: compiles every fenced block and checks `@arcgis/*` / `@esri/*`
  imports against the package `exports`.
- `tests/runtime/`: the runtime harness and its 35 cases.

## [1.0.0] - 2026-05-31

All 35 catalog skills (plus the `hello-world` reference) are complete, bilingual (EN/ES), and
green across the full quality gate: validate-skills, lint-frontmatter, bilingual-sync,
markdownlint, smoke (59 snippets type-checked against the real SDK 5.0.19), eval structure, and
22 validator unit tests.

### Added (Sprint 8 — QA, Docs, Release)

- Sprint 8: `arcgis-coding-components`, `arcgis-embeddable-maps` (CDN-only) — bilingual; 59 snippets total.
- v1.0.0 release: 36/36 skills passing every gate.

### Earlier (during initial development)

- Sprint 0 foundation: repo structure, `package.json` + pnpm workspace, base TypeScript config.
- Validators: `validate-skills.js` (15 rules), `lint-frontmatter.js` (10 rules),
  `bilingual-sync.js` (structural EN/ES comparison).
- Smoke runner `smoke-test.mjs` (type-checks snippets against the real SDK types).
- Triggering eval runner `eval-descriptions.mjs` (structural mode).
- `new-skill` CLI plus bilingual templates.
- CI workflows (validate, smoke, deploy-docs, integration, triggering-eval, release) and Dependabot.
- `hello-world` gold-standard reference skill.
- Vitest unit tests for the validators (22 tests).
- Sprint 1 (Core): `arcgis-starter-app`, `arcgis-core-maps`, `arcgis-core-utilities`,
  `arcgis-performance` — bilingual, with references, smoke-tested snippets, and eval JSON.
- Sprint 2 (Layers & Data): `arcgis-layers`, `arcgis-advanced-layers` (CatalogLayer),
  `arcgis-3d-layers` (GaussianSplatLayer), `arcgis-tables-forms` — bilingual, 21 smoke-tested snippets.
- Sprint 3 (Visualization): `arcgis-visualization`, `arcgis-cim-symbols`, `arcgis-smart-mapping`,
  `arcgis-feature-effects` — bilingual; 29 smoke-tested snippets total across the library.
- Sprint 4 (Interaction + Widgets): `arcgis-interaction`, `arcgis-popup-templates`, `arcgis-editing`,
  `arcgis-widgets-ui`, `arcgis-widgets-advanced` — bilingual; Map-Components-first with deprecated
  widgets flagged; 37 smoke-tested snippets total.
- Sprint 5 (Spatial + Services): `arcgis-geometry-operations` (5.0 operators API),
  `arcgis-spatial-analysis`, `arcgis-rest-services`, `arcgis-portal-content`, `arcgis-authentication`
  — bilingual; 45 smoke-tested snippets total.
- Sprint 6 (Specialized I): `arcgis-coordinates-projection` (projectOperator), `arcgis-map-tools`,
  `arcgis-arcade`, `arcgis-imagery`, `arcgis-time-animation`, `arcgis-scene-environment`
  — bilingual; 52 smoke-tested snippets total.
- Sprint 7 (Specialized II + New in 5.0): `arcgis-utility-networks`, `arcgis-knowledge-graphs`,
  `arcgis-custom-rendering` (RenderNode), `arcgis-ai-components` (beta), `arcgis-charts`
  — bilingual; added charts/ai/coding component packages; 57 smoke-tested snippets total.
