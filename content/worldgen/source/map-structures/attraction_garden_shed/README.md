# Community garden tool shed

![Lit Molen preview](preview.png)

Cream edging picks out the sage matchboards, blue ledged door and four-pane sash. A potting bench with seedlings runs down the left side, and the low rear eave feeds a ribbed green rain barrel.

## Identity and scale

A reusable **garden-shed** for hosts that build their own places, not a named landmark and not
placed by any map rule. A 3.0 by 2.2 m shed on a 3.4 by 2.6 m slab, with eaves falling from 2.45 to 2.05 m. The potting bench is 1.8 m long and 0.9 m high. Up is +Y and the front faces +Z. The slab center is at ground level in XZ. Its footing reaches Y=-0.30 m and its top is at 0.15 m. The door faces +Z.
Envelope 4.1 × 2.83 × 3.79 m (X × Y × Z, footing included); bounds -2.24, -0.30, -1.95 to 1.86, 2.53, 1.84.

## Placing it

The runtime asset is `molen.worldgen.structure.attraction_garden_shed`, registered in the default style pack, so a host places it
as a catalogued structure, streamed with its detail levels from the override's own `minLevel`
(tile level 11 by default); it needs no minimum tile level of its own:

```ts
view.overrides.set({
  id: 'park',
  area: { center: [longitude, latitude], size: [8, 6], heading },
  surface: 'grass',
  models: [
    {
      id: 'garden_shed',
      asset: 'molen.worldgen.structure.attraction_garden_shed',
      position: [0, 0],
      ground: { footprint: [4.38, 3.81], fit: 'max' },
    },
  ],
});
```

`ground` stands it on the highest of nine ground samples over its footprint; the 0.3 m
footing below the origin then fills the low side, so ground falling up to about 0.3 m across
the footprint is covered. Steeper sites need leveled ground or a lower `fit`. Place at the back of the 18 by 14 m garden, door toward the beds. Leave working space along the left of the bench and a path to the rear tap.

## Source and materials

Original deterministic geometry from `packages/worldgen/scripts/attraction-garden-shed-model.mjs` and the shared
helpers in `attraction-structure-kit.mjs`; no downloaded mesh, photograph or texture. Shared
material graphs (wood_vertical, concrete_plain, wood_plain, membrane) carry the
surfaces with metric repeat UVs and vertex tints from the palette in `spec.json`.
3,420 source triangles, 7,894 vertices, 5 materials, 328,512 bytes. Source SHA-256: `sha256:1a3f656a59527320946b40c4c766d0be7e35a6f2c101861668423eccecd8ef42`.

Regenerate with `node packages/worldgen/scripts/generate-attraction-structures.mjs --ids=attraction_garden_shed`
(`--check` verifies the committed outputs), then import with
`node packages/worldgen/scripts/import-structure-models.mjs --ids=attraction_garden_shed` and derive the
runtime levels with `node packages/tooling/scripts/generate-landmark-lods.mjs --ids=attraction_garden_shed`.
The generator refuses to overwrite a master whose hash differs from its source manifest.

## Remaining limitations

Static exterior with a closed door, opaque tinted panes and a sealed rain barrel. A generic type study, not a measured replica. Collision is the importer’s convex hull of the whole model.
