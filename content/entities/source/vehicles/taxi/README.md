# Bendy Taxi

![Molen preview](preview.png)

Original brief: add diverse cars, motorcycles, bicycles, boats, cargo ships and ferries to Molen.

Editable recipe: models/recipe.json. Shared engine authoring capability: packages/entities/scripts/road-vehicle-geometry.mjs. Regenerate in the engine repository with `node packages/entities/scripts/generate-fleet.mjs --ids=taxi`. The recipe owns the dimensions, colors and options, and the car's coachwork module its body lines, trim and cabin; no sibling bundle supplies data.

Dimensions: 4.75 m long × 1.86 m wide × 1.5 m nominal height. +Y up, +Z forward; tires contact Y=0. Bright polygonal medium-fi style, flat PBR colors, no image textures or image-generation prompts. Static pieces merge by material; wheel groups preserve named spin pivots. Convex collision is derived by the importer. Geometry is a stylized generic design, not a licensed make.

Uses the existing driving solver.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [NYC Taxi Toyota Camry (53792343471)](https://commons.wikimedia.org/wiki/File:NYC_Taxi_Toyota_Camry_(53792343471).jpg) — Jason Lawrence, CC BY 2.0 (class proportions only; no face or badge copied)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/taxi.mjs`: tall upright glass over a low window line, a blunt nose with one dark lamp band, a square boot, upright tail lamps and black wrap-round bumpers with corner pads. The checker strip and the TAXI sign stay. It is a design of its own and shares no lines with the Bendy Sedan; the reference photo sets only the class proportions. The cabin is a plain working one: upright dash, boxed instruments and hard-wearing grey seats.
