# 2022 Hyundai IONIQ 5

![Molen preview](preview.png)

SEL battery electric; hatchback. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.635 × 1.89 × 1.605 m, excluding mirrors and rear spare; wheelbase 3 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Model-specific proportions and features are editable in models/recipe.json.

[Reference context](https://www.hyundainews.com/releases/3631?lang=es_MX) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=hyundai-ioniq-5-2022. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=hyundai-ioniq-5-2022. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Hyundai Ioniq 5 (2021, Weymouth, UK - side & front)](https://commons.wikimedia.org/wiki/File:Hyundai_Ioniq_5_(2021,_Weymouth,_UK_-_side_%26_front).jpg) — Andrew Bone, CC BY 2.0 (front three-quarter)
- [2022 Hyundai Ioniq 5 SEL AWD in Shooting Star, front left](https://commons.wikimedia.org/wiki/File:2022_Hyundai_Ioniq_5_SEL_AWD_in_Shooting_Star,_front_left.jpg) — Mr.choppers, CC BY-SA 3.0 (front three-quarter, SEL wheels and garnish)
- [Hyundai Ioniq 5 (2021, Weymouth, UK - side & rear)](https://commons.wikimedia.org/wiki/File:Hyundai_Ioniq_5_(2021,_Weymouth,_UK_-_side_%26_rear).jpg) — Andrew Bone, CC BY 2.0 (rear three-quarter and side)
- [Hyundai Ioniq 5 (rear)](https://commons.wikimedia.org/wiki/File:Hyundai_Ioniq_5_(rear).jpg) — crash71100, CC0 (rear three-quarter)
- [Hyundai IONIQ5 interior in Japan](https://commons.wikimedia.org/wiki/File:Hyundai_IONIQ5_interior_in_Japan.jpg) — 東経待機, CC0 (dashboard)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/hyundai-ioniq-5-2022.mjs`: a flat clamshell hood, a level window line cut off by a slanting rear pillar, one diagonal crease across both doors and a dark band across each end. The car's square pixel lamps are the maker's signature, so plain level lamps in front and level red lines behind replace them, and the badges are blank rings. The ribbed silver sill panel has four ribs, fewer than on the car. The front floor is drawn open, without the sliding console.
