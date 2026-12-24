# 2018 Alfa Romeo Giulia

![Molen preview](preview.png)

Ti sedan; sedan. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.639 × 1.86 × 1.438 m, excluding mirrors and rear spare; wheelbase 2.82 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Published size, paint and options are in models/recipe.json; the shape is in the car's own module (see Coachwork).

[Reference context](https://www.media.stellantis.com/em-en/alfa-romeo/press/alfa-romeo-giulia-named-motor-trend-s-2018-car-of-the-year) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=alfa-romeo-giulia-2018. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=alfa-romeo-giulia-2018. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2017-2020 Alfa Romeo Giulia Super.jpg](https://commons.wikimedia.org/wiki/File:2017-2020_Alfa_Romeo_Giulia_Super.jpg) — TTTNIS, CC0 (front three-quarter)
- [File:2022-2023 Alfa Romeo Giulia Veloce rear.jpg](https://commons.wikimedia.org/wiki/File:2022-2023_Alfa_Romeo_Giulia_Veloce_rear.jpg) — TTTNIS, CC0 (rear three-quarter)
- [File:Alfa Romeo Giulia 075130.jpg](https://commons.wikimedia.org/wiki/File:Alfa_Romeo_Giulia_075130.jpg) — Trop86, CC0 (side profile)
- [File:Alfa Romeo Giulia 2.2 Multijet (2018) (53548012097).jpg](https://commons.wikimedia.org/wiki/File:Alfa_Romeo_Giulia_2.2_Multijet_%282018%29_%2853548012097%29.jpg) — Charles from Port Chester, New York, CC BY 2.0 (side / front three-quarter)
- [File:2020 ALFA ROMEO GIULIA INTERIOR IN BRUNEI.jpg](https://commons.wikimedia.org/wiki/File:2020_ALFA_ROMEO_GIULIA_INTERIOR_IN_BRUNEI.jpg) — AIMHO'S REBELLION 8490s, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/alfa-romeo-giulia-2018.mjs`: a long hood, a cabin set well back, a window line that rises to a soft point, a short deck with a lifted lip, five-hole wheels and wide low intakes. The cabin has two deep hooded dials, tan seats and a low screen turned to the driver. The tall centre opening is a narrow trapezoid with a flat foot rather than the maker's shield, and the lamps are plain projectors over one light line. Section shapes and the rear valance are estimated.
