# 2006 Chrysler PT Cruiser

![Molen preview](preview.png)

Touring five-door; hatchback. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.29 × 1.705 × 1.601 m, excluding mirrors and rear spare; wheelbase 2.616 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Model-specific proportions and features are editable in models/recipe.json.

[Reference context](https://s3.amazonaws.com/chryslermedia.iconicweb.com/mediasite/specs/2006ChryslerPTCruiserSpecifications06_2005.pdf) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=chrysler-pt-cruiser-2006. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=chrysler-pt-cruiser-2006. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2008 Chrysler PT Cruiser LX, front left, 08-07-2022.jpg](https://commons.wikimedia.org/wiki/File:2008_Chrysler_PT_Cruiser_LX,_front_left,_08-07-2022.jpg) — MercurySable99, CC BY-SA 4.0 (front three-quarter)
- [File:2008 Chrysler PT Cruiser LX, rear left, 08-07-2022.jpg](https://commons.wikimedia.org/wiki/File:2008_Chrysler_PT_Cruiser_LX,_rear_left,_08-07-2022.jpg) — MercurySable99, CC BY-SA 4.0 (rear three-quarter)
- [File:Chrysler PT Cruiser side.jpg](https://commons.wikimedia.org/wiki/File:Chrysler_PT_Cruiser_side.jpg) — Trekphiler, CC BY 3.0 (side profile)
- [File:2006 Chrysler PT Cruiser (PG MY06) Limited hatchback (2015-06-15) 01.jpg](https://commons.wikimedia.org/wiki/File:2006_Chrysler_PT_Cruiser_%28PG_MY06%29_Limited_hatchback_%282015-06-15%29_01.jpg) — OSX, Public domain (front three-quarter)
- [File:Chrysler PT Cruiser Steering Wheel at 2005 Chicago car show.jpg](https://commons.wikimedia.org/wiki/File:Chrysler_PT_Cruiser_Steering_Wheel_at_2005_Chicago_car_show.jpg) — Derek Kaczmarczyk, CC BY 2.0 (dashboard, pre-refresh)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/chrysler-pt-cruiser-2006.mjs`: a narrow hood that tapers to an upright grille, separate rounded wings that fade into the doors, running boards with a bright strip, a tall arched cab and lamps set into the ends of the wings. Plain round bosses stand where the badges are on the car. The wings are drawn in flat facets, so they stand out less sharply from the hood than on the car. Heights and curves are read from the photos above, not measured.
