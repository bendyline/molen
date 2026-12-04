# Tipping pail splash pad

![Lit Molen preview](preview.png)

Twelve jets rise from a brightly banded rubber disc around a shallow puddle. Twin blue spray hoops, a spotted mushroom shower and a yellow tipping pail each cast a different shape of water.

## Identity and scale

A reusable **splash-pad** for hosts that build their own places, not a named landmark and not
placed by any map rule. A 15 m pad surrounds a 4 m puddle. A 3.9 m ramp run rises 1.55 m to the deck of a 4.2 m frame. Each spray hoop spans 3 m and the mushroom cap spans 2 m. Up is +Y and the front faces +Z. Y=0 is the center of the disc at surrounding grade. The footing reaches -0.30 m and the ramp opens toward +Z.
Envelope 15 × 5.72 × 15 m (X × Y × Z, footing included); bounds -7.50, -0.30, -7.50 to 7.50, 5.42, 7.50.

## Placing it

The runtime asset is `molen.worldgen.structure.attraction_splash_pad`, registered in the default style pack, so a host places it
as a catalogued structure, streamed with its detail levels from the override's own `minLevel`
(tile level 11 by default); it needs no minimum tile level of its own:

```ts
view.overrides.set({
  id: 'park',
  area: { center: [longitude, latitude], size: [20, 20], heading },
  surface: 'grass',
  models: [
    {
      id: 'splash_pad',
      asset: 'molen.worldgen.structure.attraction_splash_pad',
      position: [0, 0],
      ground: { footprint: [14.9, 14.9], fit: 'max' },
    },
  ],
});
```

`ground` stands it on the highest of nine ground samples over its footprint; the 0.3 m
footing below the origin then fills the low side, so ground falling up to about 0.4 m across
the footprint is covered. Steeper sites need leveled ground or a lower `fit`. Center on level ground with 2.5 m of grass around the pad. Preserve the shallow depression beneath the central puddle.

## Source and materials

Original deterministic geometry from `packages/worldgen/scripts/attraction-splash-pad-model.mjs` and the shared
helpers in `attraction-structure-kit.mjs`; no downloaded mesh, photograph or texture. Shared
material graphs (metal_painted) carry the
surfaces with metric repeat UVs and vertex tints from the palette in `spec.json`.
6,846 source triangles, 17,014 vertices, 4 materials, 697,268 bytes. Source SHA-256: `sha256:2d5dc376279ae2e15f3309d20216e32997c0a4c536b772f30f41a8a53370cf5f`.

Regenerate with `node packages/worldgen/scripts/generate-attraction-structures.mjs --ids=attraction_splash_pad`
(`--check` verifies the committed outputs), then import with
`node packages/worldgen/scripts/import-structure-models.mjs --ids=attraction_splash_pad` and derive the
runtime levels with `node packages/tooling/scripts/generate-landmark-lods.mjs --ids=attraction_splash_pad`.
The generator refuses to overwrite a master whose hash differs from its source manifest.

## Remaining limitations

Static water and pail. Benches, shade trees and visitors belong to the host. A generic type study, not a measured replica. Collision is the importer’s convex hull of the whole model.
