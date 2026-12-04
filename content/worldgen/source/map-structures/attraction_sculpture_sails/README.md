# Wind Sails

![Lit Molen preview](preview.png)

Three stainless masts lean apart from a circular plinth. Saffron, teal and coral canvas rises to three successive peaks, each clew pulled down by a fine diagonal stay.

## Identity and scale

A reusable **sculpture** for hosts that build their own places, not a named landmark and not
placed by any map rule. A 2 m diameter plinth stands 0.3 m above grade. The 80 mm masts rise 7, 6 and 5.2 m above it. Sail feet span 1.85 to 2.4 m and all cloth clears grade by at least 2.42 m. Up is +Y and the front faces +Z. Y=0 is the lawn at the center of the plinth. The footing reaches -0.4 m and the shortest coral sail faces the +Z approach.
Envelope 5.91 × 7.71 × 3.74 m (X × Y × Z, footing included); bounds -3.18, -0.40, -1.30 to 2.73, 7.31, 2.44.

## Placing it

The runtime asset is `molen.worldgen.structure.attraction_sculpture_sails`, registered in the default style pack, so a host places it
as a catalogued structure, streamed with its detail levels from the override's own `minLevel`
(tile level 11 by default); it needs no minimum tile level of its own:

```ts
view.overrides.set({
  id: 'park',
  area: { center: [longitude, latitude], size: [8, 8], heading },
  surface: 'grass',
  models: [
    {
      id: 'sculpture_sails',
      asset: 'molen.worldgen.structure.attraction_sculpture_sails',
      position: [0, 0],
      ground: { footprint: [6.25, 4.79], fit: 'max' },
    },
  ],
});
```

`ground` stands it on the highest of nine ground samples over its footprint; the 0.4 m
footing below the origin then fills the low side, so ground falling up to about 0.4 m across
the footprint is covered. Steeper sites need leveled ground or a lower `fit`. Place at true scale on an open lawn, with space to circle the three stays and a sightline over the garden hedges.

## Source and materials

Original deterministic geometry from `packages/worldgen/scripts/attraction-sculpture-sails-model.mjs` and the shared
helpers in `attraction-structure-kit.mjs`; no downloaded mesh, photograph or texture. Shared
material graphs (concrete_plain, metal_stainless, fabric_canvas) carry the
surfaces with metric repeat UVs and vertex tints from the palette in `spec.json`.
1,800 source triangles, 4,560 vertices, 3 materials, 188,252 bytes. Source SHA-256: `sha256:1172b155813cddecfbdaa0f339c5e22f4fd85e22af781eb9f0b568a3a6f7c645`.

Regenerate with `node packages/worldgen/scripts/generate-attraction-structures.mjs --ids=attraction_sculpture_sails`
(`--check` verifies the committed outputs), then import with
`node packages/worldgen/scripts/import-structure-models.mjs --ids=attraction_sculpture_sails` and derive the
runtime levels with `node packages/tooling/scripts/generate-landmark-lods.mjs --ids=attraction_sculpture_sails`.
The generator refuses to overwrite a master whose hash differs from its source manifest.

## Remaining limitations

The canvas and stays hold one fixed wind pose. A generic type study, not a measured replica. Collision is the importer’s convex hull of the whole model.
