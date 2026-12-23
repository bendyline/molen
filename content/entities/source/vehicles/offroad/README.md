# Bendy Offroad

![Molen preview](preview.png)

Original brief: add diverse cars, motorcycles, bicycles, boats, cargo ships and ferries to Molen.

Editable recipe: models/recipe.json. Shared engine authoring capability: packages/entities/scripts/road-vehicle-geometry.mjs. Regenerate in the engine repository with `node packages/entities/scripts/generate-fleet.mjs --ids=offroad`. The recipe owns the dimensions, colours and fittings, and `packages/entities/scripts/road/cars/offroad.mjs` the body's lines and the cabin's forms; no sibling bundle supplies data.

Dimensions: 4.3 m long × 1.94 m wide × 1.9 m nominal height. +Y up, +Z forward; tires contact Y=0. Bright polygonal medium-fi style, flat PBR colors, no image textures or image-generation prompts. Static pieces merge by material; wheel groups preserve named spin pivots. Convex collision is derived by the importer. Geometry is a stylized generic design, not a licensed make.

Uses the existing driving solver.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:Jeep Wrangler Sahara Seite.JPG](https://commons.wikimedia.org/wiki/File:Jeep_Wrangler_Sahara_Seite.JPG) — KarleHorn, CC BY-SA 4.0 (proportion exemplar only (class sanity, no styling taken))

## Coachwork (2026-12-22)

The house trail car has a design of its own: a chamfered box with a belt that kicks up behind the rear doors, a leaning painted pillar with three slashes under the kick, twin hood ribs, and paired round lamps each side of three plain bars in a six-sided black visor. The only marks are the house brand's plain ring on the nose and BENDY on the tailgate. No styling comes from a photograph; the one above only served to check the proportions of the class.
