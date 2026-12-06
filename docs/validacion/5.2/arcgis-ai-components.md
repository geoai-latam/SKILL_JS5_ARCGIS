# `arcgis-ai-components` contra el SDK 5.2.12 — aporta con arreglos (v0.4.0)

**Veredicto:** aporta con arreglos. Era la skill con más deuda frente a 5.2: el paquete entero sigue en beta y
5.2 cambió la forma de crear agentes (clases en vez de fábricas), movió las ayudas a módulos propios, cambió los
modelos, agregó `SkillAgent`, Enterprise 12.2 y control del enrutamiento, y el arranque sin sesión se comporta
distinto. La versión anterior no enseñaba las fábricas (ya usaba `new FunctionAgent()`), pero sí afirmaba cosas
que en 5.2 son falsas.

## Lo que estaba mal para 5.2

- Pin `5.1.27`, `sdk_version`, CDN `5.1`, `@langchain/core@^1.3.0`.
- "Enterprise no soportado (previsto ~12.2)": 5.2 lo soporta con Enterprise 12.2.
- "Los agentes custom NO se pueden construir por CDN": falso en 5.2 para agent-utils (medido, abajo).
- "Las ayudas viven en `utils/index.js`": en 5.2 esas re-exportaciones están `@deprecated`.
- Tier `fast` = "GPT-5.4-nano": el bundle 5.1.27 traía `gpt-5.6-*`; 5.2 usa `gpt-6-sol/astra/luna`.
- "La sesión se pide con el primer mensaje" y "`arcgisError('WebMap portal item is missing.')` al montar": en 5.2
  sin sesión no pasa ninguna de las dos (medido).
- Pitfall 3 "sin guardrails" era genérico; se cambió por uno medido.

## Lo que se añadió (5.2, nombres verificados en los `.d.ts` de 5.2.12)

- Clases de `agent-utils/<Clase>.js` con `new`; el barril `agent-utils/index.js` y sus fábricas
  (`createFunctionAgent`…) ya no existen (Pitfall 1, solo en bloque ❌).
- `SkillAgent` (5.2): `systemPrompt`, `skillLoaders`, `toolLoaders`, `runtimeContextLoader`, la lista de
  herramientas del SDK por nombre y el formato del front matter. Ejemplo 7.
- `createSchema` (5.2, JSON Schema → Zod), `generate()`, `createAgentLifecycleMiddleware`, trazas,
  `showOtherOption` en interrupciones, recursos compartidos (`sharedResourceAdditions`).
- `allowedAgentIds`, `alwaysUseAgentId`, `userAvatarEnabled`, `slottableRequests`; ids de los agentes del SDK.
- Módulos que reemplazan a `utils/index.js` (prompts, chatModel/`createChatModel`, signals, embeddings, types,
  state/types) y Pitfall 7.
- Requisitos que revisa el asistente tras la sesión (leído en el código) y Enterprise 12.2 (notas de versión).
- Lo `@internal` que no hay que usar: `MCPToolProvider`, `WebMCPToolProvider`, `arcgis-assistant-observation-*`,
  `message-read-aloud`, `speech-input`, `layer-styling-agent`, `arcgisRuntime`.
- CDN: `$arcgis.import` de agent-utils (Ejemplo 9).
- Evals: 7 consultas nuevas (4 EN, 3 ES).

## Medido (caso `tests/runtime/casos/arcgis-ai-components.ts`, 8/8 en verde, Chromium, sin sesión)

- Sin sesión, con agente de navegación o solo agentes propios: al montar aparece el aviso "You need to sign in to
  use the assistant chat." con el enlace "Sign in"; 0 diálogos abiertos; ni `arcgisReady` ni `arcgisError`.
  `submitMessage()` **resuelve** y `messages` queda con 1 mensaje (el del usuario). En 5.1.27 abría el diálogo y
  quedaba pendiente.
- `reference-element` `"#myMap"` y `"myMap"` se guardan tal cual; alto del asistente 400 px.
- `FunctionAgent`: id `conteoagent`, `createGraph` es función; el grafo compilado corre sin LLM y su estado final
  tiene `agentExecutionContext, outputMessage, summary, status`.
- `createSchema`: objeto válido → `success=true`; sin campo `required` → `false`; valor fuera de `enum` → `false`.
  Un `FunctionAgent` con ese `inputSchema` lee el campo del estado (`outputMessage="capa=Municipios"`).
- `SkillAgent`: se construye sin red; `id=resumen-capas`, `modelTier=default`; los `skillLoaders` se llamaron 0
  veces al construir; `createGraph()` devuelve un `StateGraph` sin compilar.
- `user-avatar-enabled` → `userAvatarEnabled=true`; `slottableRequests` = arreglo vacío;
  `customElements.get("arcgis-assistant-message-read-aloud")` existe (componente interno, no eliminado).
- Fuera del caso (Playwright contra `https://js.arcgis.com/5.2/`, script en el scratchpad):
  `$arcgis.import("@arcgis/ai-components/agent-utils/FunctionAgent.js")` devuelve la clase y su grafo devuelve
  `outputMessage="desde el CDN"`; `SkillAgent` también carga. `$arcgis.import("@langchain/langgraph/web")` falla
  (`scriptError` en `…/5.2/dojo/@langchain/langgraph/web.js`, `ERR_BLOCKED_BY_ORB`).
- Node: `import("@arcgis/ai-components/agent-utils/index.js")` → `ERR_PACKAGE_PATH_NOT_EXPORTED`.
- pnpm: una sola copia de `@langchain/core` 1.3.1, compartida por ai-components 5.2.12, `langchain` 1.5.20,
  `@langchain/langgraph` 1.5.3 y `@langchain/openai` 1.8.6 (con `@langchain/core ^1.3.1` directo en la raíz).
- `check-code-blocks`: `39 block(s) · 0 with errors · 0 with deprecated APIs · 9 anti-pattern block(s)`.

## No medido

- Todo lo que necesita sesión de ArcGIS Online: respuestas de agentes, `LLMAgent`, corridas de `SkillAgent`,
  workflows, interrupciones, recursos compartidos, el efecto de `allowedAgentIds` / `alwaysUseAgentId` (sin sesión
  el orquestador no arranca: poner los dos a la vez no dio ningún error) y si el error "WebMap portal item is
  missing." sigue en 5.2 (el aviso de sesión va antes).
- Enterprise 12.2 (no hay portal): la omisión del chequeo de privilegio se leyó en el código.
- La instalación con pnpm **sin** `@langchain/core` directo (no se puede tocar `package.json`).
- `createChatModel` y las ayudas de `prompts.js` (llaman al servicio de IA).

## Hallazgos

- Cambio de comportamiento sin aviso en 5.2: sin sesión, `submitMessage()` resuelve en silencio y no dispara
  eventos; solo el aviso visual dice que falta la sesión. Una app que espere a la promesa cree que respondió.
- Las notas de versión dicen que agent-utils funciona por CDN, y es cierto (medido), pero LangGraph no está en el
  CDN: los grafos escritos a mano siguen necesitando bundler.
- `MCPToolProvider`, `WebMCPToolProvider` y los componentes `arcgis-assistant-observation-*` vienen en 5.2.12
  pero marcados `@internal`, aunque el CDN ya los mapea en `$arcgis.importMap`.
- `arcgis-assistant-message-read-aloud` no se eliminó en 5.2.12: sigue definido y es `@internal` (ya lo era en 5.1).
- Las plantillas de Esri (`jsapi-resources`, `ai-components-agent-utils-*-react`) usan `"^5.2.1"` para un paquete
  beta, no agregan `@langchain/core`, e importan el tipo `AgentRegistration` de `utils/index.js`.
- Enterprise 12.2 sigue dependiendo de ArcGIS Online: la organización debe dar credenciales de una organización de
  Online que provee los modelos (notas de versión 5.2).
