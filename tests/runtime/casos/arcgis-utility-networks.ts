import "@arcgis/map-components/components/arcgis-map";
import "@arcgis/map-components/components/arcgis-utility-network-trace-analysis";
import "@arcgis/map-components/components/arcgis-utility-network-picker";
import UtilityNetwork from "@arcgis/core/networks/UtilityNetwork.js";
import TraceParameters from "@arcgis/core/rest/networks/support/TraceParameters.js";
import TraceLocation from "@arcgis/core/rest/networks/support/TraceLocation.js";
import * as traceRest from "@arcgis/core/rest/networks/trace.js";
import { traverseAssociations } from "@arcgis/core/rest/networks/traverseAssociations.js";
import TraverseAssociationsParameters from "@arcgis/core/rest/networks/support/TraverseAssociationsParameters.js";
import Graphic from "@arcgis/core/Graphic.js";
import Point from "@arcgis/core/geometry/Point.js";
import Polyline from "@arcgis/core/geometry/Polyline.js";
import { intento } from "./_util.ts";

// Esri's public Naperville sample asks for a token (HTTP 499 "Token Required"), and this harness never signs in.
// Everything below is measured without credentials: what an app sees before it authenticates, and what the
// client-side classes do with their parameters.
const NAPERVILLE = "https://sampleserver7.arcgisonline.com/server/rest/services/UtilityNetwork/NapervilleElectric/FeatureServer/0";
const NO_EXISTE = "https://sampleserver6.arcgisonline.com/arcgis/rest/services/NoExiste/FeatureServer/0";
const tick = (ms = 50) => new Promise((ok) => setTimeout(ok, ms));
const msg = (e: unknown) => { const x = e as { name?: string; message?: string }; return `${x?.name}: ${x?.message?.slice(0, 110)}`; };

const colorTxt = (x: unknown): string => (x && typeof (x as { toHex?: unknown }).toHex === "function" ? (x as { toHex(): string }).toHex() : JSON.stringify(x));
export async function run(container: HTMLElement) {
  return [
    await intento("TraceParameters: el nombre REST traceConfigurationGlobalId frente al de JS", async () => {
      const id = "{F0A1B2C3-0000-4000-8000-000000000000}";
      const rest = new TraceParameters({ traceType: "connected", traceConfigurationGlobalId: id } as never);
      const js = new TraceParameters({ traceType: "connected", namedTraceConfigurationGlobalId: id });
      return `con traceConfigurationGlobalId: namedTraceConfigurationGlobalId=${String(rest.namedTraceConfigurationGlobalId)}, toJSON=${JSON.stringify(rest.toJSON())} · con namedTraceConfigurationGlobalId: toJSON=${JSON.stringify(js.toJSON())}`;
    }),
    await intento("TraceLocation: type y terminalId por defecto", async () => {
      const l = new TraceLocation({ globalId: "{A}", type: "starting-point" });
      const b = new TraceLocation({ globalId: "{B}", type: "barrier", terminalId: 2 });
      return `sin terminalId: terminalId=${l.terminalId}, percentAlong=${l.percentAlong} · toJSON=${JSON.stringify(l.toJSON())} · barrera: ${JSON.stringify(b.toJSON())}`;
    }),
    await intento("un.trace() antes de load()", async () => {
      const un = new UtilityNetwork({ layerUrl: NO_EXISTE });
      return un.trace({ traceType: "connected", traceLocations: [] }).then(() => "resolvió", (e) => `rechaza: ${msg(e)} · loaded=${un.loaded}`);
    }),
    await intento("load() de un servicio inexistente", async () => {
      const un = new UtilityNetwork({ layerUrl: NO_EXISTE });
      return un.load().then(() => "cargó", (e) => `rechaza: ${msg(e)}`);
    }),
    await intento("Pitfall: load() de un servicio con token, sin sesión", async () => {
      const un = new UtilityNetwork({ layerUrl: NAPERVILLE });
      const r = await Promise.race([un.load().then(() => "cargó", (e) => `rechaza: ${msg(e)}`), tick(15000).then(() => "pendiente a los 15 s")]);
      const dialogo = document.querySelectorAll("calcite-dialog, .esri-identity-modal, esri-identity").length;
      return `${r} · diálogos de inicio de sesión en el DOM=${dialogo} · loadStatus=${un.loadStatus}`;
    }),
    await intento("trace REST con un objeto plano (lo que mostraba la skill)", async () => {
      const r = await Promise.race([
        traceRest.trace(NO_EXISTE.replace("FeatureServer/0", "UtilityNetworkServer"), { traceType: "connected", traceLocations: [{ globalId: "{A}", type: "starting-point" }] } as never).then(() => "resolvió", (e) => `rechaza: ${msg(e)}`),
        tick(15000).then(() => "pendiente a los 15 s"),
      ]);
      return r;
    }),
    await intento("arcgis-utility-network-trace-analysis en un mapa sin web map", async () => {
      container.innerHTML = `<arcgis-map basemap="osm" center="-88.15,41.77" zoom="14" style="display:block;height:300px"><arcgis-utility-network-trace-analysis slot="top-right"></arcgis-utility-network-trace-analysis></arcgis-map>`;
      const m = container.querySelector("arcgis-map") as HTMLArcgisMapElement;
      await m.viewOnReady();
      const c = container.querySelector("arcgis-utility-network-trace-analysis") as HTMLArcgisUtilityNetworkTraceAnalysisElement;
      await c.componentOnReady(); await tick(3000);
      const texto = (c.shadowRoot?.textContent ?? c.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 160);
      return `state=${c.state} · map.utilityNetworks=${(m.map as unknown as { utilityNetworks?: { length: number } })?.utilityNetworks?.length ?? "no existe"} · texto visible="${texto}"`;
    }),
    await intento("trace-analysis 5.2: propiedad deprecada aggregatedGeometryGraphicsColor frente a la nueva, y el estado sin traza", async () => {
      const c = container.querySelector("arcgis-utility-network-trace-analysis") as HTMLArcgisUtilityNetworkTraceAnalysisElement;
      const cambios: string[] = [];
      c.addEventListener("arcgisPropertyChange", (e) => cambios.push((e as CustomEvent<{ name: string }>).detail.name));
      const antes = colorTxt(c.aggregatedGeometryResultsGraphicsColor);
      c.aggregatedGeometryGraphicsColor = "red" as never; await tick(300);
      const trasViejo = colorTxt(c.aggregatedGeometryResultsGraphicsColor);
      c.hideGraphics = true; await tick(300);
      return `aggregatedGeometryResultsGraphicsColor por defecto=${antes} · tras poner la deprecada en red: nueva=${trasViejo} · aggregatedGeometryResultsSize=${c.aggregatedGeometryResultsSize} · traceResult=${String(c.traceResult)} · traceError=${String(c.traceError)} · hideActionBar=${c.hideActionBar} · arcgisPropertyChange visto=${JSON.stringify(cambios)}`;
    }),
    await intento("arcgis-utility-network-picker (5.2) anidado en un mapa sin web map", async () => {
      const errores: string[] = [];
      const orig = console.error;
      console.error = (...a: unknown[]) => { errores.push(a.map(String).join(" ").slice(0, 140)); orig(...a); };
      container.innerHTML = `<arcgis-map basemap="osm" center="-88.15,41.77" zoom="14" style="display:block;height:300px"><arcgis-utility-network-picker slot="top-right"></arcgis-utility-network-picker></arcgis-map>`;
      const m = container.querySelector("arcgis-map") as HTMLArcgisMapElement;
      await m.viewOnReady();
      const p = container.querySelector("arcgis-utility-network-picker") as HTMLArcgisUtilityNetworkPickerElement;
      await p.componentOnReady(); await tick(2000);
      const anidado = `anidado: view=${p.view?.type ?? "undefined"}, state=${p.state}, error=${String(p.error)}`;
      p.view = m.view; await tick(2000);
      console.error = orig;
      return `${anidado} · con picker.view = mapEl.view: state=${p.state}, error=${String(p.error)}, selectedUtilityNetwork=${String(p.selectedUtilityNetwork)} · errores en consola=${errores.filter((e) => /utility|picker/i.test(e)).length}`;
    }),
    await intento("UtilityNetwork.createTraceLocation() (5.2) sin cargar la red", async () => {
      const un = new UtilityNetwork({ layerUrl: NO_EXISTE });
      const gid = "{11111111-2222-4333-8444-555555555555}";
      const punto = new Graphic({ geometry: new Point({ x: 0, y: 0 }), attributes: { globalid: gid, GLOBALID: gid } });
      const linea = new Graphic({ geometry: new Polyline({ paths: [[[0, 0], [1, 1]]] }), attributes: { globalid: gid, GLOBALID: gid } });
      const r = (f: () => unknown) => { try { return JSON.stringify((f() as { toJSON(): unknown }).toJSON()); } catch (e) { return `lanza: ${msg(e)}`; } };
      return `punto/starting-point: ${r(() => un.createTraceLocation(punto, "starting-point"))} · línea/barrier: ${r(() => un.createTraceLocation(linea, "barrier"))} · sin geometría ni atributos: ${r(() => un.createTraceLocation(new Graphic(), "stopping-point"))}`;
    }),
    await intento("TraverseAssociationsParameters (5.2): direction como texto (ejemplo de la doc) frente a arreglo (el tipo)", async () => {
      const texto = new TraverseAssociationsParameters({ direction: "ascending", elements: [{ networkSourceId: 10, globalId: "{A}" }] } as never);
      const arreglo = new TraverseAssociationsParameters({ direction: ["ascending"], type: ["first-containers"] } as never);
      const r = await Promise.race([traverseAssociations(NO_EXISTE.replace("FeatureServer/0", "UtilityNetworkServer"), arreglo).then(() => "resolvió", (e) => `rechaza: ${msg(e)}`), tick(15000).then(() => "pendiente 15 s")]);
      return `direction="ascending": direction=${JSON.stringify(texto.direction)}, toJSON=${JSON.stringify(texto.toJSON())} · direction=["ascending"]: toJSON=${JSON.stringify(arreglo.toJSON())} · traverseAssociations() contra un servicio inexistente: ${r}`;
    }),
  ];
}
