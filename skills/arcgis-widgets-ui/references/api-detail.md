# API Reference: Widgets & UI (Components)

## Table of Contents

- [Core UI components](#core-ui-components)
- [Beta -next components](#beta--next-components)
- [Search sources](#search-sources)
- [Placement and binding](#placement-and-binding)
- [Models for a hand-built UI](#models-for-a-hand-built-ui)
- [Deprecated widget equivalents](#deprecated-widget-equivalents)

---

## Core UI components

All import from `@arcgis/map-components/components/<tag>`.

| Component | Purpose | Useful attributes |
|---|---|---|
| `arcgis-legend` | Symbology key (more compact layout in 5.2) | `basemap-legend-visible`, `hide-layers-not-in-current-view`, `legend-style` |
| `arcgis-layer-list` | Toggle/reorder layers | `drag-enabled`, `show-filter` |
| `arcgis-search` | Geocode / find features | `sources`, `max-results`, `popup-disabled`, `hide-sources-menu` (5.2); World Geocoding Service by default |
| `arcgis-basemap-gallery` | Switch basemap | `source` |
| `arcgis-expand` | Collapse other components | `expanded`, `group`, `mode`, `modal-disabled` (5.2, beta) |

`arcgis-search.onSourcesReady()` (5.2) resolves when the default sources are ready; custom `sources` are not
awaited by it.

`arcgis-expand` with `mode="drawer"` opens a modal Calcite sheet that covers the map. `modal-disabled` (beta) keeps
the map on top and usable; 6.0 plans to make that the default.

---

## Beta -next components

Native replacements, in beta since 5.2 (`arcgis-layer-list-next` since 5.1). In 6.0 the plain names take over their
implementation and the `-next` tags are removed, so code written against `-next` only needs the suffix dropped.

| Component | Replaces | 5.2 additions |
|---|---|---|
| `arcgis-layer-list-next` | `arcgis-layer-list` | `list-mode-disabled`, `hide-no-items-notice`, `hide-no-filter-results-notice`; `@arcgisFilterChange`, `@arcgisOpenedLayersChange`, `@arcgisSelectedItemsChange` |
| `arcgis-basemap-layer-list-next` | `arcgis-basemap-layer-list` | new |
| `arcgis-catalog-layer-list-next` | `arcgis-catalog-layer-list` | new |
| `arcgis-table-list-next` | `arcgis-table-list` | new |

They can differ from the current components (the release notes warn of possible breaking changes). Measured with
5.2.12: nested in a map, all three bound to the 2D view and reached `state: "ready"`.

---

## Search sources

`@arcgis/core/widgets/Search/LayerSearchSource.js`

| Property | Description |
|---|---|
| `layer`, `searchFields`, `displayField` | What to search and show |
| `searchMode` (5.2) | `"simple"` (whole term), `"starts-with"`, `"full-text-simple"`, `"full-text-starts-with"` (fall back to the non-full-text mode when the layer has no full-text index) |
| `exactMatch` | Deprecated in 5.2; `searchMode` wins when both are set |

Measured with 5.2.12: `exactMatch: true` reads back as `searchMode: "simple"`; with both set, `searchMode` was kept
and `exactMatch` read `false`.

---

## Placement and binding

| How | Description |
|---|---|
| `slot="top-left" \| "top-right" \| "bottom-left" \| "bottom-right"` | Corner of the map for a nested component (also `-start`/`-end`); several in one slot stack |
| `reference-element="#mapId"` | Bind a component that is not nested; must match the map's id |
| Nested in `arcgis-expand` | Still binds to the map the expand is in |

There is no `position` property; the attribute is ignored. `arcgis-view-popover` (new in 5.2) is marked
`@internal`: it is not public API.

---

## Models for a hand-built UI

New in 5.2, they replace the deprecated view models:

| Deprecated (5.2) | Replacement |
|---|---|
| `widgets/Legend/LegendViewModel.js` | `@arcgis/core/legend/LegendModel.js` (`activeLayerInfos`, `state`) |
| `widgets/Legend/support/ActiveLayerInfo.js` | `@arcgis/core/legend/ActiveLayerInfo.js` |
| `widgets/LayerList/LayerListViewModel.js` | `@arcgis/core/layerList/LayerListModel.js` (`operationalItems`) |
| `widgets/LayerList/ListItem.js` / `ListItemPanel.js` | `@arcgis/core/layerList/Item.js` / `ItemPanel.js` |
| `widgets/BasemapGallery/BasemapGalleryViewModel.js` | `@arcgis/core/basemapGallery/BasemapGalleryModel.js` |
| `widgets/BasemapGallery/support/PortalBasemapsSource.js` / `LocalBasemapsSource.js` | `@arcgis/core/basemapGallery/PortalBasemapsSource.js` / `LocalBasemapsSource.js` |

---

## Deprecated widget equivalents

All widgets are removed in 6.0 (Q1 2027).

| Widget | Deprecated since | Replacement component |
|---|---|---|
| `@arcgis/core/widgets/BasemapGallery.js` | 4.32 | `arcgis-basemap-gallery` |
| `@arcgis/core/widgets/Search.js` | 4.33 | `arcgis-search` |
| `@arcgis/core/widgets/Legend.js` | 4.34 | `arcgis-legend` |
| `@arcgis/core/widgets/Expand.js` | 4.34 | `arcgis-expand` |
| `@arcgis/core/widgets/LayerList.js` | 5.0 | `arcgis-layer-list` (or `-next`) |
| `@arcgis/core/widgets/BasemapLayerList.js`, `CatalogLayerList.js`, `TableList.js` | 5.0 | the `-next` components above |
