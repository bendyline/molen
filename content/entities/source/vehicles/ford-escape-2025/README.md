# 2025 Ford Escape

![Molen preview](preview.png)

Active; suv. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 4.585 × 1.882 × 1.679 m (body, excluding mirrors); wheelbase 2.71 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=ford-escape-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=ford-escape-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://s205.q4cdn.com/882619693/files/doc_news/2026/Jan/06/Ford-U-S-Q4-2025-Sales-Release.pdf)
- [Manufacturer reference](https://content.fordpro.com/content/dam/fordpro/us/en-us/pdf/fleet-vehicles/fleet-solutions/2025_FordPro_Solutions_Guide.pdf)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2023 Ford Escape front view (cropped)](https://commons.wikimedia.org/wiki/File:2023_Ford_Escape_front_view_(cropped).jpg) — deathpallie325, CC BY-SA 4.0 (front three-quarter, ST-Line in Vapor Blue)
- [2023 Ford Escape rear view (cropped)](https://commons.wikimedia.org/wiki/File:2023_Ford_Escape_rear_view_(cropped).jpg) — deathpallie325, CC BY-SA 4.0 (rear three-quarter)
- [Ford Escape ST-Line PHEV (2023) (53488853122)](https://commons.wikimedia.org/wiki/File:Ford_Escape_ST-Line_PHEV_(2023)_(53488853122).jpg) — Charles from Port Chester, New York, CC BY 2.0 (high rear three-quarter)
- [2020-2022 Ford Escape OVI](https://commons.wikimedia.org/wiki/File:2020-2022_Ford_Escape_OVI.png) — Bull-Doser, public domain (side profile, same body before the facelift)
- [2024 Ford Escape Plug-in Hybrid interior](https://commons.wikimedia.org/wiki/File:2024_Ford_Escape_Plug-in_Hybrid_interior.jpg) — Deathpallie325, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/ford-escape-2025.mjs`: a round-shouldered, car-like body whose nose falls away under a high cowl, a window line that climbs to a sharp point, long wedge headlamps, a rounded mouth with rows of short dashes, and large tail lamps lying across the corners. The cabin has a tall tablet, a hooded instrument screen and a rotary selector. The badge is a plain ring. The side was fitted to the 2020-2022 body and the ends to 2023 photographs, since both share this body.
