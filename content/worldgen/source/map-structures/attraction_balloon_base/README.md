# Tethered balloon ground station

![Lit Molen preview](preview.png)

A yellow and white landing ring surrounds a rubber deck, a navy winch and a vertical tether. A matching ticket cabin marks the ramp through the white perimeter fence.

## Identity and scale

A reusable **tethered-balloon** for hosts that build their own places, not a named landmark and not
placed by any map rule. The 14 m pad stands 0.6 m above grade, with a 6 m gondola outline and a 3 m winch. A 2 m wide ramp rises over 4.8 m. The outer fence spans about 26 m. Up is +Y and the front faces +Z. Y=0 is grade at the centre of the pad. The concrete footing reaches Y=-0.45 m. The gate and ticket window face +Z.
Envelope 25.75 × 8.84 × 25.54 m (X × Y × Z, footing included); bounds -12.87, -0.45, -13.01 to 12.87, 8.39, 12.54.

## Placing it

The runtime asset is `molen.worldgen.structure.attraction_balloon_base`, registered in the default style pack, so a host places it
as a catalogued structure, streamed with its detail levels from the override's own `minLevel`
(tile level 11 by default); it needs no minimum tile level of its own:

```ts
view.overrides.set({
  id: 'park',
  area: { center: [longitude, latitude], size: [30, 30], heading },
  surface: 'grass',
  models: [
    {
      id: 'balloon_base',
      asset: 'molen.worldgen.structure.attraction_balloon_base',
      position: [0, 0],
      ground: { footprint: [25.65, 25.91], fit: 'max' },
    },
  ],
});
```

`ground` stands it on the highest of nine ground samples over its footprint; the 0.4 m
footing below the origin then fills the low side, so ground falling up to about 0.4 m across
the footprint is covered. Steeper sites need leveled ground or a lower `fit`. Centre the ride above the winch at X=Z=0. Keep the grass approach from +Z clear.

## Source and materials

Original deterministic geometry from `packages/worldgen/scripts/attraction-balloon-base-model.mjs` and the shared
helpers in `attraction-structure-kit.mjs`; no downloaded mesh, photograph or texture. Shared
material graphs (concrete_plain, metal_painted, wood_board_batten) carry the
surfaces with metric repeat UVs and vertex tints from the palette in `spec.json`.
5,844 source triangles, 13,806 vertices, 5 materials, 570,368 bytes. Source SHA-256: `sha256:c4349ea97a1eeef7a7450a7fca62aee0af461b9c08033ea3b67a9aab254acd18`.

Regenerate with `node packages/worldgen/scripts/generate-attraction-structures.mjs --ids=attraction_balloon_base`
(`--check` verifies the committed outputs), then import with
`node packages/worldgen/scripts/import-structure-models.mjs --ids=attraction_balloon_base` and derive the
runtime levels with `node packages/tooling/scripts/generate-landmark-lods.mjs --ids=attraction_balloon_base`.
The generator refuses to overwrite a master whose hash differs from its source manifest.

## Remaining limitations

Static ground equipment. The host supplies the gondola, balloon and moving tether above the hook block. A generic type study, not a measured replica. Collision is the importer’s convex hull of the whole model.
