# Bendy Pickup

![Molen preview](preview.png)

Portable source bundle for `molen.entities.vehicle.pickup`. Its definition contains the complete resolved vehicle physics, seats, camera/visual bindings, initial state, and behavior-script attachment; it has no dependency on a separate concrete vehicle preset.

- Editable recipe: `models/recipe.json` (shared builder: `packages/entities/scripts/road-vehicle-geometry.mjs`)
- Entity definition: `entity.types.json`
- Behavior: `scripts/interactions.ts`
- Imported output: `assets/molen/entities/vehicle/pickup/asset.json`

`node packages/entities/scripts/generate-fleet.mjs --ids=pickup` builds the road-vehicle recipe into
`models/detailed.glb` (the recipe's declared `output`), which is the imported runtime source. Its
proportions follow a compact crew-cab pickup with a short bed (reference: Ford Maverick, 2022). The
original boxy `models/source.glb` is kept only as the archived legacy master; nothing builds from it.

## Likeness pass (2026-12-07)

No photo references: an original house design; real compact crew-cab pickups were used only for proportion sanity.
