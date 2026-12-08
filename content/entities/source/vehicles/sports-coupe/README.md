# Bendy Sports Coupe

![Molen preview](preview.png)

Original brief: add diverse cars, motorcycles, bicycles, boats, cargo ships and ferries to Molen.

Editable recipe: models/recipe.json. Shared engine authoring capability: packages/entities/scripts/road-vehicle-geometry.mjs. Regenerate in the engine repository with `node packages/entities/scripts/generate-fleet.mjs --ids=sports-coupe`. The recipe owns all concrete values; no sibling bundle supplies data.

Dimensions: 4.35 m long × 1.86 m wide × 1.23 m nominal height. +Y up, +Z forward; tires contact Y=0. Bright polygonal medium-fi style, flat PBR colors, no image textures or image-generation prompts. Static pieces merge by material; wheel groups preserve named spin pivots. Convex collision is derived by the importer. Geometry is a stylized generic design, not a licensed make.

Uses the existing driving solver.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Subaru BRZ 2.0i Sport – Seitenansicht, 26. September 2012, Wuppertal](https://commons.wikimedia.org/wiki/File:Subaru_BRZ_2.0i_Sport_%E2%80%93_Seitenansicht,_26._September_2012,_Wuppertal.jpg) — M 93, CC BY-SA 3.0 de (profile; proportion sanity only)
