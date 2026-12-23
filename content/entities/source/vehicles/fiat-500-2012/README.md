# 2012 Fiat 500

![Molen preview](preview.png)

Lounge hatchback; city. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 3.546 × 1.627 × 1.519 m, excluding mirrors and rear spare; wheelbase 2.3 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Model-specific proportions and features are editable in models/recipe.json.

[Reference context](https://www.media.stellantis.com/em-en/fiat/press/2012-fiat-500-shines-during-the-2011-american-music-awards) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=fiat-500-2012. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=fiat-500-2012. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2011 FIAT 500 Lounge (5466041567).jpg](https://commons.wikimedia.org/wiki/File:2011_FIAT_500_Lounge_%285466041567%29.jpg) — Michael Gil from Calgary, AB, Canada, CC BY 2.0 (front three-quarter)
- [File:2012 FIAT 500 Sport in Giallo, rear right, 2026-06-21.jpg](https://commons.wikimedia.org/wiki/File:2012_FIAT_500_Sport_in_Giallo,_rear_right,_2026-06-21.jpg) — Elise240SX, CC BY-SA 4.0 (rear three-quarter)
- [File:2012 Fiat 500 Pop -- NHTSA test 7505 - front.jpg](https://commons.wikimedia.org/wiki/File:2012_Fiat_500_Pop_--_NHTSA_test_7505_-_front.jpg) — National Highway Traffic Safety Administration, Public domain (front three-quarter)
- [File:Fiat 500 (Side) (4361818330).jpg](https://commons.wikimedia.org/wiki/File:Fiat_500_%28Side%29_%284361818330%29.jpg) — Chad Kainz from Monterey, CA, USA, CC BY 2.0 (side)
- [File:2012 Fiat 500 Interior (6879416809).jpg](https://commons.wikimedia.org/wiki/File:2012_Fiat_500_Interior_%286879416809%29.jpg) — qJake, CC BY-SA 2.0 (dashboard)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/fiat-500-2012.mjs`: a short domed hood over an upright rounded nose, a shoulder ledge running level round the car, a D-shaped side window and a near-upright tail. The tail lamps are an upright red frame round a small body-colour panel. The bright bars on the nose stand either side of a blank ring in place of the badge. The curve of the nose and roof is drawn in flat facets, so it is less round than on the car.
