# 2019 Jaguar I-PACE

![Molen preview](preview.png)

SE battery electric; suv. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.682 × 1.895 × 1.565 m, excluding mirrors and rear spare; wheelbase 2.99 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Proportions and features are editable in models/recipe.json; the body and cabin shapes are in packages/entities/scripts/road/cars/jaguar-i-pace-2019.mjs.

[Reference context](https://media.jlr.com/corporate/en-us/news/2018/03/2019-jaguar-i-pace) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=jaguar-i-pace-2019. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=jaguar-i-pace-2019. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2018 Jaguar I-Pace EV400 AWD Front](https://commons.wikimedia.org/wiki/File:2018_Jaguar_I-Pace_EV400_AWD_Front.jpg) — Vauxford, CC BY-SA 4.0 (front three-quarter)
- [2018 Jaguar I-Pace EV400 AWD Side](https://commons.wikimedia.org/wiki/File:2018_Jaguar_I-Pace_EV400_AWD_Side.jpg) — Vauxford, CC BY-SA 4.0 (side profile)
- [2019 Jaguar I-Pace in Caesium Blue](https://commons.wikimedia.org/wiki/File:2019_Jaguar_I-Pace_in_Caesium_Blue.jpg) — TimBray, CC BY-SA 4.0 (front three-quarter, colour)
- [Jaguar I-Pace CRI 03 2022 4879](https://commons.wikimedia.org/wiki/File:Jaguar_I-Pace_CRI_03_2022_4879.jpg) — Mariordo (Mario Roberto Durán Ortiz), CC BY-SA 4.0 (rear three-quarter, wrapped car)
- [2018 Jaguar I-Pace EV400 AWD (Pre-production) Interior](https://commons.wikimedia.org/wiki/File:2018_Jaguar_I-Pace_EV400_AWD_(Pre-production)_Interior.jpg) — Vauxford, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

`packages/entities/scripts/road/cars/jaguar-i-pace-2019.mjs` draws the body this car is known for: a short hood under a cab set far forward, one long roof arc running to a high cut-off tail, an arched window that ends in a rounded tip, an air slot across the hood, upright breather slots at the corners of the nose and a dark blade along the sill. The cabin has its own wave-shaped dash with two stacked screens and a bridge console. The mouth is a plain rounded mesh opening, the lamps are plain bars and blocks, and the pop-out door handles are drawn as flush outlines. Section shapes were matched by eye to the photos listed above, not measured.
