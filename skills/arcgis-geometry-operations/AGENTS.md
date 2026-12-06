# Agent Guide: arcgis-geometry-operations

Quick-reference for client-side geometry in SDK 5.2. Read before spatial math.

## Quick Decision Tree

1. **Lon/lat + meters?** → `geodesicBufferExecute` / `geodetic*Execute`, after
   `await geodesicBufferLoad()` (each has its own `*Load`).
2. **Projected, small area?** → planar `bufferExecute`, `areaExecute`, `lengthExecute`.
3. **Relationship?** → `containsExecute`, `withinExecute`, `intersectsExecute`, ...
4. **`xOperator.execute` in the code?** → deprecated in 5.2:
   `npx @arcgis/codemod run geometry-operator-renames` (TypeScript only), by hand in JS.
5. **`geometryEngine` in the code?** → replace it (deprecated since 4.32; table in `api-detail.md`).

## Setup Checklist

- [ ] Import the 5.2 named exports (`import { bufferExecute } from ".../bufferOperator.js"`), not `import * as bufferOperator`.
- [ ] `await geodesicBufferLoad()` / `geodeticAreaLoad()`… before any geodesic/geodetic operator.
- [ ] Both inputs in the same spatial reference (otherwise `null`).
- [ ] `simplifyOperator` before measuring self-intersecting rings.
- [ ] Heavy batches in a worker: `executeMany` is synchronous too.

## Anti-patterns (one-liner reminders)

- ❌ `bufferOperator.execute(...)` and the other 5.1 names: deprecated in 5.2, gone in 6.0.
- ❌ `bufferExecute` on lon/lat with meters: throws.
- ❌ Geodetic operator without its load: "d is not a function" (minified, never says "load").
- ❌ `geometryEngine.*` in new code.
- ❌ Area of an unsimplified bowtie: 0.

## Files in This Skill

- `SKILL.md` / `SKILL.es.md`: full guides
- `references/api-detail.md`: operators, load list, 5.1 → 5.2 renames, geometryEngine migration
- `references/examples.md`: buffer / relate / measure
- `references/pitfalls.md`: extended troubleshooting
- `scripts/snippet-operators.ts`, `snippet-engine.ts` (geometryEngine code rewritten with operators)
