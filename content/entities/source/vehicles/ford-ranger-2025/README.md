# 2025 Ford Ranger

![Molen preview](preview.png)

XLT SuperCrew; pickup. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 5.35 × 1.918 × 1.884 m (body, excluding mirrors); wheelbase 3.27 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=ford-ranger-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=ford-ranger-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://s205.q4cdn.com/882619693/files/doc_news/2026/Jan/06/Ford-U-S-Q4-2025-Sales-Release.pdf)
- [Manufacturer reference](https://content.fordpro.com/content/dam/fordpro/us/en-us/pdf/fleet-vehicles/fleet-solutions/2025_FordPro_Solutions_Guide.pdf)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2024 Ford Ranger V6 Limited (Argentina), front side.jpg](https://commons.wikimedia.org/wiki/File:2024_Ford_Ranger_V6_Limited_(Argentina),_front_side.jpg) — Just a Man, CC BY 4.0 (front three-quarter)
- [2024 Ford Ranger V6 Limited (Argentina), rear side.jpg](https://commons.wikimedia.org/wiki/File:2024_Ford_Ranger_V6_Limited_(Argentina),_rear_side.jpg) — Just a Man, CC BY 4.0 (rear three-quarter)
- [2024 Ford Ranger V6 Limited (Argentina), side.jpg](https://commons.wikimedia.org/wiki/File:2024_Ford_Ranger_V6_Limited_(Argentina),_side.jpg) — Just a Man, CC BY 4.0 (side profile)
- [2024 Ford Ranger interior.jpg](https://commons.wikimedia.org/wiki/File:2024_Ford_Ranger_interior.jpg) — Deathpallie325, CC BY 4.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/ford-ranger-2025.mjs`: an upright face with a two-deck grille crossed by one bright bar, tall square-lensed lamps, a clamshell hood, a straight shoulder over squared arches and a fender vent. The lamps have one level running light in place of the maker's C-shaped signature. The cabin has a black shelf dash around the tall screen and dark grey seats; the seat colours are estimated.
