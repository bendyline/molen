# Bendy Scooter

![Molen preview](preview.png)

Original brief: add diverse cars, motorcycles, bicycles, boats, cargo ships and ferries to Molen.

Editable recipe: models/recipe.json. Shared engine authoring capability: packages/entities/scripts/fleet-geometry.mjs. Regenerate in the engine repository with `node packages/entities/scripts/generate-fleet.mjs --ids=motor-scooter`. The recipe owns all concrete values; no sibling bundle supplies data.

Dimensions: 1.85 m long × 0.7 m wide × 1.2 m nominal height. +Y up, +Z forward; tires contact Y=0. Bright polygonal medium-fi style, flat PBR colors, no image textures or image-generation prompts. Static pieces merge by material; wheel groups preserve named spin pivots. Convex collision is derived by the importer. Geometry is a stylized generic design, not a licensed make.

Rideable through `installVehicles` and the shared mount/drive/exit API. The driver seat anchors the pelvis; model-space grips and footrests drive the procedural rider pose. The front wheel and handlebars steer, both wheels spin, and bicycle cranks turn only under forward power. Self-balancing handling leans inward in turns and stands upright at rest; falls, wheelies and stunt physics are not simulated.

Inspect the mounted rider in `content/entities/scenes/cycles.scene.json` with `--setup content/entities/scenes/cycles.setup.mjs`. Source/runtime hashes are recorded in `source.json` and the imported `asset.json`; four model views are in `shots/`.

## Shape (2026-12-22)

The floor turns up into the leg shield as a ribbed toe board, and a lidded glove box sits behind the shield over the steering column. The rear rack stands on posts from the body. 7,896 triangles, 26 draws.

Photo references (visual research only; no pixels are used in the model):

- [File:1987 Piaggio Vespa PX.jpg](https://commons.wikimedia.org/wiki/File:1987_Piaggio_Vespa_PX.jpg) — Corvettec6r, CC BY 4.0 (front three-quarter)
- [File:1981 Vespa P 150 X.jpg](https://commons.wikimedia.org/wiki/File:1981_Vespa_P_150_X.jpg) — Zooarman, CC0 (rear three-quarter)
