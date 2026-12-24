# 2007 Pontiac Solstice

![Molen preview](preview.png)

GXP roadster, roof lowered; roadster. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 3.993 × 1.81 × 1.273 m, excluding mirrors and rear spare; wheelbase 2.415 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Dimensions, wheels and options are editable in models/recipe.json; the lines of the body, its lamps and openings, and the cabin's furniture are drawn in packages/entities/scripts/road/cars/pontiac-solstice-2007.mjs.

[Reference context](https://xr793.com/wp-content/uploads/2017/02/2007-Pontiac-Solstice-Web.pdf) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. The open roof is fixed in its lowered position; no roof animation. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=pontiac-solstice-2007. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=pontiac-solstice-2007. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2007 Pontiac Solstice GXP, front left, 08-27-2023](https://commons.wikimedia.org/wiki/File:2007_Pontiac_Solstice_GXP,_front_left,_08-27-2023.jpg) — MercurySable99, CC BY-SA 4.0 (front three-quarter)
- [Pontiac-Solstice-GXP-DC](https://commons.wikimedia.org/wiki/File:Pontiac-Solstice-GXP-DC.jpg) — IFCAR, Public domain (front three-quarter)
- [2007 Pontiac Solstice GXP, rear left, 08-27-2023](https://commons.wikimedia.org/wiki/File:2007_Pontiac_Solstice_GXP,_rear_left,_08-27-2023.jpg) — MercurySable99, CC BY-SA 4.0 (rear three-quarter)
- [2006 Pontiac Solstice side](https://commons.wikimedia.org/wiki/File:2006_Pontiac_Solstice_side.jpg) — Sfoskett (assumed), CC BY-SA 3.0 (profile)
- [2006 Pontiac Solstice interior](https://commons.wikimedia.org/wiki/File:2006_Pontiac_Solstice_interior.jpg) — Sfoskett (assumed), CC BY-SA 3.0 (dashboard)

## Coachwork (2026-12-22)

`packages/entities/scripts/road/cars/pontiac-solstice-2007.mjs` draws the full, rounded body with its clamshell hood, tall clear lamps set back in the wings, two low mouths, the humps behind the seats and lamps riding the tops of the hips. The cabin has pale twin gauges under a double cowl and round vents. The two mouths are plain rounded openings with level bars, not the maker's grille outline, and no badge is drawn in the wing.
