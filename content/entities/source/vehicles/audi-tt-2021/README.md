# 2021 Audi TT

![Molen preview](preview.png)

45 TFSI quattro coupe; coupe. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.191 × 1.832 × 1.353 m, excluding mirrors and rear spare; wheelbase 2.505 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Dimensions, wheels and options are editable in models/recipe.json; the lines of the body, its lamps and openings, and the cabin's furniture are drawn in packages/entities/scripts/road/cars/audi-tt-2021.mjs.

[Reference context](https://www.audi-mediacenter.com/en/audi-tt-coupe-until-2023-65) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=audi-tt-2021. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=audi-tt-2021. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Audi TT 45 TFSI quattro 8S Daytona Gray Pearl (10)](https://commons.wikimedia.org/wiki/File:Audi_TT_45_TFSI_quattro_8S_Daytona_Gray_Pearl_(10).jpg) — Damian B Oh, CC BY-SA 4.0 (front three-quarter)
- [Audi TT 45 TFSI quattro 8S Daytona Gray Pearl (55)](https://commons.wikimedia.org/wiki/File:Audi_TT_45_TFSI_quattro_8S_Daytona_Gray_Pearl_(55).jpg) — Damian B Oh, CC BY-SA 4.0 (front)
- [Audi TT 45 TFSI quattro 8S Daytona Gray Pearl (36)](https://commons.wikimedia.org/wiki/File:Audi_TT_45_TFSI_quattro_8S_Daytona_Gray_Pearl_(36).jpg) — Damian B Oh, CC BY-SA 4.0 (profile)
- [Audi TT 45 TFSI quattro 8S Daytona Gray Pearl (47)](https://commons.wikimedia.org/wiki/File:Audi_TT_45_TFSI_quattro_8S_Daytona_Gray_Pearl_(47).jpg) — Damian B Oh, CC BY-SA 4.0 (rear three-quarter)
- [Audi TT 45 TFSI quattro 8S Daytona Gray Pearl (63)](https://commons.wikimedia.org/wiki/File:Audi_TT_45_TFSI_quattro_8S_Daytona_Gray_Pearl_(63).jpg) — Damian B Oh, CC BY-SA 4.0 (rear)
- [Audi TT Coupé 1.8 TFSI (8S) interior](https://commons.wikimedia.org/wiki/File:Audi_TT_Coup%C3%A9_1.8_TFSI_(8S)_interior.jpg) — Tokumeigakarinoaoshima, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

`packages/entities/scripts/road/cars/audi-tt-2021.mjs` draws the round-backed roof and window outline, the hood shut line that runs along the tops of the front wings, flat raised rings round the wheel arches, blade lamps and the crisp shelf round the tail. It also gives the car its own cabin: round vents set in a waved dash, one screen behind a flat-bottomed wheel. The six-sided mouth keeps the real car's place and size, but its bars, its thin edge and the plain ring above it are generic, not the maker's grille or emblem. The arch rings and lamp interiors are simplified, and the steps in the tail are estimated from the photos.
