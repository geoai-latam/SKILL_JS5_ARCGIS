# API Reference: Smart Mapping

## Table of Contents

- [Renderer creator modules](#renderer-creator-modules)
- [Common parameters](#common-parameters)
- [Result object](#result-object)
- [Time-series statistics (5.2)](#time-series-statistics-52)
- [Slider components](#slider-components)

---

## Renderer creator modules

| Module | Functions |
|---|---|
| `smartMapping/renderers/color.js` | `createContinuousRenderer`, `createClassBreaksRenderer`, `createVisualVariable` |
| `smartMapping/renderers/size.js` | `createContinuousRenderer`, `createClassBreaksRenderer`, `createVisualVariables` |
| `smartMapping/renderers/type.js` | `createRenderer` (category) |

Other modules in the same folder: `heatmap`, `dotDensity`, `predominance`, `relationship`, `univariateColorSize`,
`opacity`, `location`, `pieChart`. Import as a namespace:
`import * as colorRendererCreator from "@arcgis/core/smartMapping/renderers/color.js"`.

---

## Common parameters

| Param | Type | Description |
|---|---|---|
| `layer` | `FeatureLayer` (and others) | Layer to analyze; statistics cover the whole layer and respect `definitionExpression` |
| `view` | `MapView \| SceneView` | Optional; read for the background to pick colors |
| `field` | `string` | Numeric (color/size) or category (type) field |
| `theme` | `string` | e.g. `"high-to-low"`, `"above-and-below"` |
| `classificationMethod` | `string` | Class breaks: default equal-interval; `"quantile"`, `"natural-breaks"`, `"standard-deviation"` |
| `numClasses` | `number` | Class breaks: default 5 |
| `numTypes` | `number` | Type: default 10 (the rest go to "Other"); `-1` for all |
| `filter` | `FeatureFilter` | Only geometry `intersects` filters are used; `where` is ignored |
| `basemap` | `Basemap \| string` | Background hint when there is no view |

---

## Result object

| Property | Description |
|---|---|
| `renderer` | The generated renderer; assign it to `layer.renderer` |
| `statistics` | `min`, `max`, `avg`, `stddev`, `count` of the whole (filtered) layer |
| `visualVariable` | Color continuous: the color variable with its stops |
| `basemapId` / `basemapTheme` | The background read (`"light"` / `"dark"`) |

---

## Time-series statistics (5.2)

| Function | Module | Parameters |
|---|---|---|
| `summaryStatisticsForTimeSeries` | `smartMapping/statistics/summaryStatisticsForTimeSeries.js` (default export) | `layer`, `timeSeriesName`, `timeSeriesCalculationName?`, `minValue?`, `maxValue?`, `outStatisticTypes?`, `view?` |
| `histogramForTimeSeries` | `smartMapping/statistics/histogramForTimeSeries.js` (default export) | same, plus `numBins?` (default 10) |

`layer` is a `DataSeriesLayer` (`FeatureLayer`, `OrientedImageryLayer`, `ParquetLayer`) with `dataSeriesInfos`
(`TimeSeriesInfo`: `name`, `fieldTimeMappings`, `timeInterval`, `timeIntervalUnits`, `timeValueUnits`,
`calculationMethods` 5.2). `TimeSeriesCalculationMethod` (`layers/support/TimeSeriesCalculationMethod.js`):
`name`, `title`, `type` = `change-from-average` | `change-from-first` | `change-from-previous` |
`percent-change-from-average` | `percent-change-from-first` | `percent-change-from-previous`. Median is not supported.

Creators (`color`, `size`, `opacity`, `type`, `univariateColorSize`) take `dataSeriesName` and, in 5.2,
`dataSeriesCalculationName`; precedence is `dataSeriesName` > `valueExpression` > `field`, and a `view` is required.
The result records them in `renderer.authoringInfo.visualVariables[i]`.

---

## Slider components

| Deprecated (view model 5.2, widget 5.0) | Component |
|---|---|
| `ColorSlider` | `arcgis-slider-color-legacy` |
| `ClassedColorSlider` | `arcgis-slider-classed-color-legacy` |
| `SizeSlider` | `arcgis-slider-size-legacy` |
| `ClassedSizeSlider` | `arcgis-slider-classed-size-legacy` |
| `ColorSizeSlider` | `arcgis-slider-color-size-legacy` |
| `BinaryColorSizeSlider` | `arcgis-slider-binary-color-size-legacy` |
| `HeatmapSlider` | `arcgis-slider-heatmap-legacy` |
| `OpacitySlider` | `arcgis-slider-opacity-legacy` |

Import `@arcgis/map-components/components/<tag>`; `updateFromRendererResult(rendererResult, histogramResult?)` fills
`min`, `max`, `stops` and the histogram; `arcgisThumbDrag` / `arcgisThumbChange` fire on user changes.

