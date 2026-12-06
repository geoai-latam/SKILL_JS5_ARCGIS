# `arcgis-ai-dev-tooling` contra el SDK 5.2.12 — nueva (v0.1.0)

**Veredicto:** aporta (nueva). Cubre un hueco real de la librería ("MCP" aparecía 0 veces): cómo un agente se apoya
en la documentación de Esri y verifica su trabajo. Corrige errores concretos: el parámetro `page_url` que la propia
skill de Esri enseña (la herramienta real recibe `url`), consultar campos adivinados, y poner la API key en un
archivo de configuración que va al repositorio.

## Qué cubre

- Servidor MCP de documentación (`https://developers-mcp.arcgis.com/mcp`): herramientas, focus areas, parámetro
  `url`, configuración para Claude Code (`.mcp.json`, `claude mcp add --transport http`), Cursor y VS Code.
- MCP for ArcGIS Location Services (beta): header `Authorization: Bearer`, solo Location Platform, herramientas.
- Las agent skills oficiales de Esri (15, plugin `arcgis-sdks-and-apis-plugin` 1.0.0) y cómo conviven con estas.
- Documentación en Markdown (`.md`), el codemod (remite a `arcgis-migration-5x`) y el ciclo de validación: `.d.ts`
  instalados, navegador real con Playwright, leer el esquema de la capa antes de consultar.
- No cubre los agentes dentro de la app (`@arcgis/ai-components`): remite a `arcgis-ai-components`.

## Medido

**MCP por curl (JSON-RPC, 2026-12-06, sin ninguna key):**

- Docs: `initialize` → `mcp-server-for-esri-developer-documentation` 3.3.1, protocolo `2025-06-18`, respuesta SSE,
  sin `Mcp-Session-Id` (`tools/list` funciona sin `initialize`). 3 herramientas, 27 focus areas, recurso
  `resource://focus-areas`. Búsqueda `arcgis-time-bar` en `javascript-sdk`: 2 resultados. `fetch_esri_developer_doc`
  con `url`: 41 831 caracteres en ~1 s; con `page_url`: error de validación devuelto como texto de la herramienta.
  La página de notas de Calcite 5.2 por la herramienta: 23 718 caracteres.
- Location Services: sin token, HTTP 401 con `WWW-Authenticate: Bearer … error="token_required"` y código 499
  "Token Required."; token falso, 401 con código 498 "Token Invalid."; metadatos OAuth con servidor de
  autorización `https://www.arcgis.com`.
- Docs en Markdown: `…/arcgis-time-bar.md` → 200 `text/markdown`, 55 860 caracteres; `…/calcite-design-system/releases/v5-2.md`
  → 404; `llms.txt` → 404.

**Ejecución** (`tests/runtime/casos/arcgis-ai-dev-tooling.ts`, 5/5 en verde): `kernel.version` 5.2 y `fullVersion`
5.2.12; consulta con `POPULATION` (campo adivinado) rechaza con solo "Failed to execute query."; tras `load()`, 7
campos y `pop2000 > 1000000` → 9 ciudades; el `.md` se lee desde una página (CORS ok); el MCP de docs no se puede
llamar desde una página (falla el preflight CORS).

## Hallazgos para el inventario

- La skill oficial de Esri `build-with-arcgis-maps-sdk-for-javascript` dice `page_url`; el esquema real usa `url` con
  `additionalProperties: false`.
- Los `.md` existen para el SDK JS pero no para el sitio de Calcite.

## Sin medir

- Las herramientas de Location Services con una key real (no se usó ninguna key, a propósito).
- La instalación del plugin de Esri en un cliente real (comandos tomados del README de Esri y de la sintaxis de
  plugins de Claude Code). Las configuraciones de Cursor y VS Code siguen el formato documentado de cada cliente, sin
  probarlas aquí.
