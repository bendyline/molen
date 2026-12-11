# 2025 Ford Explorer

![Molen preview](preview.png)

Active; suv. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 5.05 × 2.004 × 1.783 m (body, excluding mirrors); wheelbase 3.025 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=ford-explorer-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=ford-explorer-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://s205.q4cdn.com/882619693/files/doc_news/2026/Jan/06/Ford-U-S-Q4-2025-Sales-Release.pdf)
- [Manufacturer reference](https://content.fordpro.com/content/dam/fordpro/us/en-us/pdf/fleet-vehicles/fleet-solutions/2025_FordPro_Solutions_Guide.pdf)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2025 Ford Explorer ST-Line front view](https://hips.hearstapps.com/mtg-prod/65f7f24571431700086d3ccc/013-2025-ford-explorer-st-line-front-view.jpg) — MotorTrend, press photo, visual research only (front)
- [2025 Ford Explorer Platinum front three-quarters](https://hips.hearstapps.com/mtg-prod/65f7f23cf2fb0600083ac3ff/022-2025-ford-explorer-platmium-front-three-quarters-view.jpg) — MotorTrend, press photo, visual research only (front three-quarter)
- [2025 Ford Explorer ST-Line rear view](https://hips.hearstapps.com/mtg-prod/65f7f255db48d40008fcc04b/004-2025-ford-explorer-st-line-rear-view.jpg) — MotorTrend, press photo, visual research only (rear three-quarter detail)
- [Ford Explorer XLT 2024](https://commons.wikimedia.org/wiki/File:Ford_Explorer_XLT_2024.jpg) — RL GNZLZ, CC BY-SA 4.0 (side, from the 2026-10-29 proportion review)
- [2025 Ford Explorer ST-Line front dashboard](https://hips.hearstapps.com/mtg-prod/65f7f24d1539850008c4b3e2/027-2025-ford-explorer-st-line-front-dashabord.jpg) — MotorTrend, press photo, visual research only (dashboard)
