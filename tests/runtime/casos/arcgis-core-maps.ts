import "@arcgis/map-components/components/arcgis-map";
import Map from "@arcgis/core/Map.js";
import MapView from "@arcgis/core/views/MapView.js";
import Basemap from "@arcgis/core/Basemap.js";
import SceneView from "@arcgis/core/views/SceneView.js";
import { intento } from "./_util.ts";

function caja(container: HTMLElement, alto = "300px") {
  container.innerHTML = "";
  const div = document.createElement("div");
  div.style.cssText = `width:400px;height:${alto}`;
  container.appendChild(div);
  return div;
}
// Captures console.warn/error while fn runs (the SDK logs its deprecation warnings there).
async function avisos<T>(fn: () => Promise<T>): Promise<[T, string[]]> {
  const vistos: string[] = [];
  const w = console.warn, er = console.error;
  console.warn = (...a: unknown[]) => { vistos.push(a.map(String).join(" ")); w(...a); };
  console.error = (...a: unknown[]) => { vistos.push(a.map(String).join(" ")); er(...a); };
  try { return [await fn(), vistos]; } finally { console.warn = w; console.error = er; }
}
const dep = (v: string[]) => { const d = v.filter((x) => /deprecat/i.test(x)); return `avisos de deprecación=${d.length}${d.length ? " («" + d[0].slice(0, 160) + "»)" : ""}`; };
async function mapa(container: HTMLElement, attrs = "") {
  container.innerHTML = `<arcgis-map basemap="osm" center="-74.08,4.6" zoom="11" style="display:block;width:400px;height:300px" ${attrs}></arcgis-map>`;
  const el = container.querySelector("arcgis-map") as HTMLArcgisMapElement;
  await el.viewOnReady();
  return el;
}
const tiempo = <T>(p: Promise<T>, ms: number) => Promise.race([p, new Promise<"tope">((ok) => setTimeout(() => ok("tope"), ms))]);

export async function run(container: HTMLElement) {
  return [
    await intento("Inicio Rápido de la skill: (e as CustomEvent).detail.view.zoom en arcgisViewReadyChange", async () => {
      container.innerHTML = "";
      const el = document.createElement("arcgis-map") as HTMLArcgisMapElement;
      el.style.cssText = "display:block;width:400px;height:300px";
      el.setAttribute("basemap", "osm");
      el.setAttribute("center", "-74.08,4.6");
      el.setAttribute("zoom", "11");
      const r = new Promise<string>((ok) => el.addEventListener("arcgisViewReadyChange", (e) => {
        const detail = (e as CustomEvent).detail;
        let skill: string;
        try { skill = `zoom=${detail.view.zoom}`; } catch (err) { skill = `lanza: ${(err as Error).message}`; }
        ok(`detail=${JSON.stringify(detail)} · código de la skill → ${skill} · e.target.view.zoom=${(e.target as HTMLArcgisMapElement).view?.zoom} · center=${el.view.center.longitude.toFixed(2)},${el.view.center.latitude.toFixed(2)}`);
      }, { once: true }));
      const antes = `antes de montar: view=${typeof el.view} ready=${el.ready}`;
      container.appendChild(el);
      const res = await tiempo(r, 30000);
      return `${antes} · ${res}`;
    }),
    await intento("viewOnReady() del componente", async () => {
      container.innerHTML = "";
      const el = document.createElement("arcgis-map") as HTMLArcgisMapElement;
      el.style.cssText = "display:block;width:400px;height:300px";
      el.basemap = "osm";
      container.appendChild(el);
      await el.viewOnReady();
      return `ready=${el.ready} · view.ready=${el.view.ready} · zoom=${el.view.zoom}`;
    }),
    await intento("Basemap 'arcgis/topographic' sin API key", async () => {
      const b = Basemap.fromId("arcgis/topographic") ?? new Basemap({ style: { id: "arcgis/topographic" } } as never);
      const r = await tiempo(b.load().then(() => `carga · baseLayers=${b.baseLayers.length}`).catch((e: Error) => `falla: ${e.message}`), 30000);
      return `fromId=${Basemap.fromId("arcgis/topographic") ? "sí" : "null"} · ${r}`;
    }),
    await intento("Basemap 'arcgis/topographic' en un MapView sin API key: ¿el view queda listo?", async () => {
      const view = new MapView({ container: caja(container), map: new Map({ basemap: "arcgis/topographic" }), center: [-74.08, 4.6], zoom: 11 });
      const r = await tiempo(view.when().then(() => "view listo").catch((e: Error) => `view falla: ${e.message}`), 30000);
      const err = view.map.basemap.loadError?.message ?? view.map.basemap.baseLayers.getItemAt(0)?.loadError?.message;
      const out = `${r} · basemap.loadStatus=${view.map.basemap.loadStatus}${err ? " · " + err : ""}`;
      view.destroy();
      return out;
    }),
    await intento("Basemaps legacy sin key: 'topo-vector' y 'osm'", async () => {
      const res: string[] = [];
      for (const id of ["topo-vector", "osm"]) {
        const b = Basemap.fromId(id);
        const r = b ? await tiempo(b.load().then(() => "carga").catch((e: Error) => `falla: ${e.message}`), 30000) : "fromId=null";
        res.push(`${id}: ${r}`);
      }
      return res.join(" · ");
    }),
    await intento("Pitfall 3: MapView con camera { tilt: 65 }", async () => {
      const view = new MapView({ container: caja(container), map: new Map({ basemap: "osm" }), center: [-74.08, 4.6], zoom: 11, camera: { tilt: 65 } } as never);
      await view.when();
      const out = `view listo · "camera" en view: ${"camera" in view} · zoom=${view.zoom}`;
      view.destroy();
      return out;
    }),
    await intento("Centro con ejes al revés: center [4.6, -74.08]", async () => {
      const view = new MapView({ container: caja(container), map: new Map({ basemap: "osm" }), center: [4.6, -74.08], zoom: 4 });
      await view.when();
      const out = `centro: lon=${view.center.longitude.toFixed(2)}, lat=${view.center.latitude.toFixed(2)}`;
      view.destroy();
      return out;
    }),
    await intento("Contenedor de 0 px de alto", async () => {
      const view = new MapView({ container: caja(container, "0px"), map: new Map({ basemap: "osm" }), center: [-74.08, 4.6], zoom: 11 });
      const r = await tiempo(view.when().then(() => "view listo"), 10000);
      const out = `${r} · height=${view.height} · ready=${view.ready}`;
      view.destroy();
      return out;
    }),
    await intento("ground: 'world-elevation' en un Map", async () => {
      const m = new Map({ basemap: "osm", ground: "world-elevation" });
      await m.ground.load();
      return `ground.layers=${m.ground.layers.length} · ${m.ground.layers.getItemAt(0)?.title}`;
    }),
    // ---- 5.2 ----
    await intento("5.2: popup-component-enabled → popupElement, popupDisabled y openPopup() del componente", async () => {
      const el = await mapa(container, "popup-component-enabled");
      const antes = `popupElement antes de abrir=${el.popupElement ? el.popupElement.tagName.toLowerCase() : String(el.popupElement)}`;
      await el.openPopup({ title: "Hola", content: "desde openPopup()", location: el.view.center });
      await new Promise((ok) => setTimeout(ok, 500));
      const pe = el.popupElement;
      const r = `${antes} · tras el.openPopup(): popupElement=${pe ? pe.tagName.toLowerCase() : String(pe)} visible=${(pe as unknown as { open?: boolean; visible?: boolean })?.open ?? (pe as unknown as { visible?: boolean })?.visible} title=${(pe as unknown as { title?: string })?.title} · popupDisabled por defecto=${el.popupDisabled}`;
      await el.closePopup();
      return r;
    }),
    await intento("5.2: lo deprecado del popup del view (view.popupEnabled, view.popup, view.openPopup)", async () => {
      const [r, v] = await avisos(async () => {
        const view = new MapView({ container: caja(container), map: new Map({ basemap: "osm" }), center: [-74.08, 4.6], zoom: 11 });
        await view.when();
        view.popupEnabled = false;
        const tipo = view.popup ? (view.popup as unknown as { declaredClass?: string }).declaredClass : String(view.popup);
        await view.openPopup({ title: "x", location: view.center });
        const out = `view.popup=${tipo} · openPopup() sigue funcionando=${!!view.popup?.visible}`;
        view.destroy();
        return out;
      });
      return `${r} · ${dep(v)}`;
    }),
    await intento("5.2: breakpoints del view (widthBreakpoint) deprecados", async () => {
      const [r, v] = await avisos(async () => {
        const view = new MapView({ container: caja(container), map: new Map({ basemap: "osm" }), center: [-74.08, 4.6], zoom: 11 });
        await view.when();
        const out = `widthBreakpoint=${view.widthBreakpoint} · orientation=${view.orientation}`;
        view.destroy();
        return out;
      });
      return `${r} · ${dep(v)}`;
    }),
    await intento("5.2: focusRegion (accesibilidad por teclado)", async () => {
      const el = await mapa(container, "popup-component-enabled");
      const a = `por defecto: focusRegionVisible=${el.focusRegionVisible} · focusRegionShortcutEnabled=${el.focusRegionShortcutEnabled} · focusRegion=${JSON.stringify(el.focusRegion)}`;
      el.focusRegionVisible = true;
      await new Promise((ok) => setTimeout(ok, 300));
      const b = `con focusRegionVisible=true: focusRegion=${JSON.stringify(el.focusRegion)} · view.focusRegionVisible=${el.view.focusRegionVisible}`;
      const hit = el.focusRegion ? await el.hitTest(el.focusRegion).then((h) => `hitTest(focusRegion) → ${h.results.length} resultados`).catch((e: Error) => `hitTest(focusRegion) lanza: ${e.message}`) : "";
      return `${a} · ${b} · ${hit}`;
    }),
    await intento("5.2: attributionMode=\"auto\"", async () => {
      const el = await mapa(container, 'attribution-mode="auto"');
      return `el.attributionMode=${el.attributionMode} · view.attributionMode=${el.view.attributionMode}`;
    }),
    await intento("5.2: timeZone en SceneView (antes solo en MapView)", async () => {
      const v = new SceneView({ map: new Map({ basemap: "osm" }) });
      const r = `SceneView.timeZone por defecto=${v.timeZone}`;
      v.destroy();
      return r;
    }),
  ];
}
