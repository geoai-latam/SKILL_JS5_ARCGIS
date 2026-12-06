# API Reference: Authentication

## Table of Contents

- [esriConfig.apiKey](#esriconfigapikey)
- [esriConfig.apiKeys](#esriconfigapikeys)
- [OAuthInfo](#oauthinfo)
- [IdentityManager](#identitymanager)

---

## esriConfig.apiKey

`@arcgis/core/config.js`

| Property | Type | Description |
|---|---|---|
| `apiKey` | `string` | Authorizes location services for this key |

Set from `import.meta.env.VITE_ARCGIS_API_KEY`. Not a user identity. For ArcGIS Online and
Location Platform keys.

---

## esriConfig.apiKeys

| Property | Type | Description |
|---|---|---|
| `scopes` | `{ token: string; urls: RegExp \| string \| Array<RegExp \| string> }[]` | Keys sent only to matching URLs (first match wins). For Enterprise keys: list the portal and the server URLs |
| `basemapStyles` | `string` | Key for the Basemap Styles service only |

Resolution order (SDK guide; the first two measured with 5.2.12): class/component `apiKey` →
`apiKeys.scopes` → `apiKeys.basemapStyles` → `apiKey`.

---

## OAuthInfo

`@arcgis/core/identity/OAuthInfo.js`

| Property | Type | Description |
|---|---|---|
| `appId` | `string` | Public client id of your registered app |
| `popup` | `boolean` | Popup vs redirect flow |
| `portalUrl` | `string` | Portal to authenticate against |
| `flowType` | `"auto" \| "authorization-code" \| "implicit"` | Default `"auto"`: two-step + PKCE when the server supports it; `"implicit"` only for servers before 10.9 |
| `popupCallbackUrl` | `string` | Callback page when `popup: true` (Esri's `oauth-callback.html`) |

---

## IdentityManager

`@arcgis/core/identity/IdentityManager.js`

| Method | Description |
|---|---|
| `registerOAuthInfos([info])` | Register OAuth config (do this first) |
| `checkSignInStatus(portalUrl)` | Resume an existing session |
| `getCredential(url)` | Trigger sign-in for a resource |
| `destroyCredentials()` | Sign out |
| `registerToken({ server, token, expires, userId, ssl })` | App authentication: register a token your server obtained; call again before it expires |
| `registerServers([serverInfo])` | Declare a non-standard server/token endpoint |
| `findServerInfo(url)` | The `ServerInfo` registered for a URL |

## ServerInfo

`@arcgis/core/identity/ServerInfo.js`: `server`, `tokenServiceUrl`, `hasPortal`, `hasServer`,
`webTierAuth`, `shortLivedTokenValidity`, and since 5.2 `owningSystemUrl` (the portal that manages
identity for the server; `null` for a standalone server). Measured with 5.2.12: the `ServerInfo`
the IdentityManager registered on its own for a `tiles.arcgis.com` layer had `owningSystemUrl =
null`, although that server's `rest/info` reports `https://www.arcgis.com`.
