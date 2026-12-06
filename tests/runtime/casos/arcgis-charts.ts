// SDK 5.2.12 + Calcite 5.2.2. Measures whether the chart actually draws (canvas pixels, not only the data event),
// the 5.2 events and renames, radar charts, roundCorners, and loading a chart saved in a web map with
// reference-element + map-layer-id + chart-index.
import "@arcgis/charts-components/components/arcgis-chart";
import "@arcgis/map-components/components/arcgis-map";
import { createModel } from "@arcgis/charts-components/model/shared/setup-utils";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import { intento } from "./_util.ts";

const STATES = "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/2";
// Public web map of Esri's tutorial "Chart and map interactions" (charts saved on its CollegeScorecard layer).
const WEBMAP = "f2481ef191924872be8897179f73d55c";
const MAP_LAYER_ID = "194f7ed3447-layer-50";

function montar(container: HTMLElement) {
  container.innerHTML = "";
  const el = document.createElement("arcgis-chart") as HTMLArcgisChartElement;
  el.style.cssText = "display:block;width:600px;height:400px";
  container.appendChild(el);
  return el;
}
const evento = (el: HTMLElement, nombre: string, ms = 30000) =>
  new Promise<string>((ok) => { el.addEventListener(nombre, () => ok(`${nombre} disparado`), { once: true }); setTimeout(() => ok(`sin ${nombre} en ${ms / 1000} s`), ms); });
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Non-transparent pixels over every canvas inside the element (shadow roots included). */
function pixeles(raiz: Element | ShadowRoot): string {
  let n = 0, lienzos = 0, svg = 0, conDibujo = 0;
  const visitar = (nodo: Element | ShadowRoot) => {
    svg += nodo.querySelectorAll("svg *").length;
    for (const c of Array.from(nodo.querySelectorAll("canvas"))) {
      lienzos++;
      try {
        const blanco = document.createElement("canvas");
        blanco.width = c.width; blanco.height = c.height;
        if (c.width && c.height && (c as HTMLCanvasElement).toDataURL() !== blanco.toDataURL()) conDibujo++;
      } catch { /* tainted */ }
      try {
        const ctx = (c as HTMLCanvasElement).getContext("2d");
        if (!ctx || !c.width || !c.height) continue;
        const d = ctx.getImageData(0, 0, c.width, c.height).data;
        for (let i = 3; i < d.length; i += 4) if (d[i] > 0) n++;
      } catch { /* webgl or tainted */ }
    }
    for (const e of Array.from(nodo.querySelectorAll("*"))) if (e.shadowRoot) visitar(e.shadowRoot);
  };
  visitar(raiz);
  if (raiz instanceof Element && raiz.shadowRoot) visitar(raiz.shadowRoot);
  return `${n} px en ${lienzos} canvas (${conDibujo} con dibujo) · ${svg} nodos svg`;
}

/** offsetHeight of the chart's internal wrapper (0 = the chart has no room to draw). */
function altoInterno(el: HTMLElement): string {
  const w = (el.shadowRoot ?? el).querySelector(".chart-wrapper") as HTMLElement | null ?? el.querySelector(".chart-wrapper") as HTMLElement | null;
  return `alto del .chart-wrapper=${w ? w.offsetHeight : "sin wrapper"} de ${el.offsetHeight}`;
}

/** console.error/warn lines while fn runs. */
async function consola<T>(fn: () => Promise<T>): Promise<{ valor: T; lineas: string[] }> {
  const lineas: string[] = [];
  const e = console.error, w = console.warn;
  console.error = (...a: unknown[]) => { lineas.push("error: " + a.map(String).join(" ").slice(0, 140)); e(...a); };
  console.warn = (...a: unknown[]) => { lineas.push("warn: " + a.map(String).join(" ").slice(0, 140)); w(...a); };
  try { return { valor: await fn(), lineas }; } finally { console.error = e; console.warn = w; }
}

export async function run(container: HTMLElement) {
  const layer = new FeatureLayer({ url: STATES });
  return [
    await intento("Lo que enseñaba la skill 0.1: chartEl.layer + chartEl.config = {type:'bar',…}", async () => {
      const el = montar(container) as unknown as Record<string, unknown> & HTMLElement;
      const tieneConfig = "config" in el;
      el.layer = layer; el.config = { type: "bar", category: { field: "sub_region" }, aggregation: "count" };
      const r = await evento(el, "arcgisDataProcessComplete", 15000);
      return `¿el elemento tiene propiedad config?=${tieneConfig} · ${r} · model=${el.model ? "sí" : "no"}`;
    }),
    await intento("Calcite 5.2.2 + charts 5.2.12: createModel barChart — ¿dibuja? (eventos y píxeles del canvas)", async () => {
      const { valor, lineas } = await consola(async () => {
        const el = montar(container);
        const model = await createModel({ layer, chartType: "barChart" });
        model.xAxisField = "sub_region";
        model.aggregationType = "count";
        const datos = evento(el, "arcgisDataProcessComplete");
        const dibujo = evento(el, "arcgisRenderingComplete");
        const viejo = evento(el, "arcgisUpdateComplete");
        el.layer = layer; el.model = model;
        const r = [await datos, await dibujo, await viejo];
        await espera(1500);
        return `${r.join(" · ")} · píxeles pintados=${pixeles(el)} · ${altoInterno(el)} · series=${model.config.series?.length} (${model.config.series?.[0]?.type})`;
      });
      const color = lineas.filter((l) => /color syntax|light-dark/i.test(l));
      return `${valor} · errores de color=${color.length}${color[0] ? ` («${color[0]}»)` : ""}`;
    }),
    await intento("roundCorners (5.2) en el modelo de barras", async () => {
      const model = await createModel({ layer, chartType: "barChart" });
      model.xAxisField = "sub_region";
      const antes = model.roundCorners;
      model.roundCorners = true;
      return `roundCorners por defecto=${antes} · después=${model.roundCorners} · cornerRadius=${model.cornerRadius} · en el WebChart=${JSON.stringify(model.config.roundCorners ?? null)}`;
    }),
    await intento("Radar (5.2): createModel radarChart con circularAxisField", async () => (await consola(async () => {
      const el = montar(container);
      const model = await createModel({ layer, chartType: "radarChart" });
      model.circularAxisField = "sub_region";
      model.numericFields = ["pop2000"];
      model.aggregationType = "sum";
      const dibujo = evento(el, "arcgisRenderingComplete");
      el.layer = layer; el.model = model;
      const r = await dibujo;
      await espera(1500);
      el.style.height = "420px"; // a resize, in case the canvas was sized before layout
      await espera(2000);
      const lista = [...el.querySelectorAll("canvas"), ...(el.shadowRoot ? el.shadowRoot.querySelectorAll("canvas") : [])] as HTMLCanvasElement[];
      const cadena: string[] = [];
      for (let n: HTMLElement | null = lista[0]?.parentElement ?? null; n && cadena.length < 6; n = n.parentElement ?? ((n.getRootNode() as ShadowRoot).host as HTMLElement | undefined) ?? null) cadena.push(`${n.tagName.toLowerCase()}.${String(n.className).split(" ")[0]}=${n.offsetHeight}`);
      const tam = lista.map((c) => `${c.width}x${c.height}`).join(",") + " · padres: " + cadena.join(" < ");
      return `${r} · píxeles=${pixeles(el)} [${tam}] · xAxisField (deprecado) refleja=${model.xAxisField} · serie=${model.config.series?.[0]?.type}`;
    }).then((x) => `${x.valor} · consola: ${x.lineas.filter((l) => !/foreignObject/.test(l)).slice(0, 2).join(" | ") || "nada"}`))),
    await intento("Renombres de métodos 5.2: setSortOrder (deprecado) vs setDataSortOrder", async () => {
      const model = await createModel({ layer, chartType: "barChart" });
      model.xAxisField = "sub_region";
      const { lineas } = await consola(async () => { model.setSortOrder("xAxisAsc"); });
      const viejo = model.getDataSortOrder();
      model.setDataSortOrder("xAxisDesc");
      return `setSortOrder → getDataSortOrder=${viejo} · avisos=${lineas.length}${lineas[0] ? ` («${lineas[0]}»)` : ""} · setDataSortOrder → ${model.getDataSortOrder()}`;
    }),
    await intento("Chart guardado en un web map: reference-element + map-layer-id + chart-index", async () => {
      container.innerHTML = `<arcgis-map id="mapaCharts" item-id="${WEBMAP}" style="display:block;width:500px;height:300px"></arcgis-map>`;
      const el = document.createElement("arcgis-chart") as HTMLArcgisChartElement;
      el.style.cssText = "display:block;width:600px;height:400px";
      const avisos: string[] = [];
      el.addEventListener("arcgisChartNotFoundWarning", (e) => avisos.push(String((e as CustomEvent).detail)));
      const dibujo = evento(el, "arcgisRenderingComplete", 35000);
      el.setAttribute("reference-element", "mapaCharts");
      el.setAttribute("map-layer-id", MAP_LAYER_ID);
      el.setAttribute("chart-index", "1");
      container.appendChild(el);
      const r = await dibujo;
      await espera(1500);
      const m = el.model as unknown as { type?: string; titleText?: string } | undefined;
      return `${r} · modelo=${m?.type ?? "-"} «${m?.titleText ?? ""}» · píxeles=${pixeles(el)} · ${altoInterno(el)} · view=${el.view ? "sí" : "no"} · avisos=${avisos.length}`;
    }),
    await intento("map-layer-id que no existe y chart-index fuera de rango", async () => {
      const mapa = document.querySelector("#mapaCharts")!;
      const salida: string[] = [];
      for (const [id, idx] of [["no-existe", "0"], [MAP_LAYER_ID, "99"]]) {
        container.querySelectorAll("arcgis-chart").forEach((c) => c.remove());
        const el = document.createElement("arcgis-chart") as HTMLArcgisChartElement;
        el.style.cssText = "display:block;width:600px;height:400px";
        const avisos: string[] = [];
        el.addEventListener("arcgisChartNotFoundWarning", (e) => avisos.push(String((e as CustomEvent).detail).slice(0, 120)));
        const dibujo = evento(el, "arcgisRenderingComplete", 15000);
        el.referenceElement = mapa as HTMLElement;
        el.mapLayerId = id;
        el.chartIndex = Number(idx);
        container.appendChild(el);
        const r = await dibujo;
        const m = el.model as unknown as { titleText?: string } | undefined;
        salida.push(`${id}/${idx}: ${r} · «${m?.titleText ?? "sin modelo"}» · arcgisChartNotFoundWarning=${avisos.length}${avisos[0] ? ` (${avisos[0]})` : ""}`);
      }
      return salida.join(" | ");
    }),
  ];
}
