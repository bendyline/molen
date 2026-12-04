# Victorian palm house

![Lit Molen preview](preview.png)

A white iron dome rises over two barrel-vaulted glass galleries on a red-brick plinth. A sunburst fanlight frames the entrance to a paved palm court with a round pool and warm bracket lanterns.

## Identity and scale

A reusable **conservatory** for hosts that build their own places, not a named landmark and not
placed by any map rule. 34 m wide and 14 m deep including the ramp. The 12 m square pavilion carries a 13 m glass dome and a finial reaching 14.96 m. Each 11 by 10 m wing springs at 4.5 m and crowns at 7 m. Up is +Y and the front faces +Z. Y=0 is lawn level under the dome axis. The footing reaches -0.55 m and the central entrance ramp faces +Z.
Envelope 34.02 × 15.51 × 14.11 m (X × Y × Z, footing included); bounds -17.01, -0.55, -6.10 to 17.01, 14.96, 8.01.

## Placing it

The runtime asset is `molen.worldgen.structure.attraction_conservatory`, registered in the default style pack, so a host places it
as a catalogued structure, streamed with its detail levels from the override's own `minLevel`
(tile level 11 by default); it needs no minimum tile level of its own:

```ts
view.overrides.set({
  id: 'park',
  area: { center: [longitude, latitude], size: [40, 28], heading },
  surface: 'grass',
  models: [
    {
      id: 'conservatory',
      asset: 'molen.worldgen.structure.attraction_conservatory',
      position: [0, 0],
      ground: { footprint: [33.92, 15.92], fit: 'max' },
    },
  ],
});
```

`ground` stands it on the highest of nine ground samples over its footprint; the 0.6 m
footing below the origin then fills the low side, so ground falling up to about 0.5 m across
the footprint is covered. Steeper sites need leveled ground or a lower `fit`. Align the formal garden walk with the center of the +Z ramp. The host supplies exterior beds.

## Source and materials

Original deterministic geometry from `packages/worldgen/scripts/attraction-conservatory-model.mjs` and the shared
helpers in `attraction-structure-kit.mjs`; no downloaded mesh, photograph or texture. Shared
material graphs (brick) carry the
surfaces with metric repeat UVs and vertex tints from the palette in `spec.json`.
11,992 source triangles, 27,660 vertices, 5 materials, 1,142,708 bytes. Source SHA-256: `sha256:b3ca50fdd74e6ed727355c4e43b63bded18a59321f5810596535e1e722c75a55`.

Regenerate with `node packages/worldgen/scripts/generate-attraction-structures.mjs --ids=attraction_conservatory`
(`--check` verifies the committed outputs), then import with
`node packages/worldgen/scripts/import-structure-models.mjs --ids=attraction_conservatory` and derive the
runtime levels with `node packages/tooling/scripts/generate-landmark-lods.mjs --ids=attraction_conservatory`.
The generator refuses to overwrite a master whose hash differs from its source manifest.

## Remaining limitations

Static planting and still water. The open doorway provides continuous access to the paved galleries. A generic type study, not a measured replica. Collision is the importer’s convex hull of the whole model.
