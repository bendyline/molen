# 2021 Ford Transit

![Molen preview](preview.png)

T-250 cargo, regular length, medium roof; cargo-van. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 5.585 × 2.065 × 2.55 m, excluding mirrors and rear spare; wheelbase 3.3 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Model-specific proportions and features are editable in models/recipe.json.

[Reference context](https://media.ford.com/content/dam/fordmedia/North%20America/US/product/2021/transit/21Transit_TechSpecs.pdf) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. The cargo area has solid panels and a cab partition; the cab doors, the hood and the paired rear doors open, the sliding side door is drawn shut.

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=ford-transit-2021. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=ford-transit-2021. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs; packages/entities/scripts/road/cars/ford-transit-2021.mjs draws what is particular to this car. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2023 Ford Transit 250 Medium Roof 130" WB AWD in Oxford White, front right](https://commons.wikimedia.org/wiki/File:2023_Ford_Transit_250_Medium_Roof_130%22_WB_AWD_in_Oxford_White,_front_right,_2025-05-02.jpg) — Elise240SX, CC BY-SA 4.0 (front three-quarter)
- [2023 Ford Transit 250 Medium Roof 130" WB AWD in Oxford White, rear right](https://commons.wikimedia.org/wiki/File:2023_Ford_Transit_250_Medium_Roof_130%22_WB_AWD_in_Oxford_White,_rear_right,_2025-05-02.jpg) — Elise240SX, CC BY-SA 4.0 (rear three-quarter)
- [Salvation Army Ford Transit](https://commons.wikimedia.org/wiki/File:Salvation_Army_Ford_Transit.jpg) — TaurusEmerald, CC BY-SA 4.0 (side profile)
- [2021 Ford Transit 350](https://commons.wikimedia.org/wiki/File:2021_Ford_Transit_350.jpg) — DestinationFearFan, CC BY-SA 4.0 (front three-quarter, cutaway)
- [210721-N-QQ548-1031 MC3 Daniel Gonzalez drives a Ford Transit van](https://commons.wikimedia.org/wiki/File:210721-N-QQ548-1031_MC3_Daniel_Gonzalez_drives_a_Ford_Transit_van.webp) — U.S. Navy, public domain (dashboard)

## Coachwork (2026-12-22)

The car has its own module, `packages/entities/scripts/road/cars/ford-transit-2021.mjs`: the short snub hood, the door glass whose sill dives under the mirror, the raised roof cap, the pressed blind panels with their shuts and slide rail, and the swept head and tall tail lamps. Its cab has an upright dash with twin dials, a wide-boss wheel and dark grey utility seats. The grille is a plain dark mesh with a neutral ring where the badge sits. The depth of the pressings, the lamp interiors and the cab colours are estimated from the photos.
