# Harbour Links mini golf

![Lit Molen preview](preview.png)

Nine yellow swallowtails mark timber-edged carpet lanes around a striped harbour light, a granite tunnel, a humpback pond bridge and a white mill with four open lattice sails. The ninth green returns to the scalloped awning of the club hut.

## Identity and scale

A reusable **mini-golf** for hosts that build their own places, not a named landmark and not
placed by any map rule. Nine 5–9 m putting holes have 1.0–1.36 m clear carpet widths, 0.10 m kerbs and 0.9 m flagsticks. The mill stands about 5 m tall, the lighthouse 3.5 m, and the club hut occupies 3 × 2.5 m. Up is +Y and the front faces +Z. The centre of the 30 × 22 m pad is at ground level. Its footing reaches Y=-0.30 m and its paving reaches Y=0.08 m. Visitors approach the club counter from +Z.
Envelope 30 × 5.38 × 22 m (X × Y × Z, footing included); bounds -15.00, -0.30, -11.00 to 15.00, 5.08, 11.00.

## Placing it

The runtime asset is `molen.worldgen.structure.attraction_mini_golf`, registered in the default style pack, so a host places it
as a catalogued structure, streamed with its detail levels from the override's own `minLevel`
(tile level 11 by default); it needs no minimum tile level of its own:

```ts
view.overrides.set({
  id: 'park',
  area: { center: [longitude, latitude], size: [34, 26], heading },
  surface: 'paved',
  models: [
    {
      id: 'mini_golf',
      asset: 'molen.worldgen.structure.attraction_mini_golf',
      position: [0, 0],
      ground: { footprint: [29.9, 21.9], fit: 'max' },
    },
  ],
});
```

`ground` stands it on the highest of nine ground samples over its footprint; the 0.3 m
footing below the origin then fills the low side, so ground falling up to about 0.4 m across
the footprint is covered. Steeper sites need leveled ground or a lower `fit`. Place at metre scale with a 2 m apron on each side. Both pond surfaces sit below the paving and above level ground, so the standard ground fit keeps them visible. The host supplies players.

## Source and materials

Original deterministic geometry from `packages/worldgen/scripts/attraction-mini-golf-model.mjs` and the shared
helpers in `attraction-structure-kit.mjs`; no downloaded mesh, photograph or texture. Shared
material graphs (concrete_plain, stone_drywall, wood_plain) carry the
surfaces with metric repeat UVs and vertex tints from the palette in `spec.json`.
9,786 source triangles, 24,572 vertices, 5 materials, 1,005,180 bytes. Source SHA-256: `sha256:b362582d6cc60726a81f85fa66a6a4605d9fb6c340531c9e0a4fa4560c9f379e`.

Regenerate with `node packages/worldgen/scripts/generate-attraction-structures.mjs --ids=attraction_mini_golf`
(`--check` verifies the committed outputs), then import with
`node packages/worldgen/scripts/import-structure-models.mjs --ids=attraction_mini_golf` and derive the
runtime levels with `node packages/tooling/scripts/generate-landmark-lods.mjs --ids=attraction_mini_golf`.
The generator refuses to overwrite a master whose hash differs from its source manifest.

## Remaining limitations

Static course furniture. The cup discs mark ball targets and the raised sill carries the bridge between the two recessed pond lobes. A generic type study, not a measured replica. Collision is the importer’s convex hull of the whole model.
