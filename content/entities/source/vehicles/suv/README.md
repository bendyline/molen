# Bendy SUV

![Molen preview](preview.png)

Portable source bundle for `molen.entities.vehicle.suv`. Its definition contains the complete resolved vehicle physics, seats, camera/visual bindings, initial state, and behavior-script attachment; it has no dependency on a separate concrete vehicle preset.

- Editable recipe: `models/recipe.json` (shared builder: `packages/entities/scripts/road-vehicle-geometry.mjs`)
- Entity definition: `entity.types.json`
- Behavior: `scripts/interactions.ts`
- Imported output: `assets/molen/entities/vehicle/suv/asset.json`

`node packages/entities/scripts/generate-fleet.mjs --ids=suv` builds the road-vehicle recipe into
`models/detailed.glb` (the recipe's declared `output`), which is the imported runtime source. Its
proportions follow a mid-size two-row crossover SUV (reference: Ford Edge, 2019). The original boxy
`models/source.glb` is kept only as the archived legacy master; nothing builds from it.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Ford Edge (54123932818)](https://commons.wikimedia.org/wiki/File:Ford_Edge_(54123932818).jpg) — Jason Lawrence from New York, CC BY 2.0 (side profile; class proportions only)
