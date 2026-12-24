# Bendy Cargo Bicycle

![Molen preview](preview.png)

Original brief: add diverse cars, motorcycles, bicycles, boats, cargo ships and ferries to Molen.

Editable recipe: models/recipe.json. Shared engine authoring capability: packages/entities/scripts/fleet-geometry.mjs. Regenerate in the engine repository with `node packages/entities/scripts/generate-fleet.mjs --ids=cargo-bicycle`. The recipe owns all concrete values; no sibling bundle supplies data.

Dimensions: 2.55 m long × 0.67 m wide × 1.22 m nominal height. +Y up, +Z forward; tires contact Y=0. Bright polygonal medium-fi style, flat PBR colors, no image textures or image-generation prompts. Static pieces merge by material; wheel groups preserve named spin pivots. Convex collision is derived by the importer. Geometry is a stylized generic design, not a licensed make.

Rideable through `installVehicles` and the shared mount/drive/exit API. The driver seat anchors the pelvis; model-space grips and footrests drive the procedural rider pose. The front wheel and handlebars steer, both wheels spin, and bicycle cranks turn only under forward power. Self-balancing handling leans inward in turns and stands upright at rest; falls, wheelies and stunt physics are not simulated.

Inspect the mounted rider in `content/entities/scenes/cycles.scene.json` with `--setup content/entities/scenes/cycles.setup.mjs`. Source/runtime hashes are recorded in `source.json` and the imported `asset.json`; four model views are in `shots/`.

## Shape (2026-12-22)

The lamp stands on the front of the box, clear of its wall. The pedals turn on spindles from the cranks, the backrest inside the box is fixed to its rear wall and a brake cable runs from the right lever into the frame. 8,168 triangles, 25 draws.
