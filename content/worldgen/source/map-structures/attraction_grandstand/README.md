# Community sports grandstand

![Lit Molen preview](preview.png)

Six rows of varnished timber benches rise above a pitch-side walk. Yellow-striped concrete aisles cut through the rows beneath a dark corrugated canopy with a club-green fascia and cream boarded ends.

## Identity and scale

A reusable **grandstand** for hosts that build their own places, not a named landmark and not
placed by any map rule. An 18 m terrace block with six 0.8 m treads and 0.4 m rises, 0.45 m seat height and two 1.2 m aisles. The canopy falls from 5.4 m at the rear to 4.4 m at the pitch edge. Up is +Y and the front faces +Z. Y=0 is grass level at the footprint centre. The seating faces +Z and the concrete footing reaches Y=-0.45 m.
Envelope 18.48 × 5.88 × 7.5 m (X × Y × Z, footing included); bounds -9.24, -0.45, -3.75 to 9.24, 5.43, 3.75.

## Placing it

The runtime asset is `molen.worldgen.structure.attraction_grandstand`, registered in the default style pack, so a host places it
as a catalogued structure, streamed with its detail levels from the override's own `minLevel`
(tile level 11 by default); it needs no minimum tile level of its own:

```ts
view.overrides.set({
  id: 'park',
  area: { center: [longitude, latitude], size: [24, 12], heading },
  surface: 'grass',
  models: [
    {
      id: 'grandstand',
      asset: 'molen.worldgen.structure.attraction_grandstand',
      position: [0, 0],
      ground: { footprint: [18.38, 7.4], fit: 'max' },
    },
  ],
});
```

`ground` stands it on the highest of nine ground samples over its footprint; the 0.4 m
footing below the origin then fills the low side, so ground falling up to about 0.4 m across
the footprint is covered. Steeper sites need leveled ground or a lower `fit`. Place the X axis parallel to the touchline with +Z facing play. Keep the bevel along the pitch-side walk clear for entry to either aisle.

## Source and materials

Original deterministic geometry from `packages/worldgen/scripts/attraction-grandstand-model.mjs` and the shared
helpers in `attraction-structure-kit.mjs`; no downloaded mesh, photograph or texture. Shared
material graphs (concrete_plain, wood_plain, metal_painted, wood_board_batten, metal_corrugated) carry the
surfaces with metric repeat UVs and vertex tints from the palette in `spec.json`.
5,972 source triangles, 13,108 vertices, 5 materials, 546,956 bytes. Source SHA-256: `sha256:49c41211ecaf1e885497e6f9d97cd929c36e8ddf3013f6647c878a8e441342dc`.

Regenerate with `node packages/worldgen/scripts/generate-attraction-structures.mjs --ids=attraction_grandstand`
(`--check` verifies the committed outputs), then import with
`node packages/worldgen/scripts/import-structure-models.mjs --ids=attraction_grandstand` and derive the
runtime levels with `node packages/tooling/scripts/generate-landmark-lods.mjs --ids=attraction_grandstand`.
The generator refuses to overwrite a master whose hash differs from its source manifest.

## Remaining limitations

Static bench seating. The host supplies the pitch, spectators and club signage. A generic type study, not a measured replica. Collision is the importer’s convex hull of the whole model.
