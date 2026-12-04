# Balance

![Lit Molen preview](preview.png)

Three mirror-polished stainless steel spheres balance on a low square granite plinth. The middle sphere leans right and the crown tips toward the rear.

## Identity and scale

A reusable **sculpture** for hosts that build their own places, not a named landmark and not
placed by any map rule. The spheres measure 1.5, 1.05 and 0.7 m in diameter. The 2.2 m square plinth stands 0.45 m above grade, with a 0.03 m step at its upper edge. Up is +Y and the front faces +Z. Y=0 is grade at the center of the plinth. The footing reaches Y=-0.3 m and the front faces +Z.
Envelope 2.2 × 3.89 × 2.2 m (X × Y × Z, footing included); bounds -1.10, -0.30, -1.10 to 1.10, 3.59, 1.10.

## Placing it

The runtime asset is `molen.worldgen.structure.attraction_sculpture_spheres`, registered in the default style pack, so a host places it
as a catalogued structure, streamed with its detail levels from the override's own `minLevel`
(tile level 11 by default); it needs no minimum tile level of its own:

```ts
view.overrides.set({
  id: 'park',
  area: { center: [longitude, latitude], size: [7, 7], heading },
  surface: 'grass',
  models: [
    {
      id: 'sculpture_spheres',
      asset: 'molen.worldgen.structure.attraction_sculpture_spheres',
      position: [0, 0],
      ground: { footprint: [2.1, 2.1], fit: 'max' },
    },
  ],
});
```

`ground` stands it on the highest of nine ground samples over its footprint; the 0.3 m
footing below the origin then fills the low side, so ground falling up to about 0.3 m across
the footprint is covered. Steeper sites need leveled ground or a lower `fit`. Place at true scale with open lawn on all four sides so visitors can circle the stack.

## Source and materials

Original deterministic geometry from `packages/worldgen/scripts/attraction-sculpture-spheres-model.mjs` and the shared
helpers in `attraction-structure-kit.mjs`; no downloaded mesh, photograph or texture. Shared
material graphs (stone_granite) carry the
surfaces with metric repeat UVs and vertex tints from the palette in `spec.json`.
2,192 source triangles, 4,536 vertices, 2 materials, 191,508 bytes. Source SHA-256: `sha256:b55265661813d8dcd7bd33dfdb34b48e93428f9157f6ff46a13ff6856bccad80`.

Regenerate with `node packages/worldgen/scripts/generate-attraction-structures.mjs --ids=attraction_sculpture_spheres`
(`--check` verifies the committed outputs), then import with
`node packages/worldgen/scripts/import-structure-models.mjs --ids=attraction_sculpture_spheres` and derive the
runtime levels with `node packages/tooling/scripts/generate-landmark-lods.mjs --ids=attraction_sculpture_spheres`.
The generator refuses to overwrite a master whose hash differs from its source manifest.

## Remaining limitations

Static sculpture for viewing from ground level. The steel reflects the host environment. A generic type study, not a measured replica. Collision is the importer’s convex hull of the whole model.
