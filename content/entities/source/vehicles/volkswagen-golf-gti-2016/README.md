# 2016 Volkswagen Golf GTI

![Molen preview](preview.png)

SE five-door, Mk7; hatchback. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.268 × 1.799 × 1.443 m, excluding mirrors and rear spare; wheelbase 2.631 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Model-specific proportions and features are editable in models/recipe.json.

[Reference context](https://media.vw.com/press-kits/2016-golf-gti-press-kit) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=volkswagen-golf-gti-2016. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=volkswagen-golf-gti-2016. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Volkswagen Golf GTI Mk7 Deep Black Pearl (2)](https://commons.wikimedia.org/wiki/File:Volkswagen_Golf_GTI_Mk7_Deep_Black_Pearl_(2).jpg) — Damian B Oh, CC BY-SA 4.0 (front three-quarter)
- [Volkswagen Golf GTI Mk7 Deep Black Pearl (4)](https://commons.wikimedia.org/wiki/File:Volkswagen_Golf_GTI_Mk7_Deep_Black_Pearl_(4).jpg) — Damian B Oh, CC BY-SA 4.0 (front)
- [Volkswagen Golf GTI Mk7 Deep Black Pearl (5)](https://commons.wikimedia.org/wiki/File:Volkswagen_Golf_GTI_Mk7_Deep_Black_Pearl_(5).jpg) — Damian B Oh, CC BY-SA 4.0 (rear three-quarter)
- [2013 Volkswagen Golf GTI Mk7 (9709791383)](https://commons.wikimedia.org/wiki/File:2013_Volkswagen_Golf_GTI_Mk7_(9709791383).jpg) — David Villarreal Fernández, CC BY-SA 2.0 (front three-quarter, white)
- [VW Golf R Seite](https://commons.wikimedia.org/wiki/File:VW_Golf_R_Seite.JPG) — KarleHorn, CC BY 3.0 (side profile, same Mk7 five-door body)
- [Volkswagen Golf GTI (ABA-AUCHH) interior](https://commons.wikimedia.org/wiki/File:Volkswagen_Golf_GTI_(ABA-AUCHH)_interior.jpg) — Tokumeigakarinoaoshima, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/volkswagen-golf-gti-2016.mjs`: one ruled shoulder line from lamp to lamp, a very broad rear pillar, a shallow grille with a red line under it, three slats in each front corner and a pipe at each side of the tail. The badge is a blank ring and there is no model lettering. The seats have red centres in place of the tartan cloth, since the model uses no textures. The insides of the lamps are simplified to plain shapes.
