# `arcgis-authentication` contra el SDK 5.2.12 — aporta con arreglos (v0.3.0)

**Veredicto:** aporta con arreglos. Nada de lo que enseñaba está deprecado en 5.2 y las cinco mediciones de 5.1 se
repiten. 5.2 solo agrega `ServerInfo.owningSystemUrl` (y `RequestOptions.maxUrlLength`, que no es de autenticación).
Lo que faltaba de verdad era la guía producto × autenticación, que un agente confunde seguido (API key en
Enterprise con `apiKey` global, sign-in de miembros en Location Platform).

## Lo que estaba mal para 5.2

- Frontmatter, descripción y "measured with SDK 5.1.27".
- El árbol decía "considera flujos app-credential del lado servidor" sin nombrar la autenticación de app ni
  `registerToken`; y no distinguía productos.

## Lo que se añadió (5.2)

- Concepto 4: tabla producto × autenticación, solo con lo que dice la guía del SDK "Authentication and access
  tokens" (developers.arcgis.com/javascript/latest/authentication/access-tokens, leída en Markdown el 2026-12-06):
  Location Platform sin fila de app privada; API keys en Enterprise "> 11.4"; Enterprise con `apiKeys.scopes`;
  orden de resolución; la API key gana sobre el sign-in; sin autenticación, el diálogo `generateToken` (sin SAML ni
  OIDC); web-tier auth.
- `ServerInfo.owningSystemUrl` (5.2), `registerToken`, `registerServers`, `findServerInfo` en `api-detail.md`.
- Evals: 5 consultas nuevas (EN y ES).

## Medido (caso `tests/runtime/casos/arcgis-authentication.ts`, 7/7 en verde, Chromium, sin credenciales)

- Igual que 5.1.27: `flowType=auto`; `checkSignInStatus` rechaza con `identity-manager:not-authenticated`; geocodificar
  sin key y una capa segura sin OAuth quedan esperando a los 8 s con el diálogo `esri-identity-modal` abierto; una
  key `AAPK…` → "Invalid Token".
- `ServerInfo.fromJSON(rest/info)`: `services.arcgis.com` → `owningSystemUrl = https://www.arcgis.com`;
  `sampleserver6` (10.9.1, suelto) → `null`.
- El `ServerInfo` que el IdentityManager registró por su cuenta para la capa segura de `tiles.arcgis.com` tiene
  `owningSystemUrl = null`, aunque el `rest/info` de ese servidor dice `https://www.arcgis.com`.
- Orden de resolución (token leído de la URL de la petición con Resource Timing): con `apiKey = "GLOBAL_KEY"` y un
  scope `{ token: "SCOPED_KEY", urls: [geocoder] }`, la petición llevó `SCOPED_KEY`; con el scope en otra URL,
  `GLOBAL_KEY`.

## No medido

- Sign-in real con OAuth, autenticación de app con un token válido, API keys en Enterprise y que una key gane sobre
  una sesión de usuario: todo requiere credenciales. Esas afirmaciones salen de la guía del SDK, no de una medición.

## Hallazgos para el inventario

- El `ServerInfo` que arma el IdentityManager por su cuenta no trae `owningSystemUrl` (null) aunque el servidor lo
  publique en `rest/info`; el campo nuevo solo se llena si lo pasas tú (`registerServers`/`fromJSON`).
