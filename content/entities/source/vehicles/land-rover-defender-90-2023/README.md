# 2023 Land Rover Defender 90

![Molen preview](preview.png)

S short-wheelbase three-door; offroad. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.323 × 1.996 × 1.974 m, excluding mirrors and rear spare; wheelbase 2.587 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Model-specific proportions and features are editable in models/recipe.json.

[Reference context](https://media.landrover.com/) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=land-rover-defender-90-2023. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=land-rover-defender-90-2023. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2021 Land Rover Defender 90.jpg](https://commons.wikimedia.org/wiki/File:2021_Land_Rover_Defender_90.jpg) — Rutger van der Maar, CC BY 2.0 (side / rear three-quarter)
- [File:Land Rover Defender (L663) IMG 3339.jpg](https://commons.wikimedia.org/wiki/File:Land_Rover_Defender_%28L663%29_IMG_3339.jpg) — Alexander Migl, CC BY-SA 4.0 (front three-quarter)
- [File:Land Rover Defender (L663) IMG 3340.jpg](https://commons.wikimedia.org/wiki/File:Land_Rover_Defender_%28L663%29_IMG_3340.jpg) — Alexander Migl, CC BY-SA 4.0 (front)
- [File:Land Rover Defender (L663) Auto Zuerich 2021 IMG 0431.jpg](https://commons.wikimedia.org/wiki/File:Land_Rover_Defender_%28L663%29_Auto_Zuerich_2021_IMG_0431.jpg) — Alexander Migl, CC BY-SA 4.0 (front three-quarter)
- [File:Land Rover DEFENDER 90 HSE EXPLORER PACK (3BA-LE62XCA) interior.jpg](https://commons.wikimedia.org/wiki/File:Land_Rover_DEFENDER_90_HSE_EXPLORER_PACK_%283BA-LE62XCA%29_interior.jpg) — Tokumeigakarinoaoshima, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/land-rover-defender-90-2023.mjs`: a short upright box with almost no tail behind the rear wheels, a square painted panel over the quarter glass, slim lights let into the white roof, stacked square tail lamps and the spare on the tailgate. The front is simplified to a slim slot between two rounded-square lamps, without the maker's lamp graphic, lettering or oval badge. Panel sizes and the cabin are estimated from the photographs; those photographs show other years and trims of the same generation.
