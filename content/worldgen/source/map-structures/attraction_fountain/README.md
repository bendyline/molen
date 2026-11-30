# Tiered public fountain

![Lit Molen preview](preview.png)

Round public fountain about 10.6 m across: a dressed-stone basin wall 0.68 m high with a plain overhanging coping on a granite kerb, still blue-green water, a central carved pedestal carrying a 3.6 m lower bowl and a 2 m upper bowl, each spilling in sheets of white water (sixteen and ten) with the stone showing between them, and a small jet above the finial, about 4.1 m above the ground.

## Identity and scale

A reusable **fountain** for hosts that build their own places, not a named landmark and not
placed by any map rule. Authored type values for a town-square tiered fountain: basin 10 m across the wall, water 0.48 m above the ground, bowls 3.6 m and 2 m across at 1.9 m and 3 m, jet tip near 4.1 m. Up is +Y and the front faces +Z. Ground attachment plane Y=0 at the center of the basin; the granite footing reaches Y=-0.7 m so the basin stays seated on gentle slopes. Radially symmetric; +Z is nominal.
Envelope 10.59 × 4.81 × 10.59 m (X × Y × Z, footing included); bounds -5.29, -0.70, -5.29 to 5.29, 4.11, 5.29.

## Placing it

The runtime asset is `molen.worldgen.structure.attraction_fountain`, registered in the default style pack, so a host places it
as a catalogued structure, streamed with its detail levels from the override's own `minLevel`
(tile level 11 by default); it needs no minimum tile level of its own:

```ts
view.overrides.set({
  id: 'park',
  area: { center: [longitude, latitude], size: [22, 22], heading },
  surface: 'plaza',
  models: [
    {
      id: 'fountain',
      asset: 'molen.worldgen.structure.attraction_fountain',
      position: [0, 0],
      ground: { footprint: [10.49, 10.49], fit: 'max' },
    },
  ],
});
```

`ground` stands it on the highest of nine ground samples over its footprint; the 0.7 m
footing below the origin then fills the low side, so ground falling up to about 0.6 m across
the footprint is covered. Steeper sites need leveled ground or a lower `fit`. Its footprint is a 10.6 m circle; a paved override rectangle of 18–30 m gives it a square to stand in. Place it at scale 1 (scales of 0.7–1.3 keep it plausible, as a smaller or grander fountain). The water is an opaque, smooth local material: it does not move, splash or sound, and walkers meet the importer’s convex hull, not the basin.

## Source and materials

Original deterministic geometry from `packages/worldgen/scripts/attraction-fountain-model.mjs` and the shared
helpers in `attraction-structure-kit.mjs`; no downloaded mesh, photograph or texture. Shared
material graphs (stone_granite, stone_ashlar, stone_limestone_raw) carry the
surfaces with metric repeat UVs and vertex tints from the palette in `spec.json`.
2,896 source triangles, 5,840 vertices, 4 materials, 247,824 bytes. Source SHA-256: `sha256:bdc573fbdde26ff33bb7daab79a6b74d49753eb5ce2a651db0250624133ea7b9`.

Regenerate with `node packages/worldgen/scripts/generate-attraction-structures.mjs --ids=attraction_fountain`
(`--check` verifies the committed outputs), then import with
`node packages/worldgen/scripts/import-structure-models.mjs --ids=attraction_fountain` and derive the
runtime levels with `node packages/tooling/scripts/generate-landmark-lods.mjs --ids=attraction_fountain`.
The generator refuses to overwrite a master whose hash differs from its source manifest.

## Remaining limitations

Exterior type study only: the water is static and opaque (no animation, spray particles or transparency) and the basin has no drain, lighting or sculpture. A generic type study, not a measured replica. Collision is the importer’s convex hull of the whole model.
