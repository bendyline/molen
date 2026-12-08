# 2015 Chrysler 300

![Molen preview](preview.png)

300C sedan; sedan. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 5.044 × 1.902 × 1.483 m, excluding mirrors and rear spare; wheelbase 3.052 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Model-specific proportions and features are editable in models/recipe.json.

[Reference context](https://www.chrysler.com/assets/pdf/brochures/2015_chrysler_300_reveal.pdf) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=chrysler-300-2015. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=chrysler-300-2015. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2015 Chrysler 300 front 4.8.18.jpg](https://commons.wikimedia.org/wiki/File:2015_Chrysler_300_front_4.8.18.jpg) — Kevauto, CC BY-SA 4.0 (front three-quarter)
- [File:2015 Chrysler 300 rear 4.8.18.jpg](https://commons.wikimedia.org/wiki/File:2015_Chrysler_300_rear_4.8.18.jpg) — Kevauto, CC BY-SA 4.0 (rear three-quarter)
- [File:CHRYSLER 300C (LD) China.jpg](https://commons.wikimedia.org/wiki/File:CHRYSLER_300C_%28LD%29_China.jpg) — Dinkun Chen, CC BY-SA 4.0 (side profile (2011-2014 body, same side))
- [File:Chrysler 300C Luxury interior.jpg](https://commons.wikimedia.org/wiki/File:Chrysler_300C_Luxury_interior.jpg) — TTTNIS, Public domain (dashboard)
