# 2011 Chevrolet Volt

![Molen preview](preview.png)

First generation liftback; fastback. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.498 × 1.788 × 1.43 m, excluding mirrors and rear spare; wheelbase 2.685 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Model-specific proportions and features are editable in models/recipe.json.

[Reference context](https://www.allcarcentral.com/Chevrolet_pdf/Chevrolet_Volt_2011.pdf) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=chevrolet-volt-2011. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=chevrolet-volt-2011. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2011 Chevrolet Volt -- 05-03-2011](https://commons.wikimedia.org/wiki/File:2011_Chevrolet_Volt_--_05-03-2011.jpg) — IFCAR, Public domain (front three-quarter)
- [2011 Chevrolet Volt -- NHTSA 2](https://commons.wikimedia.org/wiki/File:2011_Chevrolet_Volt_--_NHTSA_2.jpg) — U.S. National Highway Traffic Safety Administration, Public domain (front three-quarter)
- [Chevy Volt 2010 IMG 5655 (6716478477-cropped)](https://commons.wikimedia.org/wiki/File:Chevy_Volt_2010_IMG_5655_(6716478477-cropped).jpg) — Robert T Bell, CC BY 2.0 (side profile)
- [Chevrolet Volt 2013 (rear quarter)](https://commons.wikimedia.org/wiki/File:Chevrolet_Volt_2013_(rear_quarter).JPG) — Overlaet, CC BY-SA 3.0 (rear three-quarter)
- [Rear View - 2012 Chevrolet Volt (7686097274)](https://commons.wikimedia.org/wiki/File:Rear_View_-_2012_Chevrolet_Volt_(7686097274).jpg) — Michael Sheehan, CC BY 2.0 (straight rear)
- [Front Interior - 2012 Chevrolet Volt (7686099030)](https://commons.wikimedia.org/wiki/File:Front_Interior_-_2012_Chevrolet_Volt_(7686099030).jpg) — Michael Sheehan, CC BY 2.0 (dashboard)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/chevrolet-volt-2011.mjs`: a tall rounded nose, long clear lamps, a dark band under the side windows and a high fastback tail with a lipped spoiler. The closed grille is drawn as two plain pewter panels between bright bars, and the tail lamps as plain red bars, not the maker's own graphics. The cabin carries the white center stack over a dark dash; its controls are simplified.
