# Victorian park bandstand

![Lit Molen preview](preview.png)

Octagonal Victorian park bandstand: red-brick plinth with a pale stone coping and a front flight of steps between brick cheeks, eight slender cream cast-iron columns with bell capitals, arched spandrels pierced with roundels, a dark green balustrade on seven sides, a boarded ceiling with dagger-boarded eaves, a bell-cast slate roof with lead hip rolls, a louvred lantern and a gilded finial.

## Identity and scale

A reusable **bandstand** for hosts that build their own places, not a named landmark and not
placed by any map rule. Authored type values for a mid-sized municipal bandstand: deck 1.1 m above ground and 8.4 m across the plinth flats, eaves at 4.2–4.4 m, 9.1 m across the eaves flats and 9.9 m across their corners, finial tip near 8.05 m. Up is +Y and the front faces +Z. Ground attachment plane Y=0 at the center of the octagon; the stone footing reaches Y=-0.8 m so the plinth stays seated on gentle slopes. Steps face +Z.
Envelope 9.12 × 8.85 × 10.48 m (X × Y × Z, footing included); bounds -4.56, -0.80, -4.56 to 4.56, 8.05, 5.92.

## Placing it

The runtime asset is `molen.worldgen.structure.attraction_bandstand`, registered in the default style pack, so a host places it
as a catalogued structure, streamed with its detail levels from the override's own `minLevel`
(tile level 11 by default); it needs no minimum tile level of its own:

```ts
view.overrides.set({
  id: 'park',
  area: { center: [longitude, latitude], size: [24, 24], heading },
  surface: 'grass',
  models: [
    {
      id: 'bandstand',
      asset: 'molen.worldgen.structure.attraction_bandstand',
      position: [0, 0],
      ground: { footprint: [9.02, 11.73], fit: 'max' },
    },
  ],
});
```

`ground` stands it on the highest of nine ground samples over its footprint; the 0.8 m
footing below the origin then fills the low side, so ground falling up to about 0.7 m across
the footprint is covered. Steeper sites need leveled ground or a lower `fit`. Its footprint is 9.1 m across the flats (9.9 m across the eaves corners) and 10.5 m deep with the steps, which reach 5.9 m in front of the origin; leave 6–8 m of open ground around it, so an override rectangle of 20–30 m suits it. Place it at scale 1 (it is authored at true size); scaling a bandstand much past 1.2 makes the balusters and steps read as wrong. The model is a static mesh with no interior navigation: a walker stands on the importer’s convex hull, not on the deck.

## Source and materials

Original deterministic geometry from `packages/worldgen/scripts/attraction-bandstand-model.mjs` and the shared
helpers in `attraction-structure-kit.mjs`; no downloaded mesh, photograph or texture. Shared
material graphs (stone_granite, brick, wood_plain, metal_painted, slate) carry the
surfaces with metric repeat UVs and vertex tints from the palette in `spec.json`.
4,604 source triangles, 10,680 vertices, 5 materials, 443,100 bytes. Source SHA-256: `sha256:8d331ee3e907868b660bc8999aabfa0b6f4dc5aeb67971cdfb5731f39ce2a418`.

Regenerate with `node packages/worldgen/scripts/generate-attraction-structures.mjs --ids=attraction_bandstand`
(`--check` verifies the committed outputs), then import with
`node packages/worldgen/scripts/import-structure-models.mjs --ids=attraction_bandstand` and derive the
runtime levels with `node packages/tooling/scripts/generate-landmark-lods.mjs --ids=attraction_bandstand`.
The generator refuses to overwrite a master whose hash differs from its source manifest.

## Remaining limitations

Exterior type study only: no music stand, lighting, seating or walkable deck collision; the balustrade is square bars rather than a cast pattern. A generic type study, not a measured replica. Collision is the importer’s convex hull of the whole model.
