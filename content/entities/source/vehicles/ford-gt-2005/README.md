# 2005 Ford GT

![Molen preview](preview.png)

First generation coupe; coupe. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.643 × 1.953 × 1.125 m, excluding mirrors and rear spare; wheelbase 2.71 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Dimensions, wheels and options are editable in models/recipe.json; the lines of the body, its lamps and openings, and the cabin's furniture are drawn in packages/entities/scripts/road/cars/ford-gt-2005.mjs.

[Reference context](https://media.ford.com/content/fordmedia/feu/nl/nl/news/2017/05/12/racing-to-the-future--how-ford-created-the-gt-supercar-to-test-t.html) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=ford-gt-2005. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=ford-gt-2005. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2005 Ford GT SP22](https://commons.wikimedia.org/wiki/File:2005_Ford_GT_SP22.jpg) — MrWalkr, CC BY-SA 4.0 (front three-quarter, Midnight Blue)
- [2005 Ford GT GT101](https://commons.wikimedia.org/wiki/File:2005_Ford_GT_GT101.jpg) — MrWalkr, CC BY-SA 4.0 (front three-quarter)
- [2005 Ford GT 7](https://commons.wikimedia.org/wiki/File:2005_Ford_GT_7.jpg) — Calreyn88, CC BY-SA 4.0 (side)
- [Ford GT red hr 2006 EMS](https://commons.wikimedia.org/wiki/File:Ford_GT_red_hr_2006_EMS.jpg) — Stahlkocher, CC BY-SA 3.0 (rear, engine cover raised)
- [Ford GT 2006 LSideRear CECF 9April2011 (14414270668) (2)](https://commons.wikimedia.org/wiki/File:Ford_GT_2006_LSideRear_CECF_9April2011_(14414270668)_(2).jpg) — Valder137, CC BY 2.0 (rear three-quarter)
- [Ford GT 2006 Cockpit CECF 9April2011 (14414270998) (2)](https://commons.wikimedia.org/wiki/File:Ford_GT_2006_Cockpit_CECF_9April2011_(14414270998)_(2).jpg) — Valder137, CC BY 2.0 (dashboard)

## Coachwork (2026-12-22)

`packages/entities/scripts/road/cars/ford-gt-2005.mjs` draws the tall front wings either side of a sunken, vented nose, big clear lamps lying up the wings, the stripes, the scoop ahead of the rear wheel and a flat tail with round lamps outboard of a mesh panel. The cabin has a row of round gauges, shell seats and a satin tunnel. None of the photos is a true side view, so the profile is estimated from the three-quarter views and the published dimensions. The doors do not cut into the roof as the real ones do, and the lettering in the side stripe is left out.
