# TourCo Palm Island Water Park

![Lit Molen preview](preview.png)

Three colored tube slides fan out from a gull-wing tower over a tiled catch pool. A coral changing pavilion opens onto a beach-entry lagoon, mushroom splash garden and palm-lined lazy river with two arched crossings.

## Identity and scale

A reusable **water-park** for hosts that build their own places, not a named landmark and not
placed by any map rule. 96 by 72 m grounds, 34.6 m beach-entry lagoon, 3 m lazy river around a roughly 140 m circuit, 10 by 8 m catch pool, 8 m wading pool and 30 by 8 m changing house. Launch and intermediate floors stand at 14 and 7 m. Up is +Y and the front faces +Z. The center of the paved site is at Y=0. The changing pavilion and entry face +Z. The deck is 0.30 m thick and the deepest basin soffit reaches Y=-1.85 m.
Envelope 96 × 19.55 × 72 m (X × Y × Z, footing included); bounds -48.00, -1.85, -36.00 to 48.00, 17.70, 36.00.

## Placing it

The runtime asset is `molen.worldgen.structure.attraction_water_park`, registered in the default style pack, so a host places it
as a catalogued structure, streamed with its detail levels from the override's own `minLevel`
(tile level 11 by default); it needs no minimum tile level of its own:

```ts
view.overrides.set({
  id: 'park',
  area: { center: [longitude, latitude], size: [96, 72], heading },
  surface: 'paved',
  models: [
    {
      id: 'water_park',
      asset: 'molen.worldgen.structure.attraction_water_park',
      position: [0, 0],
      ground: { footprint: [95.9, 71.9], fit: 'max' },
    },
  ],
});
```

`ground` stands it on the highest of nine ground samples over its footprint; the 1.9 m
footing below the origin then fills the low side, so ground falling up to about 0.6 m across
the footprint is covered. Steeper sites need leveled ground or a lower `fit`. Terrain cuts in local (X,Z) meters at scale 1. Leisure pool: (-11,-0.3) (-10.4,-3) (-9,-4.8) (-6.6,-5.7) (-3.6,-5.9) (0,-5) (3.4,-3.5) (6.4,-2.9) (9,-3.6) (12,-5) (15,-5.5) (17.5,-5.1) (19.4,-3.6) (21,-1.1) (22.6,1.7) (23.6,4.8) (23.6,9.8) (22.6,12.3) (21,14.4) (19.4,15.9) (17.5,16.7) (15,16) (12,14.2) (9,12.2) (6.4,11.8) (3.4,12.5) (0,13.4) (-3.6,13.3) (-6.6,12.4) (-9,10) (-10.4,7.2) (-11,4). Lazy river: remove the annulus inside (-15.5,15) (-16.734,18.494) (-18.724,21.75) (-21.308,24.546) (-24.347,26.691) (-27.71,28.04) (-31.231,28.5) (-34.698,28.04) (-37.847,26.691) (-40.399,24.546) (-42.106,21.75) (-42.814,18.494) (-42.5,15) (-40.874,7) (-40.2,-1) (-40.874,-9) (-42.5,-17) (-42.814,-20.494) (-42.106,-23.75) (-40.399,-26.546) (-37.847,-28.691) (-34.698,-30.04) (-31.231,-30.5) (-27.71,-30.04) (-24.347,-28.691) (-21.308,-26.546) (-18.724,-23.75) (-16.734,-20.494) (-15.5,-17) (-13.874,-9) (-13.2,-1) (-13.874,7) and outside (-18.5,15) (-19.464,17.718) (-21.04,20.25) (-23.107,22.425) (-25.541,24.093) (-28.212,25.142) (-30.973,25.5) (-33.648,25.142) (-36.041,24.093) (-37.957,22.425) (-39.227,20.25) (-39.749,17.718) (-39.5,15) (-37.874,7) (-37.2,-1) (-37.874,-9) (-39.5,-17) (-39.749,-19.718) (-39.227,-22.25) (-37.957,-24.425) (-36.041,-26.093) (-33.648,-27.142) (-30.973,-27.5) (-28.212,-27.142) (-25.541,-26.093) (-23.107,-24.425) (-21.04,-22.25) (-19.464,-19.718) (-18.5,-17) (-16.874,-9) (-16.2,-1) (-16.874,7). To use model groundCutout rings, divide the river into four adjoining strips, each joining eight segments of the outer and inner outlines. Retain island terrain. Splash pool: (25,-5) (35,-5) (35,3) (25,3). Kids pool: (40,16) (39.864,17.035) (39.464,18) (38.828,18.828) (38,19.464) (37.035,19.864) (36,20) (34.965,19.864) (34,19.464) (33.172,18.828) (32.536,18) (32.136,17.035) (32,16) (32.136,14.965) (32.536,14) (33.172,13.172) (34,12.536) (34.965,12.136) (36,12) (37.035,12.136) (38,12.536) (38.828,13.172) (39.464,14) (39.864,14.965). Clear terrain below the respective shells to Y=-1.86, -1.38, -1.78 and -0.78 m. Grade the host paving and island substrate just beneath the deck soffit at -0.30 m. Entrance centered at +Z.

## Source and materials

Original deterministic geometry from `packages/worldgen/scripts/attraction-water-park-model.mjs` and the shared
helpers in `attraction-structure-kit.mjs`; no downloaded mesh, photograph or texture. Shared
material graphs (concrete_plain, tile_ceramic) carry the
surfaces with metric repeat UVs and vertex tints from the palette in `spec.json`.
15,951 source triangles, 42,633 vertices, 5 materials, 1,729,240 bytes. Source SHA-256: `sha256:a1a52de7712fe8a378d9ef5611c2e46faba005581dfa15e4f3fe8c4ee4910e45`.

Regenerate with `node packages/worldgen/scripts/generate-attraction-structures.mjs --ids=attraction_water_park`
(`--check` verifies the committed outputs), then import with
`node packages/worldgen/scripts/import-structure-models.mjs --ids=attraction_water_park` and derive the
runtime levels with `node packages/tooling/scripts/generate-landmark-lods.mjs --ids=attraction_water_park`.
The generator refuses to overwrite a master whose hash differs from its source manifest.

## Remaining limitations

Static architecture and water. TourCo supplies the terrain cuts, lift behavior, riders, swimmers and deck furniture. A generic type study, not a measured replica. Collision is the importer’s convex hull of the whole model.
