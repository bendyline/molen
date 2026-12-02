# Loop

![Lit Molen preview](preview.png)

A glossy red ribbon rises from a dark disk, turns edge-on at one shoulder and rolls its broad face over the crown in a single half-twist.

## Identity and scale

A reusable **sculpture** for hosts that build their own places, not a named landmark and not
placed by any map rule. The loop is about 4.2 m tall and 3.2 m across, formed from a 0.70 m wide, 0.05 m thick band. The 1.2 m steel plate stands 0.04 m above a 1.6 m concrete pad with 0.08 m of exposed height. Up is +Y and the front faces +Z. Y=0 is the center of the round pad at garden grade. The footing reaches -0.4 m and the crown leans toward the +Z approach.
Envelope 3.28 × 4.57 × 2.14 m (X × Y × Z, footing included); bounds -1.53, -0.40, -0.79 to 1.75, 4.17, 1.35.

## Placing it

The runtime asset is `molen.worldgen.structure.attraction_sculpture_ribbon`, registered in the default style pack, so a host places it
as a catalogued structure, streamed with its detail levels from the override's own `minLevel`
(tile level 11 by default); it needs no minimum tile level of its own:

```ts
view.overrides.set({
  id: 'park',
  area: { center: [longitude, latitude], size: [7, 7], heading },
  surface: 'grass',
  models: [
    {
      id: 'sculpture_ribbon',
      asset: 'molen.worldgen.structure.attraction_sculpture_ribbon',
      position: [0, 0],
      ground: { footprint: [3.41, 2.59], fit: 'max' },
    },
  ],
});
```

`ground` stands it on the highest of nine ground samples over its footprint; the 0.4 m
footing below the origin then fills the low side, so ground falling up to about 0.4 m across
the footprint is covered. Steeper sites need leveled ground or a lower `fit`. Set the pad at lawn level and leave room to circle the work. The opening faces the +Z approach.

## Source and materials

Original deterministic geometry from `packages/worldgen/scripts/attraction-sculpture-ribbon-model.mjs` and the shared
helpers in `attraction-structure-kit.mjs`; no downloaded mesh, photograph or texture. Shared
material graphs (concrete_plain) carry the
surfaces with metric repeat UVs and vertex tints from the palette in `spec.json`.
2,592 source triangles, 5,232 vertices, 2 materials, 221,360 bytes. Source SHA-256: `sha256:273b3a01bee25affea3618e0f5699461e9663813a1aa7ba0597e3a13091d29e9`.

Regenerate with `node packages/worldgen/scripts/generate-attraction-structures.mjs --ids=attraction_sculpture_ribbon`
(`--check` verifies the committed outputs), then import with
`node packages/worldgen/scripts/import-structure-models.mjs --ids=attraction_sculpture_ribbon` and derive the
runtime levels with `node packages/tooling/scripts/generate-landmark-lods.mjs --ids=attraction_sculpture_ribbon`.
The generator refuses to overwrite a master whose hash differs from its source manifest.

## Remaining limitations

Static garden sculpture. The weld is represented by the band entering the plate. A generic type study, not a measured replica. Collision is the importer’s convex hull of the whole model.
