# Bendy Box Truck

![Molen preview](preview.png)

Original brief: add diverse cars, motorcycles, bicycles, boats, cargo ships and ferries to Molen.

Editable recipe: models/recipe.json. Shared engine authoring capability: packages/entities/scripts/box-truck-geometry.mjs (cab from road-vehicle-geometry.mjs). Regenerate in the engine repository with `node packages/entities/scripts/generate-fleet.mjs --ids=box-truck`. The recipe owns all concrete values; no sibling bundle supplies data.

Dimensions: 6.8 m long × 2.3 m wide × 3.25 m nominal height. +Y up, +Z forward; tires contact Y=0. Bright polygonal medium-fi style, flat PBR colors, no image textures or image-generation prompts. Static pieces merge by material; wheel groups preserve named spin pivots. Convex collision is derived by the importer. Geometry is a stylized generic design, not a licensed make.

Uses the existing driving solver.

## Coachwork (2026-12-22)

The cab is a cutaway van: `packages/entities/scripts/road/cutaway-cab.mjs` (shared with the Class C coach, which stands on the same kind of chassis) through `packages/entities/scripts/road/cars/box-truck.mjs`. It draws a squared hood over fender tops, square lamps beside a wide egg-crate grille, a chrome bumper with a black step pad and a rear cab wall shaped to the cab. The cabin has truck seats and an upright dash of its own.

Photo references (visual research for the type; no pixels are used, and no maker's emblem, lettering or graphics are drawn):

- [1989 Ford Econoline E-350 Commercial Cutaway box truck, front left, 07-14-2023](https://commons.wikimedia.org/wiki/File:1989_Ford_Econoline_E-350_Commercial_Cutaway_box_truck,_front_left,_07-14-2023.jpg) — MercurySable99, CC BY-SA 4.0
- [2002 E-350 Box Truck](https://commons.wikimedia.org/wiki/File:2002_E-350_Box_Truck.jpg) — Mchoiriis, CC BY-SA 3.0
- [Ford Econoline cutaway - bus - Glaval Primetime](https://commons.wikimedia.org/wiki/File:Ford_Econoline_cutaway_-_bus_-_Glaval_Primetime.jpg) — Winnebaggo, CC BY 4.0
- [Ford Econoline Cutaway](https://commons.wikimedia.org/wiki/File:Ford_Econoline_Cutaway.JPG) — Bull-Doser at English Wikipedia, Public domain
- [Ford E-Series Or Econoline Cutaway](https://commons.wikimedia.org/wiki/File:Ford_E-Series_Or_Econoline_Cutaway.jpg) — Bull-Doser, Public domain
