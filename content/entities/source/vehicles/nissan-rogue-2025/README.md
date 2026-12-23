# 2025 Nissan Rogue

![Molen preview](preview.png)

SV; suv. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 4.648 × 1.839 × 1.689 m (body, excluding mirrors); wheelbase 2.705 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=nissan-rogue-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=nissan-rogue-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://usa.nissannews.com/en-US/nissan-press-kit-by-model)
- [Manufacturer reference](https://www.nissanusa.com/content/dam/Nissan/us/vehicle-brochures/2025/2025-nissan-rogue-brochure-en.pdf)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2024 Nissan Rogue SV Moonroof in Gun Metallic, front right, 2026-06-14.jpg](https://commons.wikimedia.org/wiki/File:2024_Nissan_Rogue_SV_Moonroof_in_Gun_Metallic,_front_right,_2026-06-14.jpg) — Elise240SX, CC BY-SA 4.0 (front three-quarter)
- [File:2024 Nissan Rogue SV rear left, Atlanta, GA.jpg](https://commons.wikimedia.org/wiki/File:2024_Nissan_Rogue_SV_rear_left,_Atlanta,_GA.jpg) — BuickCentury04, CC BY-SA 4.0 (rear three-quarter)
- [File:24 Nissan Rogue SV.jpg](https://commons.wikimedia.org/wiki/File:24_Nissan_Rogue_SV.jpg) — HJUdall, CC0 (exterior)
- [File:2021 Nissan Rogue Platinum.jpg](https://commons.wikimedia.org/wiki/File:2021_Nissan_Rogue_Platinum.jpg) — DestinationFearFan, CC BY-SA 4.0 (side, shallow angle)
- [File:2025 Nissan Rogue interior.jpg](https://commons.wikimedia.org/wiki/File:2025_Nissan_Rogue_interior.jpg) — Deathpallie325, CC BY 4.0 (dashboard)

## Coachwork (2026-12-22)

`packages/entities/scripts/road/cars/nissan-rogue-2025.mjs` draws a blunt nose with lamps on two levels, a bright upper window line over a last side pane that turns up sharply, a painted rear pillar, and sill cladding that steps up ahead of the rear wheel. The cabin has its own arched dash with a standing centre screen and a bridge console. The grille is a plain tapering panel of level bright bars, not the maker's V-shaped frame. No true side view was available, so side proportions are estimated from three-quarter and shallow-angle photos.
