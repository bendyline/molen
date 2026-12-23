# 2014 Subaru BRZ

![Molen preview](preview.png)

Limited coupe; coupe. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.24 × 1.775 × 1.285 m, excluding mirrors and rear spare; wheelbase 2.57 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Dimensions, wheels and options are editable in models/recipe.json; the lines of the body, its lamps and openings, and the cabin's furniture are drawn in packages/entities/scripts/road/cars/subaru-brz-2014.mjs.

[Reference context](https://www.auto-brochures.com/makes/Subaru/BRZ/Subaru_US%20BRZ_2014.pdf) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=subaru-brz-2014. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=subaru-brz-2014. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Dark Gray Subaru BRZ Front](https://commons.wikimedia.org/wiki/File:Dark_Gray_Subaru_BRZ_Front.jpg) — The359, CC BY-SA 3.0 (front three-quarter)
- [Dark Gray Subaru BRZ side](https://commons.wikimedia.org/wiki/File:Dark_Gray_Subaru_BRZ_side.jpg) — The359, CC BY-SA 3.0 (front three-quarter / side)
- [Dark Gray Subaru BRZ Rear](https://commons.wikimedia.org/wiki/File:Dark_Gray_Subaru_BRZ_Rear.jpg) — The359, CC BY-SA 3.0 (rear three-quarter)
- [Subaru BRZ 2.0i Sport – Seitenansicht, 26. September 2012, Wuppertal](https://commons.wikimedia.org/wiki/File:Subaru_BRZ_2.0i_Sport_%E2%80%93_Seitenansicht,_26._September_2012,_Wuppertal.jpg) — M 93, CC BY-SA 3.0 de (side profile)
- [Subaru BRZ S (DBA-ZC6) interior](https://commons.wikimedia.org/wiki/File:Subaru_BRZ_S_(DBA-ZC6)_interior.jpg) — Tokumeigakarinoaoshima, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

`packages/entities/scripts/road/cars/subaru-brz-2014.mjs` draws the low nose between crested wings, swept lamps, the wide mouth with fogs in dark corner pockets, the finned vent ahead of the door, clear tail lamps with a red ring in each and the pedestal wing. The cabin has three round gauges, a shelf-shaped dash and red seat stitching. The running lights are a plain lit brow, not the maker's bracket shape, and the lamp interiors are simplified.
