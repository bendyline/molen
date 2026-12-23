# 2006 Scion xB

![Molen preview](preview.png)

First generation five-door; hatchback. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 3.945 × 1.69 × 1.64 m, excluding mirrors and rear spare; wheelbase 2.5 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Model-specific proportions and features are editable in models/recipe.json.

[Reference context](https://pressroom.toyota.com/scion-fact-sheet/) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=scion-xb-2006. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=scion-xb-2006. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2004 Scion xB in Camouflage, front left, 09-20-2025.jpg](https://commons.wikimedia.org/wiki/File:2004_Scion_xB_in_Camouflage,_front_left,_09-20-2025.jpg) — Cutlass, CC0 (front three-quarter)
- [File:2004 Scion xB in Camouflage, rear left, 09-20-2025.jpg](https://commons.wikimedia.org/wiki/File:2004_Scion_xB_in_Camouflage,_rear_left,_09-20-2025.jpg) — Cutlass, CC0 (rear three-quarter)
- [File:XB.jpg](https://commons.wikimedia.org/wiki/File:XB.jpg) — Accord14, CC BY-SA 4.0 (side profile)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/scion-xb-2006.mjs`: slab sides under a level window line, a nearly flat roof ending square, and a blunt nose with lamps and bars in one shallow band above the bumper shelf. The bumper's two slots, the tall lamps on the rear corners and the wheel covers are drawn as plain shapes, and the badge is a blank ring. The cabin puts its one round gauge pod at the middle of the dash. The paint is an approximation of the grey-green car in the photos, and the cabin is a simplified reading of the layout, as none of the photos below shows it.
