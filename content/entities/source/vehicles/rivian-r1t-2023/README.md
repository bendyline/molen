# 2023 Rivian R1T

![Molen preview](preview.png)

Adventure pickup; pickup. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 5.514 × 2.014 × 1.986 m, excluding mirrors and rear spare; wheelbase 3.449 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Model-specific proportions and features are editable in models/recipe.json.

[Reference context](https://assets.rivian.com/2md5qhoeajym/530xs9hu11xOKefT2JrvA5/8fa7788e5e55b88bbd015838b55ce18e/r1t-og-en-us-20230130.pdf) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=rivian-r1t-2023. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=rivian-r1t-2023. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2022 Rivian R1T (in Glacier White), front 6.21.22](https://commons.wikimedia.org/wiki/File:2022_Rivian_R1T_(in_Glacier_White),_front_6.21.22.jpg) — Kevauto, CC BY-SA 4.0 (front three-quarter)
- [2022 Rivian R1T in Launch Green, rear left, 05-20-2022](https://commons.wikimedia.org/wiki/File:2022_Rivian_R1T_in_Launch_Green,_rear_left,_05-20-2022.jpg) — Cutlass, CC0 (rear three-quarter, paint)
- [Rivian R1T in Apalachicola](https://commons.wikimedia.org/wiki/File:Rivian_R1T_in_Apalachicola.jpg) — The Bushranger, CC BY-SA 4.0 (side profile)
- [Rivian R1S - 6](https://commons.wikimedia.org/wiki/File:Rivian_R1S_-_6.jpg) — Oleg Yunakov, CC BY-SA 4.0 (dashboard, shared R1 cabin)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/rivian-r1t-2023.mjs`: a short smooth nose with one dark groove across it, dark cladding along the foot, a thick rear pillar, a short high-sided bed and one slim lamp across the tail. The upright front lamps hold two stacked round lenses in place of the maker's ring-shaped lamps and full-width light bar, and the outline of the storage tunnel behind the cab is left out. The cabin has a wood band across a dark shelf dash and green seats; the shades are estimated.
