# Bendy Station Wagon

![Molen preview](preview.png)

Original brief: add diverse cars, motorcycles, bicycles, boats, cargo ships and ferries to Molen.

Editable recipe: models/recipe.json. Shared engine authoring capability: packages/entities/scripts/road-vehicle-geometry.mjs. Regenerate in the engine repository with `node packages/entities/scripts/generate-fleet.mjs --ids=station-wagon`. The recipe owns the dimensions, colors and options, and the car's coachwork module its body lines, trim and cabin; no sibling bundle supplies data.

Dimensions: 4.8 m long × 1.86 m wide × 1.5 m nominal height. +Y up, +Z forward; tires contact Y=0. Bright polygonal medium-fi style, flat PBR colors, no image textures or image-generation prompts. Static pieces merge by material; wheel groups preserve named spin pivots. Convex collision is derived by the importer. Geometry is a stylized generic design, not a licensed make.

Uses the existing driving solver.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model; proportions only, not imitated):
- [VW Passat GTE Variant (side)](https://commons.wikimedia.org/wiki/File:VW_Passat_GTE_Variant_(side).jpg) — Fiver, der Hellseher, CC BY-SA 4.0 (side profile, mid-size wagon proportion exemplar)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/station-wagon.mjs`: a level hood, an upright nose crossed by one light bar, a long roof, and a bright sill line that turns up a leaning rear pillar. The tail repeats the nose, with a red bar between two corner lamps. It is a design of its own; the reference photo sets only the class proportions. The cabin has a shelf dash, a low instrument panel and tan seats, all invented for this car.
