# Neighbourhood skate park

![Lit Molen preview](preview.png)

A pale poured-concrete plaza with a full-width mini-ramp line at the back, a yellow-striped funbox in the middle and a low grind rail at the entrance. Narrow planted kerbs frame the quarter pipe and granite ledge.

## Identity and scale

A reusable **skate-park** for hosts that build their own places, not a named landmark and not
placed by any map rule. 30 by 22 m slab at Y=0.15 m. The 12 m wide mini ramp rises 1.5 m from its 3 m flat. The quarter pipe rises 1.2 m, both street banks rise 1 m, and the front rail stands 0.4 m high. Up is +Y and the front faces +Z. The slab is centred on Y=0 grade and extends down to -0.3 m. Walk in from +Z across its feathered front edge.
Envelope 30 × 2 × 22 m (X × Y × Z, footing included); bounds -15.00, -0.30, -11.00 to 15.00, 1.70, 11.00.

## Placing it

The runtime asset is `molen.worldgen.structure.attraction_skate_park`, registered in the default style pack, so a host places it
as a catalogued structure, streamed with its detail levels from the override's own `minLevel`
(tile level 11 by default); it needs no minimum tile level of its own:

```ts
view.overrides.set({
  id: 'park',
  area: { center: [longitude, latitude], size: [34, 26], heading },
  surface: 'plaza',
  models: [
    {
      id: 'skate_park',
      asset: 'molen.worldgen.structure.attraction_skate_park',
      position: [0, 0],
      ground: { footprint: [29.9, 21.9], fit: 'max' },
    },
  ],
});
```

`ground` stands it on the highest of nine ground samples over its footprint; the 0.3 m
footing below the origin then fills the low side, so ground falling up to about 0.3 m across
the footprint is covered. Steeper sites need leveled ground or a lower `fit`. Keep the front apron at grade for roll-in access. The mini ramp has a separate access bank at the left end of each deck.

## Source and materials

Original deterministic geometry from `packages/worldgen/scripts/attraction-skate-park-model.mjs` and the shared
helpers in `attraction-structure-kit.mjs`; no downloaded mesh, photograph or texture. Shared
material graphs (concrete_plain, metal_stainless, stone_granite) carry the
surfaces with metric repeat UVs and vertex tints from the palette in `spec.json`.
4,508 source triangles, 9,146 vertices, 4 materials, 386,148 bytes. Source SHA-256: `sha256:3aad69c8663c882fa73d12121ce8a7ddb8cbdc91411f61fd892aa424d7741a13`.

Regenerate with `node packages/worldgen/scripts/generate-attraction-structures.mjs --ids=attraction_skate_park`
(`--check` verifies the committed outputs), then import with
`node packages/worldgen/scripts/import-structure-models.mjs --ids=attraction_skate_park` and derive the
runtime levels with `node packages/tooling/scripts/generate-landmark-lods.mjs --ids=attraction_skate_park`.
The generator refuses to overwrite a master whose hash differs from its source manifest.

## Remaining limitations

Static castings and hardware. Skaters and their motion belong to the host scene. A generic type study, not a measured replica. Collision is the importer’s convex hull of the whole model.
