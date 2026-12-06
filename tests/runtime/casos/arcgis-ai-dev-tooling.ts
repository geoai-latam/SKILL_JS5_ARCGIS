// arcgis-ai-dev-tooling: the validation workflow an agent should follow, measured in a real browser.
// (The docs MCP server and the Location Services MCP server are checked with curl from Node; see the skill's log.)
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import { version, fullVersion } from "@arcgis/core/kernel.js";
import { intento, invertido } from "./_util.ts";

const CIUDADES = "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/0";

export async function run() {
  return [
    await intento("Versión real del SDK en ejecución (kernel.version / fullVersion)", async () => `version=${version} · fullVersion=${fullVersion}`),
    await invertido("Consulta con un nombre de campo adivinado (POPULATION) sin leer el esquema", async () => {
      const layer = new FeatureLayer({ url: CIUDADES });
      const n = await layer.queryFeatureCount({ where: "POPULATION > 1000000" });
      return `devolvió ${n}`;
    }),
    await intento("Leer layer.fields después de load() y consultar con el campo real", async () => {
      const layer = new FeatureLayer({ url: CIUDADES });
      await layer.load();
      const campos = layer.fields.map((f) => `${f.name}:${f.type.replace("esriFieldType", "")}`);
      const pop = layer.fields.find((f) => /pop/i.test(f.name))!.name;
      const n = await layer.queryFeatureCount({ where: `${pop} > 1000000` });
      return `${campos.length} campos (${campos.slice(0, 6).join(", ")}…) · displayField=${layer.displayField} · ${pop} > 1000000 → ${n} ciudades`;
    }),
    await intento("La página .md de la documentación desde el navegador (CORS)", async () => {
      const url = "https://developers.arcgis.com/javascript/latest/references/map-components/components/arcgis-time-bar.md";
      try {
        const r = await fetch(url);
        return `status=${r.status} · content-type=${r.headers.get("content-type")} · ${(await r.text()).length} caracteres`;
      } catch (e) { return `fetch rechaza (sin CORS): ${(e as Error).message}`; }
    }),
    await intento("El servidor MCP de documentación desde el navegador (CORS)", async () => {
      try {
        const r = await fetch("https://developers-mcp.arcgis.com/mcp", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
          body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "runtime", version: "0" } } }),
        });
        const t = await r.text();
        return `status=${r.status} · ${/serverInfo/.test(t) ? "initialize respondió: " + (t.match(/"serverInfo":\{[^}]*\}/)?.[0] ?? "") : t.slice(0, 120)}`;
      } catch (e) { return `fetch rechaza (sin CORS): ${(e as Error).message}`; }
    }),
  ];
}
