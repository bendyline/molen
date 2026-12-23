# 2018 Dodge Challenger

![Molen preview](preview.png)

R/T coupe; coupe. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 5.027 × 1.923 × 1.46 m, excluding mirrors and rear spare; wheelbase 2.946 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Dimensions, wheels and options are editable in models/recipe.json; the lines of the body, its lamps and openings, and the cabin's furniture are drawn in packages/entities/scripts/road/cars/dodge-challenger-2018.mjs.

[Reference context](https://www.media.stellantis.com/uploads/me/ME/2018/Dodge/Technical-sheet/1806_Dodge_Challenger.pdf) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=dodge-challenger-2018. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=dodge-challenger-2018. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Dodge Challenger R-T (Cruisin' At The Boardwalk 2018)](https://commons.wikimedia.org/wiki/File:Dodge_Challenger_R-T_(Cruisin%27_At_The_Boardwalk_2018).jpg) — Bull-Doser, Public domain (front three-quarter)
- [2015 Dodge Challenger R T (27926721175)](https://commons.wikimedia.org/wiki/File:2015_Dodge_Challenger_R_T_(27926721175).jpg) — Greg Gjerdingen, CC BY 2.0 (front three-quarter)
- [2019 Dodge Challenger RT in White Knuckle, Rear Left, 04-21-2022](https://commons.wikimedia.org/wiki/File:2019_Dodge_Challenger_RT_in_White_Knuckle,_Rear_Left,_04-21-2022.jpg) — Elise240SX, CC BY-SA 4.0 (rear three-quarter)
- [2016 DodgeChallenger (Texas Dealer special edition) Hellcat side 01](https://commons.wikimedia.org/wiki/File:2016_DodgeChallenger_(Texas_Dealer_special_edition)_Hellcat_side_01.jpg) — Death Writer, CC BY-SA 4.0 (profile)
- [2015 Dodge Challenger SRT 392 interior-drivers position](https://commons.wikimedia.org/wiki/File:2015_Dodge_Challenger_SRT_392_interior-drivers_position.jpg) — McChizzle, Public domain (dashboard)

## Coachwork (2026-12-22)

`packages/entities/scripts/road/cars/dodge-challenger-2018.mjs` draws the square-shouldered body, the hood lip shading a sunken black band with four round lamps, the window line kicking up over the rear hips, the thick rear pillars and lamps right across the tail. The fuel door is on the left, as in the photos. The tail lamps are plain red blocks with a dark centre bar, not the maker's lit outline, and the hood scoop is a simplified raised box.
