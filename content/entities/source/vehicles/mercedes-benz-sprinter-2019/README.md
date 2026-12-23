# 2019 Mercedes-Benz Sprinter

![Molen preview](preview.png)

2500 cargo, 144-inch wheelbase, high roof; cargo-van. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 5.932 × 2.02 × 2.642 m, excluding mirrors and rear spare; wheelbase 3.665 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Model-specific proportions and features are editable in models/recipe.json.

[Reference context](https://media.mbusa.com/news/quick-reference-guide-new-sprinter-vs30) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. The cargo area has solid panels and a cab partition; the cab doors, the hood and the paired rear doors open, the sliding side door is drawn shut.

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=mercedes-benz-sprinter-2019. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=mercedes-benz-sprinter-2019. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs; packages/entities/scripts/road/cars/mercedes-benz-sprinter-2019.mjs draws what is particular to this car. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Mercedes Benz Sprinter 2500 2019 Front View 01](https://commons.wikimedia.org/wiki/File:Mercedes_Benz_Sprinter_2500_2019_Front_View_01.jpg) — Alistair Fernandez, CC BY-SA 4.0 (front three-quarter)
- [Mercedes Benz Sprinter 2500 2019 Back View 02](https://commons.wikimedia.org/wiki/File:Mercedes_Benz_Sprinter_2500_2019_Back_View_02.jpg) — Alistair Fernandez, CC BY-SA 4.0 (rear three-quarter)
- [Bring](https://commons.wikimedia.org/wiki/File:Bring.jpg) — Wille Öhgren, CC BY-SA 4.0 (side profile)
- [Mercedes-Benz Sprinter VS30 LWB](https://commons.wikimedia.org/wiki/File:Mercedes-Benz_Sprinter_VS30_LWB.jpg) — Bull-Doser, public domain (front three-quarter)
- [Mercedes-Benz Sprinter VS30 317 CDI Black - front](https://commons.wikimedia.org/wiki/File:Mercedes-Benz_Sprinter_VS30_317_CDI_Black_-_front.jpg) — Ethan Llamas, CC BY-SA 4.0 (front three-quarter, grille and bumper)
- [Луидор-223603 MB Sprinter МГТ на стоянке Остров Мечты кабина](https://commons.wikimedia.org/wiki/File:%D0%9B%D1%83%D0%B8%D0%B4%D0%BE%D1%80-223603_MB_Sprinter_%D0%9C%D0%93%D0%A2_%D0%BD%D0%B0_%D1%81%D1%82%D0%BE%D1%8F%D0%BD%D0%BA%D0%B5_%D0%9E%D1%81%D1%82%D1%80%D0%BE%D0%B2_%D0%9C%D0%B5%D1%87%D1%82%D1%8B_%D0%BA%D0%B0%D0%B1%D0%B8%D0%BD%D0%B0.jpg) — ATI1999, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The car has its own module, `packages/entities/scripts/road/cars/mercedes-benz-sprinter-2019.mjs`: the rounded nose, the high roof swept back from the windshield, the small door window over a falling sill, the long pressings under a roof ridge, and the wedge head and narrow tail lamps. Its cab has a hooded twin-dial dash with round vents and truck seats. The grille is reduced to plain dark slats without the maker's bar or star, and a neutral ring marks the badge. The pressing depth, lamp interiors and cab colours are estimated from the photos.
