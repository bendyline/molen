# 2008 Volvo V70

![Molen preview](preview.png)

3.2 wagon; wagon. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.823 × 1.861 × 1.547 m, excluding mirrors and rear spare; wheelbase 2.816 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Model-specific proportions and features are editable in models/recipe.json.

[Reference context](https://www.media.volvocars.com/uk/en-gb/media/pressreleases/15088) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=volvo-v70-2008. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=volvo-v70-2008. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2008 Volvo V70 front](https://commons.wikimedia.org/wiki/File:2008_Volvo_V70_front.jpg) — IFCAR, Public domain (front three-quarter)
- [2008 Volvo V70 rear](https://commons.wikimedia.org/wiki/File:2008_Volvo_V70_rear.jpg) — IFCAR, Public domain (rear three-quarter)
- [Groningen Kraneweg 9](https://commons.wikimedia.org/wiki/File:Groningen_Kraneweg_9.JPG) — CWKramer, CC BY-SA 3.0 nl (side profile)
- [Volvo V70 T4 SE interior](https://commons.wikimedia.org/wiki/File:Volvo_V70_T4_SE_interior.jpg) — TTTNIS, Public domain (dashboard)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/volvo-v70-2008.mjs`: broad level shoulders under the glass, a V-shaped hood, a long square-ended window line and red lamps climbing the rear pillars. The grille has plain level bars and a blank ring; the maker's diagonal bar is left out on purpose. The cabin has an arched dash, a slim raised console and a wood band; its center controls are simplified.
