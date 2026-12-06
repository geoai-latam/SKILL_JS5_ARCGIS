---
name: arcgis-authentication
description: >
  Authenticate ArcGIS apps with the ArcGIS Maps SDK for JavaScript 5.2: which
  authentication fits ArcGIS Location Platform, ArcGIS Online or ArcGIS Enterprise
  (API key, user or app authentication), API keys via esriConfig.apiKey or the
  URL-scoped esriConfig.apiKeys, user sign-in via OAuth2 with OAuthInfo and
  IdentityManager, and the 5.2 ServerInfo.owningSystemUrl. Use this skill whenever the user accesses secured
  content, configures an API key, or sets up OAuth2 / named-user sign-in.
lang: en
version: 0.3.0
status: stable
sdk_version: ">=5.2 <6.0"
created: 2026-05-31
updated: 2026-12-06
category: services
tags:
  - authentication
  - oauth2
  - api-key
  - identitymanager
  - security
packages:
  - "@arcgis/core@^5.2"
maintainer: "GeoAI LATAM"
license: MIT
---

# Authentication

> **When to use:** Activate this skill whenever the user configures an API key, signs in users with
> OAuth2, or accesses secured ArcGIS content.

## Overview

Two models: an **API key** for location services, and **OAuth2 user sign-in** for org content.

- **Problem it solves:** authorizing access to billed services and private content.
- **Who it serves:** developers wiring auth into ArcGIS apps.
- **Pattern it teaches:** `esriConfig.apiKey` for keys; `OAuthInfo` + `IdentityManager` for users.
- **What it does NOT cover:** which services need auth (see `arcgis-rest-services` / `arcgis-portal-content`).

## Quick Start

```typescript
import esriConfig from "@arcgis/core/config.js";
esriConfig.apiKey = import.meta.env.VITE_ARCGIS_API_KEY as string;
```

## Decision Tree

1. **Just calling location services (basemaps, geocode, route)?**
   - Yes → an **API key** from API key credentials (`esriConfig.apiKey`), with referrer
     restrictions and an expiration you track.

2. **Accessing a user's private org content / editing secured layers?**
   - Yes → **OAuth2** with `OAuthInfo` + `IdentityManager` (default `flowType: "auto"`: two-step
     with PKCE where the server supports it; `"implicit"` only for servers older than 10.9).

3. **App login without users (public app with a server, or scripts)?**
   - **App authentication**: your server exchanges the OAuth client id + secret for a short-lived
     token and the browser registers it with `IdentityManager.registerToken`. Never ship the secret.

4. **Which product?** Location Platform has no "private app" row: user sign-in is for ArcGIS Online
   and Enterprise. API keys on Enterprise need a recent release and go in `esriConfig.apiKeys.scopes`
   with the portal and server URLs (Concept 4).

**Default:** API key for public services; OAuth2 for named-user access.

## Import Patterns

### Direct ESM (recommended for npm/Vite/Webpack)

```typescript
import OAuthInfo from "@arcgis/core/identity/OAuthInfo.js";
import IdentityManager from "@arcgis/core/identity/IdentityManager.js";
```

### Dynamic Imports (CDN)

```javascript
const esriConfig = await $arcgis.import("@arcgis/core/config.js");
```

### Map Components (recommended for new projects)

```typescript
// Set esriConfig.apiKey (or register OAuth) before the map component loads.
import "@arcgis/map-components/components/arcgis-map";
```

## Key Concepts

### Concept 1: API keys

`esriConfig.apiKey` authorizes requests with that key's privileges. Read it from the environment so
it stays out of git — but know that `import.meta.env.VITE_*` is **inlined into the public
bundle**: every visitor can read the key. What protects it is configured on the API key
credentials item, not in code:

- **Referrer restrictions** (only your domains can use it) and the **minimum privileges**.
- **Expiration**: keys from API key credentials last up to one year. Two keys per credential, with
  staggered expirations, let you rotate without downtime.
- **Legacy keys are gone**: API keys created before June 27, 2024 (`AAPK…`) were retired on June 27,
  2026 and now answer "Invalid Token". Migrate them to API key credentials.

A key is an app identity, not a user: it can be granted access to specific private items, but
per-user permissions (who may edit what) need OAuth.

### Concept 2: OAuth2 flow

`new OAuthInfo({ appId, popup })` + `IdentityManager.registerOAuthInfos([info])` sets up sign-in.
The SDK then prompts when a request hits secured content; `IdentityManager.checkSignInStatus` resumes.

### Concept 3: appId is public

The OAuth `appId` (client id) is a public identifier — safe in the browser. There is no client
secret in the implicit/PKCE browser flow; never embed secrets client-side.

### Concept 4: Product × authentication (from the SDK's "Authentication and access tokens" guide)

| Product | Public app (no sign-in) | Private app (members sign in) | Personal scripts |
|---|---|---|---|
| ArcGIS Location Platform | API key or app authentication | — (not offered) | user, app or API key |
| ArcGIS Online | API key or app authentication | user authentication (OAuth2) | user, app or API key |
| ArcGIS Enterprise | API key (Enterprise > 11.4) or app authentication | user authentication (OAuth2) | user, app or API key |

- Public items shared with Everyone need no authentication at all; an Enterprise behind web-tier
  authentication (SAML SSO included) usually needs none of these in the app either.
- **Where the key goes:** Online and Location Platform use `esriConfig.apiKey`; Enterprise uses
  `esriConfig.apiKeys.scopes = [{ token, urls: [portalUrl, serverUrl] }]`, so the token is sent
  only to those URLs. Resolution order: a class or component `apiKey` → `apiKeys.scopes` →
  `apiKeys.basemapStyles` → `apiKey`. Measured with 5.2.12: with a scope for the geocoder, the
  request carried the scoped token; with the scope on another URL, it carried the global one.
- **An API key wins over user sign-in:** when a key applies to a request, the SDK uses it and does
  not prompt the user. Mixing both, the user's own permissions never come into play there.
- **No authentication implemented** → the SDK's own dialog (`generateToken`, no SAML or OIDC);
  not for production (Pitfall 3).
- 5.2 adds `ServerInfo.owningSystemUrl`, the portal that manages identity for a server, for
  `IdentityManager.registerServers` with a non-standard Enterprise setup. Measured with 5.2.12:
  `ServerInfo.fromJSON` of a server's `rest/info` gives `https://www.arcgis.com` for an ArcGIS
  Online hosted server and `null` for a standalone 10.9.1 server.

## Common Pitfalls (Top 3)

### Pitfall 1: Hardcoding the API key

```typescript
// ❌ Anti-pattern
esriConfig.apiKey = "AAPK_real_key";
```

```typescript
// ✅ Correct
esriConfig.apiKey = import.meta.env.VITE_ARCGIS_API_KEY as string;
```

**Impact:** the key leaks into source control; gitleaks blocks it. The env variable only keeps it
out of git: it still ships in the bundle, so restrict its referrers and privileges.

### Pitfall 2: Putting a client secret in the browser

```typescript
// ❌ Anti-pattern
const info = new OAuthInfo({ appId, /* secret */ });
```

```typescript
// ✅ Correct
const info = new OAuthInfo({ appId, popup: false }); // PKCE/implicit; no secret client-side
```

**Impact:** a leaked secret compromises the app registration.

### Pitfall 3: Registering OAuth after the first secured request

```typescript
// ❌ Anti-pattern
await layer.load();                          // hits secured content first
IdentityManager.registerOAuthInfos([info]);  // too late
```

```typescript
// ✅ Correct
IdentityManager.registerOAuthInfos([info]);  // register first
await layer.load();
```

**Impact:** the request does not fail: measured with SDK 5.2.12 (same as 5.1.27), a secured layer (or a geocode
call with no key) opens the SDK's own **username/password dialog** (`.esri-identity-modal`) and the
promise waits on it. Your OAuth flow never runs for that request.

## When to Read references/

| If you need... | Read |
|---|---|
| esriConfig / OAuthInfo / IdentityManager | `references/api-detail.md` |
| API key + OAuth examples | `references/examples.md` |
| More pitfalls (5+ extended) | `references/pitfalls.md` |

## Related Skills

- `arcgis-rest-services` — services that need a key
- `arcgis-portal-content` — private content needs sign-in
- `arcgis-starter-app` — env-var setup for keys

## Reference Samples

- [API keys](https://developers.arcgis.com/javascript/latest/api-reference/)
- [OAuth2](https://developers.arcgis.com/javascript/latest/sample-code/identity-oauth-basic/)

## Changelog

- **0.3.0** (2026-12-06): SDK 5.2. New Concept 4: product × authentication table (Location Platform, Online,
  Enterprise; API key, user, app authentication) taken from the SDK guide, `esriConfig.apiKeys.scopes` for
  Enterprise and the key resolution order (measured: the scoped token wins for its URL, the global one elsewhere),
  API keys taking precedence over sign-in, and the 5.2 `ServerInfo.owningSystemUrl` (measured on Online vs. a
  standalone server). App authentication (`registerToken`) in the tree. Re-measured with 5.2.12, unchanged:
  `flowType` `auto`, the SDK dialog instead of a failure, `AAPK` → "Invalid Token".
- **0.2.0** (2026-10-27): SDK 5.1. Env variables do not hide a key (it ships in the bundle); referrer
  restrictions, expiration and rotation; legacy `AAPK` keys retired on 2026-06-27; OAuth registered late opens
  the SDK's username/password dialog instead of failing (measured); `flowType` default `auto`; API key
  credentials can be granted private items. Run in `tests/runtime/casos/arcgis-authentication.ts`.
- **0.1.0** (2026-05-31): Initial release.
