# 2024 GMC Hummer EV SUV

![Molen preview](preview.png)

3X battery electric SUV; offroad. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.999 × 2.196 × 1.976 m, excluding mirrors and rear spare; wheelbase 3.218 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Model-specific proportions and features are editable in models/recipe.json.

[Reference context](https://www.gmc.com/content/dam/gmc/na/us/english/index/about/download-brochures/2024-models/GMTH23CT000-2024-HUMMER-EV-SUV-FO-031924.pdf) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=gmc-hummer-ev-suv-2024. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=gmc-hummer-ev-suv-2024. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2024 GMC Hummer EV3X SUV, front left, 10-29-2023.jpg](https://commons.wikimedia.org/wiki/File:2024_GMC_Hummer_EV3X_SUV,_front_left,_10-29-2023.jpg) — MercurySable99, CC BY-SA 4.0 (front three-quarter)
- [File:2024 GMC Hummer EV3X SUV, rear left, 10-29-2023.jpg](https://commons.wikimedia.org/wiki/File:2024_GMC_Hummer_EV3X_SUV,_rear_left,_10-29-2023.jpg) — MercurySable99, CC BY-SA 4.0 (rear three-quarter)
- [File:GMC HUMMER EV SUV BT1UG Void Black (1).jpg](https://commons.wikimedia.org/wiki/File:GMC_HUMMER_EV_SUV_BT1UG_Void_Black_%281%29.jpg) — Damian B Oh, CC BY-SA 4.0 (front)
- [File:2023 Hummer EV SUT interior.jpg](https://commons.wikimedia.org/wiki/File:2023_Hummer_EV_SUT_interior.jpg) — deathpallie325, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/gmc-hummer-ev-suv-2024.mjs`: a very wide square body, one lit bar across the whole face, faceted black arches, a leaning painted C pillar under a black roof and a low black sill. The bar holds a row of plain cells, without the maker's lettering, and the wheels are a plain nine-spoke design. The removable roof panels are not separate parts. None of the photographs is a square side view, so the side's proportions are estimated from the three-quarter views.
