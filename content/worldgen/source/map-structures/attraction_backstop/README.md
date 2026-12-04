# Community diamond backstop and stands

![Lit Molen preview](preview.png)

A curved galvanized diamond-mesh screen rises above three kick boards behind the catcher. Green-roofed dugouts face the field on both foul lines, with timber benches inside and three bright rows of bleachers behind each roof.

## Identity and scale

A reusable **ballpark** for hosts that build their own places, not a named landmark and not
placed by any map rule. The backstop spans 150 degrees on a 9 m radius centered 0.5 m toward center field, with posts at 2.93 m intervals and a 4.5 m crown. Each 8 by 2.2 m dugout begins 6 m up its baseline, with its front edge 5 m into foul territory. Each 6 m stand rises in three 0.35 m tiers. Up is +Y and the front faces +Z. Home plate at Y=0. The field opens toward +Z and the backstop post footings reach Y=-0.5 m.
Envelope 34.51 × 5 × 15 m (X × Y × Z, footing included); bounds -17.25, -0.50, -8.55 to 17.25, 4.50, 6.45.

## Placing it

The runtime asset is `molen.worldgen.structure.attraction_backstop`, registered in the default style pack, so a host places it
as a catalogued structure, streamed with its detail levels from the override's own `minLevel`
(tile level 11 by default); it needs no minimum tile level of its own:

```ts
view.overrides.set({
  id: 'park',
  area: { center: [longitude, latitude], size: [40, 24], heading },
  surface: 'grass',
  models: [
    {
      id: 'backstop',
      asset: 'molen.worldgen.structure.attraction_backstop',
      position: [0, 0],
      ground: { footprint: [34.41, 17], fit: 'max' },
    },
  ],
});
```

`ground` stands it on the highest of nine ground samples over its footprint; the 0.5 m
footing below the origin then fills the low side, so ground falling up to about 0.5 m across
the footprint is covered. Steeper sites need leveled ground or a lower `fit`. Anchor the origin at home plate. The host lays the diamond, base paths and dirt toward +Z. Keep the dugout entrances and the foot of each bleacher ramp clear.

## Source and materials

Original deterministic geometry from `packages/worldgen/scripts/attraction-backstop-model.mjs` and the shared
helpers in `attraction-structure-kit.mjs`; no downloaded mesh, photograph or texture. Shared
material graphs (metal_painted, wood_plain, concrete_plain) carry the
surfaces with metric repeat UVs and vertex tints from the palette in `spec.json`.
6,644 source triangles, 14,712 vertices, 5 materials, 612,536 bytes. Source SHA-256: `sha256:32c39ec24be4f1004d3b255fe7c7cbeb43048b389e50581131df0fa3154d9852`.

Regenerate with `node packages/worldgen/scripts/generate-attraction-structures.mjs --ids=attraction_backstop`
(`--check` verifies the committed outputs), then import with
`node packages/worldgen/scripts/import-structure-models.mjs --ids=attraction_backstop` and derive the
runtime levels with `node packages/tooling/scripts/generate-landmark-lods.mjs --ids=attraction_backstop`.
The generator refuses to overwrite a master whose hash differs from its source manifest.

## Remaining limitations

Static field furniture. The host supplies the playing surface, bases and markings. A generic type study, not a measured replica. Collision is the importer’s convex hull of the whole model.
