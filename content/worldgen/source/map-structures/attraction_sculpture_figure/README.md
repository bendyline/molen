# The Reader

![Lit Molen preview](preview.png)

A larger-than-life bronze reader leans over a splayed book, elbows resting on the thighs. A polished seat edge invites a visitor onto the empty half of the bench.

## Identity and scale

A reusable **sculpture** for hosts that build their own places, not a named landmark and not
placed by any map rule. A 2.4 × 0.5 m seat at Y=0.48 m, with a 0.95 m back, stands on a 2.8 × 1.2 m granite base rising 0.10 m. The crown reaches about 2.25 m. Up is +Y and the front faces +Z. Y=0 is the ground at the center of the granite base. The footing reaches −0.30 m and the reader faces +Z.
Envelope 2.8 × 2.56 × 1.2 m (X × Y × Z, footing included); bounds -1.40, -0.30, -0.60 to 1.40, 2.26, 0.60.

## Placing it

The runtime asset is `molen.worldgen.structure.attraction_sculpture_figure`, registered in the default style pack, so a host places it
as a catalogued structure, streamed with its detail levels from the override's own `minLevel`
(tile level 11 by default); it needs no minimum tile level of its own:

```ts
view.overrides.set({
  id: 'park',
  area: { center: [longitude, latitude], size: [7, 6], heading },
  surface: 'grass',
  models: [
    {
      id: 'sculpture_figure',
      asset: 'molen.worldgen.structure.attraction_sculpture_figure',
      position: [0, 0],
      ground: { footprint: [2.7, 1.1], fit: 'max' },
    },
  ],
});
```

`ground` stands it on the highest of nine ground samples over its footprint; the 0.3 m
footing below the origin then fills the low side, so ground falling up to about 0.3 m across
the footprint is covered. Steeper sites need leveled ground or a lower `fit`. Place at full scale with a clear approach to the seat from +Z and the open end at −X.

## Source and materials

Original deterministic geometry from `packages/worldgen/scripts/attraction-sculpture-figure-model.mjs` and the shared
helpers in `attraction-structure-kit.mjs`; no downloaded mesh, photograph or texture. Shared
material graphs (stone_granite) carry the
surfaces with metric repeat UVs and vertex tints from the palette in `spec.json`.
3,732 source triangles, 11,044 vertices, 2 materials, 444,288 bytes. Source SHA-256: `sha256:aa1a344c31b51e1c0e38979adeadbb1b2d5200d495dc05af8fe279b99223bd1e`.

Regenerate with `node packages/worldgen/scripts/generate-attraction-structures.mjs --ids=attraction_sculpture_figure`
(`--check` verifies the committed outputs), then import with
`node packages/worldgen/scripts/import-structure-models.mjs --ids=attraction_sculpture_figure` and derive the
runtime levels with `node packages/tooling/scripts/generate-landmark-lods.mjs --ids=attraction_sculpture_figure`.
The generator refuses to overwrite a master whose hash differs from its source manifest.

## Remaining limitations

Static sculpture with the pose, book and bench cast in place. A generic type study, not a measured replica. Collision is the importer’s convex hull of the whole model.
