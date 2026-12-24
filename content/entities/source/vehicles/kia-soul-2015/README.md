# 2015 Kia Soul

![Molen preview](preview.png)

Plus five-door; hatchback. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.14 × 1.8 × 1.6 m, excluding mirrors and rear spare; wheelbase 2.57 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Model-specific proportions and features are editable in models/recipe.json.

[Reference context](https://www.kiamedia.com/us/en/models/soul/2015/specifications) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=kia-soul-2015. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=kia-soul-2015. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2014 Kia Soul Plus US front left.jpg](https://commons.wikimedia.org/wiki/File:2014_Kia_Soul_Plus_US_front_left.jpg) — Mr.choppers, CC BY-SA 3.0 (front three-quarter)
- [File:2014 Kia Soul Plus (US), rear left.jpg](https://commons.wikimedia.org/wiki/File:2014_Kia_Soul_Plus_%28US%29,_rear_left.jpg) — Mr.choppers, CC BY-SA 3.0 (rear three-quarter)
- [File:Moscow, Kia Soul, Aug 2025 06.jpg](https://commons.wikimedia.org/wiki/File:Moscow,_Kia_Soul,_Aug_2025_06.jpg) — Retired electrician, CC0 (shallow side profile)
- [File:Kia colors at the New York International Auto Show (8612344442).jpg](https://commons.wikimedia.org/wiki/File:Kia_colors_at_the_New_York_International_Auto_Show_%288612344442%29.jpg) — Joseph Brent, CC BY-SA 2.0 (front three-quarter, colour samples)
- [File:2017 Kia Soul EV (Cockpit).jpg](https://commons.wikimedia.org/wiki/File:2017_Kia_Soul_EV_%28Cockpit%29.jpg) — Chanokchon, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/kia-soul-2015.mjs`: a tall box with a black windshield surround, side glass that narrows towards a broad painted rear pillar, a blunt nose and tall tail lamps that climb beside the rear glass. The slim upper grille is a plain rounded slot and the badges are blank rings. The honeycomb in the lower mouth is reduced to a square grid. Heights and curves are read from the photos above, not measured.
