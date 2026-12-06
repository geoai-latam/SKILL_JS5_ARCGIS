---
name: arcgis-ai-components
description: >
  Construye mapas agénticos con los AI Components del ArcGIS Maps SDK for JavaScript 5.2
  (BETA): arcgis-assistant, sus agentes integrados (navigation, data-exploration, help,
  knowledge), el enrutamiento allowedAgentIds / alwaysUseAgentId y agentes custom con las
  clases de agent-utils (FunctionAgent, LLMAgent, WorkflowAgent, el nuevo SkillAgent,
  createSchema) o LangGraph. Usa esta skill cuando el usuario agregue un asistente AI
  conversacional o exploración de datos por lenguaje natural. Nota: solo arcgis-map 2D, los
  agentes integrados piden web map y sesión; 5.2 eliminó las funciones fábrica.
lang: es
version: 0.4.0
status: beta
sdk_version: ">=5.2 <6.0"
created: 2026-05-31
updated: 2026-12-06
category: new-in-5.0
tags:
  - ai
  - assistant
  - agents
  - langgraph
  - natural-language
  - beta
requires:
  - arcgis-core-maps
packages:
  - "@arcgis/ai-components@5.2.12"
  - "@arcgis/map-components@^5.2"
  # Solo agentes LangGraph escritos a mano (bundler; LangGraph no está en el CDN):
  - "@langchain/langgraph"
  - "@langchain/core@^1.3.1"
  - "zod"
maintainer: "GeoAI LATAM"
license: MIT
---

# AI Components (Beta)

> **Cuándo usar:** Activa esta skill cuando el usuario agregue un asistente AI conversacional a un
> mapa o construya exploración de datos por lenguaje natural. Todo el paquete es **beta**.

## Resumen

Los AI Components agregan un asistente conversacional cuyos agentes actúan sobre el mapa por lenguaje
natural. Patrón: coloca `arcgis-assistant`, registra agentes y enlázalo al mapa. No cubre el mapa en sí
(`arcgis-core-maps`) ni los charts (`arcgis-charts`).

> ⚠️ **Beta:** la API cambia entre releases 5.x (5.1 cambió el contrato orquestador↔agente; 5.2 eliminó
> las funciones fábrica de `agent-utils`). Pinea la versión exacta (`5.2.12`) y re-prueba al actualizar.
>
> ⚠️ **Solo 2D:** `arcgis-assistant` enlaza a `arcgis-map` (MapView), **no** a `arcgis-scene`. Para 3D,
> ver *Concepto 5*.
>
> ⚠️ **Named user con sesión:** el asistente necesita una organización de ArcGIS Online (o, desde 5.2,
> ArcGIS Enterprise 12.2) con los agentes de IA habilitados. Las API keys no lo habilitan.

## Inicio Rápido

```typescript
import "@arcgis/ai-components/components/arcgis-assistant";
import "@arcgis/ai-components/components/arcgis-assistant-navigation-agent";
// <arcgis-map id="myMap" item-id="<webmap-id>"></arcgis-map>
// <arcgis-assistant reference-element="#myMap">
//   <arcgis-assistant-navigation-agent></arcgis-assistant-navigation-agent>
// </arcgis-assistant>
// El asistente necesita al menos un agente registrado (integrado o custom).
```

## Árbol de Decisión

1. **¿Chat listo para usar sobre un web map 2D?** → `arcgis-assistant` + agentes integrados (navigation,
   data-exploration, help, knowledge).
2. **¿Comportamiento de dominio o herramientas propias?**
   - Una acción determinista → `FunctionAgent`. Un prompt al modelo → `LLMAgent`.
   - Varios pasos → `WorkflowAgent`. Instrucciones en Markdown + herramientas del SDK → `SkillAgent` (5.2).
   - Tu propio LLM o control total → `AgentRegistration` con LangGraph escrito a mano (solo con bundler).
3. **¿Cada mensaje debe ir a un agente, o solo a algunos?** → `alwaysUseAgentId` / `allowedAgentIds` (5.2).
4. **¿Escena 3D?** → solo agentes custom, que controlan el `SceneView` desde sus herramientas (Concepto 5).

**Por defecto:** `arcgis-assistant` + agentes integrados sobre un web map 2D; agentes custom para el dominio.

## Patrones de Import

### ESM Directo (recomendado para npm/Vite/Webpack)

```typescript
import "@arcgis/ai-components/components/arcgis-assistant";
import "@arcgis/ai-components/components/arcgis-assistant-data-exploration-agent";
import { FunctionAgent } from "@arcgis/ai-components/agent-utils/FunctionAgent.js";
```

Cada clase de agent-utils tiene su propio módulo (`agent-utils/<Clase>.js`); 5.2 no tiene un módulo
barril para ellas (ver Pitfall 1).

### Imports Dinámicos (CDN) — agentes integrados y agent-utils

```javascript
// <script type="module" src="https://js.arcgis.com/5.2/"></script> trae ai-components.
const { FunctionAgent } = await $arcgis.import("@arcgis/ai-components/agent-utils/FunctionAgent.js");
```

Medido con 5.2.12: el CDN sirve las clases de agent-utils por `$arcgis.import` y el grafo de un
`FunctionAgent` corre. LangGraph no está en el CDN, así que los grafos escritos a mano necesitan bundler.

## Conceptos Clave

### Concepto 1: El asistente + agentes (patrón orquestador)

`arcgis-assistant` aloja una UI de chat respaldada por un **orquestador LLM**. En cada prompt detecta la
intención y enruta a uno o más **agentes** registrados. Cada agente = **system prompt + contexto +
herramientas + salida**.

| Componente | Id del agente | Capacidad |
|---|---|---|
| `arcgis-assistant-navigation-agent` | `navigation` | Ir a lugares, marcadores, capas, features, escalas |
| `arcgis-assistant-data-exploration-agent` | `data-exploration` | Consultar atributos, estadísticas, proximidad, **filtrar features** |
| `arcgis-assistant-help-agent` | `help` | Ayuda dentro de la app |
| `arcgis-assistant-knowledge-agent` | `knowledge` | Explorar datos de knowledge graphs |

En 5.2 navigation, data-exploration y help están construidos con `SkillAgent` (una skill en Markdown +
herramientas del SDK). **No existe un agente `layer-filter`**: el filtrado lo hace data-exploration.

**Enrutamiento (5.2):** `allowedAgentIds` limita el enrutamiento a algunos agentes. `alwaysUseAgentId`
(`always-use-agent-id`) envía cada mensaje a un agente custom sin detectar intención; no lo apuntes a uno
del SDK. No se combinan. También nuevos: `userAvatarEnabled` y `slottableRequests`.

### Concepto 2: Enlace, sesión y los requisitos de la organización

Enlaza el asistente con `reference-element` (el `arcgis-map` o su id; sirven `"myMap"` y `"#myMap"`).
Es obligatorio para los agentes integrados y solo admite `arcgis-map`. Los agentes integrados necesitan
un **web map** (`item-id`), y data-exploration necesita **embeddings vectoriales de IA** en sus capas
(*Ítem → Configuración → Administrar embeddings vectoriales de IA*).

Medido con 5.2.12, sin sesión: el asistente se monta con el aviso "You need to sign in to use the
assistant chat." y un enlace **Sign in**. No se abre ningún diálogo de inicio de sesión, no se dispara
`arcgisError`, y `submitMessage()` resuelve después de agregar el mensaje del usuario, sin respuesta.
5.1, en cambio, abría el diálogo de inicio de sesión con el primer mensaje.

Tras iniciar sesión, el asistente revisa la organización: la URL del servicio de asistentes de IA del
portal, los agentes de IA habilitados en su configuración y, en ArcGIS Online, el privilegio del usuario
para usar asistentes de IA. Cada falla muestra un aviso y dispara `arcgisError`. En ArcGIS Enterprise
(12.2) se omite la revisión del privilegio (leído en el código de 5.2.12; no medido).

### Concepto 3: Agentes custom con agent-utils (clases de 5.2)

En 5.2 los agentes se construyen con `new`. El `.registration` de cada clase es el `AgentRegistration`
que espera el asistente:

```typescript
import { FunctionAgent } from "@arcgis/ai-components/agent-utils/FunctionAgent.js";
import { createSchema } from "@arcgis/ai-components/agent-utils/createSchema.js";

const mapEl = document.querySelector("arcgis-map")!;

const conteoCapas = new FunctionAgent({
  name: "LayerCountAgent", // el id se deriva: "layercountagent"
  description: "Counts the layers in the map. Use it when users ask how many layers there are.",
  inputSchema: await createSchema({
    type: "object",
    properties: { kind: { type: "string", enum: ["feature", "all"] } },
  }),
  execute: async () => `El mapa tiene ${mapEl.map?.layers.length ?? 0} capas.`, // string → respuesta
});

const agentEl = document.createElement("arcgis-assistant-agent");
agentEl.agent = conteoCapas.registration;
document.querySelector("arcgis-assistant")!.appendChild(agentEl);
```

- `FunctionAgent` — tu `execute(state, config)`; un string termina el turno, un objeto alimenta el paso siguiente.
- `LLMAgent` — un `prompt` + `modelTier` (`"default" | "advanced" | "fast"`) + `tools` opcionales.
- `WorkflowAgent` — compone agentes con workflows secuenciales, paralelos, router, switch, loop y condicionales.
- `SkillAgent` (**5.2, beta**) — `systemPrompt` + `skillLoaders` que devuelven skills en Markdown (front
  matter `name`, `description`, `allowed-tools`). Las herramientas del SDK como `goToAddress`,
  `queryFeatures` o `listLayerFields` se usan por nombre; las tuyas van en `toolLoaders`.
- `createSchema()` (**5.2**) convierte un objeto estilo JSON Schema en el esquema Zod para `inputSchema` /
  `outputSchema`. Para algo más que string, number, boolean, array y object, usa Zod directamente.

Medido con 5.2.12: el grafo de un `FunctionAgent` corre sin LLM y devuelve `outputMessage`; un esquema de
`createSchema` rechaza un campo obligatorio ausente y un valor fuera de `enum`; un `SkillAgent` se
construye sin red y carga sus skills solo al correr. Las clases usan el modelo alojado por Esri.

### Concepto 4: Agentes LangGraph escritos a mano

Para control total, o tu propio LLM detrás de tu propio backend, escribe tú el `AgentRegistration`:

```typescript
import { Annotation, StateGraph } from "@langchain/langgraph/web";

const MyWorkspace = Annotation.Root({ outputMessage: Annotation<string>() });

export const MyAgent = {
  id: "my-agent",
  name: "My Agent",
  description: "…qué hace + prompts de ejemplo + cuándo NO usarlo…", // CRÍTICO para el enrutamiento
  createGraph: () =>
    new StateGraph(MyWorkspace)
      .addNode("answer", () => ({ outputMessage: "Listo." }))
      .addEdge("__start__", "answer"), // devuelve el grafo SIN compilar
  workspace: MyWorkspace, // debe exponer outputMessage
};
```

Regístralo con `<arcgis-assistant-agent>`; las herramientas leen su `context` de
`config?.configurable?.context`. Ayudas: `orchestrator/models/prompts.js` (`invokeToolPrompt`…),
`orchestrator/signals.js`, `orchestrator/models/chatModel.js` (`createChatModel`).

### Concepto 5: Escenas 3D — el workaround

El asistente no enlaza a `arcgis-scene`, pero las herramientas de un agente custom son tu propio código.
Registra **solo** agentes custom (así `reference-element` no es obligatorio), pasa
`{ scene, view: sceneView }` como `context` y desde las herramientas llama a `view.goTo(...)`, filtra
`SceneLayer`s, etc. Es beta y no está documentado para 3D: valídalo en tu build.

## Pitfalls Comunes (Top 3)

### Pitfall 1: Funciones fábrica de 5.1 en código 5.2

```typescript
// ❌ Anti-patrón (5.1): las fábricas y el barril agent-utils/index.js ya no existen en 5.2
import { createFunctionAgent } from "@arcgis/ai-components/agent-utils/index.js";
const agent = await createFunctionAgent({ name: "EchoAgent", execute: async () => "echo" });
```

```typescript
// ✅ Correcto (5.2)
import { FunctionAgent } from "@arcgis/ai-components/agent-utils/FunctionAgent.js";
const agent = new FunctionAgent({ name: "EchoAgent", execute: async () => "echo" });
```

**Impacto:** el import falla al compilar (`ERR_PACKAGE_PATH_NOT_EXPORTED`).

### Pitfall 2: Falta un agente registrado (o pin de versión incorrecto)

```jsonc
// ❌ Anti-patrón: <arcgis-assistant> sin agente hijo, y un rango flotante sobre una beta
{ "dependencies": { "@arcgis/ai-components": "^5" } }
```

```jsonc
// ✅ Correcto: registra ≥1 agente; pinea la versión exacta y re-prueba al actualizar
{ "dependencies": { "@arcgis/ai-components": "5.2.12" } }
```

**Impacto:** el asistente no puede responder; los saltos de la beta rompen agentes (5.2 quitó las fábricas).

### Pitfall 3: Tomar el silencio por "funciona"

```typescript
// ❌ Anti-patrón
await assistant.submitMessage("Zoom to Bogotá"); // resolvió, ¿entonces el agente corrió?
```

```typescript
// ✅ Correcto
assistant.addEventListener("arcgisResponse", (e) => console.log(e.detail));
assistant.addEventListener("arcgisError", (e) => console.error(e.detail.message));
```

**Impacto:** medido con 5.2.12: sin sesión, `submitMessage()` resuelve, no se dispara ningún evento y no
llega respuesta. Prueba con un usuario con sesión y escucha `arcgisResponse`.

## Cuándo leer references/

| Si necesitas... | Lee |
|---|---|
| Atributos de assistant/agentes, eventos, métodos, API de agent-utils | `references/api-detail.md` |
| Ejemplos de asistente, FunctionAgent, SkillAgent y 3D | `references/examples.md` |
| Más pitfalls (extendidos) | `references/pitfalls.md` |
| Guía profunda de agente custom (LangGraph) | `CUSTOM_AGENTS_GUIDE.md` del repo |

## Skills Relacionadas

- `arcgis-core-maps` — el mapa sobre el que actúa el asistente
- `arcgis-layers` — los datos que explora
- `arcgis-authentication` — el inicio de sesión de named user que necesita
- `arcgis-knowledge-graphs` — datos que explora el agente knowledge
- `arcgis-3d-layers` / `arcgis-scene-environment` — capas/entorno 3D que un agente custom puede controlar

## Samples de Referencia

- [AI components (beta) — referencia](https://developers.arcgis.com/javascript/latest/references/ai-components/)
- [Intro a apps de mapas agénticas](https://developers.arcgis.com/javascript/latest/agentic-apps/ai-introduction/)
- [Agentes custom](https://developers.arcgis.com/javascript/latest/agentic-apps/ai-custom-agents/)
- [Sample AI Assistant](https://developers.arcgis.com/javascript/latest/sample-code/ai-assistant/)
- [Plantillas de Esri](https://github.com/Esri/jsapi-resources/tree/main/templates) — `ai-components-agent-utils-*`

## Changelog

- **0.4.0** (2026-12-06): SDK 5.2, pin `5.2.12`. `new FunctionAgent()` y demás reemplazan las fábricas
  eliminadas. Se agregó `SkillAgent`, `createSchema`, `allowedAgentIds` / `alwaysUseAgentId`, tiers GPT-6,
  los módulos de ayudas, Enterprise 12.2 y agent-utils por CDN (medido). Se re-midió la sesión (aviso al
  montar; `submitMessage()` silencioso sin sesión). CDN → 5.2.
- **0.3.0** (2026-10-27): Validada contra 5.1.27. Imports a `components/<tag>`; se agregó el camino de
  `agent-utils` de 5.1, el requisito de web map de los agentes integrados y el pin de `@langchain/core`.
- **0.2.0** (2026-07-15): Lista de agentes corregida (sin `layer-filter`; se agregó `knowledge`), enlace
  solo-2D, requisitos de auth, el contrato orquestador↔agente de 5.1, agentes LangGraph, workaround 3D.
- **0.1.0** (2026-05-31): Versión inicial (beta).
