# 2020 Lincoln Continental

![Molen preview](preview.png)

Reserve sedan; sedan. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 5.116 × 1.913 × 1.487 m, excluding mirrors and rear spare; wheelbase 2.994 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Published size, paint and options are in models/recipe.json; the shape is in the car's own module (see Coachwork).

[Reference context](https://media.lincoln.com/content/dam/lincolnmedia/lna/us/product/2017/continental/17CON_TechSpecs_R04.pdf) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=lincoln-continental-2020. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=lincoln-continental-2020. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2020 Lincoln Continental Reserve Luxury Package in Infinite Black, Front Left, 05-18-2023.jpg](https://commons.wikimedia.org/wiki/File:2020_Lincoln_Continental_Reserve_Luxury_Package_in_Infinite_Black,_Front_Left,_05-18-2023.jpg) — Elise240SX, CC BY-SA 4.0 (front three-quarter)
- [File:2018 Lincoln Continental Reserve, Rear Right, 05-18-2020.jpg](https://commons.wikimedia.org/wiki/File:2018_Lincoln_Continental_Reserve,_Rear_Right,_05-18-2020.jpg) — SsmIntrigue, CC BY-SA 4.0 (rear three-quarter)
- [File:Lincoln Continental X 02 China 2017-03-23.jpg](https://commons.wikimedia.org/wiki/File:Lincoln_Continental_X_02_China_2017-03-23.jpg) — Navigator84, CC BY-SA 4.0 (side profile)
- [File:2017 Lincoln Continental interior.jpg](https://commons.wikimedia.org/wiki/File:2017_Lincoln_Continental_interior.jpg) — Regushee, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/lincoln-continental-2020.mjs`: a tall upright nose, long level body sides, a roof that falls gently to a low tail, a bright spear from the front arch into the door, and door handles that sit on the window's lower frame. The cabin has two bright-ringed dials, a tall bright-framed centre stack and wood-tone bands. The grille is a plain soft-cornered box filled with studs, not the maker's repeated star, and the tail lamps are plain wedges round a clear centre. Section shapes, the sill strip and the lower mouth are estimated.
