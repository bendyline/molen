# 2016 Mazda MX-5 Miata

![Molen preview](preview.png)

Club roadster, roof lowered; roadster. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 3.914 × 1.735 × 1.234 m, excluding mirrors and rear spare; wheelbase 2.309 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Dimensions, wheels and options are editable in models/recipe.json; the lines of the body, its lamps and openings, and the cabin's furniture are drawn in packages/entities/scripts/road/cars/mazda-mx-5-miata-2016.mjs.

[Reference context](https://news.mazdausa.com/download/2016_Mazda_MX-5_Press_Kit.pdf) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. The open roof is fixed in its lowered position; no roof animation. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=mazda-mx-5-miata-2016. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=mazda-mx-5-miata-2016. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2016 Mazda MX-5 Miata Grand Touring, front left, 06-13-2026](https://commons.wikimedia.org/wiki/File:2016_Mazda_MX-5_Miata_Grand_Touring,_front_left,_06-13-2026.jpg) — MercurySable99, CC BY-SA 4.0 (front three-quarter)
- [2016 Mazda MX-5 Miata Grand Touring, rear left, 06-13-2026](https://commons.wikimedia.org/wiki/File:2016_Mazda_MX-5_Miata_Grand_Touring,_rear_left,_06-13-2026.jpg) — MercurySable99, CC BY-SA 4.0 (rear three-quarter)
- [Mazda MX-5 Miata SkyactivG ND Soul Red Crystal Metallic (14)](https://commons.wikimedia.org/wiki/File:Mazda_MX-5_Miata_SkyactivG_ND_Soul_Red_Crystal_Metallic_(14).jpg) — Damian B Oh, CC BY-SA 4.0 (front)
- [Mazda MX-5 001](https://commons.wikimedia.org/wiki/File:Mazda_MX-5_001.jpg) — Sardaka, CC0 (profile, roof up)
- [Mazda MX-5 ND 35th Anniversary Edition Convertible - interior view](https://commons.wikimedia.org/wiki/File:Mazda_MX-5_ND_35th_Anniversary_Edition_Convertible_-_interior_view.jpg) — Ethan Llamas, CC BY-SA 4.0 (dashboard, later trim)

## Coachwork (2026-12-22)

`packages/entities/scripts/road/cars/mazda-mx-5-miata-2016.mjs` draws the full wings and short deck, thin lamps with a point along the wing, the smiling mouth with slits at the corners, and round tail lamps with a wedge running out along the hip. The cabin has tan trim, three round gauges and a free-standing screen. The profile comes from a photo with the roof up, so the line of the open deck is estimated; the folded roof is a plain dark block behind the seats.
