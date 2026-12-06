# Examples: AI Dev Tooling

## Example 1: Talk to the docs MCP server with curl

**Use case:** check the server is reachable from the agent's machine, or use it from a script without an MCP client.

```sh
U=https://developers-mcp.arcgis.com/mcp
H=(-H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream')
curl -s -X POST "$U" "${H[@]}" -d '{"jsonrpc":"2.0","id":1,"method":"initialize",
  "params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"check","version":"0"}}}'
curl -s -X POST "$U" "${H[@]}" -d '{"jsonrpc":"2.0","id":2,"method":"tools/list"}'
curl -s -X POST "$U" "${H[@]}" -d '{"jsonrpc":"2.0","id":3,"method":"tools/call",
  "params":{"name":"search_esri_developer_docs","arguments":{"search_term":"arcgis-time-bar","focus_area":"javascript-sdk"}}}' \
  | sed -n 's/^data: //p'
```

**Notes:**

- Answers come as SSE: strip the `data:` prefix before parsing the JSON.
- Measured: `initialize` → server 3.3.1; the search → 2 results (`arcgis-time-bar`, `arcgis-time-bar-slider`), each
  with `title`, `url`, `product` and `text_context`.

---

## Example 2: Fetch a page as Markdown, two ways

```sh
# Through the MCP tool (works for every Esri docs site, including Calcite)
curl -s -X POST https://developers-mcp.arcgis.com/mcp -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":4,"method":"tools/call","params":{"name":"fetch_esri_developer_doc",
       "arguments":{"url":"https://developers.arcgis.com/calcite-design-system/releases/v5-2/"}}}'
# Directly (JS SDK pages only)
curl -s https://developers.arcgis.com/javascript/latest/references/map-components/components/arcgis-time-bar.md | head
```

**Notes:** measured: the Calcite 5.2 release notes came back through the tool (23 718 chars); the `.md` URL of the
same Calcite page is a 404.

---

## Example 3: Read the schema before writing a query

**Use case:** the user says "show cities with more than a million people"; the agent does not know the field name.

```typescript
import FeatureLayer from "@arcgis/core/layers/FeatureLayer.js";
import type Field from "@arcgis/core/layers/support/Field.js";

const layer = new FeatureLayer({ url: "https://sampleserver6.arcgisonline.com/arcgis/rest/services/USA/MapServer/0" });
await layer.load();
console.table(layer.fields.map((f: Field) => ({ name: f.name, type: f.type, alias: f.alias })));

const population = layer.fields.find((f) => f.type !== "string" && /pop/i.test(`${f.name} ${f.alias}`));
if (!population) throw new Error("No population field: ask the user which field to use");
const count = await layer.queryFeatureCount({ where: `${population.name} > 1000000` });
```

**Notes:** measured: 7 fields (`objectid`, `areaname`, `class`, `st`, `capital`, `pop2000`, …), `displayField`
`areaname`, 9 cities. The same query with `POPULATION` rejected with "Failed to execute query." and nothing else.

---

## Example 4: Check the app in a real browser with Playwright

**Use case:** "it compiles" is not "it works"; load the page, wait for the view, read the console.

```mjs
// check-app.mjs — node check-app.mjs http://localhost:5173/
import { chromium } from "playwright";

const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader"] });
const page = await browser.newPage();
const logs = [];
page.on("console", (m) => { if (["error", "warning"].includes(m.type())) logs.push(`${m.type()}: ${m.text()}`); });
page.on("pageerror", (e) => logs.push(`pageerror: ${e.message}`));
await page.goto(process.argv[2]);
const state = await page.evaluate(async () => {
  const el = document.querySelector("arcgis-map");
  await el.viewOnReady();
  await new Promise((ok) => setTimeout(ok, 3000));
  return { ready: el.view.ready, layers: el.map.allLayers.length, version: (await import("@arcgis/core/kernel.js")).fullVersion };
}).catch((e) => ({ error: String(e) }));
console.log(state);
console.log(logs.filter((l) => /DEPRECATED|Deprecated|error/.test(l)).join("\n") || "no errors or deprecation warnings");
await browser.close();
```

**Notes:**

- Headless Chromium needs a software GL (`swiftshader`) for the map to draw; this repo's runtime harness uses the same flags.
- The dynamic `import()` inside `evaluate` works when the dev server serves bare specifiers (Vite); otherwise drop it.
- A clean console does not mean no deprecations: most 5.2 deprecations are silent (see `arcgis-migration-5x`).

---

## Example 5: Install Esri's skills next to these

```sh
# Pick skills interactively into the project's skills folder
npx skills add Esri/esri-developer-agent-skills
```

```text
# Claude Code, as a plugin (skills + docs MCP server together)
/plugin marketplace add Esri/esri-developer-agent-skills
/plugin install arcgis-sdks-and-apis-plugin@esri-developer-agent-skills
```

**Notes:** names do not collide with this library (`build-with-*` vs `arcgis-*`). Tell the agent the order of trust
in the project's instructions file: installed `.d.ts` > measured skills (`arcgis-*`) > docs MCP > general skills.

---

## Example 6: Ask Location Services while coding (beta, needs a key)

```sh
export ARCGIS_API_KEY=…   # from a secret manager, Location Platform key with geocoding privilege only
claude mcp add --transport http arcgis-location https://location-services-mcp.arcgis.com/v1/mcp \
  --header "Authorization: Bearer ${ARCGIS_API_KEY}"
```

Then: "Use `find_address_candidates` to get the coordinates of Plaza de Bolívar, Bogotá, and center the map there."

**Notes:** not measured with a key (none was used for this skill). Without one the server answers 401 with
`Token Required.` (measured). Each call is billed to the account like any geocode.
