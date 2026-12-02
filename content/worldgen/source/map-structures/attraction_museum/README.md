# Town Museum of Navigation and the Arts

![Lit Molen preview](preview.png)

Four oxblood compass standards mark an eight-column limestone porch between arcaded wings. The level doorway frames a brass compass and a marble navigator beneath a ribbed copper dome.

## Identity and scale

A reusable **museum** for hosts that build their own places, not a named landmark and not
placed by any map rule. A 56 by 34 m civic museum on a 1.4 m podium, with a 20 m wide approach rising over 4.16 m, a 24 m square central block and an open lantern reaching 24 m above the plaza. Up is +Y and the front faces +Z. The center of the overall footprint is at plaza grade. The podium reaches Y=-0.6 m and the approach faces +Z.
Envelope 56.2 × 24.6 × 34 m (X × Y × Z, footing included); bounds -28.10, -0.60, -17.00 to 28.10, 24.00, 17.00.

## Placing it

The runtime asset is `molen.worldgen.structure.attraction_museum`, registered in the default style pack, so a host places it
as a catalogued structure, streamed with its detail levels from the override's own `minLevel`
(tile level 11 by default); it needs no minimum tile level of its own:

```ts
view.overrides.set({
  id: 'park',
  area: { center: [longitude, latitude], size: [64, 44], heading },
  surface: 'plaza',
  models: [
    {
      id: 'museum',
      asset: 'molen.worldgen.structure.attraction_museum',
      position: [0, 0],
      ground: { footprint: [56.1, 33.9], fit: 'max' },
    },
  ],
});
```

`ground` stands it on the highest of nine ground samples over its footprint; the 0.6 m
footing below the origin then fills the low side, so ground falling up to about 0.8 m across
the footprint is covered. Steeper sites need leveled ground or a lower `fit`. Point the portico down the approach axis. Keep the foot of the ramp at plaza grade and the central route clear from the gate.

## Source and materials

Original deterministic geometry from `packages/worldgen/scripts/attraction-museum-model.mjs` and the shared
helpers in `attraction-structure-kit.mjs`; no downloaded mesh, photograph or texture. Shared
material graphs (stone_limestone_raw, metal_copper, fabric_canvas) carry the
surfaces with metric repeat UVs and vertex tints from the palette in `spec.json`.
14,668 source triangles, 32,624 vertices, 5 materials, 1,353,652 bytes. Source SHA-256: `sha256:155f6eac9c8686b76aa18de8a4ce1ea14072bfaf6644d9ee288c07b75b9e2f91`.

Regenerate with `node packages/worldgen/scripts/generate-attraction-structures.mjs --ids=attraction_museum`
(`--check` verifies the committed outputs), then import with
`node packages/worldgen/scripts/import-structure-models.mjs --ids=attraction_museum` and derive the
runtime levels with `node packages/tooling/scripts/generate-landmark-lods.mjs --ids=attraction_museum`.
The generator refuses to overwrite a master whose hash differs from its source manifest.

## Remaining limitations

Visitors enter the central collection hall. The side wings and bronze side doors are closed, and the exhibits are static. A generic type study, not a measured replica. Collision is the importer’s convex hull of the whole model.
