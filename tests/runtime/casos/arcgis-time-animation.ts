import "@arcgis/map-components/components/arcgis-map";
import "@arcgis/map-components/components/arcgis-time-slider";
import "@arcgis/map-components/components/arcgis-time-bar";
import "@arcgis/map-components/components/arcgis-time-bar-slider";
import TimeInterval from "@arcgis/core/time/TimeInterval.js";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import Graphic from "@arcgis/core/Graphic.js";
import Point from "@arcgis/core/geometry/Point.js";
import TimeExtent from "@arcgis/core/time/TimeExtent.js";
import type MapView from "@arcgis/core/views/MapView.js";
import { intento } from "./_util.ts";

// Hurricanes 2000: a public, time-enabled MapServer layer (Aug–Oct 2000, maxRecordCount 1000).
const HURACANES = "https://sampleserver6.arcgisonline.com/arcgis/rest/services/Hurricanes/MapServer/0";
const tick = (ms = 50) => new Promise((ok) => setTimeout(ok, ms));
type Mapa = HTMLArcgisMapElement;

// Twelve client-side points, one per month of 2020, each at 00:00 UTC on the 1st.
function meses(timeInfo?: object) {
  const source = Array.from({ length: 12 }, (_, m) => new Graphic({
    geometry: new Point({ longitude: -74 + m * 0.01, latitude: 4.6 }),
    attributes: { oid: m + 1, fecha: Date.UTC(2020, m, 1) },
  }));
  return new FeatureLayer({
    source, objectIdField: "oid", geometryType: "point", spatialReference: { wkid: 4326 },
    fields: [{ name: "oid", type: "oid" }, { name: "fecha", type: "date" }],
    ...(timeInfo ? { timeInfo } : {}),
  });
}

async function mapa(container: HTMLElement, dentro = "") {
  container.innerHTML = `<arcgis-map basemap="osm" center="-74,4.6" zoom="9" style="display:block;width:700px;height:400px">${dentro}</arcgis-map>`;
  const m = container.querySelector("arcgis-map") as Mapa;
  await m.viewOnReady();
  return m;
}
async function quieto(view: MapView, lv: { updating: boolean }) { await tick(200); while (lv.updating || view.updating) await tick(); await tick(300); }
const enero = (inicio: Date) => new TimeExtent({ start: inicio, end: new Date(Date.UTC(2020, 1, 1) - 1) });

export async function run(container: HTMLElement) {
  return [
    await intento("¿new Date(\"2020-01-01\") es local o UTC?", async () => {
      const iso = new Date("2020-01-01").getTime(), utc = Date.UTC(2020, 0, 1), local = new Date(2020, 0, 1).getTime();
      return `zona del navegador=${Intl.DateTimeFormat().resolvedOptions().timeZone} · ISO de solo fecha == Date.UTC: ${iso === utc} · new Date(2020, 0, 1) == Date.UTC: ${local === utc} (diferencia ${(local - utc) / 3.6e6} h)`;
    }),
    await intento("Pitfall 1: view.timeExtent sin timeInfo / con timeInfo / con campo mal escrito", async () => {
      const out: string[] = [];
      for (const [nombre, ti] of [["sin timeInfo", undefined], ["timeInfo startField=fecha", { startField: "fecha" }], ["timeInfo startField=FECHA_MAL", { startField: "FECHA_MAL" }]] as const) {
        const m = await mapa(container);
        const l = meses(ti);
        let err = "";
        l.on("layerview-create-error", (e) => { err = e.error?.message ?? "error"; });
        m.map?.add(l);
        m.view.timeExtent = enero(new Date(Date.UTC(2020, 0, 1)));
        const lv = await m.view.whenLayerView(l).catch((e: Error) => { err = e.message; return null; });
        if (!lv) { out.push(`${nombre}: sin layerView (${err})`); continue; }
        await quieto(m.view, lv);
        const visibles = await lv.queryFeatureCount();
        out.push(`${nombre}: lv.queryFeatureCount=${visibles}, timeInfo.fullTimeExtent=${l.timeInfo?.fullTimeExtent ? "sí" : "no"}${err ? `, error=${err}` : ""}`);
      }
      return out.join(" · ");
    }),
    await intento("Pitfall 2: TimeExtent con hora local frente a UTC (datos a las 00:00 UTC)", async () => {
      const m = await mapa(container);
      const l = meses({ startField: "fecha" });
      m.map?.add(l);
      const lv = await m.view.whenLayerView(l);
      const out: string[] = [];
      for (const [nombre, inicio] of [["Date.UTC(2020,0,1)", new Date(Date.UTC(2020, 0, 1))], ["new Date(\"2020-01-01\")", new Date("2020-01-01")], ["new Date(2020,0,1) local", new Date(2020, 0, 1)]] as const) {
        m.view.timeExtent = enero(inicio);
        await quieto(m.view, lv);
        out.push(`${nombre}: ${await lv.queryFeatureCount()} de 1`);
      }
      return out.join(" · ");
    }),
    await intento("useViewTime=false y layer.timeExtent", async () => {
      const m = await mapa(container);
      const a = meses({ startField: "fecha" }); a.useViewTime = false;
      m.map?.add(a);
      m.view.timeExtent = enero(new Date(Date.UTC(2020, 0, 1)));
      const lva = await m.view.whenLayerView(a); await quieto(m.view, lva);
      const sinVista = await lva.queryFeatureCount();
      a.useViewTime = true;
      a.timeExtent = new TimeExtent({ start: new Date(Date.UTC(2020, 5, 1)), end: new Date(Date.UTC(2021, 0, 1)) });
      await quieto(m.view, lva);
      return `useViewTime=false con vista en enero: ${sinVista} de 12 · layer.timeExtent jun–dic + vista enero: ${await lva.queryFeatureCount()} (intersección vacía)`;
    }),
    await intento("Pitfall 3: ¿cambiar view.timeExtent pide al servidor en cada paso?", async () => {
      const m = await mapa(container);
      m.view.goTo({ center: [-60, 25], zoom: 3 }, { animate: false });
      const l = new FeatureLayer({ url: HURACANES });
      m.map?.add(l);
      const lv = await m.view.whenLayerView(l); await quieto(m.view, lv);
      const fte = l.timeInfo!.fullTimeExtent!;
      const consultas = () => performance.getEntriesByType("resource").filter((e) => e.name.includes("Hurricanes/MapServer/0/query")).length;
      const antes = consultas();
      const dia = 86400000, conteos: number[] = [];
      for (let i = 0; i < 10; i++) {
        const s = fte.start!.getTime() + i * 7 * dia;
        m.view.timeExtent = new TimeExtent({ start: new Date(s), end: new Date(s + 7 * dia) });
        await quieto(m.view, lv);
        conteos.push(await lv.queryFeatureCount());
      }
      return `modo=${(l as unknown as { mode?: string }).mode ?? "?"} · fullTimeExtent=${fte.start?.toISOString().slice(0, 10)}..${fte.end?.toISOString().slice(0, 10)} · consultas a /query en 10 pasos=${consultas() - antes} · puntos por semana=${conteos.join(",")}`;
    }),
    await intento("arcgis-time-bar sin configurar: ¿toma el rango de la capa? ¿qué dibuja?", async () => {
      const m = await mapa(container, `<arcgis-time-bar slot="bottom-left"></arcgis-time-bar>`);
      const l = new FeatureLayer({ url: HURACANES });
      m.map?.add(l);
      await l.load();
      const b = container.querySelector("arcgis-time-bar") as HTMLArcgisTimeBarElement;
      await b.componentOnReady(); await tick(3000);
      const acciones = b.shadowRoot?.querySelectorAll("calcite-action").length ?? 0;
      const r = b.getBoundingClientRect();
      return `fullTimeExtent=${b.fullTimeExtent ? "sí" : String(b.fullTimeExtent)} · timeExtent=${b.timeExtent ? "sí" : String(b.timeExtent)} · view.timeExtent=${m.view.timeExtent ? "sí" : String(m.view.timeExtent)} · state=${b.state} · mode=${b.mode} · stops=${JSON.stringify(b.stops)} · effectiveStops=${b.effectiveStops?.length ?? "undefined"} · showPlay=${b.showPlay} · botones (calcite-action)=${acciones} · caja ${Math.round(r.width)}×${Math.round(r.height)} px`;
    }),
    await intento("arcgis-time-bar con fullTimeExtent de la capa: stops por defecto, ventana inicial, next()", async () => {
      const m = await mapa(container, `<arcgis-time-bar slot="bottom-left" show-play show-next show-previous show-time-extent></arcgis-time-bar>`);
      const l = new FeatureLayer({ url: HURACANES });
      m.map?.add(l);
      await l.load();
      const b = container.querySelector("arcgis-time-bar") as HTMLArcgisTimeBarElement;
      await b.componentOnReady();
      b.fullTimeExtent = l.timeInfo!.fullTimeExtent!;
      await tick(800);
      const iso = (t?: TimeExtent | null) => `${t?.start?.toISOString().slice(0, 16)}..${t?.end?.toISOString().slice(0, 16)}`;
      const a = iso(m.view.timeExtent), es = b.effectiveStops?.length;
      await b.next(); await tick(500);
      const c = iso(m.view.timeExtent);
      const acciones = b.shadowRoot?.querySelectorAll("calcite-action").length ?? 0;
      const r = b.getBoundingClientRect();
      return `fullTimeExtent=${iso(b.fullTimeExtent)} · effectiveStops (stops por defecto { count: 10 })=${es} · view.timeExtent inicial=${a} · tras next()=${c} · state=${b.state} · botones=${acciones} · caja ${Math.round(r.width)}×${Math.round(r.height)} px`;
    }),
    await intento("arcgis-time-bar: stops diarios con TimeInterval, play() y stop()", async () => {
      const m = await mapa(container, `<arcgis-time-bar slot="bottom-left" show-play></arcgis-time-bar>`);
      const l = new FeatureLayer({ url: HURACANES });
      m.map?.add(l);
      await l.load();
      const b = container.querySelector("arcgis-time-bar") as HTMLArcgisTimeBarElement;
      await b.componentOnReady();
      b.fullTimeExtent = l.timeInfo!.fullTimeExtent!;
      b.stops = { interval: new TimeInterval({ value: 1, unit: "days" }) };
      b.playRate = 200;
      await tick(500);
      const n = b.effectiveStops?.length;
      let cambios = 0;
      b.addEventListener("arcgisPropertyChange", (e) => { if ((e as CustomEvent<{ name: string }>).detail.name === "timeExtent") cambios++; });
      const p = b.play();
      await tick(100);
      const durante = b.state;
      await tick(1500);
      await b.stop();
      const promesa = await Promise.race([p.then(() => "resolvió"), tick(500).then(() => "pendiente")]);
      return `effectiveStops diarios=${n} · state al reproducir=${durante} · cambios de timeExtent en 1,6 s a playRate=200=${cambios} · tras stop(): state=${b.state} · promesa de play()=${promesa}`;
    }),
    await intento("arcgis-time-bar fuera del mapa: sin reference-element y con reference-element", async () => {
      container.innerHTML = `<arcgis-map id="m1" basemap="osm" center="-60,25" zoom="3" style="display:block;width:700px;height:300px"></arcgis-map><arcgis-time-bar id="suelta"></arcgis-time-bar><arcgis-time-bar id="ref" reference-element="#m1"></arcgis-time-bar>`;
      const m = container.querySelector("arcgis-map") as Mapa;
      await m.viewOnReady();
      const l = new FeatureLayer({ url: HURACANES });
      m.map?.add(l); await l.load();
      const out: string[] = [];
      for (const id of ["suelta", "ref"]) {
        const b = container.querySelector(`#${id}`) as HTMLArcgisTimeBarElement;
        await b.componentOnReady();
        m.view.timeExtent = null;
        b.fullTimeExtent = l.timeInfo!.fullTimeExtent!;
        await tick(800);
        out.push(`${id}: view=${b.view?.type ?? "undefined"}, timeExtent propio=${b.timeExtent ? "sí" : "no"}, view.timeExtent=${m.view.timeExtent ? "sí" : "null"}`);
      }
      return out.join(" · ");
    }),
    await intento("arcgis-time-bar-slider en el slot time-extent", async () => {
      const m = await mapa(container, `<arcgis-time-bar slot="bottom-left" show-play show-time-extent><arcgis-time-bar-slider slot="time-extent" show-min show-max></arcgis-time-bar-slider></arcgis-time-bar>`);
      const l = new FeatureLayer({ url: HURACANES });
      m.map?.add(l); await l.load();
      const b = container.querySelector("arcgis-time-bar") as HTMLArcgisTimeBarElement;
      const s = container.querySelector("arcgis-time-bar-slider") as HTMLArcgisTimeBarSliderElement;
      await b.componentOnReady(); await s.componentOnReady();
      b.fullTimeExtent = l.timeInfo!.fullTimeExtent!;
      await tick(1200);
      const r = b.getBoundingClientRect(), rs = s.getBoundingClientRect();
      return `time-bar ${Math.round(r.width)}×${Math.round(r.height)} px · slider ${Math.round(rs.width)}×${Math.round(rs.height)} px · slot asignado=${s.assignedSlot?.name ?? "ninguno"} · popoverDisplay=${s.popoverDisplay} · view.timeExtent=${m.view.timeExtent ? "sí" : "null"}`;
    }),
    await intento("arcgis-time-bar: zona horaria por defecto y con time-zone en el mapa", async () => {
      const m = await mapa(container, `<arcgis-time-bar slot="bottom-left" show-time-extent></arcgis-time-bar>`);
      const b = container.querySelector("arcgis-time-bar") as HTMLArcgisTimeBarElement;
      await b.componentOnReady(); await tick(300);
      const antes = `time-bar.timeZone=${b.timeZone} · map.timeZone=${m.timeZone} · view.timeZone=${m.view.timeZone}`;
      m.timeZone = "unknown"; await tick(800);
      return `${antes} · con map.timeZone="unknown": time-bar.timeZone=${b.timeZone}, state=${b.state}, disabled=${b.disabled}`;
    }),
    await intento("arcgis-time-slider (deprecado en 5.2): ¿sigue funcionando? ¿avisa?", async () => {
      const avisos: string[] = [];
      const warn = console.warn;
      console.warn = (...a: unknown[]) => { avisos.push(String(a[0]).slice(0, 140)); warn(...a); };
      const m = await mapa(container, `<arcgis-time-slider slot="bottom-left"></arcgis-time-slider>`);
      const l = new FeatureLayer({ url: HURACANES });
      m.map?.add(l);
      await l.load();
      const s = container.querySelector("arcgis-time-slider") as HTMLArcgisTimeSliderElement;
      await s.componentOnReady(); await tick(2000);
      const solo = `sin configurar: fullTimeExtent=${s.fullTimeExtent ? "sí" : "null"}, view.timeExtent=${m.view.timeExtent ? "sí" : "null"}`;
      s.fullTimeExtent = l.timeInfo!.fullTimeExtent;
      await tick(800);
      console.warn = warn;
      return `${solo} · con fullTimeExtent: view.timeExtent=${m.view.timeExtent ? "sí" : "null"} · avisos de deprecación en consola=${JSON.stringify(avisos.filter((a) => /deprecat|time-slider|time bar/i.test(a)))}`;
    }),
  ];
}
