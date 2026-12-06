import "@arcgis/map-components/components/arcgis-map";
import "@arcgis/map-components/components/arcgis-legend";
import "@arcgis/map-components/components/arcgis-layer-list";
import "@arcgis/map-components/components/arcgis-search";
import "@arcgis/map-components/components/arcgis-basemap-gallery";
import "@arcgis/map-components/components/arcgis-expand";
import "@arcgis/map-components/components/arcgis-layer-list-next";
import "@arcgis/map-components/components/arcgis-basemap-layer-list-next";
import "@arcgis/map-components/components/arcgis-table-list-next";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import LayerSearchSource from "@arcgis/core/widgets/Search/LayerSearchSource.js";
import LegendModel from "@arcgis/core/legend/LegendModel.js";
import { intento } from "./_util.ts";

const CIUDADES = "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/0";
const tick = (ms = 50) => new Promise((ok) => setTimeout(ok, ms));
type C = HTMLElement & { view?: { type: string } | null; componentOnReady(): Promise<unknown> };
const caja = (el: Element) => { const a = el.getBoundingClientRect(); return `[${Math.round(a.left)},${Math.round(a.top)} ${Math.round(a.width)}×${Math.round(a.height)}]`; };
const listo = async (sel: string, root: ParentNode = document) => { const el = root.querySelector(sel) as C; await el.componentOnReady(); await tick(1200); return el; };

export async function run(container: HTMLElement) {
  return [
    await intento("Leyenda: anidada, fuera sin reference-element, con selector equivocado", async () => {
      const errores: string[] = [];
      const orig = console.error;
      console.error = (...a: unknown[]) => { errores.push(a.map(String).join(" ").slice(0, 160)); orig(...a); };
      container.innerHTML = `<arcgis-map id="myMap" basemap="osm" center="-98,39" zoom="4" style="display:block;width:600px;height:400px"><arcgis-legend id="dentro" slot="bottom-left"></arcgis-legend></arcgis-map><arcgis-legend id="suelta"></arcgis-legend><arcgis-legend id="mala" reference-element="#map"></arcgis-legend>`;
      const m = container.querySelector("arcgis-map") as HTMLArcgisMapElement;
      await m.viewOnReady();
      m.map?.add(new FeatureLayer({ url: CIUDADES }));
      const [d, s, x] = [await listo("#dentro"), await listo("#suelta"), await listo("#mala")] as HTMLArcgisLegendElement[];
      await tick(2000);
      console.error = orig;
      const deLeyenda = errores.filter((e) => /arcgis-legend|referenceElement/i.test(e));
      return `errores en consola de la leyenda=${deLeyenda.length} (${deLeyenda[0] ?? ""}) · anidada: view=${d.view?.type}, capas en la leyenda=${d.activeLayerInfos?.length} · suelta: view=${s.view?.type ?? "null"}, capas=${s.activeLayerInfos?.length ?? 0} · reference-element="#map" (el id es myMap): view=${x.view?.type ?? "null"}, capas=${x.activeLayerInfos?.length ?? 0}`;
    }),
    await intento("Dos componentes en el mismo slot top-right", async () => {
      container.innerHTML = `<arcgis-map basemap="osm" center="-98,39" zoom="4" style="display:block;width:600px;height:400px"><arcgis-search slot="top-right"></arcgis-search><arcgis-legend slot="top-right"></arcgis-legend></arcgis-map>`;
      const m = container.querySelector("arcgis-map") as HTMLArcgisMapElement;
      await m.viewOnReady();
      const s = await listo("arcgis-search"), l = await listo("arcgis-legend");
      const a = s.getBoundingClientRect(), b = l.getBoundingClientRect();
      const solapan = a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      return `search ${caja(s)} · legend ${caja(l)} · se solapan=${solapan}`;
    }),
    await intento("arcgis-layer-list dentro de arcgis-expand dentro del mapa", async () => {
      container.innerHTML = `<arcgis-map basemap="osm" center="-98,39" zoom="4" style="display:block;width:600px;height:400px"><arcgis-expand slot="top-left"><arcgis-layer-list></arcgis-layer-list></arcgis-expand></arcgis-map>`;
      const m = container.querySelector("arcgis-map") as HTMLArcgisMapElement;
      await m.viewOnReady();
      m.map?.add(new FeatureLayer({ url: CIUDADES }));
      const e = await listo("arcgis-expand") as HTMLArcgisExpandElement, ll = await listo("arcgis-layer-list") as HTMLArcgisLayerListElement;
      const antes = `expanded=${e.expanded}, layer-list view=${ll.view?.type ?? "null"}`;
      e.expanded = true; await tick(1500);
      return `${antes} · al expandir: layer-list view=${ll.view?.type ?? "null"}, alto=${Math.round(ll.getBoundingClientRect().height)} px`;
    }),
    await intento("arcgis-search sin API key: fuente por defecto y una búsqueda", async () => {
      container.innerHTML = `<arcgis-map basemap="osm" center="-74,4.6" zoom="5" style="display:block;width:600px;height:400px"><arcgis-search slot="top-right"></arcgis-search></arcgis-map>`;
      const m = container.querySelector("arcgis-map") as HTMLArcgisMapElement;
      await m.viewOnReady();
      const s = await listo("arcgis-search") as HTMLArcgisSearchElement;
      const fuentes = s.defaultSources?.toArray().map((f) => (f as { url?: string; name?: string }).url ?? f.name).join(",");
      const r = await Promise.race([s.search("Villa de Leyva").then((res) => `${res?.numResults} resultados, 1.º=${res?.results?.[0]?.results?.[0]?.name}`, (e: Error) => `rechaza: ${e.message}`), tick(15000).then(() => "pendiente 15 s")]);
      await tick(1500);
      return `fuentes por defecto=${fuentes} · search(): ${r} · centro del mapa tras buscar=${m.view.center.longitude.toFixed(2)},${m.view.center.latitude.toFixed(2)}`;
    }),
    await intento("arcgis-basemap-gallery sin API key", async () => {
      container.innerHTML = `<arcgis-map basemap="osm" center="-74,4.6" zoom="5" style="display:block;width:600px;height:400px"><arcgis-basemap-gallery slot="top-right"></arcgis-basemap-gallery></arcgis-map>`;
      const m = container.querySelector("arcgis-map") as HTMLArcgisMapElement;
      await m.viewOnReady();
      const g = await listo("arcgis-basemap-gallery") as HTMLArcgisBasemapGalleryElement;
      const src = g.source as unknown as { basemaps?: { length: number }; state?: string };
      const t0 = performance.now();
      while ((src?.basemaps?.length ?? 0) === 0 && performance.now() - t0 < 15000) await tick(300);
      return `basemaps en la galería=${src?.basemaps?.length} · state=${g.state} · diálogos de sesión=${document.querySelectorAll("calcite-dialog").length}`;
    }),
    await intento("arcgis-search: onSourcesReady() y hideSourcesMenu con dos fuentes", async () => {
      const capa = new FeatureLayer({ url: CIUDADES });
      container.innerHTML = `<arcgis-map basemap="osm" center="-98,39" zoom="4" style="display:block;width:700px;height:400px"><arcgis-search id="s1" slot="top-right"></arcgis-search><arcgis-search id="s2" slot="top-left" hide-sources-menu></arcgis-search></arcgis-map>`;
      const m = container.querySelector("arcgis-map") as HTMLArcgisMapElement;
      await m.viewOnReady();
      const out: string[] = [];
      for (const id of ["s1", "s2"]) {
        const s = container.querySelector(`#${id}`) as HTMLArcgisSearchElement;
        await s.componentOnReady();
        const antes = s.defaultSources?.length ?? 0;
        const t0 = performance.now();
        await s.onSourcesReady();
        const ms = Math.round(performance.now() - t0);
        s.sources = [new LayerSearchSource({ layer: capa, searchFields: ["areaname"], displayField: "areaname", name: "Ciudades", searchMode: "starts-with" })] as never;
        await tick(1200);
        const menu = [...(s.shadowRoot?.querySelectorAll("calcite-dropdown, calcite-select, calcite-combobox, [class*='source']") ?? [])].length;
        out.push(`${id}${id === "s2" ? " (hide-sources-menu)" : ""}: defaultSources antes=${antes}, tras onSourcesReady()=${s.defaultSources?.length} en ${ms} ms, allSources=${s.allSources?.length}, elementos de menú de fuentes en el shadow DOM=${menu}`);
      }
      const s1 = container.querySelector("#s1") as HTMLArcgisSearchElement;
      const r = await s1.search("San").catch((e: Error) => ({ numResults: `rechaza ${e.message}` }));
      return `${out.join(" · ")} · search("San") con searchMode=starts-with en las dos fuentes: ${(r as { numResults?: unknown }).numResults} resultados`;
    }),
    await intento("LayerSearchSource: exactMatch (deprecado) frente a searchMode", async () => {
      const capa = new FeatureLayer({ url: CIUDADES });
      const viejo = new LayerSearchSource({ layer: capa, exactMatch: true } as never);
      const nuevo = new LayerSearchSource({ layer: capa, searchMode: "simple" });
      const ambos = new LayerSearchSource({ layer: capa, exactMatch: true, searchMode: "starts-with" } as never);
      return `exactMatch=true: searchMode=${String(viejo.searchMode)} · searchMode=simple: exactMatch=${String(nuevo.exactMatch)} · los dos: exactMatch=${String(ambos.exactMatch)}, searchMode=${ambos.searchMode}`;
    }),
    await intento("arcgis-expand mode=drawer: modal por defecto frente a modal-disabled (beta)", async () => {
      const out: string[] = [];
      for (const attr of ["", "modal-disabled"]) {
        container.innerHTML = `<arcgis-map basemap="osm" center="-98,39" zoom="4" style="display:block;width:700px;height:400px"><arcgis-expand slot="top-left" mode="drawer" ${attr}><arcgis-legend></arcgis-legend></arcgis-expand></arcgis-map>`;
        const m = container.querySelector("arcgis-map") as HTMLArcgisMapElement;
        await m.viewOnReady();
        const e = container.querySelector("arcgis-expand") as HTMLArcgisExpandElement;
        await e.componentOnReady();
        e.expanded = true; await tick(1500);
        const sheet = e.shadowRoot?.querySelector("calcite-sheet") as (HTMLElement & { modalDisabled?: boolean; open?: boolean }) | null;
        const r = m.getBoundingClientRect();
        const arriba = document.elementFromPoint(r.left + r.width / 2, r.top + 60);
        out.push(`${attr || "por defecto"}: modalDisabled=${e.modalDisabled}, calcite-sheet open=${sheet?.open}, sheet.modalDisabled=${sheet?.modalDisabled}, elemento sobre el mapa (arriba al centro)=${arriba?.tagName.toLowerCase()}`);
      }
      return out.join(" · ");
    }),
    await intento("Componentes -next (beta): arcgis-layer-list-next, arcgis-basemap-layer-list-next, arcgis-table-list-next", async () => {
      container.innerHTML = `<arcgis-map basemap="osm" center="-98,39" zoom="4" style="display:block;width:700px;height:400px"><arcgis-layer-list-next slot="top-right"></arcgis-layer-list-next><arcgis-basemap-layer-list-next slot="top-left"></arcgis-basemap-layer-list-next><arcgis-table-list-next slot="bottom-left"></arcgis-table-list-next></arcgis-map>`;
      const m = container.querySelector("arcgis-map") as HTMLArcgisMapElement;
      await m.viewOnReady();
      m.map?.add(new FeatureLayer({ url: CIUDADES }));
      const out: string[] = [];
      for (const tag of ["arcgis-layer-list-next", "arcgis-basemap-layer-list-next", "arcgis-table-list-next"]) {
        const el = await listo(tag) as C & { state?: string };
        await tick(800);
        out.push(`${tag}: registrado=${!!customElements.get(tag)}, view=${el.view?.type ?? "null"}, state=${el.state}, alto=${Math.round(el.getBoundingClientRect().height)} px`);
      }
      return out.join(" · ");
    }),
    await intento("LegendModel (5.2, reemplaza a LegendViewModel) para una leyenda propia", async () => {
      container.innerHTML = `<arcgis-map basemap="osm" center="-98,39" zoom="4" style="display:block;width:600px;height:400px"></arcgis-map>`;
      const m = container.querySelector("arcgis-map") as HTMLArcgisMapElement;
      await m.viewOnReady();
      const capa = new FeatureLayer({ url: CIUDADES });
      m.map?.add(capa);
      const lm = new LegendModel({ view: m.view });
      const t0 = performance.now();
      while (lm.activeLayerInfos.length === 0 && performance.now() - t0 < 10000) await tick(200);
      await tick(1500);
      const info = lm.activeLayerInfos.at(0);
      const r = `state=${lm.state} · activeLayerInfos=${lm.activeLayerInfos.length} · título=${info?.title} · legendElements=${info?.legendElements?.length} (tipo ${info?.legendElements?.[0]?.type})`;
      lm.destroy();
      return r;
    }),
    await intento("Pitfall ext. 1: el tag sin su import", async () => {
      container.innerHTML = `<arcgis-bookmarks></arcgis-bookmarks>`;
      const el = container.querySelector("arcgis-bookmarks")!;
      return `customElements.get("arcgis-bookmarks")=${customElements.get("arcgis-bookmarks") ? "definido" : "undefined"} · es HTMLUnknownElement=${el instanceof HTMLUnknownElement} · alto=${el.getBoundingClientRect().height} px`;
    }),
  ];
}
