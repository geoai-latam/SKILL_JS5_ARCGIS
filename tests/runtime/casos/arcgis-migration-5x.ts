// arcgis-migration-5x: which 5.2 deprecations log a console warning at runtime (5.2.12) and which are silent.
// The SDK's warnings go through console.warn with the prefix "🛑 DEPRECATED"; this caso captures them per check.
import "@arcgis/map-components/components/arcgis-map";
import "@arcgis/map-components/components/arcgis-time-slider";
import "@arcgis/map-components/components/arcgis-time-bar";
import Map from "@arcgis/core/Map.js";
import MapView from "@arcgis/core/views/MapView.js";
import Legend from "@arcgis/core/widgets/Legend.js";
import MapNotesLayer from "@arcgis/core/layers/MapNotesLayer.js";
import SketchLayer from "@arcgis/core/layers/SketchLayer.js";
import Point from "@arcgis/core/geometry/Point.js";
import esriConfig from "@arcgis/core/config.js";
import * as intl from "@arcgis/core/intl.js";
import * as bufferOperator from "@arcgis/core/geometry/operators/bufferOperator.js";
import { bufferExecute } from "@arcgis/core/geometry/operators/bufferOperator.js";
import { intento } from "./_util.ts";

const tick = (ms = 50) => new Promise((ok) => setTimeout(ok, ms));
async function avisos<T>(fn: () => Promise<T> | T): Promise<[T, string[]]> {
  const vistos: string[] = [];
  const w = console.warn, er = console.error;
  console.warn = (...a: unknown[]) => { vistos.push(a.map(String).join(" ")); w(...a); };
  console.error = (...a: unknown[]) => { vistos.push(a.map(String).join(" ")); er(...a); };
  try { const r = await fn(); await tick(300); return [r, vistos]; } finally { console.warn = w; console.error = er; }
}
const dep = (v: string[]) => {
  const d = v.filter((x) => /deprecat/i.test(x));
  return `avisos=${d.length}${d.length ? " «" + d[0].replace(/\s+/g, " ").slice(0, 170) + "»" : " (silencioso)"}`;
};
async function mapa(container: HTMLElement, attrs = "") {
  container.innerHTML = `<arcgis-map basemap="osm" center="-74.08,4.6" zoom="11" style="display:block;width:400px;height:300px" ${attrs}></arcgis-map>`;
  const el = container.querySelector("arcgis-map") as HTMLArcgisMapElement;
  await el.viewOnReady();
  return el;
}

export async function run(container: HTMLElement) {
  return [
    await intento("Widget core: new Legend({ view })", async () => {
      container.innerHTML = `<div style="width:400px;height:300px"></div>`;
      const view = new MapView({ container: container.firstElementChild as HTMLDivElement, map: new Map({ basemap: "osm" }), center: [-74.08, 4.6], zoom: 11 });
      await view.when();
      const [, v] = await avisos(() => { view.ui.add(new Legend({ view }), "bottom-left"); });
      view.destroy();
      return `Legend: ${dep(v)}`;
    }),
    await intento("Popup del view: view.popupEnabled, view.popup, view.openPopup() en el view de <arcgis-map>", async () => {
      const el = await mapa(container);
      const [, a] = await avisos(() => { el.view.popupEnabled = false; el.view.popupEnabled = true; });
      const [, b] = await avisos(() => el.view.popup);
      const [, c] = await avisos(() => el.view.openPopup({ title: "x", location: el.view.center }));
      const [, d] = await avisos(() => el.popup);
      const sinFlag = el.popupElement?.tagName?.toLowerCase() ?? "null";
      const el2 = await mapa(container, "popup-component-enabled");
      const [, e] = await avisos(async () => { el2.popupDisabled = true; el2.popupDisabled = false; await el2.openPopup({ title: "y", content: "z", location: el2.view.center }); await tick(2500); });
      return `view.popupEnabled: ${dep(a)} · view.popup: ${dep(b)} · view.openPopup(): ${dep(c)} · el.popup: ${dep(d)} · popupElement sin popupComponentEnabled=${sinFlag} · con popupComponentEnabled + el.openPopup() (reemplazo): ${dep(e)}, popupElement=${el2.popupElement?.tagName?.toLowerCase() ?? "null"}, abierto=${(el2.popupElement as unknown as { open?: boolean } | null)?.open}`;
    }),
    await intento("view.widthBreakpoint / view.ui", async () => {
      const el = await mapa(container);
      const [, a] = await avisos(() => el.view.widthBreakpoint);
      const [, b] = await avisos(() => el.view.ui);
      return `widthBreakpoint: ${dep(a)} · ui: ${dep(b)}`;
    }),
    await intento("MapNotesLayer → SketchLayer", async () => {
      const [, a] = await avisos(() => new MapNotesLayer());
      const [s, b] = await avisos(() => new SketchLayer());
      return `new MapNotesLayer(): ${dep(a)} · new SketchLayer(): ${dep(b)}, type=${s.type}`;
    }),
    await intento("Operador de geometría: bufferOperator.execute vs bufferExecute", async () => {
      const p = new Point({ x: -8238000, y: 515000, spatialReference: { wkid: 3857 } });
      const [r1, a] = await avisos(() => bufferOperator.execute(p, 100));
      const [r2, b] = await avisos(() => bufferExecute(p, 100));
      return `execute: ${dep(a)}, área=${Math.round((r1 as { extent: { width: number } }).extent.width)} m de ancho · bufferExecute: ${dep(b)}, ancho=${Math.round(r2!.extent!.width)} m`;
    }),
    await intento("esriConfig.workers (AMD) y intl message bundles", async () => {
      const [, a] = await avisos(() => { esriConfig.workers.loaderUrl = "https://example.com/loader.js"; esriConfig.workers.loaderUrl = undefined; });
      const [b1, b] = await avisos(async () => {
        const h = intl.registerMessageBundleLoader(intl.createJSONLoader({ pattern: "mig/", base: "mig", location: new URL("/arcgis-migration-5x/", location.href).href }));
        const bundle = await intl.fetchMessageBundle("mig/t9n/main");
        h.remove();
        return bundle as Record<string, string>;
      });
      const [b2, c] = await avisos(async () => (await (await fetch("/arcgis-migration-5x/t9n/main_en.json")).json()) as Record<string, string>);
      return `esriConfig.workers.loaderUrl=: ${dep(a)} · intl.createJSONLoader+fetchMessageBundle: ${dep(b)}, title=${b1.title} · fetch() del JSON: ${dep(c)}, title=${b2.title}`;
    }),
    await intento("<arcgis-time-slider> (deprecado) vs <arcgis-time-bar>", async () => {
      const [, a] = await avisos(async () => {
        container.innerHTML = `<arcgis-time-slider></arcgis-time-slider>`;
        await (container.firstElementChild as HTMLElement & { componentOnReady(): Promise<unknown> }).componentOnReady();
      });
      const [, b] = await avisos(async () => {
        container.innerHTML = `<arcgis-time-bar></arcgis-time-bar>`;
        await (container.firstElementChild as HTMLElement & { componentOnReady(): Promise<unknown> }).componentOnReady();
      });
      return `time-slider: ${dep(a)} · time-bar: ${dep(b)}`;
    }),
    await intento("CDN 5.2 en un iframe: require() vs $arcgis.import, arcgis-measurement", async () => {
      container.innerHTML = "";
      const f = document.createElement("iframe");
      f.style.cssText = "width:400px;height:300px";
      f.srcdoc = `<!doctype html><html><head><script>window.__w=[];const w=console.warn;console.warn=(...a)=>{window.__w.push(a.map(String).join(" "));w(...a)};</script>
<script type="module" src="https://js.arcgis.com/5.2/"></script></head><body></body></html>`;
      container.appendChild(f);
      const win = () => f.contentWindow as unknown as { __w: string[]; require?: (m: string[], cb: (...a: unknown[]) => void) => void; $arcgis?: { import(m: string): Promise<unknown> }; customElements: CustomElementRegistry; document: Document };
      const t0 = performance.now();
      while (!win()?.$arcgis && performance.now() - t0 < 30000) await tick(250);
      if (!win().$arcgis) throw new Error("la CDN no expuso $arcgis en 30 s");
      await tick(1500);
      const base = win().__w.length;
      const tipoRequire = typeof win().require;
      const r1 = tipoRequire === "function" ? await new Promise<string>((ok) => { win().require!(["esri/Map"], (M) => ok(typeof M)); setTimeout(() => ok("sin respuesta 15 s"), 15000); }) : "no existe";
      await tick(500);
      const conRequire = win().__w.slice(base);
      const n = win().__w.length;
      const r2 = typeof (await win().$arcgis!.import("@arcgis/core/Map.js"));
      await tick(500);
      const conImport = win().__w.slice(n);
      const d = win().document;
      d.body.innerHTML = `<arcgis-measurement></arcgis-measurement><arcgis-time-bar></arcgis-time-bar>`;
      await tick(6000);
      const def = (t: string) => !!win().customElements.get(t);
      d.body.insertAdjacentHTML("beforeend", `<calcite-button>x</calcite-button>`);
      await tick(4000);
      return `typeof require=${tipoRequire}, require(["esri/Map"]) → ${r1}, ${dep(conRequire)} · $arcgis.import → ${r2}, ${dep(conImport)} · arcgis-measurement definido=${def("arcgis-measurement")} · arcgis-time-bar definido=${def("arcgis-time-bar")} · calcite-button definido (sin script de Calcite aparte)=${def("calcite-button")}`;
    }),
  ];
}
