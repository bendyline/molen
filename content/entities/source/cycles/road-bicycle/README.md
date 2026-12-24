# Bendy Road Bicycle

![Molen preview](preview.png)

Original brief: add diverse cars, motorcycles, bicycles, boats, cargo ships and ferries to Molen.

Editable recipe: models/recipe.json. Shared engine authoring capability: packages/entities/scripts/fleet-geometry.mjs. Regenerate in the engine repository with `node packages/entities/scripts/generate-fleet.mjs --ids=road-bicycle`. The recipe owns all concrete values; no sibling bundle supplies data.

Dimensions: 1.68 m long × 0.45 m wide × 1.04 m nominal height. +Y up, +Z forward; tires contact Y=0. Bright polygonal medium-fi style, flat PBR colors, no image textures or image-generation prompts. Static pieces merge by material; wheel groups preserve named spin pivots. Convex collision is derived by the importer. Geometry is a stylized generic design, not a licensed make.

Rideable through `installVehicles` and the shared mount/drive/exit API. The driver seat anchors the pelvis; model-space grips and footrests drive the procedural rider pose. The front wheel and handlebars steer, both wheels spin, and bicycle cranks turn only under forward power. Self-balancing handling leans inward in turns and stands upright at rest; falls, wheelies and stunt physics are not simulated.

Inspect the mounted rider in `content/entities/scenes/cycles.scene.json` with `--setup content/entities/scenes/cycles.setup.mjs`. Source/runtime hashes are recorded in `source.json` and the imported `asset.json`; four model views are in `shots/`.

## Shape (2026-12-22)

The chain's lower run passes round the two jockey wheels of the rear derailleur. A cable reaches the front brake from under the bar tape, the bottle has a cap and the pedals turn on spindles from the cranks. 7,432 triangles, 23 draws.

Photo references (visual research only; no pixels are used in the model):

- [File:1984 Chesini X Uno.jpg](https://commons.wikimedia.org/wiki/File:1984_Chesini_X_Uno.jpg) — Ragnar Jensen, CC BY 2.0 (side)
