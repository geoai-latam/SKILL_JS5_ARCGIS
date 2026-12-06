---
name: arcgis-migration-5x
description: >
  Actualiza una app del ArcGIS Maps SDK for JavaScript de 4.x, 5.0 o 5.1 a 5.2 y la deja
  lista para 6.0 (Q1 2027): el @arcgis/codemod oficial (geometry-operator-renames,
  refactor-out-esri-namespace, normalize-calcite-icon-names, más su auditoría de
  deprecaciones), el mapeo exacto viejo → nuevo para widgets, el popup del view,
  require(), __esri, workers AMD, bundles de intl, MapNotesLayer, arcgis-time-slider,
  arcgis-measurement, componentes -next, charts y las fábricas de AI components, y qué
  deprecaciones avisan en la consola (la mayoría no). Usa esta skill cuando el usuario
  actualice, migre o audite una app ArcGIS JS en busca de APIs deprecadas.
lang: es
version: 0.1.0
status: stable
sdk_version: ">=5.2 <6.0"
created: 2026-12-06
updated: 2026-12-06
category: core
tags:
  - migration
  - upgrade
  - deprecations
  - codemod
  - sdk-6
requires:
  - arcgis-core-maps
packages:
  - "@arcgis/core@^5.2"
  - "@arcgis/map-components@^5.2"
maintainer: "GeoAI LATAM"
license: MIT
---

# Migración a 5.x (y lista para 6.0)

> **Cuándo usarla:** activa esta skill cuando el usuario actualice una app ArcGIS JS a 5.2, pregunte qué quita 6.0,
> corra `@arcgis/codemod` o pregunte por qué una API vieja aparece tachada en el editor.

## Resumen

5.2 es el **último release con widgets, el popup y la UI propios del view, `require()` y `__esri`**. 6.0 (Q1 2027)
los quita. Todo sigue corriendo en 5.2, así que una app puede subir en dos pasos: primero a 5.2 con el codemod y un
chequeo de tipos limpio, después fuera de todo lo `@deprecated` antes de 6.0.

- **Qué resuelve:** un agente que actualiza de memoria escribe patrones 4.x (`view.popup`, `new Legend()`,
  `xOperator.execute`, `require`) que corren en 5.2 y se rompen en 6.0, muchas veces sin aviso.
- **A quién sirve:** a quien mantiene apps 4.x/5.0/5.1.
- **Patrón que enseña:** subir paquetes → correr los codemods → auditar → chequear tipos → arreglar con el
  mapeo → correr en un navegador.
- **Qué NO cubre:** crear una app nueva (ver `arcgis-starter-app`) ni las novedades 5.2 de cada tema.

## Inicio Rápido

```sh
# 1. La misma versión en todos los @arcgis/*; Calcite ^5.2.0 (5.2.2 es la que pide map-components 5.2.12).
npm install @arcgis/core@5.2 @arcgis/map-components@5.2 @esri/calcite-components@^5.2.2
# 2. Codemods: Node 24, solo archivos TypeScript, en el sitio (haz commit antes).
npx @arcgis/codemod run geometry-operator-renames src
npx @arcgis/codemod run refactor-out-esri-namespace src
npx @arcgis/codemod run normalize-calcite-icon-names src
# 3. Lo que sigue deprecado, con archivo:línea (no está en el README).
npx @arcgis/codemod deprecations audit-usages src --esri-only
# 4. El compilador es la verdadera compuerta.
npx tsc --noEmit
```

Medido con 5.2.12 sobre un fixture: la auditoría listó 20 usos en 5 categorías (widgets, geometry engine, arreglos
rápidos por codemod, Maps SDK, utilidades de traducción); tras los tres codemods quedaron 12, todos migraciones a mano.

## Árbol de Decisión

1. **¿De dónde viene la app?**
   - 4.x AMD (`require(["esri/Map"], …)`, rutas `esri/`) → imports ESM `@arcgis/core/*.js` o, en la CDN,
     `$arcgis.import()`. El codemod no hace esto.
   - 4.x ESM con widgets → map components (`<arcgis-map>`, `<arcgis-legend>`…), luego la lista 5.2 de abajo.
   - 5.0 / 5.1 → codemods + el mapeo 5.2.
2. **¿TypeScript?** Sí → codemods + `tsc` + la auditoría. No → el codemod no toca `.js`; usa la auditoría
   (también lee JS) y la tabla de mapeo a mano.
3. **¿Algo beta en uso** (`popupElement`, `SketchLayer`, componentes `-next`, AI components)? Fija versiones exactas.

**Por defecto:** arregla todo `@deprecated` que reporte el compilador; no esperes avisos en la consola.

## Patrones de Import

### ESM directo (recomendado para npm/Vite/Webpack)

```typescript
import { bufferExecute, type BufferExecuteOptions } from "@arcgis/core/geometry/operators/bufferOperator.js";
import type Geometry from "@arcgis/core/geometry/Geometry.js"; // en vez de __esri.Geometry
import SketchLayer from "@arcgis/core/layers/SketchLayer.js"; // en vez de MapNotesLayer (beta)
```

### Imports dinámicos (CDN)

```javascript
// En vez de require(["esri/Map", "esri/views/MapView"], (Map, MapView) => { … })
const [Map, FeatureLayer] = await $arcgis.import([
  "@arcgis/core/Map.js",
  "@arcgis/core/layers/FeatureLayer.js",
]);
```

### Map Components (recomendado para proyectos nuevos)

```typescript
import "@arcgis/map-components/components/arcgis-map";
import "@arcgis/map-components/components/arcgis-legend"; // reemplaza new Legend({ view })
import "@arcgis/map-components/components/arcgis-time-bar"; // reemplaza arcgis-time-slider
```

## Conceptos Clave

### Concepto 1: qué cambia en 5.2 y qué quita 6.0

| Viejo (corre en 5.2) | Nuevo | ¿Avisa en consola? (5.2.12) |
|---|---|---|
| `new Legend({ view })` y demás widgets | `<arcgis-legend>` etc. | sí, una vez por widget |
| `view.popup`, `view.popupEnabled` | `el.popupElement` (beta, requiere `popup-component-enabled`), `el.popupDisabled` | no |
| `view.openPopup()` / `closePopup()` | `el.openPopup()` / `el.closePopup()` | no |
| `view.ui.add()`, `widthBreakpoint` | slots del componente; `ResizeObserver` | no |
| `xOperator.execute/executeMany/load/isLoaded` | `xExecute`, `xExecuteMany`, `xLoad`, `xIsLoaded` | sí |
| `__esri.X` | `import type X from "@arcgis/core/…"` | solo al compilar |
| `require([...])` en la CDN | `$arcgis.import()` | no |
| `esriConfig.workers.*` (AMD) | worker ESM + `workers.open(url, { isESM: true })` | no |
| `intl.createJSONLoader/fetchMessageBundle` | `fetch()` o una librería de i18n | no |
| `MapNotesLayer` | `SketchLayer` (beta) | sí |
| `<arcgis-time-slider>` | `<arcgis-time-bar>` + `<arcgis-time-bar-slider>` | sí |
| `<arcgis-measurement>` | componentes por herramienta o `<arcgis-exploratory-analysis>` (beta) | **quitado**: el tag nunca se registra |

Los renombres de charts, los componentes `-next` y las clases de AI components están en `references/api-detail.md`.

### Concepto 2: el codemod, medido

`@arcgis/codemod` 5.2.12 trae tres codemods y un comando `deprecations` que el README no menciona
(`audit-usages`, `audit-definitions`). Necesita **Node 24**, edita **solo `.ts`/`.tsx`**, respeta `.gitignore`, no
tiene dry run y escribe imports **sin** la extensión `.js` (`@arcgis/core/geometry/Geometry`): agrégala si tu estilo
o la resolución de Node la necesitan. Lo que hizo sobre un fixture está en `references/examples.md`.

### Concepto 3: encontrar deprecaciones

Tres fuentes, de la más a la menos completa: el **chequeo de tipos** (etiquetas `@deprecated`: tachadas en el
editor, listadas por `deprecations audit-usages`), la **auditoría del codemod** (lee también JS plano) y la
**consola** (`🛑 DEPRECATED - …` desde core, `[arcgis-time-slider]: Deprecated since 5.2…` desde componentes).
Medido: de 13 APIs deprecadas ejercitadas en ejecución, solo 4 avisaron. Una consola limpia no prueba nada.

### Concepto 4: reemplazos beta

`popupElement`, `SketchLayer`, `arcgis-exploratory-analysis`, los componentes `-next` y todo
`@arcgis/ai-components` son `@beta`: pueden cambiar en 6.0. Fija `5.2.12` y vuelve a probar al actualizar.

## Pitfalls Comunes (Top 3)

### Pitfall 1: confiar en una consola limpia

```typescript
// ❌ Anti-patrón: "no hay avisos, no hay nada que migrar"
view.popupEnabled = false;
view.popup?.close();
view.ui.add("panel", "top-right");
```

```typescript
// ✅ Correcto: el componente es dueño del popup y de los slots de UI
const el = document.querySelector("arcgis-map")!;
el.popupDisabled = true;
await el.closePopup();
```

**Impacto:** medido con 5.2.12: `popupEnabled`, `view.popup`, `view.openPopup()`, `view.ui`, `widthBreakpoint`,
`esriConfig.workers`, los bundles de `intl` y `require()` en la CDN corrieron **sin ningún aviso de deprecación**.
Solo el compilador y la auditoría los ven.

### Pitfall 2: activar el componente popup cuando el view ya existe

```typescript
// ❌ Anti-patrón
const el = document.querySelector("arcgis-map")!;
await el.viewOnReady();
el.popupComponentEnabled = true; // tarde
await el.openPopup({ title: "Lote 7", location: el.view.center });
```

```html
<!-- ✅ Correcto: el atributo está cuando se crea el view -->
<arcgis-map popup-component-enabled item-id="…"></arcgis-map>
```

**Impacto:** medido: puesto como propiedad después de `viewOnReady()`, `popupElement` existía pero `openPopup()` lo
dejó en `open=false`; con el atributo en el marcado se abrió (`open=true`). Sin ninguno de los dos, `popupElement`
es `null`.

### Pitfall 3: esperar que el codemod termine el trabajo

```typescript
// ❌ Anti-patrón: ejemplo del README; bufferOperator no tiene un tipo `Options`
import * as bufferOperator from "@arcgis/core/geometry/operators/bufferOperator.js";
const options: bufferOperator.Options = { unit: "meters" };
```

```typescript
// ✅ Correcto: lo que escribe el codemod cuando el código usaba el nombre real (ExecuteOptions)
import { bufferExecute, type BufferExecuteOptions } from "@arcgis/core/geometry/operators/bufferOperator.js";
const options: BufferExecuteOptions = { unit: "meters" };
```

**Impacto:** medido: con la entrada del README el codemod emitió `import { type Options, … }`, que falla con TS2305.
No tocó widgets, popup, workers, intl, `MapNotesLayer` ni íconos de Calcite puestos desde TS
(`el.icon = "zoomInFixed"`, `setAttribute`, template strings): solo atributos JSX. Corre siempre `tsc` y la auditoría después.

## Lista de actualización

- [ ] Commit; la misma `5.2.x` en todos los `@arcgis/*`; `@esri/calcite-components@^5.2.2`; Node 24 para el codemod.
- [ ] Corre los tres codemods, luego `npx tsc --noEmit` y arregla lo que rompieron.
- [ ] `npx @arcgis/codemod deprecations audit-usages --esri-only`: baja la lista a cero.
- [ ] Widgets → componentes; `view.ui` → slots; popup del view → `popup-component-enabled` + métodos del componente.
- [ ] `require` → `$arcgis.import`; workers AMD → ESM; bundles de `intl` → `fetch()`.
- [ ] `<arcgis-time-slider>` → `<arcgis-time-bar>`; `<arcgis-measurement>` → componentes por herramienta.
- [ ] Corre la app en un navegador real y lee la consola; revisa las APIs beta que adoptaste.

## Cuándo leer references/

| Si necesitas... | Lee |
|---|---|
| La tabla completa viejo → nuevo (charts, `-next`, AI components, intl, workers, opciones de sketch) | `references/api-detail.md` |
| Antes/después de cada codemod, AMD → ESM, widget → componente | `references/examples.md` |
| Más pitfalls (10, medidos) | `references/pitfalls.md` |

## Skills Relacionadas

- `arcgis-core-maps` — el componente `<arcgis-map>` sobre el que queda la app migrada
- `arcgis-geometry-operations` — los operadores renombrados a fondo
- `arcgis-widgets-ui` — los componentes equivalentes a los widgets
- `arcgis-time-animation` — el componente time bar
- `arcgis-map-tools` — los componentes de medición por herramienta
- `arcgis-charts` — renombres de charts
- `arcgis-ai-components` — AI components (fábricas → clases)
- `arcgis-calcite` — deprecaciones de Calcite 5.2 y nombres de íconos
- `arcgis-ai-dev-tooling` — MCP de documentación y flujo de validación para el agente que hace la migración

## Samples de Referencia

- [Notas de versión 5.2](https://developers.arcgis.com/javascript/latest/release-notes/)
- [@arcgis/codemod en npm](https://www.npmjs.com/package/@arcgis/codemod)
- [Plan de transición a componentes](https://developers.arcgis.com/javascript/latest/components-transition-plan/)

## Changelog

- **0.1.0** (2026-12-06): Versión inicial, SDK 5.2.12. Codemod 5.2.12 corrido sobre un fixture TypeScript
  (antes/después registrado, auditoría 20 → 12 usos); `tests/runtime/casos/arcgis-migration-5x.ts` mide qué APIs
  deprecadas avisan en la consola (4 de 13), el momento del atributo del componente popup y la CDN 5.2 (`require`
  silencioso, `arcgis-measurement` sin definir).
