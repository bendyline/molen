# 2013 MINI Cooper

![Molen preview](preview.png)

Hardtop, R56; hatchback. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 3.723 × 1.683 × 1.407 m, excluding mirrors and rear spare; wheelbase 2.467 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Model-specific proportions and features are editable in models/recipe.json.

[Reference context](https://www.press.bmwgroup.com/usa/article/detail/T0136102EN_US/complete-2013-mini-lineup-pricing-and-equipment-updates?language=en_US) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=mini-cooper-2013. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=mini-cooper-2013. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Mini R56 Hatch Cooper Nightfire Red (1)](https://commons.wikimedia.org/wiki/File:Mini_R56_Hatch_Cooper_Nightfire_Red_(1).jpg) — Damian B Oh, CC BY-SA 4.0 (front three-quarter)
- [Mini R56 Hatch Cooper Nightfire Red (2)](https://commons.wikimedia.org/wiki/File:Mini_R56_Hatch_Cooper_Nightfire_Red_(2).jpg) — Damian B Oh, CC BY-SA 4.0 (front)
- [Mini R56 Hatch Cooper Nightfire Red (5)](https://commons.wikimedia.org/wiki/File:Mini_R56_Hatch_Cooper_Nightfire_Red_(5).jpg) — Damian B Oh, CC BY-SA 4.0 (rear)
- [2008 MINI Cooper -- NHTSA test 6290 - left side](https://commons.wikimedia.org/wiki/File:2008_MINI_Cooper_--_NHTSA_test_6290_-_left_side.jpg) — National Highway Traffic Safety Administration, public domain (side profile)
- [Mini John Cooper Works interior](https://commons.wikimedia.org/wiki/File:Mini_John_Cooper_Works_interior.jpg) — TTTNIS, public domain (dashboard, R56)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/mini-cooper-2013.mjs`: short overhangs, a domed hood, big round lamps in bright rims, an upright cab glazed all round under a white roof and black wheel-arch lips. The grille is a wide mouth with rounded ends, not the maker's six-sided outline, and the badges are blank rings. The lamps and hood are drawn in flat facets, so they are less round than on the car. Heights and curves are read from the photos above, not measured.
