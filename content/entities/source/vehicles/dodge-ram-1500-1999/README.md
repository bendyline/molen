# 1999 Dodge Ram 1500

![Molen preview](preview.png)

Owner's request (2026-12-07). Second-generation (BR/BE, 1998 facelift) Ram 1500 SLT Quad Cab 4x4, 6.5 ft box, 5.9L Magnum V8; pickup. Body 5.692 × 2.017 × 1.943 m, wheelbase 3.523 m, +Y up, +Z forward, ground origin. Reference interpretation for Molen: polygonal bodywork, real window openings, lamp assemblies, cabin furniture and live steering and speed pivots. Trim and dashboard graphics are simplified; handling is gameplay tuning from the dynamics ledger, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=dodge-ram-1500-1999`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Specifications: [Ram pickup, second generation](https://en.wikipedia.org/wiki/Ram_pickup#Second_generation_(1994%E2%80%932002)); [1999 Ram 1500 Quad Cab 138.7 in. WB specifications](https://www.autoblog.com/buy/1999-Dodge-Ram+1500-ST__4x2_Quad_Cab_138.7_in._WB/specs/).

## References

Photo references (visual research only; no pixels are used in the model):
- [Dodge Ram 1500 SLT V8 Quad Cab 4x4 1999 (14908406316)](https://commons.wikimedia.org/wiki/File:Dodge_Ram_1500_SLT_V8_Quad_Cab_4x4_1999_(14908406316).jpg) — order_242 from Chile, CC BY-SA 2.0 (front three-quarter, grille, lamps, bumper; Bright White)
- [Dodge Ram 1500 V8 SLT Laramie Quad Cab 1999 (16618133525)](https://commons.wikimedia.org/wiki/File:Dodge_Ram_1500_V8_SLT_Laramie_Quad_Cab_1999_(16618133525).jpg) — order_242 from Chile, CC BY-SA 2.0 (side three-quarter, Quad Cab doors, wheels; Light Driftwood)
- [1998 Dodge Ram 1500 SLT, front 2.29.20](https://commons.wikimedia.org/wiki/File:1998_Dodge_Ram_1500_SLT,_front_2.29.20.jpg) — Kevauto, CC BY-SA 4.0 (front three-quarter, SLT silver lower two-tone)
- [1996 Dodge Ram 1500 Side view](https://commons.wikimedia.org/wiki/File:1996_Dodge_Ram_1500_Side_view.jpg) — NickWilson1964, CC BY-SA 4.0 (side profile, proportions; Flame Red)
- [Dodge RAM 2500 front 20071031](https://commons.wikimedia.org/wiki/File:Dodge_RAM_2500_front_20071031.jpg) — Rudolf Stricker, CC BY-SA 3.0 (front three-quarter, Patriot Blue with silver lower two-tone)
- [Dodge RAM 2500 rear 20071031](https://commons.wikimedia.org/wiki/File:Dodge_RAM_2500_rear_20071031.jpg) — Rudolf Stricker, CC BY-SA 3.0 (rear three-quarter, tail lamps, chrome step bumper)
- [2000 Dodge Ram 1500, Rear Right, 07-20-2020](https://commons.wikimedia.org/wiki/File:2000_Dodge_Ram_1500,_Rear_Right,_07-20-2020.jpg) — SsmIntrigue, CC BY-SA 4.0 (rear three-quarter)
- [2002 Dodge Ram 2500 SLT Plus package interior.](https://commons.wikimedia.org/wiki/File:2002_Dodge_Ram_2500_SLT_Plus_package_interior..jpg) — Dana60Cummins, CC BY-SA 3.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/dodge-ram-1500-1999.mjs`: the big-rig front: a high narrow hood that drops to low separate fenders, an upright grille standing between them, wide lamps with amber corners, a deep bright bumper and full arches. The grille has plain level bars in place of the maker's crossed bars. The cabin's tan plastics and dark wood grain follow the dashboard photo; the door cards are simplified.
