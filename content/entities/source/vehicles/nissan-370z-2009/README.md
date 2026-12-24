# 2009 Nissan 370Z

![Molen preview](preview.png)

Touring coupe; coupe. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.245 × 1.845 × 1.315 m, excluding mirrors and rear spare; wheelbase 2.55 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Dimensions, wheels and options are editable in models/recipe.json; the lines of the body, its lamps and openings, and the cabin's furniture are drawn in packages/entities/scripts/road/cars/nissan-370z-2009.mjs.

[Reference context](https://usa.nissannews.com/en-US/nissan-press-kit-by-model) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=nissan-370z-2009. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=nissan-370z-2009. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Nissan 370Z](https://commons.wikimedia.org/wiki/File:Nissan_370Z.JPG) — Thomas doerfer, CC BY-SA 3.0 (front three-quarter, Pearl White)
- [Nissan 370Z (5494564740)](https://commons.wikimedia.org/wiki/File:Nissan_370Z_(5494564740).jpg) — Autoviva, CC BY 2.0 (front three-quarter)
- [Nissan 370Z Z34 Magnetic Black (8)](https://commons.wikimedia.org/wiki/File:Nissan_370Z_Z34_Magnetic_Black_(8).jpg) — Damian B Oh, CC BY-SA 4.0 (front three-quarter / side)
- [Nissan 370Z Z34 Magnetic Black (9)](https://commons.wikimedia.org/wiki/File:Nissan_370Z_Z34_Magnetic_Black_(9).jpg) — Damian B Oh, CC BY-SA 4.0 (rear)
- [Nissan 370Z side 20100718](https://commons.wikimedia.org/wiki/File:Nissan_370Z_side_20100718.jpg) — M 93, Attribution (side profile)
- [Nissan FAIRLADY Z NISMO (Z34) interior](https://commons.wikimedia.org/wiki/File:Nissan_FAIRLADY_Z_NISMO_(Z34)_interior.JPG) — Tokumeigakarinoaoshima, CC0 (dashboard)

## Coachwork (2026-12-22)

`packages/entities/scripts/road/cars/nissan-370z-2009.mjs` draws the window line that climbs in a curve to meet the falling roof, the barbed lamps front and rear, the low mouth with a blunt tooth in each lower corner, and upright bright door handles behind the window. The cabin has three gauges on top of the dash and a round cluster behind a three-spoke wheel. The profile was drawn from the three-quarter photos and the published dimensions, so it is an estimate. No side badge is drawn.
