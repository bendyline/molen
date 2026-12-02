# Three Cairns

![Lit Molen preview](preview.png)

Thirteen rough stones balance in three stacks on pale gravel. The tallest changes its lean halfway up, where a dark stone projects like a shelf beneath the sandstone and slate at its crown.

## Identity and scale

A reusable **sculpture** for hosts that build their own places, not a named landmark and not
placed by any map rule. The gravel bed is 5 m across including its 10 mm steel edge. Gravel stands 5 cm above grade and the steel stands 6 cm above grade. The six-, four- and three-stone stacks reach 3.2, 2.2 and 1.3 m above grade on centers 1.6 m apart. Up is +Y and the front faces +Z. Y=0 is the lawn at the center of the circle. The footing reaches Y=-0.20 m and the shortest cairn faces the +Z approach.
Envelope 5 × 3.4 × 5 m (X × Y × Z, footing included); bounds -2.50, -0.20, -2.50 to 2.50, 3.20, 2.50.

## Placing it

The runtime asset is `molen.worldgen.structure.attraction_sculpture_cairn`, registered in the default style pack, so a host places it
as a catalogued structure, streamed with its detail levels from the override's own `minLevel`
(tile level 11 by default); it needs no minimum tile level of its own:

```ts
view.overrides.set({
  id: 'park',
  area: { center: [longitude, latitude], size: [8, 8], heading },
  surface: 'grass',
  models: [
    {
      id: 'sculpture_cairn',
      asset: 'molen.worldgen.structure.attraction_sculpture_cairn',
      position: [0, 0],
      ground: { footprint: [4.9, 4.9], fit: 'max' },
    },
  ],
});
```

`ground` stands it on the highest of nine ground samples over its footprint; the 0.2 m
footing below the origin then fills the low side, so ground falling up to about 0.3 m across
the footprint is covered. Steeper sites need leveled ground or a lower `fit`. Place at meter scale on a level lawn with room to circle the work. Approach from +Z to see all three heights.

## Source and materials

Original deterministic geometry from `packages/worldgen/scripts/attraction-sculpture-cairn-model.mjs` and the shared
helpers in `attraction-structure-kit.mjs`; no downloaded mesh, photograph or texture. Shared
material graphs (gravel, metal_painted, stone_basalt_raw) carry the
surfaces with metric repeat UVs and vertex tints from the palette in `spec.json`.
1,568 source triangles, 4,560 vertices, 3 materials, 185,396 bytes. Source SHA-256: `sha256:f93a825ecddbb548e663beb971aa8dcb12c3b8c6d0b9af96f4c6d5a1cc708311`.

Regenerate with `node packages/worldgen/scripts/generate-attraction-structures.mjs --ids=attraction_sculpture_cairn`
(`--check` verifies the committed outputs), then import with
`node packages/worldgen/scripts/import-structure-models.mjs --ids=attraction_sculpture_cairn` and derive the
runtime levels with `node packages/tooling/scripts/generate-landmark-lods.mjs --ids=attraction_sculpture_cairn`.
The generator refuses to overwrite a master whose hash differs from its source manifest.

## Remaining limitations

Static sculpture with fixed stone contacts. A generic type study, not a measured replica. Collision is the importer’s convex hull of the whole model.
