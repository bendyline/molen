# 2022 Lucid Air

![Molen preview](preview.png)

Grand Touring sedan; sedan. Original polygonal reference interpretation for close-view driving.

Rounded authoring envelope: 4.975 × 1.939 × 1.41 m, excluding mirrors and rear spare; wheelbase 2.96 m. Geometry includes actual wheel openings, hollow cabin, seats, controls, mirrors, wipers, lamps and separate wheel/caliper transforms. Published size, paint and options are in models/recipe.json; the shape is in the car's own module (see Coachwork).

[Reference context](https://ir.lucidmotors.com/news-releases/news-release-details/lucid-announces-new-lucid-air-grand-touring-performance-model/) — manufacturer material, including archived brochures where necessary. Sources establish generation/design context; not every authored dimension or trim detail is independently measured. No downloaded geometry or bitmap textures. Dashboard graphics and handling are simplified for play. 

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=lucid-air-2022. Import the resulting GLB using the source manifest ID. Capture: node packages/entities/scripts/capture-fleet.mjs --ids=lucid-air-2022. The shared generator is packages/entities/scripts/road-vehicle-geometry.mjs. Bulk renders stay in ignored shots/; see content/entities/VARIETY-VEHICLE-REVIEW.md for batch evidence.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:Lucid Air Grand Touring - front.jpg](https://commons.wikimedia.org/wiki/File:Lucid_Air_Grand_Touring_-_front.jpg) — Ganbaruby, CC BY-SA 4.0 (front three-quarter)
- [File:Lucid Air Grand Touring - rear.jpg](https://commons.wikimedia.org/wiki/File:Lucid_Air_Grand_Touring_-_rear.jpg) — Ganbaruby, CC BY-SA 4.0 (rear three-quarter)
- [File:2022 Lucid Air Grand Touring in Zenith Red, front left.jpg](https://commons.wikimedia.org/wiki/File:2022_Lucid_Air_Grand_Touring_in_Zenith_Red,_front_left.jpg) — Mr.choppers, CC BY-SA 3.0 (front three-quarter / side)
- [File:2022 Lucid Air Grand Touring in Quantum Grey, rear right.jpg](https://commons.wikimedia.org/wiki/File:2022_Lucid_Air_Grand_Touring_in_Quantum_Grey,_rear_right.jpg) — Mr.choppers, CC BY-SA 3.0 (rear three-quarter)
- [File:2023 Lucid Air - 03.jpg](https://commons.wikimedia.org/wiki/File:2023_Lucid_Air_-_03.jpg) — Oleg Yunakov, CC BY-SA 4.0 (side profile)
- [File:Lucid Air fresh off the lot (driver's seat).jpg](https://commons.wikimedia.org/wiki/File:Lucid_Air_fresh_off_the_lot_%28driver%27s_seat%29.jpg) — Flying dumplings, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/lucid-air-2022.mjs`: a very low hood with a clamshell shut line along the wing, a satin band across the nose with a slim lamp in each end, a cabin that starts far forward, a silver arch over the side windows with a black panel behind it, a glass roof and one unbroken lamp across the tail. The cabin has a single long curved screen ahead of the driver, a square wheel and a low tablet in the console. The lamp lenses are plain blocks, there is no lettering, and the badge is a blank ring. The silver mirrors, the lower intake slits and section shapes are simplified or estimated.
