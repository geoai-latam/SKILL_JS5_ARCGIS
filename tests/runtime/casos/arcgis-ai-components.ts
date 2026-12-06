// SDK 5.2.12 (ai-components is beta and pinned exactly). Measures what can be measured without an ArcGIS Online
// session: the 5.2 agent-utils classes (FunctionAgent, SkillAgent, createSchema), the new assistant properties
// (allowedAgentIds, alwaysUseAgentId, userAvatarEnabled, slottableRequests) and when the assistant asks for sign-in.
import "@arcgis/map-components/components/arcgis-map";
import "@arcgis/ai-components/components/arcgis-assistant";
import "@arcgis/ai-components/components/arcgis-assistant-navigation-agent";
import "@arcgis/ai-components/components/arcgis-assistant-agent";
import { FunctionAgent } from "@arcgis/ai-components/agent-utils/FunctionAgent.js";
import { SkillAgent } from "@arcgis/ai-components/agent-utils/SkillAgent.js";
import { createSchema } from "@arcgis/ai-components/agent-utils/createSchema.js";
import { intento } from "./_util.ts";

const tick = (ms = 50) => new Promise((ok) => setTimeout(ok, ms));
type Asistente = HTMLElement & {
  componentOnReady(): Promise<unknown>;
  referenceElement: unknown;
  allowedAgentIds?: readonly string[];
  alwaysUseAgentId?: string;
  userAvatarEnabled: boolean;
  slottableRequests: readonly unknown[];
  messages: { length: number; toArray(): Array<{ role?: string; content?: unknown; errors?: unknown[] }> };
  submitMessage(m: string): Promise<void>;
};
type Grafo = { compile(): { invoke(s: unknown): Promise<Record<string, unknown>> } };
const dialogos = () => {
  const ds = [...document.querySelectorAll("calcite-dialog")] as Array<HTMLElement & { open?: boolean; heading?: string }>;
  const abiertos = ds.filter((d) => d.open);
  return `${abiertos.length} abiertos${abiertos.length ? ` («${abiertos.map((d) => d.heading ?? d.textContent?.trim().slice(0, 60)).join("», «")}»)` : ""}`;
};
/** Text of the calcite-notice the assistant renders (sign-in or error notice). */
const aviso = (a: HTMLElement) => {
  const n = (a.shadowRoot ?? a).querySelector("calcite-notice") ?? a.querySelector("calcite-notice");
  return n ? `«${n.textContent?.replace(/\s+/g, " ").trim().slice(0, 110)}»` : "ninguno";
};
const limpiar = () => document.querySelectorAll("calcite-dialog").forEach((d) => d.remove());
const escuchar = (a: HTMLElement) => {
  const eventos: string[] = [];
  for (const ev of ["arcgisReady", "arcgisError"]) a.addEventListener(ev, (e) => eventos.push(`${ev}${(e as CustomEvent).detail ? `(${String((e as CustomEvent).detail?.message ?? (e as CustomEvent).detail).slice(0, 120)})` : ""}`));
  return eventos;
};
const enviar = (a: Asistente, texto: string, ms = 12000) =>
  Promise.race([a.submitMessage(texto).then(() => "resuelve", (e: Error) => `rechaza: ${e.message.slice(0, 160)}`), tick(ms).then(() => `pendiente ${ms / 1000} s`)]);

async function montar(container: HTMLElement, ref: string) {
  limpiar();
  container.innerHTML = `<arcgis-map id="myMap" basemap="osm" center="-74,4.6" zoom="5" style="display:block;width:500px;height:300px"></arcgis-map><arcgis-assistant reference-element="${ref}" style="display:block;width:360px;height:400px"><arcgis-assistant-navigation-agent></arcgis-assistant-navigation-agent></arcgis-assistant>`;
  const m = container.querySelector("arcgis-map") as HTMLArcgisMapElement;
  await m.viewOnReady();
  const a = container.querySelector("arcgis-assistant") as Asistente;
  const eventos = escuchar(a);
  await a.componentOnReady(); await tick(3000);
  return { m, a, eventos };
}

/** An assistant with only custom agents (no reference-element). */
async function soloPropios(container: HTMLElement, agentes: Array<{ registration: unknown }>, preparar?: (a: Asistente) => void) {
  limpiar();
  container.innerHTML = `<arcgis-assistant style="display:block;width:360px;height:300px"></arcgis-assistant>`;
  const a = container.querySelector("arcgis-assistant") as Asistente;
  const eventos = escuchar(a);
  preparar?.(a);
  for (const ag of agentes) {
    const el = document.createElement("arcgis-assistant-agent") as HTMLElement & { agent: unknown };
    el.agent = ag.registration;
    a.appendChild(el);
  }
  await a.componentOnReady(); await tick(4000);
  return { a, eventos };
}

export async function run(container: HTMLElement) {
  return [
    await intento("reference-element=\"#myMap\" frente a \"myMap\" en un mapa sin web map", async () => {
      const out: string[] = [];
      for (const ref of ["#myMap", "myMap"]) {
        const { a, eventos } = await montar(container, ref);
        const r = a.referenceElement as { tagName?: string } | string | null;
        out.push(`${ref}: referenceElement=${typeof r === "string" ? `"${r}"` : r?.tagName ?? "null"}, eventos=[${eventos.join(", ")}], alto=${Math.round(a.getBoundingClientRect().height)} px, diálogos=${dialogos()}, aviso=${aviso(a)}`);
      }
      return out.join(" · ");
    }),
    await intento("Sin sesión de ArcGIS Online: qué hace submitMessage con el agente de navegación", async () => {
      const { a, eventos } = await montar(container, "myMap");
      const r = await enviar(a, "Llévame a Villa de Leyva");
      await tick(1500);
      const msgs = a.messages.toArray().map((x) => `${x.role}${x.errors?.length ? `[${x.errors.length} errores]` : ""}`).join(",");
      return `submitMessage: ${r} · mensajes=${msgs} · eventos=[${eventos.join(", ")}] · diálogos de sesión=${dialogos()} · aviso=${aviso(a)}`;
    }),
    await intento("FunctionAgent (clase, 5.2): registration y grafo corriendo sin LLM", async () => {
      const ag = new FunctionAgent({
        name: "ConteoAgent",
        description: "Cuenta las capas del mapa. Úsalo cuando pregunten cuántas capas hay.",
        execute: async () => "El mapa tiene 1 capa.",
      });
      const reg = ag.registration;
      const res = await (reg.createGraph() as unknown as Grafo).compile().invoke({ messages: [] });
      return `id=${reg.id} · name=${reg.name} · createGraph propio=${typeof ag.createGraph} · claves del estado final=${Object.keys(res).join(",")} · outputMessage=${JSON.stringify(res.outputMessage)}`;
    }),
    await intento("createSchema (5.2) con un objeto JSON Schema: el Zod que devuelve valida", async () => {
      const esquema = await createSchema({
        type: "object",
        properties: {
          capa: { type: "string", description: "Nombre de la capa" },
          limite: { type: "number" },
          modo: { type: "string", enum: ["conteo", "lista"] },
        },
        required: ["capa"],
      });
      const bien = esquema.safeParse({ capa: "Municipios", limite: 5, modo: "conteo" });
      const sinCapa = esquema.safeParse({ limite: 5 });
      const enumMalo = esquema.safeParse({ capa: "x", modo: "otro" });
      const ag = new FunctionAgent({
        name: "EsquemaAgent",
        inputSchema: esquema as never,
        execute: async (s) => `capa=${String((s as Record<string, unknown>).capa)}`,
      });
      let conEntrada = "";
      try {
        const r = await (ag.registration.createGraph() as unknown as Grafo).compile().invoke({ messages: [], capa: "Municipios" });
        conEntrada = `outputMessage=${JSON.stringify(r.outputMessage)}`;
      } catch (e) { conEntrada = `lanza: ${(e as Error).message.slice(0, 140)}`; }
      return `válido=${bien.success} · sin campo requerido=${sinCapa.success} · enum fuera de lista=${enumMalo.success} · FunctionAgent con inputSchema: ${conEntrada}`;
    }),
    await intento("SkillAgent (5.2): se construye sin red; id, registration y grafo", async () => {
      const skill = "---\nname: contar-capas\ndescription: Cuenta las capas del mapa.\nallowed-tools: listLayerFields\n---\nCuando pregunten por campos, llama listLayerFields.";
      let cargas = 0;
      const ag = new SkillAgent({
        id: "resumen-capas",
        name: "Resumen de capas",
        description: "Resume los campos de una capa.",
        systemPrompt: "Responde preguntas sobre los campos de una capa.",
        skillLoaders: [async () => { cargas++; return skill; }],
      });
      const reg = ag.registration;
      const g = reg.createGraph() as unknown as Grafo;
      return `id=${reg.id} · name=${reg.name} · modelTier=${ag.modelTier} · skillLoaders llamados al construir=${cargas} · createGraph devuelve ${typeof g.compile === "function" ? "un StateGraph sin compilar" : typeof g}`;
    }),
    await intento("Solo agentes propios, sin sesión: ¿pide sesión al montar o en el primer mensaje?", async () => {
      const eco = new FunctionAgent({ name: "EcoAgent", description: "Repite. Úsalo para probar.", execute: async () => "eco" });
      const { a, eventos } = await soloPropios(container, [eco]);
      const alMontar = dialogos();
      const r = await enviar(a, "eco");
      return `al montar: eventos=[${eventos.join(", ")}], diálogos=${alMontar}, aviso=${aviso(a)} · submitMessage: ${r}, mensajes=${a.messages.length}, diálogos=${dialogos()}`;
    }),
    await intento("allowedAgentIds + alwaysUseAgentId a la vez (los tipos dicen que no se pueden combinar)", async () => {
      const uno = new FunctionAgent({ name: "UnoAgent", description: "Uno.", execute: async () => "uno" });
      const dos = new FunctionAgent({ name: "DosAgent", description: "Dos.", execute: async () => "dos" });
      const { a, eventos } = await soloPropios(container, [uno, dos], (x) => { x.allowedAgentIds = ["unoagent"]; x.alwaysUseAgentId = "dosagent"; });
      const r = await enviar(a, "hola", 8000);
      return `atributo always-use-agent-id=${a.getAttribute("always-use-agent-id")} · eventos=[${eventos.join(", ")}] · submitMessage: ${r}`;
    }),
    await intento("userAvatarEnabled y slottableRequests (5.2) en un assistant recién montado", async () => {
      limpiar();
      container.innerHTML = `<arcgis-assistant user-avatar-enabled style="display:block;width:360px;height:300px"></arcgis-assistant>`;
      const a = container.querySelector("arcgis-assistant") as Asistente;
      await a.componentOnReady(); await tick(500);
      const ra = customElements.get("arcgis-assistant-message-read-aloud");
      return `userAvatarEnabled=${a.userAvatarEnabled} · slottableRequests=${Array.isArray(a.slottableRequests) ? `array(${a.slottableRequests.length})` : typeof a.slottableRequests} · allowedAgentIds=${String(a.allowedAgentIds)} · arcgis-assistant-message-read-aloud definido=${!!ra}`;
    }),
  ];
}
