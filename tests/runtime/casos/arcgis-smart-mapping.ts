import Map from "@arcgis/core/Map.js";
import MapView from "@arcgis/core/views/MapView.js";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import Extent from "@arcgis/core/geometry/Extent.js";
import * as colorRendererCreator from "@arcgis/core/smartMapping/renderers/color.js";
import * as typeRendererCreator from "@arcgis/core/smartMapping/renderers/type.js";
import * as sizeRendererCreator from "@arcgis/core/smartMapping/renderers/size.js";
import Graphic from "@arcgis/core/Graphic.js";
import Point from "@arcgis/core/geometry/Point.js";
import summaryStatisticsForTimeSeries from "@arcgis/core/smartMapping/statistics/summaryStatisticsForTimeSeries.js";
import histogramForTimeSeries from "@arcgis/core/smartMapping/statistics/histogramForTimeSeries.js";
import summaryStatistics from "@arcgis/core/smartMapping/statistics/summaryStatistics.js";
import histogram from "@arcgis/core/smartMapping/statistics/histogram.js";
import { intento } from "./_util.ts";

const tick = (ms = 50) => new Promise((ok) => setTimeout(ok, ms));
const CIUDADES = "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/0";
const ESTADOS = "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/2";
// Small extent over New York state (WGS84).
const NY = new Extent({ xmin: -80, ymin: 40.5, xmax: -71.8, ymax: 45.1, spatialReference: { wkid: 4326 } });

async function vista(container: HTMLElement, layers: FeatureLayer[], extent?: Extent) {
  container.innerHTML = "";
  const d = document.createElement("div"); d.style.cssText = "width:400px;height:300px"; container.appendChild(d);
  const v = new MapView({ container: d, map: new Map({ basemap: "osm", layers }), ...(extent ? { extent } : { center: [-98, 38], zoom: 3 }) });
  await v.when();
  for (const l of layers) await v.whenLayerView(l);
  const t = performance.now(); while (v.updating && performance.now() - t < 10000) await tick(100);
  return v;
}
const est = (s: { min?: number | null; max?: number | null; count?: number | null } | null | undefined) => `min=${s?.min} max=${s?.max} n=${s?.count}`;

// 5.2 time series: 3 features with one value per year in v2020, v2021, v2022.
// f1: 10, 20, 30 · f2: 100, 50, 0 · f3: 5, 5, 5
function capaSerie(conType = false) {
  const filas = [[10, 20, 30], [100, 50, 0], [5, 5, 5]];
  return new FeatureLayer({
    source: filas.map((v, i) => new Graphic({ geometry: new Point({ longitude: -74 + i, latitude: 4.6 }), attributes: { oid: i + 1, v2020: v[0], v2021: v[1], v2022: v[2] } })),
    objectIdField: "oid", geometryType: "point", spatialReference: { wkid: 4326 },
    fields: [{ name: "oid", type: "oid" }, { name: "v2020", type: "double" }, { name: "v2021", type: "double" }, { name: "v2022", type: "double" }],
    dataSeriesInfos: [{
      ...(conType ? { type: "time-series-fields" } : {}), name: "ts0", title: "Valor anual",
      fieldTimeMappings: [{ fieldName: "v2020", timeValue: "2020" }, { fieldName: "v2021", timeValue: "2021" }, { fieldName: "v2022", timeValue: "2022" }],
      timeInterval: 1, timeIntervalUnits: "years", timeValueUnits: "years",
      calculationMethods: [{ name: "cff", title: "Cambio desde el primero", type: "change-from-first" }],
    }],
  } as never);
}
const est2 = (s: { min?: number | null; max?: number | null; avg?: number | null; count?: number | null }) => `min=${s.min} max=${s.max} avg=${s.avg == null ? s.avg : Math.round(s.avg * 100) / 100} n=${s.count}`;

export async function run(container: HTMLElement) {
  return [
    await intento("Concepto 1: capa de servicio, estadísticas con la vista en NY vs en todo EE. UU.", async () => {
      const l = new FeatureLayer({ url: CIUDADES });
      const vNY = await vista(container, [l], NY);
      const a = await colorRendererCreator.createContinuousRenderer({ layer: l, view: vNY, field: "pop2000" });
      vNY.destroy();
      const l2 = new FeatureLayer({ url: CIUDADES });
      const vUS = await vista(container, [l2]);
      const b = await colorRendererCreator.createContinuousRenderer({ layer: l2, view: vUS, field: "pop2000" });
      vUS.destroy();
      const c = await colorRendererCreator.createContinuousRenderer({ layer: new FeatureLayer({ url: CIUDADES }), field: "pop2000" });
      return `vista NY: ${est(a.statistics)} · vista EE. UU.: ${est(b.statistics)} · sin view: ${est(c.statistics)} · renderer sin view=${c.renderer?.type}`;
    }),
    await intento("Capa cliente (source): estadísticas solo de lo que está en la vista", async () => {
      const fs = await new FeatureLayer({ url: ESTADOS }).queryFeatures({ where: "1=1", outFields: ["*"], returnGeometry: true } as never);
      const mk = () => new FeatureLayer({ source: fs.features.map((f) => f.clone()), fields: fs.fields, objectIdField: "objectid", geometryType: "polygon", spatialReference: fs.spatialReference });
      const l = mk();
      const vNY = await vista(container, [l], NY);
      const a = await colorRendererCreator.createContinuousRenderer({ layer: l, view: vNY, field: "pop2000" });
      vNY.destroy();
      const l2 = mk();
      const vUS = await vista(container, [l2]);
      const b = await colorRendererCreator.createContinuousRenderer({ layer: l2, view: vUS, field: "pop2000" });
      vUS.destroy();
      return `vista NY: ${est(a.statistics)} · vista EE. UU.: ${est(b.statistics)}`;
    }),
    await intento("Pitfall 1: llamar antes de view.when()", async () => {
      container.innerHTML = "";
      const d = document.createElement("div"); d.style.cssText = "width:400px;height:300px"; container.appendChild(d);
      const l = new FeatureLayer({ url: CIUDADES });
      const v = new MapView({ container: d, map: new Map({ basemap: "osm", layers: [l] }), center: [-98, 38], zoom: 3 });
      const r = await colorRendererCreator.createContinuousRenderer({ layer: l, view: v, field: "pop2000" }).then((x) => `resolvió: ${est(x.statistics)} · basemapTheme=${x.basemapTheme}`, (e: Error) => `error: ${e.message}`);
      v.destroy();
      return r;
    }),
    await intento("Pitfall 3: continuo sobre un campo de texto", async () => {
      return colorRendererCreator.createContinuousRenderer({ layer: new FeatureLayer({ url: CIUDADES }), field: "areaname" }).then((x) => `resolvió sin error: ${x.renderer?.type} · ${est(x.statistics)} · stops=${x.visualVariable?.stops?.map((s) => s.value).join(",")}`, (e: Error) => `error: ${e.name}: ${e.message}`);
    }),
    await intento("Pitfall ext. 1: definitionExpression cambia las estadísticas", async () => {
      const l = new FeatureLayer({ url: CIUDADES });
      const a = await colorRendererCreator.createContinuousRenderer({ layer: l, field: "pop2000" });
      l.definitionExpression = "st = 'NY'";
      const b = await colorRendererCreator.createContinuousRenderer({ layer: l, field: "pop2000" });
      return `sin filtro: ${est(a.statistics)} · st='NY': ${est(b.statistics)}`;
    }),
    await intento("filter con where: ¿se respeta?", async () => {
      const r = await colorRendererCreator.createContinuousRenderer({ layer: new FeatureLayer({ url: CIUDADES }), field: "pop2000", filter: { where: "st = 'NY'" } as never });
      return `con filter.where st='NY': ${est(r.statistics)}`;
    }),
    await intento("type.createRenderer sobre un campo con 51 valores (st)", async () => {
      const r = await typeRendererCreator.createRenderer({ layer: new FeatureLayer({ url: CIUDADES }), field: "st" });
      const u = r.renderer;
      return `uniqueValueInfos=${u.uniqueValueInfos?.length} · defaultLabel=${u.defaultLabel} · defaultSymbol=${u.defaultSymbol ? "sí" : "no"} · clases distintas en datos=${r.uniqueValueInfos?.length ?? "?"}`;
    }),
    await intento("type.createRenderer con numTypes: -1", async () => {
      const r = await typeRendererCreator.createRenderer({ layer: new FeatureLayer({ url: CIUDADES }), field: "st", numTypes: -1 });
      return `uniqueValueInfos=${r.renderer.uniqueValueInfos?.length}`;
    }),
    await intento("createClassBreaksRenderer por defecto", async () => {
      const r = await colorRendererCreator.createClassBreaksRenderer({ layer: new FeatureLayer({ url: CIUDADES }), field: "pop2000" });
      const cb = r.renderer;
      const l = new FeatureLayer({ url: CIUDADES });
      const primera = await l.queryFeatureCount({ where: `pop2000 <= ${cb.classBreakInfos[0].maxValue}` } as never);
      const q = await colorRendererCreator.createClassBreaksRenderer({ layer: new FeatureLayer({ url: CIUDADES }), field: "pop2000", classificationMethod: "quantile" });
      const primeraQ = await l.queryFeatureCount({ where: `pop2000 <= ${q.renderer.classBreakInfos[0].maxValue}` } as never);
      return `clases=${cb.classBreakInfos.length} · cortes=${cb.classBreakInfos.map((c) => Math.round(c.maxValue)).join(",")} · ciudades en la 1.ª clase=${primera} de 3557 · con quantile: 1.ª clase hasta ${Math.round(q.renderer.classBreakInfos[0].maxValue)} con ${primeraQ}`;
    }),
    await intento("Pitfall 2: el creator no asigna el renderer solo", async () => {
      const l = new FeatureLayer({ url: CIUDADES });
      await l.load();
      const antes = l.renderer?.type;
      await colorRendererCreator.createContinuousRenderer({ layer: l, field: "pop2000" });
      return `renderer antes=${antes} · después de llamar sin asignar=${l.renderer?.type}`;
    }),
    await intento("size.createContinuousRenderer y el tema", async () => {
      const r = await sizeRendererCreator.createContinuousRenderer({ layer: new FeatureLayer({ url: CIUDADES }), field: "pop2000" });
      const s = await colorRendererCreator.createContinuousRenderer({ layer: new FeatureLayer({ url: CIUDADES }), field: "pop2000", theme: "above-and-below" });
      return `size: renderer=${r.renderer.type} · visualVariables=${r.renderer.visualVariables?.map((v) => v.type).join(",")} · color above-and-below stops=${s.visualVariable.stops.length}`;
    }),
    await intento("5.2: dataSeriesInfos con type: \"time-series-fields\" (como en el ejemplo de la doc)", async () => {
      const orig = console.error; const errores: string[] = [];
      console.error = (...a: unknown[]) => { errores.push(a.map(String).join(" ")); orig(...a); };
      let l: FeatureLayer;
      try { l = capaSerie(true); } finally { console.error = orig; }
      const st = await summaryStatisticsForTimeSeries({ layer: l, timeSeriesName: "ts0" });
      return `console.error=${errores.length} (${errores[0]?.slice(0, 80) ?? "-"}) · dataSeriesInfos[0].type=${(l.dataSeriesInfos?.[0] as unknown as { type: string })?.type} · estadísticas igual: ${est2(st)}`;
    }),
    await intento("5.2: summaryStatisticsForTimeSeries — crudo, con cálculo y frente a un solo campo", async () => {
      const l = capaSerie();
      const crudo = await summaryStatisticsForTimeSeries({ layer: l, timeSeriesName: "ts0" });
      const cff = await summaryStatisticsForTimeSeries({ layer: l, timeSeriesName: "ts0", timeSeriesCalculationName: "cff" });
      const unCampo = await summaryStatistics({ layer: l, field: "v2022" });
      let porTipo = "";
      try { porTipo = est2(await summaryStatisticsForTimeSeries({ layer: l, timeSeriesName: "ts0", timeSeriesCalculationName: "change-from-first" })); } catch (e) { porTipo = `lanza: ${(e as Error).message}`; }
      let malNombre = "";
      try { malNombre = est2(await summaryStatisticsForTimeSeries({ layer: l, timeSeriesName: "nope" })); } catch (e) { malNombre = `lanza: ${(e as Error).message}`; }
      return `crudo (todas las fechas): ${est2(crudo)} · cálculo "cff" (change-from-first): ${est2(cff)} · summaryStatistics de v2022 solo: ${est2(unCampo)} · timeSeriesCalculationName con el TIPO en vez del nombre: ${porTipo} · timeSeriesName inexistente: ${malNombre}`;
    }),
    await intento("5.2: histogramForTimeSeries (numBins 5) frente a histogram de un campo", async () => {
      const l = capaSerie();
      const h = await histogramForTimeSeries({ layer: l, timeSeriesName: "ts0", numBins: 5 });
      const h1 = await histogram({ layer: l, field: "v2020", numBins: 5 });
      return `serie: min=${h.minValue} max=${h.maxValue} bins=${h.bins.map((b) => b.count).join(",")} (suma ${h.bins.reduce((a, b) => a + b.count, 0)}) · solo v2020: bins=${h1.bins.map((b) => b.count).join(",")}`;
    }),
    await intento("5.2: color.createContinuousRenderer con dataSeriesName + dataSeriesCalculationName", async () => {
      const l = capaSerie();
      let sinView = "";
      try { await colorRendererCreator.createContinuousRenderer({ layer: l, dataSeriesName: "ts0", dataSeriesCalculationName: "cff" }); sinView = "resolvió"; } catch (e) { sinView = `lanza: ${(e as Error).message}`; }
      const v = await vista(container, [l], new Extent({ xmin: -75, ymin: 4, xmax: -71, ymax: 5.2, spatialReference: { wkid: 4326 } }));
      const r = await colorRendererCreator.createContinuousRenderer({ layer: l, view: v, dataSeriesName: "ts0", dataSeriesCalculationName: "cff" });
      v.destroy();
      const ai = r.renderer.authoringInfo;
      const vv = r.renderer.visualVariables?.[0] as unknown as { field?: string; valueExpression?: string };
      return `sin view: ${sinView} · con view: stats ${est2(r.statistics as never)} · authoringInfo.dataSeriesName=${ai?.dataSeriesName} · dataSeriesCalculationName=${ai?.dataSeriesCalculationName} · authoringInfo.visualVariables[0]: dataSeriesName=${ai?.visualVariables?.[0]?.dataSeriesName} dataSeriesCalculationName=${ai?.visualVariables?.[0]?.dataSeriesCalculationName} · visualVariable usa ${vv?.valueExpression ? "valueExpression (" + vv.valueExpression.length + " car.)" : "field=" + vv?.field}`;
    }),
    await intento("5.2: arcgis-slider-color-legacy.updateFromRendererResult (reemplazo de ColorSlider)", async () => {
      await import("@arcgis/map-components/components/arcgis-slider-color-legacy");
      const l = new FeatureLayer({ url: CIUDADES });
      const rr = await colorRendererCreator.createContinuousRenderer({ layer: l, field: "pop2000", theme: "above-and-below" });
      const hr = await histogram({ layer: l, field: "pop2000", numBins: 30 });
      container.innerHTML = "<arcgis-slider-color-legacy></arcgis-slider-color-legacy>";
      const el = container.querySelector("arcgis-slider-color-legacy") as HTMLElement & { componentOnReady: () => Promise<unknown>; updateFromRendererResult: (a: unknown, b?: unknown) => void; min: number; max: number; stops: unknown[] };
      await el.componentOnReady();
      el.updateFromRendererResult(rr, hr);
      await tick(300);
      return `registrado=${!!customElements.get("arcgis-slider-color-legacy")} · min=${el.min} max=${el.max} · stops=${el.stops?.length} (renderer: ${rr.visualVariable.stops.length})`;
    }),
  ];
}
