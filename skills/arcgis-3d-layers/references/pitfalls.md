# Extended Pitfalls: 3D Layers

> Extends the Top 3 in SKILL.md. Format: Anti-pattern / Correct / Impact / Diagnosis.

## Pitfall 1: Using a MapView for 3D content

### Anti-pattern

```typescript
const view = new MapView({ map }); // 2D
```

### Correct

```typescript
import SceneView from "@arcgis/core/views/SceneView.js";
const view = new SceneView({ map });
```

### Impact

3D layers load but never render.

### Diagnosis

Layer `loaded` is true but nothing shows — you are in a 2D view.

---

## Pitfall 2: Missing ground elevation

### Anti-pattern

```typescript
const map = new Map({ basemap: "arcgis/imagery" });
```

### Correct

```typescript
const map = new Map({ basemap: "arcgis/imagery", ground: "world-elevation" });
```

### Impact

Meshes/objects float above or sink below terrain.

### Diagnosis

Visible vertical offset between data and terrain.

---

## Pitfall 3: Hard-coding the quality profile

### Anti-pattern

```typescript
view.qualityProfile = "high"; // fixed for every device, plus several heavy layers
```

### Correct

```typescript
// Do not set it: the SceneView evaluates it per device when it loads.
// If users need control, offer it as a setting:
qualitySelect.onchange = () => (view.qualityProfile = qualitySelect.value as "low" | "medium" | "high");
```

### Impact

A fixed profile is wrong for some GPU: too heavy on weak ones (frame drops, "context lost"), too
coarse on strong ones. The SDK's own guidance is to leave it automatic.

### Diagnosis

WebGL context-lost warnings; first remove the fixed profile, then defer heavy layers.

---

## Pitfall 4: Expecting feature queries on a mesh, or `null` off the mesh

### Anti-pattern

```typescript
const { geometry } = await integratedMesh.queryElevation(view, point);
label.textContent = `${geometry.z} m`; // 1.7976931348623157e+308 when the point is off the mesh
```

### Correct

```typescript
// 5.2: sample the mesh; fall back to the terrain where the mesh has no data.
const { geometry, noDataValue } = await integratedMesh.queryElevation(view, point);
const z = geometry.z !== noDataValue ? geometry.z : (await view.map!.ground.queryElevation(point)).geometry.z;
```

### Impact

Meshes and point clouds have no `queryFeatures()`. In 5.2 `IntegratedMeshLayer.queryElevation()` exists, and
measured with SDK 5.2.12 a point outside the mesh resolved (no rejection) with `z` equal to `noDataValue`
(`Number.MAX_VALUE`). Printed as-is, it shows an absurd height.

### Diagnosis

Heights around `1.8e308`; compare `geometry.z` with `noDataValue`. For other content use `view.hitTest`.

---

## Pitfall 5: Loading everything at startup

### Anti-pattern

```typescript
map.addMany([scene, mesh, pointCloud, gaussianSplat]); // on first paint
```

### Correct

```typescript
map.add(scene);
button.onclick = () => map.add(gaussianSplat); // load heavy data on demand
```

### Impact

Slow first render and memory pressure.

### Diagnosis

Long initial load; defer heavy layers behind user intent.

---

## Pitfall 6: A splat layer that "loads" but shows nothing

### Anti-pattern

```typescript
const splat = new GaussianSplatLayer({ url: "https://example.com/site.ply" });
await splat.load(); // resolves: looks fine
```

### Correct

```typescript
const splat = new GaussianSplatLayer({ url: ".../3DTilesServer/tileset.json" });
await splat.load();
if (splat.fullExtent && splat.fullExtent.width >= 360) console.warn("splat source not read");
```

### Impact

Measured with SDK 5.2.12: a `.ply` (or unreachable) URL resolves `load()` with `loadError = null`
and a whole-world extent, so nothing errors and nothing draws. A 3D Tiles mesh given to
`IntegratedMeshLayer` instead of `IntegratedMesh3DTilesLayer` does reject (404 on `?f=json`).

### Diagnosis

Console shows CORS or 404 for the asset; `fullExtent` spans -180…180.
