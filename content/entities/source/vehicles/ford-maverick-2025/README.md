# 2025 Ford Maverick

![Molen preview](preview.png)

XLT hybrid; pickup. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 5.075 × 1.844 × 1.745 m (body, excluding mirrors); wheelbase 3.076 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=ford-maverick-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=ford-maverick-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://s205.q4cdn.com/882619693/files/doc_news/2026/Jan/06/Ford-U-S-Q4-2025-Sales-Release.pdf)
- [Manufacturer reference](https://content.fordpro.com/content/dam/fordpro/us/en-us/pdf/fleet-vehicles/fleet-solutions/2025_FordPro_Solutions_Guide.pdf)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2025 Ford Maverick XLT, front 4.15.25.jpg](https://commons.wikimedia.org/wiki/File:2025_Ford_Maverick_XLT,_front_4.15.25.jpg) — Kevauto, CC BY-SA 4.0 (front three-quarter)
- [25 Ford Maverick XLT.jpg](https://commons.wikimedia.org/wiki/File:25_Ford_Maverick_XLT.jpg) — HJUdall, CC0 (front three-quarter, side, Azure Gray)
- [2025 Ford Maverick XLT FX4, rear 4.15.25.jpg](https://commons.wikimedia.org/wiki/File:2025_Ford_Maverick_XLT_FX4,_rear_4.15.25.jpg) — Kevauto, CC BY-SA 4.0 (rear three-quarter)
- [2022 Ford Maverick interior.jpg](https://commons.wikimedia.org/wiki/File:2022_Ford_Maverick_interior.jpg) — deathpallie325, CC BY-SA 4.0 (dashboard, pre-facelift)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/ford-maverick-2025.mjs`: a low, boxy body with a nearly level hood, a shallow grille between square-lensed lamps, a deep dark lower bumper, a small fender vent and a short tall-sided bed. The lamps have one level running light in place of the maker's C-shaped signature. No side-on photo was at hand, so the side creases and window line are estimated from the three-quarter photos. The cabin has a blue-grey plank dash and navy seat centres; the seat colour is estimated.
