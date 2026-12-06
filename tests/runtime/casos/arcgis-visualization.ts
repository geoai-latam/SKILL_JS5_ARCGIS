import "@arcgis/map-components/components/arcgis-map";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import Graphic from "@arcgis/core/Graphic.js";
import Polygon from "@arcgis/core/geometry/Polygon.js";
import UniqueValueRenderer from "@arcgis/core/renderers/UniqueValueRenderer.js";
import ClassBreaksRenderer from "@arcgis/core/renderers/ClassBreaksRenderer.js";
import SimpleRenderer from "@arcgis/core/renderers/SimpleRenderer.js";
import HeatmapRenderer from "@arcgis/core/renderers/HeatmapRenderer.js";
import ColorVariable from "@arcgis/core/renderers/visualVariables/ColorVariable.js";
import SimpleFillSymbol from "@arcgis/core/symbols/SimpleFillSymbol.js";
import type Renderer from "@arcgis/core/renderers/Renderer.js";
import Map from "@arcgis/core/Map.js";
import MapView from "@arcgis/core/views/MapView.js";
import SceneView from "@arcgis/core/views/SceneView.js";
import Camera from "@arcgis/core/Camera.js";
import Point from "@arcgis/core/geometry/Point.js";
import Polyline from "@arcgis/core/geometry/Polyline.js";
import GraphicsLayer from "@arcgis/core/layers/GraphicsLayer.js";
import LabelClass from "@arcgis/core/layers/support/LabelClass.js";
import TextSymbol from "@arcgis/core/symbols/TextSymbol.js";
import SimpleMarkerSymbol from "@arcgis/core/symbols/SimpleMarkerSymbol.js";
import SimpleLineSymbol from "@arcgis/core/symbols/SimpleLineSymbol.js";
import LineSymbol3D from "@arcgis/core/symbols/LineSymbol3D.js";
import { intento } from "./_util.ts";

// What is measured is what the GPU draws: one polygon covers the whole view, and the center pixel of
// view.takeScreenshot() is read back. The opaque fill hides the OSM basemap; seeing the basemap means nothing was drawn.
const tick = (ms = 50) => new Promise((ok) => setTimeout(ok, ms));
const ESTADOS = "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/2";
const relleno = (color: string) => new SimpleFillSymbol({ color, outline: { color, width: 0 } });
const ROJO = relleno("#ff0000"), AZUL = relleno("#0000ff"), GRIS = relleno("#808080");

let contenedor: HTMLElement;
async function pixel(renderer: Renderer, attrs: Record<string, unknown>, opts: { fields?: object[]; symbol?: SimpleFillSymbol } = {}) {
  contenedor.innerHTML = `<arcgis-map basemap="osm" center="0,0" zoom="5" style="display:block;width:300px;height:300px"></arcgis-map>`;
  const m = contenedor.querySelector("arcgis-map") as HTMLArcgisMapElement;
  await m.viewOnReady();
  const fields = opts.fields ?? [{ name: "oid", type: "oid" }, ...Object.keys(attrs).map((k) => ({ name: k, type: typeof attrs[k] === "number" ? "double" : "string" }))];
  const g = new Graphic({ geometry: new Polygon({ rings: [[[-60, -60], [-60, 60], [60, 60], [60, -60], [-60, -60]]], spatialReference: { wkid: 4326 } }), attributes: { oid: 1, ...attrs }, symbol: opts.symbol });
  const l = new FeatureLayer({ source: [g], objectIdField: "oid", geometryType: "polygon", spatialReference: { wkid: 4326 }, fields: fields as never, renderer });
  m.map?.add(l);
  const lv = await m.view.whenLayerView(l);
  await tick(300); while (lv.updating || m.view.updating) await tick(); await tick(500);
  const shot = await m.view.takeScreenshot({ format: "png" });
  const d = shot.data, i = (Math.floor(d.height / 2) * d.width + Math.floor(d.width / 2)) * 4;
  const rgb = `${d.data[i]},${d.data[i + 1]},${d.data[i + 2]}`;
  return rgb === "255,0,0" ? "rojo" : rgb === "0,0,255" ? "azul" : rgb === "128,128,128" ? "gris" : `nada (se ve el basemap: ${rgb})`;
}

// 5.2 labels: one point in the middle of a white MapView, labelled; count red and dark pixels and their box.
async function etiqueta(label: LabelClass, linea = false) {
  contenedor.innerHTML = "";
  const d = document.createElement("div"); d.style.cssText = "width:300px;height:200px"; contenedor.appendChild(d);
  const geometry = linea ? new Polyline({ paths: [[[-6000, 0], [6000, 0]]], spatialReference: { wkid: 3857 } }) : new Point({ x: 0, y: 0, spatialReference: { wkid: 3857 } });
  const g = new Graphic({ geometry, attributes: { oid: 1, NAME: "Bogota", POP: 7 } });
  const l = new FeatureLayer({ source: [g], objectIdField: "oid", geometryType: linea ? "polyline" : "point", spatialReference: { wkid: 3857 },
    fields: [{ name: "oid", type: "oid" }, { name: "NAME", type: "string" }, { name: "POP", type: "integer" }] as never,
    renderer: new SimpleRenderer({ symbol: linea ? new SimpleLineSymbol({ color: [200, 200, 200], width: 1 }) : new SimpleMarkerSymbol({ size: 1, color: [0, 0, 0, 0], outline: null as never }) }), labelingInfo: [label] });
  const v = new MapView({ container: d, map: new Map({ layers: [l] }), center: new Point({ x: 0, y: 0, spatialReference: { wkid: 3857 } }), scale: 50000, background: { color: "white" } as never });
  await v.when();
  const lv = await v.whenLayerView(l);
  await tick(300); while (lv.updating || v.updating) await tick(); await tick(1500);
  const s = await v.takeScreenshot({ format: "png" });
  v.destroy();
  const { data, width, height } = s.data;
  let rojos = 0, oscuros = 0, y0 = height, y1 = -1, x0 = width, x1 = -1;
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = (y * width + x) * 4, r = data[i], gg = data[i + 1], b = data[i + 2];
    if (r > 180 && gg < 90 && b < 90) rojos++;
    if (r < 90 && gg < 90 && b < 90) oscuros++;
    if ((r < 90 && gg < 90 && b < 90) || (r > 180 && gg < 90 && b < 90)) { y0 = Math.min(y0, y); y1 = Math.max(y1, y); x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
  }
  return { rojos, oscuros, centroY: y1 < 0 ? "-" : Math.round((y0 + y1) / 2 - height / 2), centroX: x1 < 0 ? "-" : Math.round((x0 + x1) / 2 - width / 2) };
}

// 5.2 3D lines: a north-south line seen from straight above; thickness in px across the middle row.
async function linea3D(symbol: LineSymbol3D, alturas: number[]) {
  contenedor.innerHTML = "";
  const d = document.createElement("div"); d.style.cssText = "width:240px;height:160px"; contenedor.appendChild(d);
  const gl = new GraphicsLayer({ elevationInfo: { mode: "on-the-ground" } });
  gl.add(new Graphic({ geometry: new Polyline({ paths: [[[-74.08, 4.55], [-74.08, 4.65]]], spatialReference: { wkid: 4326 } }), symbol }));
  const v = new SceneView({ container: d, map: new Map({ layers: [gl] }), environment: { atmosphereEnabled: false, starsEnabled: false } as never,
    camera: new Camera({ position: new Point({ longitude: -74.08, latitude: 4.6, z: alturas[0] }), tilt: 0, heading: 0 }) });
  await v.when();
  const out: string[] = [];
  for (const z of alturas) {
    await v.goTo(new Camera({ position: new Point({ longitude: -74.08, latitude: 4.6, z }), tilt: 0, heading: 0 }), { animate: false });
    const fin = Date.now() + 6000;
    await tick(300); while (v.updating && Date.now() < fin) await tick(); await tick(400);
    const s = await v.takeScreenshot({ format: "png" });
    const { data, width, height } = s.data;
    const fila = (yy: number) => { let n = 0; for (let x = 0; x < width; x++) { const i = (yy * width + x) * 4; if (data[i] > 180 && data[i + 1] < 90 && data[i + 2] < 90) n++; } return n; };
    // runs of red along the center column = dashes
    let tramos = 0, prev = false; const cx = width >> 1;
    for (let y = 0; y < height; y++) { let on = false; for (let x = cx - 3; x <= cx + 3; x++) { const i = (y * width + x) * 4; if (data[i] > 180 && data[i + 1] < 90 && data[i + 2] < 90) on = true; } if (on && !prev) tramos++; prev = on; }
    out.push(`z=${z}: ancho=${fila(height >> 1)} px, tramos=${tramos}`);
  }
  v.destroy();
  return out.join(" · ");
}

export async function run(container: HTMLElement) {
  contenedor = container;
  return [
    await intento("Pitfall ext. 1: field con otra caja que el del servicio (\"type\" vs \"TYPE\")", async () => {
      const uv = (field: string) => new UniqueValueRenderer({ field, uniqueValueInfos: [{ value: "park", symbol: ROJO }], defaultSymbol: GRIS });
      return `field "TYPE": ${await pixel(uv("TYPE"), { TYPE: "park" })} · field "type": ${await pixel(uv("type"), { TYPE: "park" })} · valor "Park" con info "park": ${await pixel(uv("TYPE"), { TYPE: "Park" })}`;
    }),
    await intento("Pitfall 2: cortes con hueco y el borde exacto entre clases", async () => {
      const cb = (infos: Array<[number, number, SimpleFillSymbol]>, def?: SimpleFillSymbol) => new ClassBreaksRenderer({ field: "v", classBreakInfos: infos.map(([minValue, maxValue, symbol]) => ({ minValue, maxValue, symbol })), defaultSymbol: def });
      const hueco = [[0, 100, ROJO], [200, 300, AZUL]] as Array<[number, number, SimpleFillSymbol]>;
      return `v=150 en hueco sin defaultSymbol: ${await pixel(cb(hueco), { v: 150 })} · con defaultSymbol gris: ${await pixel(cb(hueco, GRIS), { v: 150 })} · v=100 con [0,100] rojo y [100,300] azul: ${await pixel(cb([[0, 100, ROJO], [100, 300, AZUL]]), { v: 100 })}`;
    }),
    await intento("Pitfall ext. 2: valor fuera de los cortes y valor nulo", async () => {
      const cb = (def?: SimpleFillSymbol) => new ClassBreaksRenderer({ field: "v", classBreakInfos: [{ minValue: 0, maxValue: 100, symbol: ROJO }], defaultSymbol: def });
      return `v=500 sin defaultSymbol: ${await pixel(cb(), { v: 500 })} · con defaultSymbol: ${await pixel(cb(GRIS), { v: 500 })} · v=null sin defaultSymbol: ${await pixel(cb(), { v: null as unknown as number }, { fields: [{ name: "oid", type: "oid" }, { name: "v", type: "double" }] })}`;
    }),
    await intento("Pitfall ext. 3: stops de una variable de color en desorden", async () => {
      const vv = (stops: Array<[number, string]>) => new SimpleRenderer({ symbol: GRIS, visualVariables: [new ColorVariable({ field: "v", stops: stops.map(([value, color]) => ({ value, color })) })] });
      return `v=0 con stops [0 azul, 100 rojo]: ${await pixel(vv([[0, "#0000ff"], [100, "#ff0000"]]), { v: 0 })} · v=0 con stops [100 rojo, 0 azul]: ${await pixel(vv([[100, "#ff0000"], [0, "#0000ff"]]), { v: 0 })} · v=100 desordenado: ${await pixel(vv([[100, "#ff0000"], [0, "#0000ff"]]), { v: 100 })}`;
    }),
    await intento("Pitfall 1: graphic.symbol dentro de una FeatureLayer", async () => {
      return `renderer azul + graphic.symbol rojo en source: ${await pixel(new SimpleRenderer({ symbol: AZUL }), { v: 1 }, { symbol: ROJO })}`;
    }),
    await intento("Pitfall 3: HeatmapRenderer sobre una capa de polígonos", async () => {
      container.innerHTML = `<arcgis-map basemap="osm" center="-98,39" zoom="3" style="display:block;height:300px"></arcgis-map>`;
      const m = container.querySelector("arcgis-map") as HTMLArcgisMapElement;
      await m.viewOnReady();
      const l = new FeatureLayer({ url: ESTADOS, renderer: new HeatmapRenderer({ radius: 18 }) });
      let err = "";
      l.on("layerview-create-error", (e) => { err = e.error?.message ?? "error"; });
      m.map?.add(l);
      const lv = await m.view.whenLayerView(l).then((v) => v, (e: Error) => { err ||= e.message; return null; });
      if (lv) { await tick(300); while (lv.updating) await tick(); }
      const centro = await pixel(new HeatmapRenderer({ radius: 18, colorStops: [{ ratio: 0, color: "rgba(255,0,0,0)" }, { ratio: 1, color: "#ff0000" }] }), { v: 1 });
      return `polígono de cliente con heatmap, píxel del centro: ${centro} · servicio de estados: geometryType=${l.geometryType} · layerView=${lv ? "creada" : "no"} · error=${err || "ninguno"} · renderer final=${l.renderer?.type}`;
    }),
    await intento("5.2: etiquetas con formato mixto (<CLR>, <BOL>) en 2D", async () => {
      const base = { symbol: new TextSymbol({ color: "black", font: { size: 14, family: "Arial" } }), labelPlacement: "center-center" as const };
      const plano = await etiqueta(new LabelClass({ ...base, labelExpressionInfo: { expression: "$feature.NAME" } }));
      const tags = await etiqueta(new LabelClass({ ...base, labelExpressionInfo: { expression: "`<CLR red='255' green='0' blue='0'>${$feature.NAME}</CLR> <BOL>${$feature.POP}</BOL>`" } }));
      const sinCerrar = await etiqueta(new LabelClass({ ...base, labelExpressionInfo: { expression: "`<CLR red='255' green='0' blue='0'>${$feature.NAME}`" } }));
      return `sin tags: rojos=${plano.rojos} oscuros=${plano.oscuros} · con <CLR>…</CLR> <BOL>: rojos=${tags.rojos} oscuros=${tags.oscuros} · <CLR> sin cerrar: rojos=${sinCerrar.rojos} oscuros=${sinCerrar.oscuros}`;
    }),
    await intento("5.2: LabelClass.offsetDistance con un TextSymbol sin callout (punto)", async () => {
      const lc = (labelPlacement: "above-center" | "center-right", offsetDistance: number) => new LabelClass({ symbol: new TextSymbol({ color: "black", font: { size: 14, family: "Arial" } }), labelPlacement, labelExpressionInfo: { expression: "$feature.NAME" }, offsetDistance });
      const def = new LabelClass({}).offsetDistance;
      const json = LabelClass.fromJSON({ labelExpressionInfo: { expression: "$feature.NAME" }, offsetDistance: 30 }).offsetDistance;
      return `por defecto=${def} · fromJSON 30 → ${json} · above-center, centro vertical del texto: 0 → ${(await etiqueta(lc("above-center", 0))).centroY} px · 40 → ${(await etiqueta(lc("above-center", 40))).centroY} px · center-right: 0 → x=${(await etiqueta(lc("center-right", 0))).centroX} px · 40 → x=${(await etiqueta(lc("center-right", 40))).centroX} px`;
    }),
    await intento("5.2: LineSymbol3D.worldSized (size 100) — ancho a 3 km y a 6 km de altura", async () => {
      const sym = (worldSized: boolean) => new LineSymbol3D({ worldSized, symbolLayers: [{ type: "line", size: 100, material: { color: "#ff0000" } }] } as never);
      return `worldSized=false (100 pt): ${await linea3D(sym(false), [3000, 6000])}`;
    }),
    await intento("5.2: LineSymbol3D.worldSized=true (100 m) — ancho a 3 km y a 6 km", async () => {
      const sym = new LineSymbol3D({ worldSized: true, symbolLayers: [{ type: "line", size: 100, material: { color: "#ff0000" } }] } as never);
      return `worldSized=true (100 m): ${await linea3D(sym, [3000, 6000])} · default worldSized=${new LineSymbol3D().worldSized}`;
    }),
    await intento("5.2: LineTemplatePattern3D dashTemplate [4, 4] (en anchos de línea)", async () => {
      const sym = new LineSymbol3D({ symbolLayers: [{ type: "line", size: 4, material: { color: "#ff0000" }, pattern: { type: "template", dashTemplate: [4, 4] } }] } as never);
      const sol = new LineSymbol3D({ symbolLayers: [{ type: "line", size: 4, material: { color: "#ff0000" } }] } as never);
      return `sólida: ${await linea3D(sol, [6000])} · template [4,4]: ${await linea3D(sym, [6000])} · tipo del patrón=${(sym.symbolLayers.getItemAt(0) as unknown as { pattern: { type: string } }).pattern.type}`;
    }),
  ];
}
