# Miniature park railway

![Lit Molen preview](preview.png)

Twin rails on timber sleepers pass a cream-and-green booking office and white-edged platform, dive under a grassy bank through keyed stone arches, then pass a water tank and the turnout to a red timber engine shed. A semaphore and open white crossing gates mark the station approach.

## Identity and scale

A reusable **miniature-railway** for hosts that build their own places, not a named landmark and not
placed by any map rule. The 7¼-inch-style track has 0.184 m between inner rail faces and a 0.16 m rail-head height. The platform is 10 × 2.5 m plus two 1.35 m ramps. Its edge stands 0.55 m from the front track centreline. Up is +Y and the front faces +Z. Y=0 is the grass surface at the centre of the oval. The station entrance faces +Z, and the booking office foundation reaches Y=-0.4 m.
Envelope 42.92 × 5.25 × 29.97 m (X × Y × Z, footing included); bounds -22.97, -0.40, -14.26 to 19.95, 4.85, 15.71.

## Placing it

The runtime asset is `molen.worldgen.structure.attraction_miniature_railway`, registered in the default style pack, so a host places it
as a catalogued structure, streamed with its detail levels from the override's own `minLevel`
(tile level 11 by default); it needs no minimum tile level of its own:

```ts
view.overrides.set({
  id: 'park',
  area: { center: [longitude, latitude], size: [50, 40], heading },
  surface: 'grass',
  models: [
    {
      id: 'miniature_railway',
      asset: 'molen.worldgen.structure.attraction_miniature_railway',
      position: [0, 0],
      ground: { footprint: [45.83, 31.32], fit: 'max' },
    },
  ],
});
```

`ground` stands it on the highest of nine ground samples over its footprint; the 0.4 m
footing below the origin then fills the low side, so ground falling up to about 0.4 m across
the footprint is covered. Steeper sites need leveled ground or a lower `fit`. Place at unit scale. The host train follows the oval centred at (X,Z)=(0,0), with 22 m straights from X=-11 to +11 at Z=±8.5 and radius 8.5 m semicircles centred at (-11,0) and (+11,0). Rail tops are at Y=0.16 m. The station serves the +Z straight.

## Source and materials

Original deterministic geometry from `packages/worldgen/scripts/attraction-miniature-railway-model.mjs` and the shared
helpers in `attraction-structure-kit.mjs`; no downloaded mesh, photograph or texture. Shared
material graphs (gravel, metal_painted, wood_plain, stone_ashlar) carry the
surfaces with metric repeat UVs and vertex tints from the palette in `spec.json`.
11,798 source triangles, 26,672 vertices, 5 materials, 1,105,092 bytes. Source SHA-256: `sha256:aaa3311adea558c878aacdd522c836da27747230c2cc739897a24ba61dd41c44`.

Regenerate with `node packages/worldgen/scripts/generate-attraction-structures.mjs --ids=attraction_miniature_railway`
(`--check` verifies the committed outputs), then import with
`node packages/worldgen/scripts/import-structure-models.mjs --ids=attraction_miniature_railway` and derive the
runtime levels with `node packages/tooling/scripts/generate-landmark-lods.mjs --ids=attraction_miniature_railway`.
The generator refuses to overwrite a master whose hash differs from its source manifest.

## Remaining limitations

Static lineside infrastructure for the host-operated train. The 1.4 m wide tunnel provides 1.6 m of clearance above rail level for seated riders. Pedestrians use the level crossing and platform ramps. A generic type study, not a measured replica. Collision is the importer’s convex hull of the whole model.
