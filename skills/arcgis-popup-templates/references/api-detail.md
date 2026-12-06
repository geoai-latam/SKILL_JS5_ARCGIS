# API Reference: Popup Templates

## Table of Contents

- [PopupTemplate](#popuptemplate)
- [Content blocks](#content-blocks)
- [FieldInfo format](#fieldinfo-format)
- [Opening popups (5.2)](#opening-popups-52)

---

## PopupTemplate

`@arcgis/core/PopupTemplate.js`

| Property | Type | Description |
|---|---|---|
| `title` | `string \| function` | Template with `{FIELD}` placeholders |
| `content` | `string \| Content[] \| function` | Body of the popup |
| `outFields` | `string[]` | Fields a content **function** or expression reads (placeholders fetch their own) |
| `actions` | `ActionButton[]` | Custom action buttons |

---

## Content blocks

| `type` | Purpose | Key fields |
|---|---|---|
| `"fields"` | Attribute table | `fieldInfos` |
| `"text"` | HTML/text with placeholders | `text` |
| `"media"` | Charts / images | `mediaInfos` |
| `"attachments"` | Feature attachments | `displayType`: `auto`, `preview`, `list`, `carousel` (5.2) |
| `"expression"` | Arcade-generated content | `expressionInfo` |
| `"relationship"` | Related records | `relationshipId` |

Classes live in `@arcgis/core/popup/content/<Class>.js` (`FieldsContent`, `TextContent`, `MediaContent`,
`AttachmentsContent`, `ExpressionContent`, `RelationshipContent`, `CustomContent`, `UtilityNetworkAssociationsContent`).
The `popup/content.js` aggregator is deprecated in 5.2.

A function `content` receives `{ graphic }` and returns `HTMLElement | string | Promise<...>`. Returned strings are
sanitized (scripts and event handlers removed, measured).

---

## FieldInfo format

`fieldInfos[].format`:

| Property | Type | Description |
|---|---|---|
| `digitSeparator` | `boolean` | Thousands separators |
| `places` | `number` | Decimal places |
| `dateFormat` | `string` | e.g. `"short-date"`; shown in `view.timeZone` (default `"system"`) |

Without `format`, numbers show no thousands separator (measured: `7900000`).

---

## Opening popups (5.2)

On `arcgis-map` / `arcgis-scene` / `arcgis-link-chart`:

| Member | Notes |
|---|---|
| `popup-component-enabled` | Use `arcgis-popup` (beta) as the default popup; the default in 6.0 |
| `popupElement` | The `arcgis-popup` (beta); replaces the deprecated `popup` |
| `popupDisabled` | No popup on click; replaces `view.popupEnabled`. Measured: `openPopup()` still opens |
| `openPopup(options)` / `closePopup()` | Replace the deprecated `view.openPopup()` / `view.closePopup()` |
| `fetchPopupFeatures(screenPoint \| screenRect, options)` | `Promise<AsyncGenerator<Graphic>>`; read with `for await` (or `Array.fromAsync` where your TS lib has it) |

`FetchPopupFeaturesOptions`: `pointerType` (touch gets a larger tolerance), `defaultPopupTemplateEnabled`,
`signal`, `diagnostics` (5.2: an object you pass; `layerLimitExceeded` is a `Set` of origins that hit their cap,
measured with 1000 cities) and `hitTestResolver` (5.2: a `Promise.withResolvers<void>()` settled when hit testing
finishes, so you can clear a highlight before the features resolve).

On `arcgis-popup`: `promises` and `fetchFeatures()` were removed in 5.2; new `actions-start` / `actions-end` slots
(Calcite actions), `hideEmptyRelationshipContent`, `diagnostics`. Its `featureStream` and `openFeatureStream()` are
`@internal`. The `Popup` widget's `promises` is deprecated for `featureStream`.
