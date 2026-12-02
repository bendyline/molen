# Municipal open-air lido

![Lit Molen preview](preview.png)

Red and white floats divide the blue race tank into six lanes. A smaller teaching pool, a springboard, a high white guard chair and a clock over the changing-house entrance complete the lido.

## Identity and scale

A reusable **swimming-pool** for hosts that build their own places, not a named landmark and not
placed by any map rule. 50 × 34 m enclosure. The 25 × 12.5 m racing basin has 1.2 to 2.0 m of water depth and the 8 × 6 m learner basin has 0.6 m. Both waterlines are 0.15 m below deck. The changing house measures 24 × 5 m with a 3.2 m roof edge. Up is +Y and the front faces +Z. Y=0 is the deck at the center of the site. The front gate faces +Z. The slab is 0.30 m thick and the shell below the deep end reaches Y=-2.36 m.
Envelope 50 × 6.03 × 34 m (X × Y × Z, footing included); bounds -25.00, -2.36, -17.00 to 25.00, 3.67, 17.00.

## Placing it

The runtime asset is `molen.worldgen.structure.attraction_swimming_pool`, registered in the default style pack, so a host places it
as a catalogued structure, streamed with its detail levels from the override's own `minLevel`
(tile level 11 by default); it needs no minimum tile level of its own:

```ts
view.overrides.set({
  id: 'park',
  area: { center: [longitude, latitude], size: [50, 34], heading },
  surface: 'paved',
  models: [
    {
      id: 'swimming_pool',
      asset: 'molen.worldgen.structure.attraction_swimming_pool',
      position: [0, 0],
      ground: { footprint: [49.9, 33.9], fit: 'max' },
    },
  ],
});
```

`ground` stands it on the highest of nine ground samples over its footprint; the 2.4 m
footing below the origin then fills the low side, so ground falling up to about 0.4 m across
the footprint is covered. Steeper sites need leveled ground or a lower `fit`. At scale 1 cut the terrain at the two inside rectangles in model coordinates. Main pool spans X [-18, 7], Z [-4.75, 7.75]. Learner pool spans X [11, 19], Z [-2, 4]. Keep the paved ground beneath the deck surface and leave the central +Z gateway clear.

## Source and materials

Original deterministic geometry from `packages/worldgen/scripts/attraction-swimming-pool-model.mjs` and the shared
helpers in `attraction-structure-kit.mjs`; no downloaded mesh, photograph or texture. Shared
material graphs (concrete_plain, tile_ceramic, metal_painted, stucco) carry the
surfaces with metric repeat UVs and vertex tints from the palette in `spec.json`.
8,698 source triangles, 18,426 vertices, 5 materials, 770,976 bytes. Source SHA-256: `sha256:8046346e0628f63dc476e4cf26017ac9c137135cbfd508e4db7a08ccd43e456f`.

Regenerate with `node packages/worldgen/scripts/generate-attraction-structures.mjs --ids=attraction_swimming_pool`
(`--check` verifies the committed outputs), then import with
`node packages/worldgen/scripts/import-structure-models.mjs --ids=attraction_swimming_pool` and derive the
runtime levels with `node packages/tooling/scripts/generate-landmark-lods.mjs --ids=attraction_swimming_pool`.
The generator refuses to overwrite a master whose hash differs from its source manifest.

## Remaining limitations

Static water, equipment and changing-room doors. TourCo supplies the swimmers, loungers and umbrellas. A generic type study, not a measured replica. Collision is the importer’s convex hull of the whole model.
