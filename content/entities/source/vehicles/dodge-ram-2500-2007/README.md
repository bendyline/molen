# 2007 Dodge Ram 2500

![Molen preview](preview.png)

Owner's request (2026-12-07). Third-generation heavy-duty (DH, 2006 facelift) Ram 2500 SLT Quad Cab 4x4, 6.3 ft box, 5.9L Cummins turbo-diesel; pickup. Body 5.784 × 2.019 × 1.996 m, wheelbase 3.569 m, +Y up, +Z forward, ground origin. Reference interpretation for Molen: polygonal bodywork, real window openings, lamp assemblies, cabin furniture and live steering and speed pivots. Trim and dashboard graphics are simplified; handling is gameplay tuning from the dynamics ledger, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=dodge-ram-2500-2007`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Specifications: [Ram pickup, third generation](https://en.wikipedia.org/wiki/Ram_pickup#Third_generation_(2002%E2%80%932008)); [2007 Ram 2500 4x4 Quad Cab 140.5 in. WB specifications](https://www.autoblog.com/buy/2007-Dodge-Ram+2500-SLT_TRX4_Off_Road_Sport_Power_Wagon__4x4_Quad_Cab_140.5_in._WB/specs/).

## References

Photo references (visual research only; no pixels are used in the model):
- [Dodge Ram 2500 SLT 2007 (50215770643)](https://commons.wikimedia.org/wiki/File:Dodge_Ram_2500_SLT_2007_(50215770643).jpg) — RL GNZLZ from Chile, CC BY-SA 2.0 (front three-quarter, facelift grille, lamps and bumper; Bright Silver)
- [Dodge Ram 2500 SLT Quad Cab 2006 (11253584056)](https://commons.wikimedia.org/wiki/File:Dodge_Ram_2500_SLT_Quad_Cab_2006_(11253584056).jpg) — order_242 from Chile, CC BY-SA 2.0 (front three-quarter)
- [06-07 Dodge Ram 2500](https://commons.wikimedia.org/wiki/File:06-07_Dodge_Ram_2500.jpg) — IFCAR, public domain (front three-quarter, Quad Cab side; Flame Red)
- [Dodge Ram 2500 SLT Heavy Duty Quad Cab 2006 (13393926363)](https://commons.wikimedia.org/wiki/File:Dodge_Ram_2500_SLT_Heavy_Duty_Quad_Cab_2006_(13393926363).jpg) — order_242 from Chile, CC BY-SA 2.0 (rear three-quarter, tail lamps, step bumper)
- [2008 Dodge Ram 2500, Front Left, 01-07-2021](https://commons.wikimedia.org/wiki/File:2008_Dodge_Ram_2500,_Front_Left,_01-07-2021.jpg) — SsmIntrigue, CC BY-SA 4.0 (front three-quarter, hood and fender step)
- ['06-'08 Dodge Ram 2500](https://commons.wikimedia.org/wiki/File:%2706-%2708_Dodge_Ram_2500.jpg) — Bull-Doser, public domain (front three-quarter, heavy-duty face and badges)
- [2005 Dodge Ram Side View](https://commons.wikimedia.org/wiki/File:2005_Dodge_Ram_Side_View.jpg) — NickWilson1964, CC BY-SA 4.0 (side profile, third-generation Quad Cab proportions)
- [Dodge Ram 2500 Quad Cab 2008 (14859130376)](https://commons.wikimedia.org/wiki/File:Dodge_Ram_2500_Quad_Cab_2008_(14859130376).jpg) — order_242 from Chile, CC BY-SA 2.0 (side, Brilliant Black paint; aftermarket lift and wheels)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/dodge-ram-2500-2007.mjs`: a hood that drops in a hard step to rounded fenders, a large framed grille, twin round lenses in each lamp, a deep bright bumper with round fog lamps, and tall bed sides. The grille has plain level bars in place of the maker's crossed bars. The cabin is slate grey with a silver centre stack and a bench console; the door cards are simplified.
