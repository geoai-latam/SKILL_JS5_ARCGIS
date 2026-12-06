---
name: arcgis-ai-dev-tooling
description: >
  Cómo un agente de código que trabaja en una app del ArcGIS Maps SDK for JavaScript 5.2
  se apoya en fuentes confiables y verifica su trabajo, y qué publica Esri para eso: el
  servidor MCP de documentación de Esri (developers-mcp.arcgis.com, sus tres
  herramientas, las focus areas, el parámetro `url`) con configuración para Claude Code,
  Cursor y VS Code; MCP for ArcGIS Location Services (beta, key Bearer, solo Location
  Platform); las agent skills oficiales de Esri y cómo conviven con esta librería; la
  documentación en Markdown (.md); @arcgis/codemod; y un ciclo de validación (.d.ts
  instalados, navegador real con Playwright, leer el esquema de la capa antes de consultar).
  Usa esta skill al configurar un agente, un servidor MCP o un flujo de verificación para ArcGIS JS.
lang: es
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

# Herramientas de IA para desarrollar

> **Cuándo usarla:** activa esta skill cuando el usuario configure un agente de código (Claude Code, Cursor,
> Copilot, Codex…) para un proyecto ArcGIS JS, pregunte por los servidores MCP o las agent skills de Esri, o quiera
> que el agente verifique lo que escribió.

## Resumen

Un agente que escribe código ArcGIS JS falla de tres formas previsibles: escribe una API de una versión anterior,
inventa una propiedad o un nombre de campo, y se da por terminado porque el código compila. Esri publica ahora
herramientas para lo primero (un servidor MCP de documentación, docs en Markdown, skills oficiales, un codemod); lo
otro necesita un ciclo de validación.

- **Qué resuelve:** respuestas apoyadas en la documentación y en los tipos instalados, y código probado en un
  navegador real.
- **A quién sirve:** a quien configura un agente, y al agente mismo.
- **Patrón que enseña:** leer la versión → apoyarse en docs / `.d.ts` → escribir → chequear tipos → correr en un
  navegador → leer el esquema de los datos antes de consultar.
- **Qué NO cubre:** agentes *dentro* de la app de mapas (`@arcgis/ai-components`): ver `arcgis-ai-components`.

## Inicio Rápido

```sh
# Claude Code: el servidor MCP de documentación de Esri (Streamable HTTP, gratis, sin key), compartido con el repo vía .mcp.json
claude mcp add --transport http --scope project esri-docs https://developers-mcp.arcgis.com/mcp
# Las skills oficiales de Esri junto a esta librería
npx skills add Esri/esri-developer-agent-skills
```

```json
{
  "mcpServers": {
    "esri-docs": { "type": "http", "url": "https://developers-mcp.arcgis.com/mcp" }
  }
}
```

Medido el 2026-12-06 con JSON-RPC por curl: `initialize` → `mcp-server-for-esri-developer-documentation` 3.3.1
(protocolo `2025-06-18`, sin header de sesión); `tools/list` → 3 herramientas; 27 focus areas.

## Árbol de Decisión

1. **¿Hace falta un nombre de API, una firma o un dato de versión?** → primero los `.d.ts` instalados
   (`node_modules/@arcgis/*`), luego el MCP de docs (`search_esri_developer_docs` con
   `focus_area: "javascript-sdk"`), luego la página en `.md`.
2. **¿Geocodificación, rutas, elevación o demografía reales mientras se programa?** → MCP for ArcGIS Location
   Services (beta, key de Location Platform). No para la app en ejecución: la app llama al SDK.
3. **¿Actualización?** → `@arcgis/codemod` y `arcgis-migration-5x`.
4. **¿Código escrito?** → `tsc --noEmit`, luego un navegador real (Playwright), luego comparar los campos
   consultados con `layer.fields`.

**Por defecto:** los tipos instalados ganan sobre cualquier doc, skill o memoria cuando no coinciden.

## Patrones de Import

### ESM directo (recomendado para npm/Vite/Webpack)

```typescript
import { version, fullVersion } from "@arcgis/core/kernel.js";
console.log(version, fullVersion); // "5.2" "5.2.12" (medido): el SDK que de verdad está corriendo
```

### Imports dinámicos (CDN)

```javascript
const kernel = await $arcgis.import("@arcgis/core/kernel.js");
console.log(kernel.fullVersion); // compárala con la versión del <script src="https://js.arcgis.com/5.2/">
```

### Map Components (recomendado para proyectos nuevos)

```typescript
import "@arcgis/map-components/components/arcgis-map";
// Docs del componente en Markdown: https://developers.arcgis.com/javascript/latest/references/map-components/components/arcgis-map.md
```

## Conceptos Clave

### Concepto 1: el servidor MCP de documentación de Esri

`https://developers-mcp.arcgis.com/mcp`, Streamable HTTP, sin autenticación. Busca y trae documentación; no llama a
servicios de ArcGIS.

| Herramienta | Argumentos | Devuelve |
|---|---|---|
| `fetch_esri_developer_focus_areas` | ninguno | los 27 valores válidos de `focus_area` |
| `search_esri_developer_docs` | `search_term` (obligatorio), `focus_area` (por defecto `"developers"`) | JSON `results[]` con `title`, `url`, `text_context` |
| `fetch_esri_developer_doc` | `url` (obligatorio) | la página entera en Markdown |

Focus areas para una app JS: `javascript-sdk`, `calcite-design-system`, `arcgis-rest-js`,
`security-and-authentication`, `portal-and-data-services`, `spatial-analysis-services`. Medido: buscar
`arcgis-time-bar` en `javascript-sdk` dio 2 resultados; traer su página de referencia dio 41 831 caracteres en ~1 s.

### Concepto 2: MCP for ArcGIS Location Services (beta)

`https://location-services-mcp.arcgis.com/v1/mcp`, header `Authorization: Bearer <key o token OAuth>`. Requiere una
cuenta de **ArcGIS Location Platform** (no Online/Enterprise) y una key con los privilegios del caso. Herramientas:
`find_address_candidates`, `reverse_geocode`, `solve_route`, `solve_service_area`, `elevation_at_locations`,
`map_with_overlay`, `get_topic_fields`, `describe_location`, `buffer` (requiere "Allow beta access"). Medido sin key:
HTTP 401, `WWW-Authenticate: Bearer … error="token_required"`, cuerpo con código 499 "Token Required"; un token falso
→ 401 "Token Invalid" (498). Cada llamada consume el uso de servicios de ubicación de la cuenta.

### Concepto 3: las agent skills oficiales de Esri y esta librería

`Esri/esri-developer-agent-skills` (Apache-2.0, plugin `arcgis-sdks-and-apis-plugin` 1.0.0, 15 skills) es amplia y
agnóstica de versión: le dice al agente que lea la versión de `package.json` y que consulte. Esta librería es
específica y medida contra 5.2.12. Conviven (sin choques de nombres: las de Esri son `build-with-*`, `gather-*`,
`follow-*`). Usa las de Esri para levantar requisitos y la matriz producto/autenticación; usa estas para los pitfalls
medidos. Si discrepan, revisa el `.d.ts`: p. ej. su skill de JS dice `page_url` y la herramienta real recibe `url`.

### Concepto 4: la documentación en Markdown

Cada página de docs del SDK JS tiene su gemela en Markdown: cambia la `/` final por `.md`
(`…/components/arcgis-time-bar/` → `…/components/arcgis-time-bar.md`). Medido: `200 text/markdown`, 55 860
caracteres, y se puede leer desde una página del navegador (CORS). El sitio de Calcite **no** (`…/releases/v5-2.md`
→ 404): usa `fetch_esri_developer_doc` para Calcite. `https://developers.arcgis.com/llms.txt` → 404.

### Concepto 5: el ciclo de validación

1. **Versión:** lee `package.json` (o la URL de la CDN) y, en ejecución, `kernel.fullVersion`.
2. **Tipos:** `npx tsc --noEmit` contra los `.d.ts` instalados; un tachado es una deprecación (ver
   `arcgis-migration-5x`). La prosa y los atributos HTML no se chequean: búscalos en `customElement.d.ts`.
3. **Navegador:** carga la página con Playwright, espera `viewOnReady()`, junta los warnings y errores de `console`.
4. **Datos:** `await layer.load()` y lee `layer.fields` antes de escribir un `where` o `outFields`.

## Pitfalls Comunes (Top 3)

### Pitfall 1: llamar a la herramienta de docs con `page_url`

```json
{ "name": "fetch_esri_developer_doc", "arguments": { "page_url": "https://developers.arcgis.com/javascript/latest/references/map-components/components/arcgis-time-bar/" } }
```

```json
{ "name": "fetch_esri_developer_doc", "arguments": { "url": "https://developers.arcgis.com/javascript/latest/references/map-components/components/arcgis-time-bar/" } }
```

**Impacto:** medido: `page_url` (como dice la propia skill JS de Esri) devuelve un error de validación, "url Missing
required argument … page_url Unexpected keyword argument", como texto de la herramienta y no como error de
protocolo, así que un agente puede tomarlo como contenido de la página.

### Pitfall 2: consultar un nombre de campo adivinado

```typescript
// ❌ Anti-patrón
const layer = new FeatureLayer({ url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/0" });
const n = await layer.queryFeatureCount({ where: "POPULATION > 1000000" });
```

```typescript
// ✅ Correcto
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";

const layer = new FeatureLayer({ url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/0" });
await layer.load();
const pop = layer.fields.find((f) => /pop/i.test(f.name))?.name; // "pop2000"
const n = pop ? await layer.queryFeatureCount({ where: `${pop} > 1000000` }) : 0;
```

**Impacto:** medido: el nombre adivinado rechaza solo con "Failed to execute query." (sin nombrar el campo); tras
leer los 7 campos, `pop2000 > 1000000` → 9 ciudades.

### Pitfall 3: poner una API key en la configuración MCP

```json
{ "mcpServers": { "arcgis-location": { "type": "http", "url": "https://location-services-mcp.arcgis.com/v1/mcp",
  "headers": { "Authorization": "Bearer <the real key, committed to git>" } } } }
```

```json
{ "mcpServers": { "arcgis-location": { "type": "http", "url": "https://location-services-mcp.arcgis.com/v1/mcp",
  "headers": { "Authorization": "Bearer ${ARCGIS_API_KEY}" } } } }
```

**Impacto:** `.mcp.json` está pensado para ir al repositorio. Claude Code expande `${VAR}` desde el entorno; deja la
key en la shell o en un gestor de secretos, con solo los privilegios de servicios de ubicación necesarios.

## Cuándo leer references/

| Si necesitas... | Lee |
|---|---|
| Esquemas de las herramientas, focus areas, configuración para Claude Code, Cursor, VS Code, `mcp-remote` | `references/api-detail.md` |
| Sesión JSON-RPC por curl, chequeo con Playwright, consulta con esquema primero, instalar el plugin | `references/examples.md` |
| Más pitfalls (8, medidos) | `references/pitfalls.md` |

## Skills Relacionadas

- `arcgis-migration-5x` — el codemod y la auditoría de deprecaciones
- `arcgis-ai-components` — agentes dentro de la app de mapas (SkillAgent; MCPToolProvider existe pero es
  `@internal` en 5.2.12)
- `arcgis-authentication` — API keys y OAuth para la app misma
- `arcgis-layers` — consultar una vez que conoces el esquema
- `arcgis-starter-app` — un proyecto que el agente puede chequear y correr

## Samples de Referencia

- [ArcGIS agentic developer toolkit](https://developers.arcgis.com/ai/arcgis-agentic-developer-toolkit/)
- [MCP for ArcGIS Location Services](https://developers.arcgis.com/ai/mcp-arcgis-location-services/)
- [Esri developer agent skills](https://github.com/Esri/esri-developer-agent-skills)

## Changelog

- **0.1.0** (2026-12-06): Versión inicial, SDK 5.2.12. Los dos servidores MCP probados en vivo con JSON-RPC por curl
  (servidor de docs 3.3.1: 3 herramientas, 27 focus areas, acepta `url` y rechaza `page_url`; Location Services: 401
  sin token). `tests/runtime/casos/arcgis-ai-dev-tooling.ts`: `kernel.fullVersion` 5.2.12, el campo adivinado
  rechaza con un mensaje genérico, los `.md` se leen con CORS, el MCP de docs no se puede llamar desde una página
  (sin CORS).
