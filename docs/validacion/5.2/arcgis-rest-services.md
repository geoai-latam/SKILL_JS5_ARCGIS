# `arcgis-rest-services` contra el SDK 5.2.12 — aporta con arreglos (v0.3.0)

**Veredicto:** aporta con arreglos. Nada de lo que enseña está deprecado en 5.2. Caso
`tests/runtime/casos/arcgis-rest-services.ts`: **15/15 en verde** (14 de 5.1 + 1 de 5.2).

## Lo que estaba mal

- El mensaje citado del `TypeError` de las paradas crudas cambió: en 5.2.12 es `e.toJSON is not a function` (antes
  `t.toJSON`). Es un nombre minificado; la skill ahora lo dice para que nadie lo busque literal.
- Frontmatter, descripción, "Measured with 5.1.27", AGENTS y snippets pasaron a 5.2.

## Lo que se añadió (5.2)

- Concepto 4: `RequestOptions.maxUrlLength` por pedido (y el valor global `esriConfig.request.maxUrlLength`), con
  cuándo subirlo y cuándo no. Fila en `api-detail` y 3 evals.

## Medido

- Re-medido sin cambios: sin API key, `geocode-api`, `route-api` y `places` abren el `calcite-dialog` de inicio de
  sesión (`dialog-create` = 1) y la promesa queda pendiente a los 8 s; el geocoder clásico responde sin key
  ("Plaza De Bolívar", score 100, 0 atributos sin `outFields`); inverso "Plaza de Bolivar"; WGS84 en (200, 157);
  San Diego 14.79 min y 12 maniobras en español; raíz del MapServer 0 features, `/0` 9; 1000 de 3557.
- `maxUrlLength` (URL de ~2500 caracteres, `where` con 600 ids, el método se leyó de las entradas de Resource
  Timing): control con `where` corto → GET. Largo por defecto → POST. `maxUrlLength: 0` → GET. `99999` → GET.
  `100` → POST. Igual por `executeQueryJSON` y por `esriRequest`. El servidor devolvió 600 filas en todos los casos.
  `esriConfig.request.maxUrlLength` = 2000.

## No medido

- Un servidor o proxy que rechace URLs largas (414): no hay uno público a mano.
- `ServerInfo.owningSystemUrl` (5.2): es de identidad (federación servidor–portal), le toca a `arcgis-authentication`.

## Verificación

`check-code-blocks`: 35 bloques · 0 con errores · 0 con API deprecada (11 anti-patrón). `smoke` 2/2; estructura,
frontmatter, bilingüe y markdownlint en verde.
