# 2019 Acura MDX

![Molen preview](preview.png)

Prompt: add a Mini Cooper, a white 2012 MINI Cooper Countryman and a dark gray 2019 Acura MDX. The existing 2013 MINI Cooper covers the standard hatchback; this is a distinct additional model.

Selected configuration: 3.5 SH-AWD; dark gray. Body 4.983 × 1.974 × 1.712 m, wheelbase 2.819 m, +Y up, +Z forward, ground origin. Driving footprint also includes mirrors and bumper fittings. Colors are authored defaults and the ambient color palette retains the requested paint.

Reference: [manufacturer specifications](https://acuranews.com/en-US/releases/release-b815a17778944b48a636e6f7e33de46e-2019-acura-mdx-specifications-and-features). Dimensions and visual identity are reference-based; trim, cabin layout and handling are simplified, not factory CAD or a performance simulation.

Deterministic recipe-driven polygonal geometry via packages/entities/scripts/road-vehicle-geometry.mjs. Budget: 26,000 triangles, no bitmaps or image-generation prompts. Real window openings, seats, door cards, belts, vents, pedals, mirror/wiper fittings, lamp housings, grille, wheels, fixed brakes and named steering/speed pivots. Doors and body panels are static; display graphics are illustrative.

Generate: node packages/entities/scripts/generate-fleet.mjs --ids=acura-mdx-2019

Import through molen asset import with --id molen.entities.vehicle.acura_mdx_2019 --project content/entities/project.json; verify with asset inspect --verify. The batch showroom and hash-bound render/validation evidence are in content/entities/MINI-ACURA.md and mini-acura-review.json.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2019 Acura MDX SH-AWD front in white NYIAS 2019](https://commons.wikimedia.org/wiki/File:2019_Acura_MDX_SH-AWD_front_in_white_NYIAS_2019.jpg) — Kevauto, CC BY-SA 4.0 (front three-quarter)
- [2018 Acura MDX front three-quarter (pair)](https://hips.hearstapps.com/mtg-prod/65a4018305e4530008b6cae2/2018-acura-mdx-front-three-quarter-03.jpg) — MotorTrend, press photo, visual research only (front and rear three-quarter, same 2017-2020 facelift body)
- [2019 Acura MDX SH-AWD rear in white NYIAS 2019](https://commons.wikimedia.org/wiki/File:2019_Acura_MDX_SH-AWD_rear_in_white_NYIAS_2019.jpg) — Kevauto, CC BY-SA 4.0 (rear three-quarter)
- [2018 Acura MDX rear three-quarter in motion](https://hips.hearstapps.com/mtg-prod/65a4018305e4530008b6cae0/2018-acura-mdx-rear-three-quarter-in-motion-02.jpg) — MotorTrend, press photo, visual research only (rear three-quarter)
- [Former Lloyd's Antiques; Eastport, NY](https://commons.wikimedia.org/wiki/File:Former_Lloyd%27s_Antiques;_Eastport,_NY.jpg) — DanTD, CC BY-SA 4.0 (side)
- [2018 Acura MDX dashboard](https://hips.hearstapps.com/mtg-prod/65a4017159ad1f00089d7bc8/2018-acura-mdx-dashboard.jpg) — MotorTrend, press photo, visual research only (dashboard)
