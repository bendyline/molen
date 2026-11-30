# Square park pavilion

![Lit Molen preview](preview.png)

Square park pavilion about 7.5 m across the eaves: a concrete plinth with a front step, twelve stained timber posts with knee braces under a continuous wall plate, sage boarded half walls with a cream cap rail on every bay but the open front entrance, two-plank benches inside on three sides, and a pyramidal hipped roof of green painted shingles with hip caps, a cream fascia, a boarded soffit over exposed hip rafters and a turned finial.

## Identity and scale

A reusable **pavilion** for hosts that build their own places, not a named landmark and not
placed by any map rule. Authored type values for a municipal park shelter: 6.9 m square plinth with its floor 0.32 m up, posts on a 6.1 m square, 2.7 m clear under the plate, eaves 7.5 m square at 3.2–3.4 m, apex 5.6 m and finial tip near 6.3 m. Up is +Y and the front faces +Z. Ground attachment plane Y=0 at the center of the plinth; the concrete plinth reaches Y=-0.7 m so the pavilion stays seated on gentle slopes. The open entrance and its step face +Z.
Envelope 7.57 × 6.96 × 7.67 m (X × Y × Z, footing included); bounds -3.79, -0.70, -3.79 to 3.79, 6.26, 3.88.

## Placing it

The runtime asset is `molen.worldgen.structure.attraction_pavilion`, registered in the default style pack, so a host places it
as a catalogued structure, streamed with its detail levels from the override's own `minLevel`
(tile level 11 by default); it needs no minimum tile level of its own:

```ts
view.overrides.set({
  id: 'park',
  area: { center: [longitude, latitude], size: [18, 18], heading },
  surface: 'grass',
  models: [
    {
      id: 'pavilion',
      asset: 'molen.worldgen.structure.attraction_pavilion',
      position: [0, 0],
      ground: { footprint: [7.47, 7.66], fit: 'max' },
    },
  ],
});
```

`ground` stands it on the highest of nine ground samples over its footprint; the 0.7 m
footing below the origin then fills the low side, so ground falling up to about 0.6 m across
the footprint is covered. Steeper sites need leveled ground or a lower `fit`. Its footprint is 7.6 m square at the eaves and hip caps, 7.7 m deep with the front step; an override rectangle of 14–24 m leaves room to walk round it. Place it at scale 1; 0.8–1.25 still reads as a pavilion, but the benches and the 2.7 m clearance under the plate are authored for people of ordinary size. A walker meets the importer’s convex hull of the whole pavilion and cannot sit inside it.

## Source and materials

Original deterministic geometry from `packages/worldgen/scripts/attraction-pavilion-model.mjs` and the shared
helpers in `attraction-structure-kit.mjs`; no downloaded mesh, photograph or texture. Shared
material graphs (concrete_plain, wood_plain, wood_board_batten, wood_painted_shingle) carry the
surfaces with metric repeat UVs and vertex tints from the palette in `spec.json`.
1,552 source triangles, 3,208 vertices, 4 materials, 137,068 bytes. Source SHA-256: `sha256:f0648c3a8da6a34bd4a294c2a3a8a56d6ce2a5027921512ee806170f4d95cc65`.

Regenerate with `node packages/worldgen/scripts/generate-attraction-structures.mjs --ids=attraction_pavilion`
(`--check` verifies the committed outputs), then import with
`node packages/worldgen/scripts/import-structure-models.mjs --ids=attraction_pavilion` and derive the
runtime levels with `node packages/tooling/scripts/generate-landmark-lods.mjs --ids=attraction_pavilion`.
The generator refuses to overwrite a master whose hash differs from its source manifest.

## Remaining limitations

Exterior type study only: no lighting, signage or bins, the benches are not seats an actor can use, and collision is the whole convex hull rather than posts and walls. A generic type study, not a measured replica. Collision is the importer’s convex hull of the whole model.
