# 2020 Dodge Charger

![Molen preview](preview.png)

Owner's request (2026-12-07). R/T 5.7L HEMI sedan (LD generation, 2015–2023 facelift); sedan. Body 5.04 × 1.905 × 1.479 m, wheelbase 3.052 m, +Y up, +Z forward, ground origin. Reference interpretation for Molen: polygonal bodywork, real window openings, lamp assemblies, cabin furniture and live steering and speed pivots. Trim and dashboard graphics are simplified; handling is gameplay tuning from the dynamics ledger, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=dodge-charger-2020`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

References:
- [Reference](https://media.stellantisnorthamerica.com/newsrelease.do?id=21134&mid=1)

## References

Photo references (visual research only; no pixels are used in the model):
- [19 Dodge Charger RT](https://commons.wikimedia.org/wiki/File:19_Dodge_Charger_RT.jpg) — HJUdall, CC0 (front three-quarter)
- [21 Dodge Charger RT](https://commons.wikimedia.org/wiki/File:21_Dodge_Charger_RT.jpg) — HJUdall, CC0 (front three-quarter)
- ['17 Dodge Charger Daytona (MIAS '17)](https://commons.wikimedia.org/wiki/File:%2717_Dodge_Charger_Daytona_(MIAS_%2717).jpg) — Bull-Doser, Public domain (front three-quarter)
- [Red Dodge Charger LD on N Jones Blvd](https://commons.wikimedia.org/wiki/File:Red_Dodge_Charger_LD_on_N_Jones_Blvd.jpg) — Noah Wulf, CC BY-SA 4.0 (front, lit lamps)
- [New York State Police Dodge Charger (Right side view)](https://commons.wikimedia.org/wiki/File:New_York_State_Police_Dodge_Charger_(Right_side_view).jpg) — Jason Lawrence, CC BY 2.0 (profile)
- [2019 Dodge Charger SXT in B5 Blue Pearl, Rear Right, 05-21-2022](https://commons.wikimedia.org/wiki/File:2019_Dodge_Charger_SXT_in_B5_Blue_Pearl,_Rear_Right,_05-21-2022.jpg) — Elise240SX, CC BY-SA 4.0 (rear three-quarter)
- [2021 Dodge Charger Scat Pack, rear right (Cruisin' the River Lowellville Car Show, June 19th, 2023)](https://commons.wikimedia.org/wiki/File:2021_Dodge_Charger_Scat_Pack,_rear_right_(Cruisin%27_the_River_Lowellville_Car_Show,_June_19th,_2023).jpg) — MercurySable99, CC BY-SA 4.0 (rear three-quarter)
- [2021 Dodge Charger in Triple Nickel 1of2](https://commons.wikimedia.org/wiki/File:2021_Dodge_Charger_in_Triple_Nickel_1of2.jpg) — CZmarlin (Christopher Ziemnowicz), CC BY-SA 4.0 (front three-quarter)
- [Dodge Charger (2015) Sindelfingen 2020 IMG 2401](https://commons.wikimedia.org/wiki/File:Dodge_Charger_(2015)_Sindelfingen_2020_IMG_2401.jpg) — Alexander Migl, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/dodge-charger-2020.mjs`: a low full-width dark band that holds the grille and smoked lamps under the hood's brow, a hood scoop, a fast roof, a body side that dips through the doors and rises into the rear haunch, and a wide dark tail panel. The cabin is black, with two dials in a squared hood and a screen set in one framed panel. The tail is a level red bar with a block at each end, not the maker's unbroken loop of light, and the grille is plain hexagon mesh with a blank ring for a badge. The scoop, mesh and section shapes are simplified or estimated.
