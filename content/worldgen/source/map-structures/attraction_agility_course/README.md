# Dog club agility course

![Lit Molen preview](preview.png)

A royal-blue ribbed tunnel turns onto a slatted blue and yellow A-frame. A trestle dog walk, twelve weave poles, three winged bar jumps, a suspended striped tyre and a pause table complete the grass circuit.

## Identity and scale

A reusable **dog-agility** for hosts that build their own places, not a named landmark and not
placed by any map rule. Club equipment at full scale, with 2.7 m A-frame panels, three 3.6 m dog-walk planks, a 5 m tunnel, 0.6 m pole spacing and 0.5 m jump bars. Up is +Y and the front faces +Z. The origin is at grass height near the center of the loop. The weave lane faces the +Z frontage and the ramp toes bed 0.032 m into the turf.
Envelope 18.77 × 1.73 × 12.52 m (X × Y × Z, footing included); bounds -9.50, -0.03, -6.10 to 9.27, 1.70, 6.42.

## Placing it

The runtime asset is `molen.worldgen.structure.attraction_agility_course`, registered in the default style pack, so a host places it
as a catalogued structure, streamed with its detail levels from the override's own `minLevel`
(tile level 11 by default); it needs no minimum tile level of its own:

```ts
view.overrides.set({
  id: 'park',
  area: { center: [longitude, latitude], size: [26, 20], heading },
  surface: 'grass',
  models: [
    {
      id: 'agility_course',
      asset: 'molen.worldgen.structure.attraction_agility_course',
      position: [0, 0],
      ground: { footprint: [18.91, 12.74], fit: 'max' },
    },
  ],
});
```

`ground` stands it on the highest of nine ground samples over its footprint; the 0.0 m
footing below the origin then fills the low side, so ground falling up to about 0.5 m across
the footprint is covered. Steeper sites need leveled ground or a lower `fit`. Place at scale 1 on level grass. The host lays the fence, benches and trees around the equipment, leaving both ends of each obstacle open.

## Source and materials

Original deterministic geometry from `packages/worldgen/scripts/attraction-agility-course-model.mjs` and the shared
helpers in `attraction-structure-kit.mjs`; no downloaded mesh, photograph or texture. Shared
material graphs (metal_painted) carry the
surfaces with metric repeat UVs and vertex tints from the palette in `spec.json`.
6,956 source triangles, 14,200 vertices, 4 materials, 597,284 bytes. Source SHA-256: `sha256:0fb4fe06f9cf2b94bb568b5aec7e66c680050a23b4867a1d3fed85088cb9fd56`.

Regenerate with `node packages/worldgen/scripts/generate-attraction-structures.mjs --ids=attraction_agility_course`
(`--check` verifies the committed outputs), then import with
`node packages/worldgen/scripts/import-structure-models.mjs --ids=attraction_agility_course` and derive the
runtime levels with `node packages/tooling/scripts/generate-landmark-lods.mjs --ids=attraction_agility_course`.
The generator refuses to overwrite a master whose hash differs from its source manifest.

## Remaining limitations

Static equipment. Dogs, handlers and course logic belong to the host scene. A generic type study, not a measured replica. Collision is the importer’s convex hull of the whole model.
