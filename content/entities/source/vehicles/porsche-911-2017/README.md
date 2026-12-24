# 2017 Porsche 911

![Molen preview](preview.png)

Carrera coupe, 991.2; coupe. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.499 × 1.808 × 1.294 m, excluding mirrors and rear spare; wheelbase 2.45 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Dimensions, wheels and options are editable in models/recipe.json; the lines of the body, its lamps and openings, and the cabin's furniture are drawn in packages/entities/scripts/road/cars/porsche-911-2017.mjs.

[Reference context](https://newsroom.porsche.com/dam/jcr%3A8a8a3990-34a8-4ae0-a11e-f4bb53abd5e0/2017_911_Carrera_and_Carrera_S_Technical_Specifications.pdf.PDF) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=porsche-911-2017. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=porsche-911-2017. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2019 Porsche 911 Carrera (991 II) Coupé in Agate Grey Metallic, front left](https://commons.wikimedia.org/wiki/File:2019_Porsche_911_Carrera_(991_II)_Coup%C3%A9_in_Agate_Grey_Metallic,_front_left.jpg) — Mr.choppers, CC BY-SA 3.0 (front three-quarter)
- [2019 Porsche 911 Carrera (991 II) Coupé in Agate Grey Metallic, rear left](https://commons.wikimedia.org/wiki/File:2019_Porsche_911_Carrera_(991_II)_Coup%C3%A9_in_Agate_Grey_Metallic,_rear_left.jpg) — Mr.choppers, CC BY-SA 3.0 (rear three-quarter)
- [Porsche 991 Carrera MkII (33457588735)](https://commons.wikimedia.org/wiki/File:Porsche_991_Carrera_MkII_(33457588735).jpg) — Alexandre Prévot, CC BY-SA 2.0 (rear)
- [Porsche 991 Carrera S MkII (25231303995)](https://commons.wikimedia.org/wiki/File:Porsche_991_Carrera_S_MkII_(25231303995).jpg) — Alexandre Prévot, CC BY-SA 2.0 (front three-quarter)
- [New 2012 911 (6283375604)](https://commons.wikimedia.org/wiki/File:New_2012_911_(6283375604).jpg) — Bill Abbott, CC BY-SA 2.0 (side profile)
- [2017 Porsche 911 Turbo S Cabriolet 3.8 Interior](https://commons.wikimedia.org/wiki/File:2017_Porsche_911_Turbo_S_Cabriolet_3.8_Interior.jpg) — Vauxford, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

`packages/entities/scripts/road/cars/porsche-911-2017.mjs` draws the low round nose with oval lamps lying flush in the tops of the front wings, the roofline running in one sweep to the tail, the wide rear haunches, the slim lamps and the tucked-under rear. The cabin has five overlapping round gauges, a slim three-spoke wheel and red trim. The lamps hold one plain projector each, not the maker's four-point running light, and the badge position holds a plain ring. The hood's curvature and the intake depths are estimated from the photos.
