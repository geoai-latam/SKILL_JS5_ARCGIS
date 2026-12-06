# ArcGIS JS 5 Skills

Español · [English](./README.md)

Una librería bilingüe (ES/EN) de **Agent Skills** para el
[ArcGIS Maps SDK for JavaScript 5.2](https://developers.arcgis.com/javascript/). Cada skill
le da a un agente de código (Claude Code, Cursor, GitHub Copilot, Codex, OpenCode) guía
precisa y actualizada para construir aplicaciones web de mapas con el SDK.

## Por qué

El release 5.0 (febrero 2026) cambió mucho: CDN unificada, imports ESM vía
`$arcgis.import()`, **todos los widgets deprecados** en favor de Map Components, la eliminación
del namespace de tipos `__esri`, y nuevas capas como `GaussianSplatLayer`. Estas skills
codifican esos patrones para que los agentes dejen de sugerir modismos de 4.x.

## Cómo funciona el modelo bilingüe

Las Agent Skills se activan sobre **`SKILL.md`** — ese es el archivo que lee el runtime (Claude
Code, etc.) y su `description` es el trigger. `SKILL.md` está en inglés, así que el agente
**selecciona y razona desde la skill en inglés** y puede responderle al usuario en español (o
cualquier idioma) como siempre.

`SKILL.es.md` es un **acompañante en español sincronizado** para lectores y revisores humanos — no
es una segunda skill que se auto-active. El chequeo `bilingual-sync` mantiene ambos archivos
alineados estructuralmente (misma forma de headings, mismos bloques de código). En resumen: **los
docs son bilingües; la activación la maneja el `SKILL.md` en inglés.**

## Estado

**v2.0.0 — 39 skills, todas validadas contra el SDK 5.2.12** (Calcite 5.2.2). Todas las skills de la v1.2.0 pasaron
a 5.2 y se agregaron tres: `arcgis-migration-5x` (4.x/5.0/5.1 → 5.2 y el camino a 6.0), `arcgis-ai-dev-tooling` (el
servidor MCP de documentación de Esri, el MCP de Location Services (beta), las skills oficiales de Esri y
`SkillAgent`) y `arcgis-calcite` (Calcite 5.2 junto a los map components). Se revisaron una por una:

- **Que no enseñe nada deprecado.** 5.2 quita `arcgis-measurement` y `promises`/`fetchFeatures` del popup, y depreca
  el estilo `xOperator.execute` (ahora exports con nombre como `bufferExecute`), el popup de la vista (ahora
  `popupElement`/`openPopup()` en el componente), `arcgis-time-slider` (ahora `arcgis-time-bar`), `MapNotesLayer`
  (ahora `SketchLayer`), `esriConfig.workers` y los bundles de `intl`. Se barrieron bloques, prosa y HTML; los
  nombres viejos solo aparecen en bloques marcados ❌. El inventario completo de 5.1 → 5.2, con las betas y el plan
  de 6.0, está en [`docs/validacion/cambios-sdk-5.2.md`](./docs/validacion/cambios-sdk-5.2.md).
- **Que compile.** Cada bloque de código de las skills (1274) se compila contra los tipos reales de 5.2.12, con las
  APIs `@deprecated` marcadas como error, y cada import `@arcgis/*` se coteja con el `exports` del paquete. Los 71
  snippets también compilan.
- **Que corra.** Cada skill tiene un caso de runtime en `tests/runtime/casos/` que ejecuta lo que la skill afirma en
  Chromium, contra servicios públicos de Esri, y lee el resultado (los píxeles, en las de visualización). Cada
  «Medido con …» se volvió a medir en 5.2.12. La corrida completa en 5.2.12 (38 casos): **497 chequeos pasan**; el
  único que falla lo hace a propósito (muestra un getter que lanza).
- **Que no sea relleno.** Los pitfalls que ya no pasan en 5.2 se quitaron; los fallos silenciosos que aparecieron se
  agregaron con su medida.

También queda escrito lo que no se pudo medir: todo lo que pide un usuario con sesión o una API key (respuestas del
LLM del assistant, trazados de utility network, consultas a knowledge graphs, exportar un print, el MCP de Location
Services). Los registros 5.2 por skill están en [`docs/validacion/5.2/`](./docs/validacion/5.2/); el informe de 5.1
está en [`docs/validacion/INFORME.md`](./docs/validacion/INFORME.md). El catálogo está en
[`skills/README.md`](./skills/README.md).

### Los recursos de IA de Esri

Esri publica skills oficiales para agentes en
[Esri/esri-developer-agent-skills](https://github.com/Esri/esri-developer-agent-skills) (Apache-2.0, una skill amplia
por SDK, sin atarse a una versión) y un servidor MCP gratuito de documentación en
`https://developers-mcp.arcgis.com/mcp`. Complementan esta librería, que va a fondo en el SDK de JS 5.2 con cada
afirmación medida. `arcgis-ai-dev-tooling` explica cómo usar las dos juntas. Un catálogo de la comunidad con los
mismos nombres de skill, SaschaBrunnerCH/arcgis-maps-sdk-js-ai-context (SDK 5.0), ya no está en línea; queda una copia
en [GeoDaoyu/arcgis-maps-sdk-js-ai-context](https://github.com/GeoDaoyu/arcgis-maps-sdk-js-ai-context).

## Instalación

```bash
# Todas las skills, vía Skills CLI
npx skills add geoai-latam/SKILL_JS5_ARCGIS

# Una skill específica
npx skills add geoai-latam/SKILL_JS5_ARCGIS --skill arcgis-starter-app

# Marketplace de Claude Code (requiere un .claude-plugin/marketplace.json — ver abajo)
# /plugin marketplace add geoai-latam/SKILL_JS5_ARCGIS
```

## Desarrollo

```bash
pnpm install            # instala tooling + el SDK (compartido por los smoke tests)
pnpm new-skill arcgis-xyz --category=core
pnpm run validate-all   # validate-skills + lint-frontmatter + bilingual-sync
pnpm run smoke          # type-checkea todos los snippets contra los tipos reales del SDK
pnpm run test:unit      # tests unitarios de los validadores
pnpm run lint           # markdownlint
```

## Estructura del repositorio

- `skills/` — una carpeta por skill (`SKILL.md`, `SKILL.es.md`, `AGENTS.md`, `references/`, `scripts/`)
- `scripts/` — validadores y los runners de smoke/eval
- `.skills-cli/` — el generador `new-skill` y sus plantillas
- `tests/` — `unit/` (validadores), `evals/` (prompts de triggering), `integration/` (Playwright)
- `docs/planning/v2.md` — el plan maestro

## Licencia

[MIT](./LICENSE) © GeoAI LATAM
