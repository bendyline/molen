# 2009 Smart fortwo

![Molen preview](preview.png)

Passion coupe, second generation; city. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 2.695 × 1.559 × 1.542 m, excluding mirrors and rear spare; wheelbase 1.867 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Model-specific proportions and features are editable in models/recipe.json.

[Reference context](https://www.auto-brochures.com/makes/Smart/Smart_US%20Fortwo_2009.pdf) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=smart-fortwo-2009. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=smart-fortwo-2009. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2009 Smart ForTwo Passion, Front Left, 03-31-2021.jpg](https://commons.wikimedia.org/wiki/File:2009_Smart_ForTwo_Passion,_Front_Left,_03-31-2021.jpg) — SsmIntrigue, CC BY-SA 4.0 (front three-quarter)
- [File:2009 Smart ForTwo Passion, Rear Left, 03-31-2021.jpg](https://commons.wikimedia.org/wiki/File:2009_Smart_ForTwo_Passion,_Rear_Left,_03-31-2021.jpg) — SsmIntrigue, CC BY-SA 4.0 (rear three-quarter)
- [File:2010 blue Smart ForTwo Passion Coupe side.JPG](https://commons.wikimedia.org/wiki/File:2010_blue_Smart_ForTwo_Passion_Coupe_side.JPG) — BrokenSphere, CC BY-SA 3.0 (side / front three-quarter)
- [File:2010 blue Smart ForTwo Passion Coupe front.JPG](https://commons.wikimedia.org/wiki/File:2010_blue_Smart_ForTwo_Passion_Coupe_front.JPG) — BrokenSphere, CC BY-SA 3.0 (front)
- [File:2010 Smart ForTwo Passion Coupe interior 1.JPG](https://commons.wikimedia.org/wiki/File:2010_Smart_ForTwo_Passion_Coupe_interior_1.JPG) — BrokenSphere, CC BY-SA 3.0 (dashboard)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/smart-fortwo-2009.mjs`: a one-box shape whose silver safety cell frames the door, from the windshield pillar over a rounded window and down behind the seat to the sill. Almond lamps sit on the wings and two round lamps on each rear corner. The cell's lower limb is a thin overlay on the body side, not a separate panel. The cabin has a rolled dash with a round instrument pod and two more dials on top; switches are simplified.
