# Bendy Sports Coupe

![Molen preview](preview.png)

Original brief: add diverse cars, motorcycles, bicycles, boats, cargo ships and ferries to Molen.

Editable recipe: models/recipe.json. Shared engine authoring capability: packages/entities/scripts/road-vehicle-geometry.mjs. Regenerate in the engine repository with `node packages/entities/scripts/generate-fleet.mjs --ids=sports-coupe`. The recipe owns the dimensions, wheels and options; the lines of the body, its lamps and openings, and the cabin's furniture are drawn in packages/entities/scripts/road/cars/sports-coupe.mjs. No sibling bundle supplies data.

Dimensions: 4.35 m long × 1.86 m wide × 1.23 m nominal height. +Y up, +Z forward; tires contact Y=0. Bright polygonal medium-fi style, flat PBR colors, no image textures or image-generation prompts. Static pieces merge by material; wheel groups preserve named spin pivots. Convex collision is derived by the importer. Geometry is a stylized generic design, not a licensed make.

Uses the existing driving solver.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Subaru BRZ 2.0i Sport – Seitenansicht, 26. September 2012, Wuppertal](https://commons.wikimedia.org/wiki/File:Subaru_BRZ_2.0i_Sport_%E2%80%93_Seitenansicht,_26._September_2012,_Wuppertal.jpg) — M 93, CC BY-SA 3.0 de (profile; proportion sanity only)

## Coachwork (2026-12-22)

`packages/entities/scripts/road/cars/sports-coupe.mjs` gives this house car a design of its own: a channelled hood running down to a dark recessed brow with two light blades at each corner, an air outlet behind the front wheel picked up again ahead of the rear one, a black roof in one arc and a full-width red bar in a recess under the lid. It follows no production car, and no maker's grille, lamp pattern or badge is quoted. The cabin has a waved dash, a squared wheel and brown and grey trim.
