# Bendy Compact

![Molen preview](preview.png)

Portable source bundle for `molen.entities.vehicle.compact`. Its definition contains the complete resolved vehicle physics, seats, camera/visual bindings, initial state, and behavior-script attachment; it has no dependency on a separate concrete vehicle preset.

- Editable recipe: `models/recipe.json` (shared builder: `packages/entities/scripts/road-vehicle-geometry.mjs`)
- Entity definition: `entity.types.json`
- Behavior: `scripts/interactions.ts`
- Imported output: `assets/molen/entities/vehicle/compact/asset.json`

`node packages/entities/scripts/generate-fleet.mjs --ids=compact` builds the road-vehicle recipe into
`models/detailed.glb` (the recipe's declared `output`), which is the imported runtime source. Its
overall size is that of a current B-segment five-door hatch; its shape is the house brand's own. The original
boxy `models/source.glb` is kept only as the archived legacy master; nothing builds from it.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Suzuki Swift Turbo 001](https://commons.wikimedia.org/wiki/File:Suzuki_Swift_Turbo_001.jpg) — Sardaka, CC0 (side profile; class proportions only, from the 2026-10-29 fit)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/compact.mjs`: a two-box hatch with a level clamshell hood, a straight ledge along the sides, an upright tailgate, a thick painted rear pillar and square lamps at the four corners. The design is the house brand's own and copies no real car's face. It keeps the house badge and lettering.
