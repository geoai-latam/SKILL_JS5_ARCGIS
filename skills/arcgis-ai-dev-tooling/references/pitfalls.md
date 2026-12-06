# Extended Pitfalls: AI Dev Tooling

> Extends the Top 3 in SKILL.md. Format: Anti-pattern / Correct / Impact.
> MCP behavior probed with curl on 2026-12-06; browser behavior measured with SDK 5.2.12 in
> `tests/runtime/casos/arcgis-ai-dev-tooling.ts`.

## Pitfall 1: `page_url` instead of `url`

### Anti-pattern

```json
{ "name": "fetch_esri_developer_doc", "arguments": { "page_url": "https://developers.arcgis.com/javascript/latest/release-notes/" } }
```

### Correct

```json
{ "name": "fetch_esri_developer_doc", "arguments": { "url": "https://developers.arcgis.com/javascript/latest/release-notes/" } }
```

### Impact

The live schema has `url` with `additionalProperties: false`. `page_url` (the name in Esri's own JS skill) comes
back as tool text: "2 validation errors … url Missing required argument … page_url Unexpected keyword argument".

---

## Pitfall 2: Answering from memory when the docs MCP is there

### Anti-pattern

"`arcgis-time-slider` takes `full-time-extent`…" (deprecated in 5.2).

### Correct

`search_esri_developer_docs({ search_term: "time slider", focus_area: "javascript-sdk" })`, then check the tag in
`node_modules/@arcgis/map-components/dist/components/<tag>/customElement.d.ts`.

### Impact

The search returns the current (`latest`) docs, i.e. 5.2 today. Training data is older. The installed `.d.ts` is the
version the project actually runs; when `latest` moves to 6.0, the docs and the project will disagree.

---

## Pitfall 3: Guessing a field name

### Anti-pattern

```typescript
// ❌ Anti-pattern
await layer.queryFeatures({ where: "POPULATION > 1000000", outFields: ["NAME", "POPULATION"] });
```

### Correct

```typescript
await layer.load();
const names = new Set(layer.fields.map((f) => f.name));
const outFields = ["areaname", "pop2000"].filter((n) => names.has(n));
await layer.queryFeatures({ where: "pop2000 > 1000000", outFields });
```

### Impact

Measured: "Failed to execute query." with no hint of which field is wrong. Reading `layer.fields` (7 on the sample
service) gives the real names in one call.

---

## Pitfall 4: Trusting `tsc` for HTML and prose

### Anti-pattern

`<arcgis-legend position="bottom-left">` in an HTML template: the type check passes.

### Correct

Grep the attribute in the component's `customElement.d.ts` (attributes are the kebab-case of the `accessor`
names), and run the page in a browser.

### Impact

Type checking sees TypeScript only. Attributes that do not exist are ignored silently by custom elements.

---

## Pitfall 5: Calling the docs MCP from the app in the browser

### Anti-pattern

```typescript
// ❌ Anti-pattern: from a web page
await fetch("https://developers-mcp.arcgis.com/mcp", { method: "POST", body: "…" });
```

### Correct

Call it from the agent's MCP client (or a server). For docs content inside a web page, fetch the `.md` twin, which
is CORS-readable.

### Impact

Measured from `http://localhost`: the preflight fails ("No 'Access-Control-Allow-Origin' header"). The `.md` page
loaded fine (200, `text/markdown`).

---

## Pitfall 6: A Location Services key from ArcGIS Online

### Anti-pattern

Using an ArcGIS Online / Enterprise token for `https://location-services-mcp.arcgis.com/v1/mcp`.

### Correct

An ArcGIS Location Platform API key (or OAuth token) with only the privileges the tools need.

### Impact

The server is documented for Location Platform accounts only. Without a valid token: HTTP 401, code 499 "Token
Required." or 498 "Token Invalid." (measured), surfaced by most clients as "failed to connect".

---

## Pitfall 7: Installing Esri's skills and expecting the MCP server

### Anti-pattern

`npx skills add Esri/esri-developer-agent-skills` and assuming `search_esri_developer_docs` is now available.

### Correct

Add the server separately (`claude mcp add --transport http …`), or install the whole plugin.

### Impact

Esri's README: "Installing an individual skill does not configure Esri MCP server for developer documentation."
Their JS skill then tells the agent to call tools that are not there.

---

## Pitfall 8: Checking the version in `package.json` only

### Anti-pattern

`"@arcgis/core": "^5.1.0"` in `package.json` → "the project is on 5.1".

### Correct

```typescript
import { fullVersion } from "@arcgis/core/kernel.js";
console.log(fullVersion); // what actually loaded: "5.2.12" here
```

### Impact

A caret range resolves to whatever the lockfile holds (5.2.x satisfies `^5.1.0`). The lockfile or `kernel.fullVersion`
is the fact; the range is not.
