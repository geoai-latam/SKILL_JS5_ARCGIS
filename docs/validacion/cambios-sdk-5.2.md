# Cambios del SDK 5.1 → 5.2 que tocan a las skills

Fuentes:

- Notas de versión de ArcGIS Maps SDK for JavaScript 5.2,
  https://developers.arcgis.com/javascript/latest/release-notes/ (igual a `/v5-2/`), consultadas el 2026-12-06.
- Diferencia de los `.d.ts` instalados: `@arcgis/core`, `@arcgis/map-components`, `@arcgis/ai-components`,
  `@arcgis/charts-components` y `@arcgis/coding-components` 5.1.27 contra 5.2.12 (`@since 5.2`,
  `@deprecated … 5.2`, `@beta`, archivos agregados y quitados).
- `@arcgis/codemod` 5.2.12 (README del paquete).
- Calcite 5.2: https://developers.arcgis.com/calcite-design-system/releases/v5-2/

Paquetes contra los que se valida: `@arcgis/*` **5.2.12**, `@esri/calcite-components` **5.2.2**.
La CDN `https://js.arcgis.com/5.2/` sirve la 5.2.12.

## Lo que rompe

- **`arcgis-measurement` ya no existe** en `@arcgis/map-components` 5.2 (sus `.d.ts` se quitaron y el import
  `@arcgis/map-components/components/arcgis-measurement` no resuelve). No estaba marcado deprecado en 5.1.27.
  Reemplazo: los componentes por tipo (`arcgis-distance-measurement-2d`, `arcgis-area-measurement-2d`,
  `arcgis-direct-line-measurement-3d`, `arcgis-area-measurement-3d`, `arcgis-volume-measurement`) o el nuevo
  `arcgis-exploratory-analysis` (beta), que muestra una herramienta a la vez.
- **`arcgis-popup`**: se quitaron `promises` y `fetchFeatures()`. Usar `fetchPopupFeatures()` en
  `arcgis-map`/`arcgis-scene`/`arcgis-link-chart`.
- **`popup/Feature` y `popup/Features` de core** se quitaron (los reemplazan `popup/FeatureModel` y
  `popup/FeaturesModel`).
- **Componentes quitados de map-components:** `arcgis-oriented-imagery-viewer-image-viewer` (ahora
  `-non-panoramic-viewer` y `-panoramic-viewer`), `arcgis-utility-network-aggregated-geometry`,
  `-subnetwork-info`, `-trace-location`, `-trace-location-list`. `arcgis-value-picker*` pasó de
  map-components a common components.
- **AI components (beta)**:
  - Las fábricas `createFunctionAgent`, `createLLMAgent`, `createWorkflowAgent`, `createFunctionTool` y los
    `create*Workflow` se quitaron: ahora son clases (`new FunctionAgent(...)`, que devuelve la instancia, no una promesa)
    en `agent-utils/<Clase>.js`, `agent-utils/tools/<Clase>.js` y `agent-utils/workflows/<Clase>.js`.
  - `createSchema()` pasó a `agent-utils/createSchema.js` y usa formato JSON Schema (`type`, `properties`,
    `required`, `items`).
  - Imports movidos desde `utils/index.js`:
    - `sendTraceMessage`, `sendUXSuggestion` → `orchestrator/signals.js`
    - `invoke*Prompt` → `orchestrator/models/prompts.js`
    - `getEmbeddings` → `orchestrator/embeddings/getEmbeddings.js`
    - `ChatHistory`, `AgentRegistration`… → `orchestrator/types.js`
    - `SharedState` → `orchestrator/state/types.js`
  - Se quitaron `BaseAgent.middlewares`, `initialize()` y `getSchemas()`, y los hooks
    `beforeAgent`/`afterAgent`/`wrapAgent` de la middleware de agente. Las notas dicen que se quitó
    `arcgis-assistant-message-read-aloud`, pero en 5.2.12 sigue definido (como `@internal`).
  - Los modelos pasan a la familia GPT-6 (`ChatModelTier`). Navigation, Data Exploration y Help ahora son skill agents.
- **Comportamiento**:
  - Leyenda rediseñada (más compacta).
  - El visor ya no suma 1,5 m al colocar un viewshed.
  - Las capas 3D ya no necesitan `HeightModelInfo`.
  - En los modelos de charts, un método con `seriesIndex` omitido se aplica a todas las series.

## Deprecado en 5.2 (con reemplazo; se quita en 6.0)

- **Operadores de geometría**: todos los `xOperator.execute/executeMany/isLoaded/load/supportsCurves/
  accelerateGeometry` y los tipos genéricos `Options`/`ExecuteOptions`. Ahora son exports con nombre propio:
  `bufferExecute`, `geodesicBufferLoad`, `geodesicBufferIsLoaded`, `projectExecute`, `projectLoad`,
  `containsExecute`, `simplifyIsSimple`, `unionExecuteMany`, `BufferExecuteOptions`, etc. Ya no hace falta
  `import * as`. Migración automática: `npx @arcgis/codemod run geometry-operator-renames`.
- **Popup del view**: en `MapView`/`SceneView`/`LinkChartView`, `popup` → `popupElement` (beta) del componente con
  `popupComponentEnabled`. Además `popupEnabled` → `popupDisabled`, y `openPopup()`/`closePopup()` → los métodos del componente.
  `arcgis-map/scene/link-chart.popup` → `popupElement`.
- **Breakpoints del view** (`breakpoints`, `widthBreakpoint`, `heightBreakpoint`, `orientation`) → `ResizeObserver`.
- **Workers**: `esriConfig.workers` (`loaderUrl`, `workerPath`, `loaderConfig`) → módulos ESM con `workers.open()`
  (`OpenOptions.isESM`, temporal hasta 6.0).
- **`intl`**: `fetchMessageBundle`, `createJSONLoader`, `registerMessageBundleLoader` → `fetch()` o una librería de traducción.
- **Capas**:
  - `MapNotesLayer` → `SketchLayer` (beta).
  - `MapNotesGraphicOrigin` → `SketchGraphicOrigin`.
  - `ParquetPortalItemData` → `PortalItemData`.
  - `WebScene.heightModelInfo` → `InitialViewProperties.spatialReference`.
  - `LayerSearchSource.exactMatch` → `searchMode`.
- **Imports por namespace**: `form/elements.js`, `form/elements/inputs.js` y `popup/content.js` como agregadores
  (importar cada clase de su módulo); `Input` → `InputUnion`.
- **Opciones interactivas**: `SketchLabelOptions`, `SketchTooltipOptions`, `SketchValueOptions`, sketch `Units` y
  `snapping/SnappingOptions` → las clases de `views/interactive/options/*` y `views/interactive/support/Units`.
- **Map components**:
  - `arcgis-time-slider` → `arcgis-time-bar` (+ `arcgis-time-bar-slider`).
  - `arcgis-utility-network-trace-analysis`: `aggregatedGeometryGraphicsColor` → `aggregatedGeometryResultsGraphicsColor`;
    `label` ya no tiene efecto; `@arcgisHideGraphicsChange` → `@arcgisPropertyChange`.
  - `arcgis-version-management.mode`.
  - `useLegacyCreateTools` en editor y sketch.
- **Widgets y view models** (último release con widgets): `BasemapGalleryViewModel` → `BasemapGalleryModel`;
  `LayerListViewModel` → `LayerListModel`; `LegendViewModel` → `LegendModel`; `FeatureViewModel` y
  `FeaturesViewModel` → `FeatureModel`/`FeaturesModel`; los sliders de smart mapping → sus componentes;
  `HistogramRangeSlider` → `arcgis-slider-histogram-range`; `ValuePicker` → `arcgis-value-picker`;
  `promises` → `featureStream`.
- **Charts**:
  - Acción: `*Toggle`/`*State` → `*Active`/`*Disabled`.
  - `animationEnabled` → `animationsEnabled`.
  - `@arcgisUpdateComplete` → `@arcgisRenderingComplete`.
  - `SupportedLayer` → `ChartLayer`.
  - Métodos del modelo renombrados: `setSortOrder` → `setDataSortOrder`,
    `updateSeriesFromLayerFilter` → `rebuildSeries`, `setMarkerVisible` → `setMarkersVisible`.
  - Radar con ejes circular/radial.
  - `PieChartLegendModel` → `PieChartModel`.
- **Portal**: `homePageFeaturedContent*`, `rotatorPanels`, `showHomePageDescription` sin reemplazo.

## Nuevo en 5.2 que una skill puede enseñar

- **Capas**:
  - `SketchLayer` (beta; flag `sketch-layer-enabled`).
  - `GeospatialPDFLayer` (beta).
  - `ParquetLayer`: `hasM`, `hasZ`, `portalItem`, `refreshInterval`, `refresh()`, `save()`, `saveAs()`, fechas y horas.
  - `AnnotationFeatureLayer`/`DimensionFeatureLayer`: `save`, `reload`, callouts.
  - `reload()` en `CatalogLayer`/`SubtypeGroupLayer`.
  - `timeInfo` sobreescribible en capas de features.
  - Fuente `DynamicWorkspaceLayer` (`.lyrx`).
  - Consultas con `Query.outDistance` (`OutDistance`) y `Graphic.distance`.
  - `IntegratedMeshLayer.queryElevation()`.
  - `RequestOptions.maxUrlLength`.
- **Smart mapping de series de tiempo**: `histogramForTimeSeries`, `summaryStatisticsForTimeSeries`,
  `TimeSeriesCalculationMethod`, `dataSeriesCalculationName`.
- **3D**:
  - `globalIllumination` (beta) en `SunLighting`/`VirtualLighting`.
  - Vía Láctea.
  - Viewshed y sombra sobre Gaussian splats.
  - `LineSymbol3D.worldSized`, `LineTemplatePattern3D`.
  - `timeZone` en `SceneView`, `arcgis-scene`, `InitialViewProperties` y `Slide`.
  - `hitTest` con `ScreenRect`/`ScreenPolygon` en 3D (`ScreenPolygon` también en 2D) y `excludeLabels`.
  - Modos de navegación 3D (`views/3d/navigation`: `GroundNavigationMode3D`).
  - Basemap 3D fotorrealista de Google (preview).
- **Análisis**:
  - `arcgis-exploratory-analysis` (beta).
  - `interactionDisabled`/`hideResetUnitsButton` en las mediciones.
  - Elevation profile con ElevationLayer fuera del ground.
  - `place()` con opciones en viewshed y line of sight.
  - Expresiones `+1.5` en tooltips.
- **CIM**:
  - Callouts de texto en 2D (`CIMBalloonCallout`, `CIMPointSymbolCallout`, `CIMSimpleLineCallout`).
  - `CIMPointSymbol.haloSize/haloSymbol/callout`.
  - `CIMGeometricEffectCircularSector`.
  - La animación a lo largo de línea sale de beta (solo 2D).
  - Etiquetas con formato mixto.
- **Popups/forms**:
  - `DynamicChoiceInput` (Arcade).
  - Slots `actions-start`/`actions-end`.
  - `AttachmentsContent.displayType: "carousel"`.
  - `diagnostics` y `hideEmptyRelationshipContent`.
  - `featureStream`.
  - `FetchPopupFeaturesOptions.hitTestResolver`.
  - `arcgis-feature-form.view`.
- **Edición/selección**:
  - `arcgis-selection-toolbar` y `arcgis-selection-list` (nuevos).
  - `arcgis-sketch`: `addGraphic(s)`, `removeGraphic(s)`, `canUndo`, `canRedo`, `place`, símbolos activos.
  - `options` del view (`ViewOptions`, beta): snapping, tooltips y unidades compartidos.
  - `highlight()` con `FeatureFilter` en 2D.
  - `FeatureService.addEditOperation()`.
- **Map components**:
  - Nuevos `-next` (beta): `basemap-layer-list-next`, `catalog-layer-list-next`, `table-list-next`.
  - `arcgis-time-bar`.
  - `focusRegion` (accesibilidad, Shift+Alt+O).
  - `attributionMode="auto"`.
  - `arcgis-expand.modalDisabled` (beta).
  - `arcgis-feature-table.viewTimeEnabled/layerId/tableId`.
  - `arcgis-search.hideSourcesMenu`.
  - `arcgis-view-popover`.
  - `takeScreenshot()` en LinkChartView.
  - `Accessor[Symbol.dispose]`.
  - `Collection.findLast()`.
- **Common components**: `arcgis-value-picker(-collection/-combobox/-label/-slider)`, `arcgis-slider-histogram-range`.
- **Utility networks**:
  - Subcomponentes de trace (`-trace-configuration-picker`, `-trace-inputs`, `-trace-locations`, `-trace-results`…).
  - `arcgis-utility-network-picker`.
  - `traverseAssociations()`.
  - `UtilityNetwork.createTraceLocation()`.
- **AI components (beta)**:
  - `SkillAgent`: skills en markdown, herramientas bajo demanda, herramientas integradas por nombre.
  - `MCPToolProvider` y `WebMCPToolProvider` (`agent-utils/tools/`): **`@internal` en 5.2.12**, no son API pública.
  - Componentes `arcgis-assistant-observation-*` (inspector, latencia, uso y costo de tokens): también `@internal`.
  - `allowedAgentIds`, `alwaysUseAgentId`, `slottableRequests`, `userAvatarEnabled`.
  - Recursos compartidos (`SharedResource`).
  - Middleware de ciclo de vida y de traza.
  - `createChatModel` y `ChatModelTier`.
  - Soporte de Enterprise 12.2.
- **Charts**:
  - `arcgis-chart` con `referenceElement`, `mapLayerId` y `chartIndex` (carga el chart del web map).
  - Radar.
  - Más capas (Parquet, GeoJSON, CSV).
  - `roundCorners`.
  - `ChartModelWrapper`.
- **Geometría**: `GeographicTransformation.isUsable`, `isTransformationUsable()`.
- **Herramientas**:
  - `@arcgis/codemod`: `geometry-operator-renames`, `refactor-out-esri-namespace`, `normalize-calcite-icon-names`.
  - La documentación ofrece cada página en Markdown (`.md`) y una guía «AI-assisted development».

## 6.0 (Q1 2027)

5.2 es el último release con widgets y con el popup/UI del view. En 6.0:

- Se quitan los widgets, `require()`, `__esri`, la configuración AMD de workers y los nombres viejos de operadores.
- Los `-next` pierden el sufijo.
- `modalDisabled` pasa a ser el valor por defecto de `arcgis-expand`.

## Hallazgos de la validación que las notas no dicen

(Se completa a medida que se mide cada skill.)

- `arcgis-measurement` desapareció sin pasar por deprecado: en 5.1.27 no tenía `@deprecated`.
- Las deprecaciones del popup y de los breakpoints del view (`popupEnabled`, `openPopup()`, `widthBreakpoint`) y
  `esriConfig.workers` no avisan nada en consola. `workers.open()` sin `isESM` sí avisa, y aun así corre un módulo ESM.
- `using` / `Accessor[Symbol.dispose]` (5.2) no compila con las plantillas de Vite (ES2023) ni de Esri (ES2024): falta
  la lib `ESNext.Disposable` (TS2318). Los `ResourceHandle` de `watch`/`when`/`on` no son desechables (TS2850).
  `using` sobre un `Map` destruye sus capas, y `using view` destruye el mapa compartido salvo que antes se haga
  `view.map = null`.
- `@arcgis/core` 5.2 depende de `@vaadin/grid`: con pnpm 10.34, `pnpm add` sale con `ERR_PNPM_IGNORED_BUILDS` por
  `@vaadin/vaadin-usage-statistics`. Se arregla con `allowBuilds` en `pnpm-workspace.yaml`.
- `@arcgis/core` no tiene mapa de `exports`: las rutas sin `.js` funcionan en Vite, tsc y `$arcgis.import`, y solo
  fallan en Node ESM.
- El embeddable 5.2 (`js.arcgis.com/5.2/embeddable-components/`) suma los atributos `find-value` y
  `time-bar-enabled`, que las notas no nombran. El script unificado `/5.2/` sigue sin registrarlo y no hay paquete npm.
- La CDN 5.2 todavía define `require` (deprecado; se quita en 6.0).
- De 13 APIs deprecadas probadas, solo 4 avisan en consola: el widget Legend, `MapNotesLayer`,
  `bufferOperator.execute` y `<arcgis-time-slider>`. Las demás callan: `popupEnabled`, `view.popup`, `openPopup`,
  `el.popup`, `view.ui`, `widthBreakpoint`, `esriConfig.workers`, los bundles de `intl` y `require()` en la CDN.
- `popup-component-enabled` tiene que estar en el marcado cuando se crea la vista. Si se pone como propiedad después
  de `viewOnReady()`, `openPopup()` deja `open=false`.
- El popup del propio SDK dispara el aviso de Calcite `[action-bar] expandDisabled` deprecado.
- `@arcgis/codemod`:
  - Tiene un comando no documentado, `deprecations audit-usages`.
  - El ejemplo `bufferOperator.Options` del README no existe y produce un import roto (TS2305).
  - El ícono `i3dGlasses` del README no carga.
  - No normaliza íconos puestos desde código (`el.icon = …`, `setAttribute`).
- El MCP de documentación de Esri (v3.3.1) toma `url` en `fetch_esri_developer_doc`. Con `page_url`, que es lo que
  enseña la skill oficial de Esri, falla por validación. El servidor no tiene CORS. Las páginas `.md` del SDK sí
  existen; las de Calcite dan 404.
- Componentes deprecados en Calcite 5.2: todos dibujan y solo Block `collapsible` avisa.
- `arcgis-value-picker` y sus subcomponentes ya no están en `@arcgis/map-components`: un import de 5.1 deja de
  resolver. Ahora vienen de `@arcgis/common-components`, que con pnpm hay que instalar aparte.
- Un `reference-element` que no apunta a nada ahora escribe un `console.error`; en 5.1 no decía nada.
- `LayerSearchSource` con `exactMatch` y `searchMode` a la vez: gana `searchMode` y `exactMatch` se lee `false`.
- `arcgis-utility-network-picker` no se enlaza al mapa aunque esté anidado en él ("No map view found") hasta que se le
  asigna `view`.
- `createTraceLocation()`:
  - devuelve `globalId: ""` si la red no está cargada;
  - no lanza con un gráfico sin geometría (da `percentAlong: -1`), aunque el `.d.ts` dice que lanza.
- Al asignar el `aggregatedGeometryGraphicsColor` deprecado también se asigna el nuevo
  `aggregatedGeometryResultsGraphicsColor`.
- `TraverseAssociationsParameters.direction` está tipado como arreglo, pero el ejemplo de la documentación usa un
  string. Los dos se serializan igual; solo el arreglo compila.
- `arcgis-time-bar`:
  - no toma el rango de la capa (queda en estado "disabled");
  - todos sus controles `show-*` vienen apagados;
  - con `timeZone = "unknown"` su `state` es "disabled" mientras `disabled` sigue en `false`.
- `arcgis-time-slider` (deprecado) sigue funcionando y avisa en consola.
- Link chart:
  - `focusRegionShortcutEnabled` se lee `undefined`, no el `false` documentado;
  - `takeScreenshot()` existe en `LinkChartView` pero no en el componente;
  - un `WebLinkChart` vacío deja `viewOnReady()` pendiente sin error.
- La galería de basemaps pasó de 31 a 35 basemaps.
- Un import sobrante de `arcgis-measurement` rompe el escaneo de dependencias de Vite para toda la app, no solo para
  esa página ("504 Outdated Optimize Dep").
- `popupDisabled` no impide `arcgis-map.openPopup()`: el popup se abre igual.
- `fetchPopupFeatures` del componente devuelve una Promise, mientras que la del view devuelve el generador directo.
  `hitTestResolver` queda pendiente hasta que algo recorre el generador.
- `arcgis-sketch.addGraphic()` no crea un paso de deshacer (`canUndo` sigue en `false`).
- `SketchViewModel` usa por defecto las herramientas de creación viejas (`isUsingLegacyCreateTools=true`); en cambio
  `arcgis-sketch` trae `useLegacyCreateTools=false`.
- Un clic que llega antes de que resuelva la Promise de `create()` se pierde sin aviso.
- El `formViewModel` del editor es un `BatchAttributeFormViewModel`, incluso en el flujo de creación.
- Los componentes de medición toman `view.options.displayUnits` aunque no tengan `useViewOptions`.
- `arcgis-exploratory-analysis` deja un análisis por cada hijo en `view.analyses`.
- `Arcade` reporta la versión 1.36 en 5.2.12, igual que en 5.1.27, mientras que las notas hablan de 1.39. Las
  etiquetas con formato (`<BOL>`, `<CLR>`) sí se dibujan: medido por píxel.
- En un mapa sin basemap y sin capas, `viewOnReady()` seguía pendiente a los 15 s y la herramienta de medición quedaba
  deshabilitada.
- `Query.outDistance`:
  - un servidor que no lo admite (10.91) lo ignora en silencio: resultados sin ordenar y `distance` en `null`;
  - un servicio en WGS84 rechaza `outDistanceUnit`;
  - en Web Mercator la distancia es planar: 1,231 × la geodésica a 35,6°;
  - una consulta sin geometría se rechaza.
- Sobreescribir `timeInfo` después de cargar filtra las consultas, pero `fullTimeExtent` sigue en `null`.
- Poner `sketch-layer-enabled` en tiempo de ejecución no hace nada: un ítem de Map Notes sigue cargando como
  `map-notes`.
- `CatalogLayer.reload()` devuelve `false` antes de cargar y también cuando no cambió nada.
- `GeospatialPDFLayer`:
  - un PDF sin georreferencia se rechaza con "pdf does not contain supported LGIDict or VP/Measure";
  - la URL de un ítem sin `/data` se rechaza con "Invalid PDF structure".
- `IntegratedMeshLayer.queryElevation` fuera de la malla devuelve z = `Number.MAX_VALUE` en vez de rechazar.
- `ParquetLayer` 5.2:
  - `timestamp[us]` llega como fecha en ms (antes era un big integer en µs);
  - date32 llega como solo fecha;
  - GeoParquet sin `crs` da geometrías `null`;
  - Z y M solo vuelven con `returnZ`/`returnM`;
  - EWKB da geometrías `null`;
  - `queryExtent` sin SR ahora resuelve con count 0 y un extent infinito (en 5.1 lanzaba).
- Con `data` = `PortalItemData`, `layer.portalItem` queda `undefined`. `Layer.fromPortalItem` rechaza los ítems
  "Apache Parquet" y "PDF" ("Unknown item type").
- Las propiedades deprecadas del home del Portal devuelven `null`/`false` sin ningún aviso.
- `maxUrlLength`: por defecto pasa a POST por encima de 2000 caracteres; con `0` fuerza GET.
- Los nombres viejos de los operadores escriben en consola, una vez por función, «🛑 DEPRECATED … Refactor using
  @arcgis/codemod». `geometryEngine` ahora avisa al cargarse; en 5.1 no decía nada.
- Transformaciones no usables: NAD27→WGS84 tiene 37 usables y 216 con `returnUnusable`. Con `returnUnusable`, la de
  por defecto es una de grilla que no se puede usar, y proyectar con ella devuelve el punto sin correr (38,1 m de error)
  y sin error.
- Charts 5.2.12 con Calcite 5.2.2 sí dibujan, así que la fijación `~5.1.2` de Calcite ya no hace falta.
  `arcgisUpdateComplete` ya no se dispara.
- `chartIndex` fuera de rango da `arcgisChartNotFoundWarning` y ningún chart; la documentación dice que cae al primero.
  Un `mapLayerId` errado falla sin ningún evento.
- AI components sin sesión: 5.2 muestra un aviso de inicio de sesión al montarse, sin abrir diálogo ni disparar
  eventos. `submitMessage()` resuelve en silencio solo con el mensaje del usuario; 5.1 abría el diálogo de inicio de
  sesión.
- Con `$arcgis.import` se cargan las clases de `agent-utils` y el grafo de un `FunctionAgent` corre, pero LangGraph no
  está en la CDN.
- Las plantillas de Esri para AI components usan `^5.2.1` en este paquete beta e importan tipos del `utils/index.js`
  deprecado.
- **Regresión en 5.2.12:** un `consumes` declarado en `RenderNode.createSubclass({…})` se ignora:
  `bindRenderTarget()` lanza en cada frame y no se dibuja nada. Con `new Node({ view, consumes, produces })` sí dibuja.
  El ejemplo del propio `RenderNode.d.ts` todavía usa el patrón que falla.
- `LabelClass.offsetDistance` solo funciona con un callout CIM.
- Un `CIMGeometricEffectCircularSector` de 0 a 360° no dibuja nada.
- Tipado: la unión `CIMSymbolAnimation` no incluye `MoveAlongLine`, y `CIMTextSymbol.callout` está tipado como el
  `CIMCallout` base, así que un callout escrito en línea no compila.
- Poner `type` en `dataSeriesInfos`, como hace el ejemplo de la documentación, da un error de solo lectura en consola
  y TS2353. Los creadores guardan los nombres de serie solo en `authoringInfo.visualVariables`.
- `highlight(FeatureFilter)` no lanza en una `SceneView`, aunque la documentación dice que es solo 2D.
- `timeZone` de la escena no cambia la fecha del sol. `globalIllumination` viene en `false`.
- **Geoprocesamiento con `maxUrlLength: 0` (arcgis-spatial-analysis):** con una URL GET de ~20 000 caracteres,
  sampleserver6 rechaza la petición sin cabeceras CORS y el SDK solo ve `Failed to fetch`, sin código HTTP. Con el
  valor por defecto (2000) la misma entrada va por POST y funciona (73 polígonos). Forzar GET con entradas grandes es
  un fallo silencioso y opaco. También: `statusCallback` de `submitJob` solo vio `job-executing`; `job-succeeded`
  llega en el `JobInfo` con que resuelve la promesa.
