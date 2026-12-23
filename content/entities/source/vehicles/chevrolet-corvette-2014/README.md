# 2014 Chevrolet Corvette

![Molen preview](preview.png)

Stingray coupe, C7; coupe. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.493 × 1.877 × 1.239 m, excluding mirrors and rear spare; wheelbase 2.71 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Dimensions, wheels and options are editable in models/recipe.json; the lines of the body, its lamps and openings, and the cabin's furniture are drawn in packages/entities/scripts/road/cars/chevrolet-corvette-2014.mjs.

[Reference context](https://www.gm.com/heritage/archive/vehicle-information-kits) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=chevrolet-corvette-2014. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=chevrolet-corvette-2014. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2014 Chevrolet Corvette Stingray Coupe 2LT in Arctic White, Front Left, 06-03-2023](https://commons.wikimedia.org/wiki/File:2014_Chevrolet_Corvette_Stingray_Coupe_2LT_in_Arctic_White,_Front_Left,_06-03-2023.jpg) — Elise240SX, CC BY-SA 4.0 (front three-quarter / side)
- [C7 Corvette Stingray Z51 2014](https://commons.wikimedia.org/wiki/File:C7_Corvette_Stingray_Z51_2014.jpg) — Y Sekiai, CC BY-SA 4.0 (front three-quarter)
- [C7 Corvette Stingray Z51 2014 Rear view](https://commons.wikimedia.org/wiki/File:C7_Corvette_Stingray_Z51_2014_Rear_view.jpg) — Y Sekiai, CC BY-SA 4.0 (rear three-quarter)
- [2017 Corvette Collector Edition Number 46 on Route 66 headed to Oatman Arizona](https://commons.wikimedia.org/wiki/File:2017_Corvette_Collector_Edition_Number_46_on_Route_66_headed_to_Oatman_Arizona.jpg) — Ken Pauley, CC BY-SA 4.0 (side profile)
- [Chevrolet Corvette (C7) Stingray interior (16133754430)](https://commons.wikimedia.org/wiki/File:Chevrolet_Corvette_(C7)_Stingray_interior_(16133754430).jpg) — Yahya S., CC BY 2.0 (dashboard)

## Coachwork (2026-12-22)

`packages/entities/scripts/road/cars/chevrolet-corvette-2014.mjs` draws the long creased hood between peaked wings, the hood outlet, lamps lying in the wing tops, the slashed outlet behind the front wheel, the separate quarter window with an intake behind it, and square tail lamps over a black lower panel. The cabin has a driver-facing dash, shell seats and red trim. The profile follows a photo of the wider Grand Sport version of the same body, so the haunches are estimated. No flags, script or model lettering are drawn.
