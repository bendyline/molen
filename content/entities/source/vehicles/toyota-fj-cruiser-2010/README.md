# 2010 Toyota FJ Cruiser

![Molen preview](preview.png)

4x4, white roof; offroad. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.44 × 1.905 × 1.829 m, excluding mirrors and rear spare; wheelbase 2.69 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Model-specific proportions and features are editable in models/recipe.json.

[Reference context](https://pressroom.toyota.com/presskit/toyota-fj-cruiser-2010/) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=toyota-fj-cruiser-2010. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=toyota-fj-cruiser-2010. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2010 Toyota FJ Cruiser (GSJ15R) wagon (2010-10-16) 02.jpg](https://commons.wikimedia.org/wiki/File:2010_Toyota_FJ_Cruiser_%28GSJ15R%29_wagon_%282010-10-16%29_02.jpg) — OSX, Public domain (front three-quarter)
- [File:2014 Toyota FJ Cruiser 4.0 Front.jpg](https://commons.wikimedia.org/wiki/File:2014_Toyota_FJ_Cruiser_4.0_Front.jpg) — Vauxford, CC BY-SA 4.0 (front three-quarter)
- [File:2014 Toyota FJ Cruiser 4.0 Rear.jpg](https://commons.wikimedia.org/wiki/File:2014_Toyota_FJ_Cruiser_4.0_Rear.jpg) — Vauxford, CC BY-SA 4.0 (rear three-quarter)
- [File:Apples (12956638814).jpg](https://commons.wikimedia.org/wiki/File:Apples_%2812956638814%29.jpg) — Mike Mozart from Funny YouTube, USA, CC BY 2.0 (side)
- [File:Toyota FJ Cruiser interior.JPG](https://commons.wikimedia.org/wiki/File:Toyota_FJ_Cruiser_interior.JPG) — Tokumeigakarinoaoshima, CC0 (instrument cluster)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/toyota-fj-cruiser-2010.mjs`: a shallow upright windshield, a thick domed white roof, a painted C pillar as wide as a door with a wedge of quarter glass behind it, bright bumper caps and handles on the front doors only. A bright round-ended surround ties the two round lamps to a plain barred grille, without the maker's name or emblem. The tyres use the smoother road tread to stay within the triangle budget. Pillar widths, the roof's dome and the cabin are estimated from the photographs.
