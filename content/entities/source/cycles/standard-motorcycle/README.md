# Bendy Motorcycle

![Molen preview](preview.png)

Original brief: add diverse cars, motorcycles, bicycles, boats, cargo ships and ferries to Molen.

Editable recipe: models/recipe.json. Shared engine authoring capability: packages/entities/scripts/fleet-geometry.mjs. Regenerate in the engine repository with `node packages/entities/scripts/generate-fleet.mjs --ids=standard-motorcycle`. The recipe owns all concrete values; no sibling bundle supplies data.

Dimensions: 2.15 m long × 0.8 m wide × 1.2 m nominal height. +Y up, +Z forward; tires contact Y=0. Bright polygonal medium-fi style, flat PBR colors, no image textures or image-generation prompts. Static pieces merge by material; wheel groups preserve named spin pivots. Convex collision is derived by the importer. Geometry is a stylized generic design, not a licensed make.

Rideable through `installVehicles` and the shared mount/drive/exit API. The driver seat anchors the pelvis; model-space grips and footrests drive the procedural rider pose. The front wheel and handlebars steer, both wheels spin, and bicycle cranks turn only under forward power. Self-balancing handling leans inward in turns and stands upright at rest; falls, wheelies and stunt physics are not simulated.

Inspect the mounted rider in `content/entities/scenes/cycles.scene.json` with `--setup content/entities/scenes/cycles.setup.mjs`. Source/runtime hashes are recorded in `source.json` and the imported `asset.json`; four model views are in `shots/`.

## Shape (2026-12-22)

Cups on the rear dampers hold the springs, and a bracket on the fender carries the tail lamp and the bar between the rear indicators. 12,748 triangles, 26 draws.

Photo references (visual research only; no pixels are used in the model):

- [File:Moscow car show 2026-08-01 Triumph Bonneville T120 01.jpg](https://commons.wikimedia.org/wiki/File:Moscow_car_show_2026-08-01_Triumph_Bonneville_T120_01.jpg) — Retired electrician, CC0 (engine and tank, side)
- [File:Triumph Bonneville T140V 1973.jpg](https://commons.wikimedia.org/wiki/File:Triumph_Bonneville_T140V_1973.jpg) — Calreyn88, CC BY 4.0 (front three-quarter)
