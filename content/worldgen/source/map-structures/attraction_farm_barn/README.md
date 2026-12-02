# Petting farm barn

![Lit Molen preview](preview.png)

Red gambrel barn with white-braced doors swung out to the yard. A hoist marks the hayloft, a rooster crowns the louvred cupola, and the two side roofs shelter straw-bedded stalls and a feed store.

## Identity and scale

A reusable **farm** for hosts that build their own places, not a named landmark and not
placed by any map rule. The main barn is 10 × 8 m with 4 m walls and a 7.5 m ridge. The 3 × 3.2 m entrance opens onto a 6 × 3 m apron, with a 3.5 m shelter to the west and a 3 × 3 m store to the east. Up is +Y and the front faces +Z. Y=0 is yard level near the middle of the full footprint. The footing reaches Y=-0.46 m and the open doorway faces +Z.
Envelope 16.93 × 10.65 × 11.39 m (X × Y × Z, footing included); bounds -8.68, -0.46, -5.74 to 8.25, 10.19, 5.65.

## Placing it

The runtime asset is `molen.worldgen.structure.attraction_farm_barn`, registered in the default style pack, so a host places it
as a catalogued structure, streamed with its detail levels from the override's own `minLevel`
(tile level 11 by default); it needs no minimum tile level of its own:

```ts
view.overrides.set({
  id: 'park',
  area: { center: [longitude, latitude], size: [18, 14], heading },
  surface: 'grass',
  models: [
    {
      id: 'farm_barn',
      asset: 'molen.worldgen.structure.attraction_farm_barn',
      position: [0, 0],
      ground: { footprint: [17.26, 11.38], fit: 'max' },
    },
  ],
});
```

`ground` stands it on the highest of nine ground samples over its footprint; the 0.5 m
footing below the origin then fills the low side, so ground falling up to about 0.4 m across
the footprint is covered. Steeper sites need leveled ground or a lower `fit`. Place at the back of the farm with the apron facing the visitor yard and access along the open west stall fronts.

## Source and materials

Original deterministic geometry from `packages/worldgen/scripts/attraction-farm-barn-model.mjs` and the shared
helpers in `attraction-structure-kit.mjs`; no downloaded mesh, photograph or texture. Shared
material graphs (concrete_plain, wood_board_batten, wood_plain, metal_standing_seam) carry the
surfaces with metric repeat UVs and vertex tints from the palette in `spec.json`.
5,488 source triangles, 12,064 vertices, 5 materials, 503,468 bytes. Source SHA-256: `sha256:02b42edff5d2ee482a850742ce9c39e53449bd18774fd2ba88f41364efeec052`.

Regenerate with `node packages/worldgen/scripts/generate-attraction-structures.mjs --ids=attraction_farm_barn`
(`--check` verifies the committed outputs), then import with
`node packages/worldgen/scripts/import-structure-models.mjs --ids=attraction_farm_barn` and derive the
runtime levels with `node packages/tooling/scripts/generate-landmark-lods.mjs --ids=attraction_farm_barn`.
The generator refuses to overwrite a master whose hash differs from its source manifest.

## Remaining limitations

Static barn with a walk-in ground floor. The loft and feed store are closed. Animals, visitors and paddock fences belong to the host. A generic type study, not a measured replica. Collision is the importer’s convex hull of the whole model.
