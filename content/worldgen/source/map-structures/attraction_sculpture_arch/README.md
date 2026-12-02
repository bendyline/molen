# Threshold

![Lit Molen preview](preview.png)

Two deep-rust plates rise from low pale footings and curl over the lawn. Their lighter tips frame a narrow slit of sky above a walk-through opening.

## Identity and scale

A reusable **sculpture** for hosts that build their own places, not a named landmark and not
placed by any map rule. Each plate is 1.4 m wide and 0.05 m thick. Foot centers are 4.2 m apart, and the cut ends stop 0.35 m apart at a crown height of 4.8 m. Up is +Y and the front faces +Z. Y=0 is the lawn midway between the two footings, which reach Y=-0.4 m. The title plaque faces +Z.
Envelope 2.48 × 5.2 × 4.8 m (X × Y × Z, footing included); bounds -1.00, -0.40, -2.40 to 1.48, 4.80, 2.40.

## Placing it

The runtime asset is `molen.worldgen.structure.attraction_sculpture_arch`, registered in the default style pack, so a host places it
as a catalogued structure, streamed with its detail levels from the override's own `minLevel`
(tile level 11 by default); it needs no minimum tile level of its own:

```ts
view.overrides.set({
  id: 'park',
  area: { center: [longitude, latitude], size: [8, 8], heading },
  surface: 'grass',
  models: [
    {
      id: 'sculpture_arch',
      asset: 'molen.worldgen.structure.attraction_sculpture_arch',
      position: [0, 0],
      ground: { footprint: [2.86, 4.7], fit: 'max' },
    },
  ],
});
```

`ground` stands it on the highest of nine ground samples over its footprint; the 0.4 m
footing below the origin then fills the low side, so ground falling up to about 0.4 m across
the footprint is covered. Steeper sites need leveled ground or a lower `fit`. Align the garden walking path along X through the opening at Z=0. The two footings flank the path.

## Source and materials

Original deterministic geometry from `packages/worldgen/scripts/attraction-sculpture-arch-model.mjs` and the shared
helpers in `attraction-structure-kit.mjs`; no downloaded mesh, photograph or texture. Shared
material graphs (concrete_plain) carry the
surfaces with metric repeat UVs and vertex tints from the palette in `spec.json`.
1,266 source triangles, 2,696 vertices, 3 materials, 114,492 bytes. Source SHA-256: `sha256:0057389d0e83a406ea74e95e0b98fd4f2101d1094d99bd78ab1efccb9839379a`.

Regenerate with `node packages/worldgen/scripts/generate-attraction-structures.mjs --ids=attraction_sculpture_arch`
(`--check` verifies the committed outputs), then import with
`node packages/worldgen/scripts/import-structure-models.mjs --ids=attraction_sculpture_arch` and derive the
runtime levels with `node packages/tooling/scripts/generate-landmark-lods.mjs --ids=attraction_sculpture_arch`.
The generator refuses to overwrite a master whose hash differs from its source manifest.

## Remaining limitations

Static sculpture. The host supplies the lawn and path through the opening. A generic type study, not a measured replica. Collision is the importer’s convex hull of the whole model.
