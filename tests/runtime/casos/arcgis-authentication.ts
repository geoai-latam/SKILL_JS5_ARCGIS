import esriConfig from "@arcgis/core/config.js";
import IdentityManager from "@arcgis/core/identity/IdentityManager.js";
import OAuthInfo from "@arcgis/core/identity/OAuthInfo.js";
import ServerInfo from "@arcgis/core/identity/ServerInfo.js";
import esriRequest from "@arcgis/core/request.js";
import PointCloudLayer from "@arcgis/core/layers/PointCloudLayer.js";
import * as locator from "@arcgis/core/rest/locator.js";
import { intento } from "./_util.ts";

const SEGURA = "https://tiles.arcgis.com/tiles/Imiq6naek6ZWdour/arcgis/rest/services/PointCloud_urban/SceneServer";
const GEOCODE = "https://geocode-api.arcgis.com/arcgis/rest/services/World/GeocodeServer";

export async function run() {
  return [
    await intento("OAuthInfo: flowType por defecto", async () => `flowType=${new OAuthInfo({ appId: "x" }).flowType}`),
    await intento("IdentityManager.checkSignInStatus sin sesión", async () =>
      IdentityManager.checkSignInStatus("https://www.arcgis.com/sharing").then(() => "hay sesión", (e: Error) => `rechaza: ${e.name ?? ""} ${e.message}`)),
    await intento("Geocodificar sin API key", async () => {
      esriConfig.apiKey = null as unknown as string;
      const r = await Promise.race([
        locator.addressToLocations(GEOCODE, { address: { SingleLine: "Bogotá" }, maxLocations: 1 }).then((x) => `responde: ${x.length}`, (e: Error) => `rechaza: ${e.message}`),
        new Promise<string>((ok) => setTimeout(() => ok("sigue esperando a los 8 s"), 8000)),
      ]);
      return `${r} · diálogo del SDK abierto: ${!!document.querySelector(".esri-identity-modal")}`;
    }),
    await intento("Capa segura sin OAuth registrado: ¿falla o abre un diálogo?", async () => {
      const l = new PointCloudLayer({ url: SEGURA });
      const r = await Promise.race([
        l.load().then(() => "cargó", (e: Error) => `rechaza: ${e.message}`),
        new Promise<string>((ok) => setTimeout(() => ok("sigue esperando a los 8 s"), 8000)),
      ]);
      const dialogo = document.querySelector("[class*=identity]");
      const texto = (dialogo?.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 90);
      return `${r} · diálogo del SDK: ${dialogo ? `${dialogo.className} «${texto}»` : "no"}`;
    }),
    await intento("Geocodificar con una API key (legacy AAPK) inválida", async () => {
      esriConfig.apiKey = "AAPK0000000000000000000000000000";
      return locator.addressToLocations(GEOCODE, { address: { SingleLine: "Bogotá" }, maxLocations: 1 }).then((r) => `responde: ${r.length}`, (e: Error) => `rechaza: ${e.message} · details=${JSON.stringify((e as any).details?.messages ?? (e as any).details?.httpStatus)}`);
    }),
    // 5.2: ServerInfo.owningSystemUrl, the portal that manages identity for a server.
    await intento("5.2: ServerInfo.owningSystemUrl (servidor federado de ArcGIS Online vs. servidor suelto)", async () => {
      const desde = async (u: string) => ServerInfo.fromJSON((await esriRequest(`${u}/rest/info`, { query: { f: "json" } })).data).owningSystemUrl;
      const online = await desde("https://services.arcgis.com/V6ZHFr6zdgNZuVG0/arcgis");
      const suelto = await desde("https://sampleserver6.arcgisonline.com/arcgis");
      const registrado = IdentityManager.findServerInfo(SEGURA);
      return `services.arcgis.com: ${online} · sampleserver6 (10.9.1): ${suelto} · findServerInfo(capa segura de tiles.arcgis.com) tras el diálogo: ${registrado ? `server=${registrado.server} owningSystemUrl=${registrado.owningSystemUrl}` : "ninguno"}`;
    }),
    await intento("Orden de resolución: apiKeys.scopes vs apiKey global (token que sale en la petición)", async () => {
      const enviados: string[] = [];
      const ultimoToken = () => {
        const e = performance.getEntriesByType("resource").filter((x) => x.name.startsWith(GEOCODE)).pop();
        return e ? (new URL(e.name).searchParams.get("token") ?? "sin token en la URL") : "sin petición";
      };
      esriConfig.apiKey = "GLOBAL_KEY";
      esriConfig.apiKeys.scopes = [{ token: "SCOPED_KEY", urls: [GEOCODE] }];
      const pedir = () => locator.addressToLocations(GEOCODE, { address: { SingleLine: "Bogotá" }, maxLocations: 1 }).then(() => "ok", (e: Error) => e.message);
      const r1 = await pedir();
      enviados.push(ultimoToken());
      esriConfig.apiKeys.scopes = [{ token: "SCOPED_KEY", urls: ["https://otro.example.com/"] }];
      const r2 = await pedir();
      enviados.push(ultimoToken());
      esriConfig.apiKeys.scopes = [];
      return `con scope para el geocoder: token=${enviados[0]} (${r1}) · con scope para otra URL: token=${enviados[1]} (${r2})`;
    }),
  ];
}
