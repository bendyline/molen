# 2010 Cadillac CTS

![Molen preview](preview.png)

3.6 sedan; sedan. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.867 × 1.841 × 1.473 m, excluding mirrors and rear spare; wheelbase 2.88 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Published size, paint and options are in models/recipe.json; the shape is in the car's own module (see Coachwork).

[Reference context](https://brochureshub.com/wp-content/uploads/2020/04/Cadillac_US-CTS_2010.pdf) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=cadillac-cts-2010. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=cadillac-cts-2010. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2010 Cadillac CTS sedan, front 6.6.20.jpg](https://commons.wikimedia.org/wiki/File:2010_Cadillac_CTS_sedan,_front_6.6.20.jpg) — Kevauto, CC BY-SA 4.0 (front three-quarter)
- [File:2010 Cadillac CTS sedan, rear 6.6.20.jpg](https://commons.wikimedia.org/wiki/File:2010_Cadillac_CTS_sedan,_rear_6.6.20.jpg) — Kevauto, CC BY-SA 4.0 (rear three-quarter)
- [File:Cadillac CTS (3559716389).jpg](https://commons.wikimedia.org/wiki/File:Cadillac_CTS_%283559716389%29.jpg) — Jason Lawrence, CC BY 2.0 (shallow front three-quarter / side)
- [File:Cadillac CTS Dash.jpg](https://commons.wikimedia.org/wiki/File:Cadillac_CTS_Dash.jpg) — Enrico Stirl (Germaneon), CC BY-SA 3.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/cadillac-cts-2010.mjs`: sheer sides with one hard crease, a tall square nose, lamps that stand upright and climb the wing, a side window cut off by a straight slanted pillar, and tall thin tail lamps at the corners. The cabin has three deep dials, a bright centre stack with upright vents and a dark sweep of door trim. The grille is a plain egg-crate trapezoid in a satin frame, not the maker's shield, and the badge is a blank ring. The paint is a light silver; section shapes and the lower bumper are estimated.
