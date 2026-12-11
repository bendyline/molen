# Bendy Taxi

![Molen preview](preview.png)

Original brief: add diverse cars, motorcycles, bicycles, boats, cargo ships and ferries to Molen.

Editable recipe: models/recipe.json. Shared engine authoring capability: packages/entities/scripts/road-vehicle-geometry.mjs. Regenerate in the engine repository with `node packages/entities/scripts/generate-fleet.mjs --ids=taxi`. The recipe owns all concrete values; no sibling bundle supplies data.

Dimensions: 4.75 m long × 1.86 m wide × 1.5 m nominal height. +Y up, +Z forward; tires contact Y=0. Bright polygonal medium-fi style, flat PBR colors, no image textures or image-generation prompts. Static pieces merge by material; wheel groups preserve named spin pivots. Convex collision is derived by the importer. Geometry is a stylized generic design, not a licensed make.

Uses the existing driving solver.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [NYC Taxi Toyota Camry (53792343471)](https://commons.wikimedia.org/wiki/File:NYC_Taxi_Toyota_Camry_(53792343471).jpg) — Jason Lawrence, CC BY 2.0 (class proportions only; no face or badge copied)
