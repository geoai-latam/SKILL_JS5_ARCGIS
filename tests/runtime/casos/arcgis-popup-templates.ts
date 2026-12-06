import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import Graphic from "@arcgis/core/Graphic.js";
import Point from "@arcgis/core/geometry/Point.js";
import PopupTemplate from "@arcgis/core/PopupTemplate.js";
import TextContent from "@arcgis/core/popup/content/TextContent.js";
import AttachmentsContent from "@arcgis/core/popup/content/AttachmentsContent.js";
import type { FetchPopupFeaturesDiagnostics } from "@arcgis/core/views/PopupView.js";
import type MapView from "@arcgis/core/views/MapView.js";
import "@arcgis/map-components/components/arcgis-map";
import { intento } from "./_util.ts";

const tick = (ms = 50) => new Promise((ok) => setTimeout(ok, ms));
const CIUDADES = "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/0";
const BOG = new Point({ longitude: -74.08, latitude: 4.6 });

// Text of a subtree, entering open shadow roots (the popup is a web component).
function texto(n: Node): string {
  let s = "";
  if (n.nodeType === Node.TEXT_NODE) return n.textContent ?? "";
  const el = n as Element;
  if (el.shadowRoot) s += texto(el.shadowRoot);
  for (const c of Array.from(n.childNodes)) s += texto(c);
  if (el.tagName === "STYLE" || el.tagName === "SCRIPT") return "";
  return s;
}
function hay(n: Node, sel: string): boolean {
  const el = n as Element & { shadowRoot?: ShadowRoot | null };
  if ((el as Element).querySelector?.(sel)) return true;
  if (el.shadowRoot && hay(el.shadowRoot, sel)) return true;
  return Array.from((n as ParentNode).children ?? []).some((c) => hay(c, sel));
}

function capa(template: PopupTemplate, attrs: Record<string, unknown> = {}) {
  return new FeatureLayer({
    source: [new Graphic({ geometry: BOG, attributes: { OBJECTID: 1, NAME: "Bogotá", POP: 7900000, CREATED: Date.UTC(2026, 9, 27), NOTES: "nota", ...attrs } })],
    objectIdField: "OBJECTID", geometryType: "point", spatialReference: { wkid: 4326 },
    fields: [{ name: "OBJECTID", type: "oid" }, { name: "NAME", type: "string" }, { name: "POP", type: "integer" }, { name: "CREATED", type: "date" }, { name: "NOTES", type: "string" }],
    popupTemplate: template,
  });
}
async function mapa(container: HTMLElement, layer: FeatureLayer, centro: [number, number] = [-74.08, 4.6], zoom = 10, attrs: Record<string, unknown> = {}) {
  container.innerHTML = "";
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const m = document.createElement("arcgis-map") as HTMLElement & { viewOnReady(): Promise<void>; view: MapView; basemap: string; center: unknown; zoom: number } & Record<string, any>;
  m.style.cssText = "display:block;width:500px;height:400px";
  m.basemap = "osm"; m.center = centro; m.zoom = zoom;
  Object.assign(m, attrs);
  container.appendChild(m);
  await m.viewOnReady();
  m.view.map?.add(layer);
  await m.view.whenLayerView(layer);
  for (let i = 0; i < 80 && m.view.updating; i++) await tick(100);
  await tick(500);
  return m;
}
async function abrir(container: HTMLElement, template: PopupTemplate, attrs: Record<string, unknown> = {}) {
  const l = capa(template, attrs);
  const m = await mapa(container, l);
  const { features } = await l.queryFeatures();
  void m.openPopup({ features, location: BOG });
  // The first popup of a page loads its modules: wait until the body is there, not a fixed time.
  for (let i = 0; i < 60 && !/Lugar.{3,}|T:.*C:/.test(texto(m).replace(/\s+/g, " ")); i++) await tick(100);
  await tick(800);
  return { m, t: texto(m).replace(/\s+/g, " ") };
}

export async function run(container: HTMLElement) {
  return [
    await intento("Pitfall 1: {Name} cuando el campo es NAME", async () => {
      const { t } = await abrir(container, new PopupTemplate({ title: "T:{Name}|", content: "C:{name}|{NAME}|" }));
      return `título=${t.match(/T:[^|]*\|/)?.[0]} · contenido=${t.match(/C:[^|]*\|[^|]*\|/)?.[0]}`;
    }),
    await intento("Campo que no existe: {NOEXISTE}", async () => {
      const { t } = await abrir(container, new PopupTemplate({ title: "Lugar", content: "X:{NOEXISTE}|" }));
      return `se ve: ${t.match(/X:[^|]*\|/)?.[0] ?? "(nada)"}`;
    }),
    await intento("fields sin format: número y fecha", async () => {
      const { t } = await abrir(container, new PopupTemplate({ title: "Lugar", content: [{ type: "fields", fieldInfos: [{ fieldName: "POP", label: "Pob" }, { fieldName: "CREATED", label: "Creado" }] }] as never }));
      return `texto: ${t.slice(t.indexOf("Pob"), t.indexOf("Pob") + 80)}`;
    }),
    await intento("format: digitSeparator false y dateFormat", async () => {
      const { t } = await abrir(container, new PopupTemplate({ title: "Lugar", content: [{ type: "fields", fieldInfos: [{ fieldName: "POP", label: "Pob", format: { digitSeparator: false, places: 0 } }, { fieldName: "CREATED", label: "Creado", format: { dateFormat: "short-date" } }] }] as never }));
      return `texto: ${t.slice(t.indexOf("Pob"), t.indexOf("Pob") + 60)}`;
    }),
    await intento("Pitfall 3: función que devuelve un string con HTML hostil", async () => {
      (window as unknown as Record<string, unknown>).__xss = 0;
      const { m } = await abrir(container, new PopupTemplate({ title: "Lugar", content: () => `<div class="hostil">hola<img src="x" onerror="window.__xss=1"><script>window.__xss=2</script></div>` }));
      await tick(500);
      return `__xss=${(window as unknown as Record<string, unknown>).__xss} · ¿img con onerror en el DOM?=${hay(m, "img[onerror]")} · ¿div.hostil?=${hay(m, "div.hostil")} · ¿script?=${hay(m, "div.hostil script")}`;
    }),
    await intento("HTML dentro de un atributo usado en content de texto", async () => {
      (window as unknown as Record<string, unknown>).__xss = 0;
      const { m, t } = await abrir(container, new PopupTemplate({ title: "Lugar", content: "N:{NOTES}|" }), { NOTES: `<b class="negrita">x</b><img src="y" onerror="window.__xss=3">` });
      await tick(500);
      return `__xss=${(window as unknown as Record<string, unknown>).__xss} · ¿b.negrita en el DOM?=${hay(m, "b.negrita")} · ¿img[onerror]?=${hay(m, "img[onerror]")} · texto=${t.match(/N:[^|]*\|/)?.[0]}`;
    }),
    await intento("Función de contenido: qué recibe y async", async () => {
      let recibe = "";
      const { t } = await abrir(container, new PopupTemplate({ title: "Lugar", content: async (f: { graphic: Graphic }) => { recibe = Object.keys(f).join(","); await tick(200); const d = document.createElement("div"); d.textContent = `A:${f.graphic.attributes.NAME}|`; return d; } }));
      return `argumento con claves=${recibe} · se ve ${t.match(/A:[^|]*\|/)?.[0] ?? "(nada)"}`;
    }),
    await intento("Pitfall ext. 2: función que no devuelve nada", async () => {
      const { t } = await abrir(container, new PopupTemplate({ title: "Lugar", content: () => { void tick(10).then(() => "tarde"); } } as never));
      return `cuerpo después del título: "${t.slice(t.indexOf("Lugar") + 5, t.indexOf("Lugar") + 60).trim()}"`;
    }),
    await intento("Pitfall 2: outFields de la capa sin el campo del popup (servicio)", async () => {
      const l = new FeatureLayer({ url: CIUDADES, outFields: ["areaname"], definitionExpression: "areaname = 'New York'", popupTemplate: new PopupTemplate({ title: "{areaname}", content: "P:{pop2000}|" }) });
      const q = l.createQuery(); q.returnGeometry = true;
      const ny = (await l.queryFeatures(q)).features[0].geometry as Point;
      const m = await mapa(container, l, [ny.longitude!, ny.latitude!], 9);
      await tick(1500);
      const res = await m.view.hitTest(m.view.toScreen(ny)!, { include: [l] });
      const hit = res.results.find((r) => r.type === "graphic");
      const enGraphic = hit?.type === "graphic" ? Object.keys(hit.graphic.attributes).join(",") : "sin hit";
      void m.openPopup({ location: ny, fetchFeatures: true } as never);
      await tick(4000);
      const t = texto(m).replace(/\s+/g, " ");
      return `atributos del graphic del hit=${enGraphic} · popup: ${t.match(/P:[^|]*\|/)?.[0] ?? "(no abrió)"}`;
    }),
    await intento("Pitfall ext. 4: función de contenido que lee un campo, con y sin template.outFields", async () => {
      const ver = async (outFields?: string[]) => {
        const l = new FeatureLayer({ url: CIUDADES, outFields: ["areaname"], definitionExpression: "areaname = 'New York'",
          popupTemplate: new PopupTemplate({ title: "{areaname}", outFields, content: (f: { graphic: Graphic }) => `F:${f.graphic.attributes.pop2000}|` }) });
        const q = l.createQuery(); q.returnGeometry = true;
        const ny = (await l.queryFeatures(q)).features[0].geometry as Point;
        const m = await mapa(container, l, [ny.longitude!, ny.latitude!], 9);
        await tick(1500);
        void m.openPopup({ location: ny, fetchFeatures: true } as never);
        await tick(4000);
        return texto(m).replace(/\s+/g, " ").match(/F:[^|]*\|/)?.[0] ?? "(no abrió)";
      };
      return `sin outFields en el template: ${await ver()} · con outFields ["pop2000"]: ${await ver(["pop2000"])}`;
    }),
    await intento("Fecha a medianoche UTC: view.timeZone = 'UTC'", async () => {
      const l = capa(new PopupTemplate({ title: "Lugar", content: [{ type: "fields", fieldInfos: [{ fieldName: "POP", label: "Pob", format: { digitSeparator: true, places: 0 } }, { fieldName: "CREATED", label: "Creado", format: { dateFormat: "short-date" } }] }] as never }));
      const m = await mapa(container, l);
      const tz0 = m.view.timeZone;
      const { features } = await l.queryFeatures();
      m.view.timeZone = "America/Bogota";
      void m.openPopup({ features, location: BOG });
      await tick(2500);
      const tb = texto(m).replace(/\s+/g, " ");
      await m.closePopup();
      m.view.timeZone = "UTC";
      void m.openPopup({ features, location: BOG });
      await tick(2500);
      const t = texto(m).replace(/\s+/g, " ");
      return `timeZone por defecto=${tz0} · Intl=${Intl.DateTimeFormat().resolvedOptions().timeZone} · con America/Bogota: ${tb.slice(tb.indexOf("Pob"), tb.indexOf("Pob") + 40)} · con UTC: ${t.slice(t.indexOf("Pob"), t.indexOf("Pob") + 40)}`;
    }),
    await intento("Pitfall ext. 1: popupEnabled false en la capa con openPopup({ location, fetchFeatures })", async () => {
      const l = capa(new PopupTemplate({ title: "Q:{NAME}|" }));
      l.popupEnabled = false;
      const m = await mapa(container, l);
      void m.openPopup({ location: BOG, fetchFeatures: true } as never);
      await tick(2000);
      const t = texto(m).replace(/\s+/g, " ");
      return `se ve el título=${/Q:Bogotá/.test(t)}`;
    }),
    // ---- 5.2 ----
    await intento("5.2: popup-component-enabled → popupElement (arcgis-popup) y openPopup del componente", async () => {
      const l = capa(new PopupTemplate({ title: "W:{NAME}|", content: [new TextContent({ text: "Pob {POP}" })] }));
      const m = await mapa(container, l, [-74.08, 4.6], 10, { popupComponentEnabled: true });
      const antes = `popupElement antes de abrir=${m.popupElement ? m.popupElement.tagName.toLowerCase() : m.popupElement}`;
      const { features } = await l.queryFeatures();
      await m.openPopup({ features, location: BOG });
      await tick(1500);
      const pe = m.popupElement;
      const t = texto(m).replace(/\s+/g, " ");
      return `${antes} · después: ${pe ? pe.tagName.toLowerCase() : pe} open=${pe?.open} · título visible=${/W:Bogotá/.test(t)} · view.popup (widget)=${m.view.popup ? "creado" : "no"} · hideEmptyRelationshipContent=${pe?.hideEmptyRelationshipContent}`;
    }),
    await intento("5.2: popupDisabled en el mapa y openPopup", async () => {
      const l = capa(new PopupTemplate({ title: "Z:{NAME}|" }));
      const m = await mapa(container, l, [-74.08, 4.6], 10, { popupComponentEnabled: true, popupDisabled: true });
      const { features } = await l.queryFeatures();
      await m.openPopup({ features, location: BOG }); await tick(1500);
      return `con popupDisabled, openPopup → título visible=${/Z:Bogotá/.test(texto(m))} · popupElement.open=${m.popupElement?.open}`;
    }),
    await intento("5.2: fetchPopupFeatures del componente con diagnostics y hitTestResolver", async () => {
      const l = capa(new PopupTemplate({ title: "{NAME}" }));
      const m = await mapa(container, l);
      const sp = m.view.toScreen(BOG)!;
      const diagnostics: FetchPopupFeaturesDiagnostics = {};
      const hitTestResolver = Promise.withResolvers<void>();
      const ret = m.fetchPopupFeatures(sp, { diagnostics, hitTestResolver, pointerType: "mouse" });
      const esPromesa = ret instanceof Promise;
      const gen = await ret;
      let hit = "pendiente"; void hitTestResolver.promise.then(() => { hit = "resuelto"; });
      await tick(50);
      const antesDeConsumir = hit;
      const feats = await Array.fromAsync(gen as AsyncGenerator<Graphic>);
      await tick(50);
      const despues = hit;
      const sinPlantilla = new FeatureLayer({ url: CIUDADES, popupTemplate: undefined });
      void sinPlantilla;
      const vgen = m.view.fetchPopupFeatures(sp);
      return `arcgis-map.fetchPopupFeatures devuelve Promise=${esPromesa} · view.fetchPopupFeatures devuelve ${typeof (vgen as AsyncGenerator<Graphic>)[Symbol.asyncIterator] === "function" ? "AsyncGenerator directo" : typeof vgen} · hitTestResolver antes de consumir=${antesDeConsumir}, después=${despues} · features=${feats.length} (${feats[0]?.attributes?.NAME}) · diagnostics.layerLimitExceeded=${diagnostics.layerLimitExceeded ? diagnostics.layerLimitExceeded.size : "sin set"}`;
    }),
    await intento("5.2: diagnostics.layerLimitExceeded con un rectángulo grande sobre ciudades (servicio)", async () => {
      const l = new FeatureLayer({ url: CIUDADES, popupTemplate: new PopupTemplate({ title: "{areaname}" }) });
      const m = await mapa(container, l, [-98, 39], 4);
      await tick(2000);
      const diagnostics: FetchPopupFeaturesDiagnostics = {};
      const gen = await m.fetchPopupFeatures({ x: 0, y: 0, width: 500, height: 400 }, { diagnostics });
      const feats = await Array.fromAsync(gen as AsyncGenerator<Graphic>);
      return `ScreenRect de todo el mapa: features=${feats.length} · layerLimitExceeded=${diagnostics.layerLimitExceeded ? `${diagnostics.layerLimitExceeded.size} origen(es)` : "no"}`;
    }),
    await intento("5.2: AttachmentsContent displayType 'carousel' e import de cada clase", async () => {
      const a = new AttachmentsContent({ displayType: "carousel" });
      const t = new TextContent({ text: "x" });
      return `AttachmentsContent.displayType=${a.displayType} · type=${a.type} · TextContent.type=${t.type}`;
    }),
  ];
}
