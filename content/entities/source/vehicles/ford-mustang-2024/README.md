# 2024 Ford Mustang

![Molen preview](preview.png)

GT fastback; coupe. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 4.811 × 1.915 × 1.398 m (body, excluding mirrors); wheelbase 2.72 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions; the lines of the body, its lamps and openings, and the cabin's furniture are drawn in packages/entities/scripts/road/cars/ford-mustang-2024.mjs. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=ford-mustang-2024`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=ford-mustang-2024`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://s205.q4cdn.com/882619693/files/doc_news/2026/Jan/06/Ford-U-S-Q4-2025-Sales-Release.pdf)
- [Manufacturer reference](https://content.fordpro.com/content/dam/fordpro/us/en-us/pdf/fleet-vehicles/fleet-solutions/2025_FordPro_Solutions_Guide.pdf)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Ford Mustang S650 5.0 GT Race Red 01](https://commons.wikimedia.org/wiki/File:Ford_Mustang_S650_5.0_GT_Race_Red_01.jpg) — Ethan Llamas, CC BY-SA 4.0 (front three-quarter)
- [2024 Ford Mustang 5.0 GT in Race Red, front left](https://commons.wikimedia.org/wiki/File:2024_Ford_Mustang_5.0_GT_in_Race_Red,_front_left.jpg) — Ethan Llamas, CC BY-SA 4.0 (front three-quarter)
- [2024 Ford Mustang GT 5.0 v8](https://commons.wikimedia.org/wiki/File:2024_Ford_Mustang_GT_5.0_v8.jpg) — Fercavanha, CC0 (front three-quarter)
- [Ford Mustang S650 5.0 GT Race Red 02](https://commons.wikimedia.org/wiki/File:Ford_Mustang_S650_5.0_GT_Race_Red_02.jpg) — Ethan Llamas, CC BY-SA 4.0 (rear three-quarter)
- [Ford Mustang GT (S650) Washington DC Metro Area, USA](https://commons.wikimedia.org/wiki/File:Ford_Mustang_GT_(S650)_Washington_DC_Metro_Area,_USA.jpg) — OWS Photography, CC BY 4.0 (rear three-quarter, near profile)
- [Ford Mustang S650 5.0 GT interior](https://commons.wikimedia.org/wiki/File:Ford_Mustang_S650_5.0_GT_interior.jpg) — Ethan Llamas, CC BY-SA 4.0 (dashboard)
- [Ford Mustang EcoBoost Coupé (2024) (53621605839)](https://commons.wikimedia.org/wiki/File:Ford_Mustang_EcoBoost_Coup%C3%A9_(2024)_(53621605839).jpg) — Charles from Port Chester, New York, CC BY 2.0 (side profile)
- [Ford Mustang VII GT DSC 0731](https://commons.wikimedia.org/wiki/File:Ford_Mustang_VII_GT_DSC_0731.jpg) — Alexander-93, CC BY-SA 4.0 (front three-quarter)
- [Ford Mustang VII GT DSC 0744](https://commons.wikimedia.org/wiki/File:Ford_Mustang_VII_GT_DSC_0744.jpg) — Alexander-93, CC BY-SA 4.0 (rear three-quarter)
- [2025 Ford Mustang GT 5.0 rear](https://commons.wikimedia.org/wiki/File:2025_Ford_Mustang_GT_5.0_rear.jpg) — LuvsMG481, CC BY-SA 4.0 (rear three-quarter, near profile)
- [Potsdam 20261016 Ford Mustang VII 03](https://commons.wikimedia.org/wiki/File:Potsdam_20261016_Ford_Mustang_VII_03.jpg) — NutzerAusBerlin, CC0 (front three-quarter, face)
- [Potsdam 20261016 Ford Mustang VII 04](https://commons.wikimedia.org/wiki/File:Potsdam_20261016_Ford_Mustang_VII_04.jpg) — NutzerAusBerlin, CC0 (rear)

## Coachwork (2026-12-22)

`packages/entities/scripts/road/cars/ford-mustang-2024.mjs` draws the long hood with its outlet, slim lamps beside a deep six-sided grille, kinked corner ducts, the fold rising over the rear hips, the fastback window line and a dark recess across the tail. The cabin joins the gauges and the centre screen under one blade-shaped hood. The three-part running lights and tail lamps that mark the real car are replaced: one light line in front, one deep red lens split by a clear strip behind, and a plain ring for the badge.
