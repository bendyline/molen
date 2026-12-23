# 2013 Acura TL

![Molen preview](preview.png)

3.5 Technology sedan; sedan. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.928 × 1.88 × 1.453 m, excluding mirrors and rear spare; wheelbase 2.775 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Published size, paint and options are in models/recipe.json; the shape is in the car's own module (see Coachwork).

[Reference context](https://acuranews.com/en-US/releases/release-22adbecae4fe4f06b57b2fa679c78e23-2013-acura-tl-press-kit) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=acura-tl-2013. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=acura-tl-2013. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2014 Acura TL SH-AWD, Front Left, 11-21-2021.jpg](https://commons.wikimedia.org/wiki/File:2014_Acura_TL_SH-AWD,_Front_Left,_11-21-2021.jpg) — Elise240SX, CC BY-SA 4.0 (front three-quarter)
- [File:2014 Acura TL Advance, Rear Right, 01-23-2021.jpg](https://commons.wikimedia.org/wiki/File:2014_Acura_TL_Advance,_Rear_Right,_01-23-2021.jpg) — SsmIntrigue, CC BY-SA 4.0 (rear three-quarter)
- [File:Acura TL (32212502904).jpg](https://commons.wikimedia.org/wiki/File:Acura_TL_%2832212502904%29.jpg) — Jason Lawrence from New York, CC BY 2.0 (side / shallow front three-quarter)
- [File:2012 Acura TL -- 2012 DC.JPG](https://commons.wikimedia.org/wiki/File:2012_Acura_TL_--_2012_DC.JPG) — IFCAR, Public domain (front three-quarter)
- [File:DGJ 7353 (4747323252).jpg](https://commons.wikimedia.org/wiki/File:DGJ_7353_%284747323252%29.jpg) — Dennis G. Jarvis, CC BY-SA 2.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/acura-tl-2013.mjs`: a long roof falling in one arc to a short high tail, a side window that ends in a blunt curve over the rear wheel, slim lamps swept up the wings, dark corner slots under a thin bright brow and long blade tail lamps. The cabin follows the photograph above: pale trim over a dark dash, two hooded dials and a tall centre screen. The grille is a plain shallow panel over a slatted opening with a flat foot, not the maker's beak or its outline. Section shapes, the hood's contour and the seats are estimated.
