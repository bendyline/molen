# Bendy Van

![Molen preview](preview.png)

Portable source bundle for `molen.entities.vehicle.van`. Its definition contains the complete resolved vehicle physics, seats, camera/visual bindings, initial state, and behavior-script attachment; it has no dependency on a separate concrete vehicle preset.

- Editable recipe: `models/recipe.json` (shared builder: `packages/entities/scripts/road-vehicle-geometry.mjs`)
- Entity definition: `entity.types.json`
- Behavior: `scripts/interactions.ts`
- Imported output: `assets/molen/entities/vehicle/van/asset.json`

`node packages/entities/scripts/generate-fleet.mjs --ids=van` builds the road-vehicle recipe into
`models/detailed.glb` (the recipe's declared `output`), which is the imported runtime source. Its
proportions follow a short-wheelbase passenger van (reference: Volkswagen Transporter T6 Multivan).
The original boxy `models/source.glb` is kept only as the archived legacy master; nothing builds from it.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Moscow, VW T6 Multivan two-tone, Sept 2025 02](https://commons.wikimedia.org/wiki/File:Moscow,_VW_T6_Multivan_two-tone,_Sept_2025_02.jpg) — Retired electrician, CC0 (profile; proportions and ergonomics only, no styling taken)
