---
name: arcgis-calcite
description: >
  Calcite Design System 5.2 con los map components de ArcGIS 5.2: pareja de versiones (SDK
  5.2 con Calcite ^5.2.0, instalada la 5.2.2), carga, y el layout calcite-shell /
  shell-panel / action-bar / panel alrededor de arcgis-map; temas con color-scheme y
  light-dark() (las clases calcite-mode quedan deprecadas en 5.2); nombres de íconos en
  kebab-case y el codemod normalize-calcite-icon-names; los componentes deprecados en
  Calcite 5.2 (Accordion, Inline Editable, Block Section, Block collapsible, Dropdown
  hover) y sus reemplazos; accesibilidad, incluida la focus region del mapa en 5.2
  (Shift+Alt+O); y localización con el atributo lang. Usa esta skill cuando el usuario
  arme UI con componentes calcite-* alrededor de un mapa de ArcGIS.
lang: es
version: 0.1.0
status: stable
sdk_version: ">=5.2 <6.0"
created: 2026-12-06
updated: 2026-12-06
category: widgets
tags:
  - calcite
  - design-system
  - theming
  - accessibility
  - localization
requires:
  - arcgis-core-maps
packages:
  - "@esri/calcite-components@^5.2.2"
  - "@arcgis/map-components@^5.2"
maintainer: "GeoAI LATAM"
license: MIT
---

# Calcite Design System

> **Cuándo usarla:** activa esta skill cuando el usuario arme una app de mapas ArcGIS con componentes `calcite-*`,
> cambie entre tema claro y oscuro, elija íconos, actualice Calcite a 5.2 o trabaje en accesibilidad e idioma.

## Resumen

Calcite es el design system de web components de Esri; los map components están hechos con él (el popup, la lista
de capas y la leyenda pintan `calcite-*` por dentro). Una app agrega su propio shell, paneles y acciones alrededor
de `<arcgis-map>`.

- **Qué resuelve:** un agente escribe marcado de Calcite 2.x/3.x (`calcite-mode-dark`, acordeones, `collapsible`,
  `calcite-inline-editable`) o desalinea la versión con la del SDK.
- **A quién sirve:** a quien arma la UI de una app ArcGIS JS 5.2.
- **Patrón que enseña:** una sola versión de Calcite alineada con el SDK, un layout con shell, `color-scheme` para el
  tema, íconos en kebab-case, `lang` para el idioma y la focus region del mapa para quien usa teclado.
- **Qué NO cubre:** los widgets del mapa como componentes (ver `arcgis-widgets-ui`) ni charts (ver `arcgis-charts`).

## Inicio Rápido

```typescript
import "@esri/calcite-components/components/calcite-shell";
import "@esri/calcite-components/components/calcite-shell-panel";
import "@esri/calcite-components/components/calcite-action-bar";
import "@esri/calcite-components/components/calcite-action";
import "@esri/calcite-components/components/calcite-panel";
import "@arcgis/map-components/components/arcgis-map";
```

```html
<html lang="es">
  <body style="margin:0; color-scheme: light dark">
    <calcite-shell>
      <calcite-shell-panel slot="panel-start">
        <calcite-action-bar slot="action-bar">
          <calcite-action text="Capas" icon="layers" active></calcite-action>
          <calcite-action text="Leyenda" icon="legend"></calcite-action>
        </calcite-action-bar>
        <calcite-panel heading="Capas"><!-- arcgis-layer-list --></calcite-panel>
      </calcite-shell-panel>
      <arcgis-map item-id="…" popup-component-enabled></arcgis-map>
    </calcite-shell>
  </body>
</html>
```

Medido con Calcite 5.2.2 y map components 5.2.12: el mapa llenó el slot por defecto del shell junto a un shell panel
de 305 px y su view quedó lista; `lang="es"` en un contenedor convirtió el botón del action bar en "Contraer".

## Árbol de Decisión

1. **¿Qué versión de Calcite?** La que pide `@arcgis/map-components` 5.2.12: `^5.2.2` (peer). Las notas de Calcite
   recomiendan `^5.2.0` con el SDK 5.2. En la CDN, el script del SDK carga Calcite: no agregues otro.
2. **¿Tema?** `color-scheme: light | dark | light dark` en `:root` o en cualquier contenedor; colores propios con
   `light-dark(claro, oscuro)`. No las clases `calcite-mode-*`.
3. **¿Contenido plegable?** `calcite-block` con `expandable` (dentro de `calcite-block-group` con `expand-mode`), no
   Accordion ni Block Section.
4. **¿Editar texto en el sitio?** `calcite-input`/`-text`/`-number` con `inline-edit`, no `calcite-inline-editable`.
5. **¿Menú?** `calcite-dropdown` con el `type="click"` por defecto, no `"hover"`.

**Por defecto:** shell + shell-panel + action-bar + panel, el mapa en el slot por defecto del shell.

## Patrones de Import

### ESM directo (recomendado para npm/Vite/Webpack)

```typescript
import "@esri/calcite-components/components/calcite-button"; // un import por cada tag usado
import { setAssetPath } from "@esri/calcite-components";
// Los assets (íconos, traducciones) se cargan de https://js.arcgis.com/<versión>/… por defecto; aloja solo si hace falta:
setAssetPath(new URL("/calcite/assets/", location.href));
```

### Imports dinámicos (CDN)

```html
<!-- El script del SDK registra también calcite-* (bajo demanda). No agregues un script de Calcite aparte. -->
<script type="module" src="https://js.arcgis.com/5.2/"></script>
```

### Map Components (recomendado para proyectos nuevos)

```typescript
import "@arcgis/map-components/components/arcgis-map";
import "@esri/calcite-components/components/calcite-shell";
```

## Conceptos Clave

### Concepto 1: tema con `color-scheme` y `light-dark()`

Calcite 5.2 define sus tokens con `light-dark()` (p. ej. `--calcite-color-foreground-1: light-dark(#ffffff, #2b2b2b)`)
y las clases `calcite-mode-light/dark/auto` ahora solo ponen `color-scheme`. Están deprecadas: pon `color-scheme` tú.
Medido: `--calcite-color-foreground-1` dio `rgb(255,255,255)` por defecto y `rgb(43,43,43)` tanto con
`.calcite-mode-dark` como con `color-scheme: dark`; la clase no avisó nada. `color-scheme: light dark` sigue la
preferencia del sistema (claro en Chromium headless).

### Concepto 2: componentes y propiedades deprecados en Calcite 5.2

| Deprecado (se quita en Calcite 7) | Usa | Avisa (medido) |
|---|---|---|
| `calcite-accordion`, `calcite-accordion-item` | `calcite-block-group` + `calcite-block` | no |
| `calcite-block-section` | `calcite-block` anidado | no |
| `calcite-inline-editable` | `calcite-input` / `-text` / `-number` con `inline-edit` | no |
| `calcite-block` `collapsible` | `expandable` | **sí** |
| `calcite-dropdown` `type="hover"` | `type="click"` (por defecto) | no |
| `calcite-action-bar` `expand-disabled` | `expand-toggle-disabled` | sí |
| `calcite-action-bar` `overflow-actions-disabled` | `overflow-mode="none"` | — |
| clases `calcite-mode-*` | `color-scheme` | no |

Todos siguen pintándose en 5.2.2 (alturas medidas de 32 a 70 px). Que no avisen no quiere decir que estén bien:
chequea contra `customElement.d.ts`, donde cada uno lleva `@deprecated in v5.2.0`.

### Concepto 3: nombres de íconos

Calcite 5.2 acepta kebab-case (`arrow-left-10`), camelCase (`arrowLeft10`) y la forma kebab legada (`arrow-left10`,
tipo deprecado) y dibuja el mismo ícono (medido). El rumbo es solo kebab-case (issues 14966/14967 de Calcite).
Escribe kebab-case; corre `npx @arcgis/codemod run normalize-calcite-icon-names` sobre `.tsx`. `i3dGlasses` (la
entrada del README del codemod) falla en ejecución ("icon failed to load"); `3d-glasses` e `i3DGlasses` se dibujan.

### Concepto 4: accesibilidad y la focus region del mapa (5.2)

`arcgis-map`, `arcgis-scene` y `arcgis-link-chart` tienen una **focus region**: un cuadrado centrado bajo el que quien
usa teclado mueve el mapa, y luego Enter/Espacio abre el popup de lo que queda dentro. Se muestra con
`Shift`+`Alt`/`Option`+`O` o con `focusRegionVisible`; `focusRegion` da el rectángulo en pantalla; el evento es
`arcgisViewFocusRegionSelect`; el estilo, `--arcgis-focus-region-outer-border-color`, `-inner-border-color`,
`-border-width`. El atajo está activo por defecto solo con un componente popup (`popup-component-enabled`) y
`popupDisabled` en false; `focus-region-shortcut-enabled` lo fuerza. Medido: sin el componente popup el atajo no hizo
nada; con él mostró una región de 250×250 en un mapa de 500×360, y Enter disparó `arcgisViewFocusRegionSelect`. Los
componentes de Calcite manejan su foco y ARIA; dale `text` a cada `calcite-action` y `label` a cada botón de solo ícono.

### Concepto 5: localización

Los componentes de Calcite toman el idioma del atributo `lang` más cercano (los ancestros del elemento, luego
`<html>`) y cargan sus propias traducciones; el SDK lee su locale de `<html lang>` (o `intl.setLocale()`). Medido:
`lang="es"` en un `div` contenedor dio "Contraer"; sin él, "Collapse". Para tus propios textos usa `fetch()` o una
librería de i18n: los bundles de mensajes de `intl` del SDK están deprecados en 5.2 (ver `arcgis-migration-5x`).
Pon `dir="rtl"` para idiomas de derecha a izquierda.

## Pitfalls Comunes (Top 3)

### Pitfall 1: modo oscuro con la clase vieja

```html
<!-- ❌ Anti-patrón: deprecado en Calcite 5.2, silencioso -->
<calcite-shell class="calcite-mode-dark">…</calcite-shell>
```

```css
/* ✅ Correcto */
:root { color-scheme: light dark; }
.night { color-scheme: dark; }
:root { --calcite-color-brand: light-dark(#007ac2, #009af2); }
```

**Impacto:** hoy los dos dan los mismos tokens oscuros (medido `rgb(43,43,43)`); la clase desaparece en una versión
mayor posterior y no avisa nada antes.

### Pitfall 2: Accordion y `collapsible` de ejemplos viejos

```html
<!-- ❌ Anti-patrón -->
<calcite-accordion><calcite-accordion-item heading="Filtros">…</calcite-accordion-item></calcite-accordion>
<calcite-block heading="Capas" collapsible>…</calcite-block>
```

```html
<!-- ✅ Correcto -->
<calcite-block-group expand-mode="single">
  <calcite-block heading="Filtros" expandable>…</calcite-block>
  <calcite-block heading="Capas" expandable expanded>…</calcite-block>
</calcite-block-group>
```

**Impacto:** medido: el acordeón se pintó (70 px) sin aviso; solo `collapsible` avisó
(`[block] - The [collapsible] property is deprecated…`). Escucha `calciteBlockExpand`/`calciteBlockCollapse`, no
`calciteBlockOpen`/`Close` (deprecados).

### Pitfall 3: un segundo Calcite junto al SDK

```html
<!-- ❌ Anti-patrón: Calcite 5.1 por CDN junto al SDK 5.2 -->
<script type="module" src="https://js.arcgis.com/calcite-components/5.1.1/calcite.esm.js"></script>
<script type="module" src="https://js.arcgis.com/5.2/"></script>
```

```sh
# ✅ Correcto (npm): un solo Calcite, el que declara map-components 5.2.12
npm install @arcgis/map-components@5.2 @esri/calcite-components@^5.2.2
```

**Impacto:** los custom elements se registran una vez por nombre de tag; el que carga primero gana para todos los
`calcite-*` de la página, incluidos los del popup y la lista de capas del SDK. No se midió con dos copias; la pareja
de versiones sale de la peer dependency y de las notas de Calcite 5.2.

## Cuándo leer references/

| Si necesitas... | Lee |
|---|---|
| Props de shell/panel/action-bar, deprecaciones con tipos, tokens, API de la focus region | `references/api-detail.md` |
| Layout completo con cambio de panel, selector de tema, inline edit, block group, `lang` | `references/examples.md` |
| Más pitfalls (9, medidos) | `references/pitfalls.md` |

## Skills Relacionadas

- `arcgis-core-maps` — el `<arcgis-map>` que envuelve el shell
- `arcgis-widgets-ui` — leyenda, lista de capas y búsqueda como componentes dentro de paneles
- `arcgis-starter-app` — un proyecto con Calcite ya conectado
- `arcgis-migration-5x` — codemods y las deprecaciones del SDK 5.2
- `arcgis-popup-templates` — el popup que abre la focus region

## Samples de Referencia

- [Notas de versión de Calcite 5.2](https://developers.arcgis.com/calcite-design-system/releases/v5-2/)
- [Componentes de Calcite](https://developers.arcgis.com/calcite-design-system/components/)
- [arcgis-map focusRegion](https://developers.arcgis.com/javascript/latest/references/map-components/components/arcgis-map/#focusRegion)

## Changelog

- **0.1.0** (2026-12-06): Versión inicial, Calcite 5.2.2 con map components 5.2.12. Cada afirmación cotejada con los
  `.d.ts` instalados; `tests/runtime/casos/arcgis-calcite.ts` mide los tokens del tema (clase vs `color-scheme`),
  que los cinco componentes deprecados siguen pintándose y solo `collapsible` avisa, las formas de nombre de ícono
  (`i3dGlasses` falla), `lang` en un contenedor, el layout con shell y la focus region (el atajo necesita el
  componente popup, Enter dispara el evento de selección).
