# Open-air park amphitheater

![Lit Molen preview](preview.png)

Seven white flutes arch over a timber stage and its suspended lighting truss. A paved half-circle opens onto seven tiers of grass seating divided by three stone aisles.

## Identity and scale

A reusable **amphitheater** for hosts that build their own places, not a named landmark and not
placed by any map rule. The 14 × 8 m stage stands 1.1 m high. The orchestra is 10 m across, each 1 m lawn terrace rises 0.4 m, and the 2 m upper walk returns to grade on two 6.8 m runs. Up is +Y and the front faces +Z. The origin is at grade near the middle of the footprint. Footings reach Y=-0.55 m and the stage opens toward the gate at +Z.
Envelope 39.4 × 9.95 × 31.32 m (X × Y × Z, footing included); bounds -19.70, -0.55, -15.62 to 19.70, 9.40, 15.70.

## Placing it

The runtime asset is `molen.worldgen.structure.attraction_amphitheater`, registered in the default style pack, so a host places it
as a catalogued structure, streamed with its detail levels from the override's own `minLevel`
(tile level 11 by default); it needs no minimum tile level of its own:

```ts
view.overrides.set({
  id: 'park',
  area: { center: [longitude, latitude], size: [44, 36], heading },
  surface: 'grass',
  models: [
    {
      id: 'amphitheater',
      asset: 'molen.worldgen.structure.attraction_amphitheater',
      position: [0, 0],
      ground: { footprint: [39.3, 31.3], fit: 'max' },
    },
  ],
});
```

`ground` stands it on the highest of nine ground samples over its footprint; the 0.6 m
footing below the origin then fills the low side, so ground falling up to about 0.6 m across
the footprint is covered. Steeper sites need leveled ground or a lower `fit`. Place at metre scale with the gate on +Z. Keep both sides clear for access to the upper concourse. The performance deck is centred at [0, 1.1, -9.5].

## Source and materials

Original deterministic geometry from `packages/worldgen/scripts/attraction-amphitheater-model.mjs` and the shared
helpers in `attraction-structure-kit.mjs`; no downloaded mesh, photograph or texture. Shared
material graphs (stone_ashlar, wood_plain, concrete_plain) carry the
surfaces with metric repeat UVs and vertex tints from the palette in `spec.json`.
7,322 source triangles, 20,850 vertices, 5 materials, 841,732 bytes. Source SHA-256: `sha256:88c23fa166e0a12eec9837470d5a39bf8127e3603fdbf7a350e4685031a0a2d5`.

Regenerate with `node packages/worldgen/scripts/generate-attraction-structures.mjs --ids=attraction_amphitheater`
(`--check` verifies the committed outputs), then import with
`node packages/worldgen/scripts/import-structure-models.mjs --ids=attraction_amphitheater` and derive the
runtime levels with `node packages/tooling/scripts/generate-landmark-lods.mjs --ids=attraction_amphitheater`.
The generator refuses to overwrite a master whose hash differs from its source manifest.

## Remaining limitations

Static architecture and fixtures. The host supplies performers, audience and show cues. A generic type study, not a measured replica. Collision is the importer’s convex hull of the whole model.
