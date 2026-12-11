# 2025 Nissan Altima

![Molen preview](preview.png)

SV; sedan. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 4.9 × 1.852 × 1.447 m (body, excluding mirrors); wheelbase 2.824 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=nissan-altima-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=nissan-altima-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://usa.nissannews.com/en-US/nissan-press-kit-by-model)
- [Manufacturer reference](https://www.nissanusa.com/content/dam/Nissan/us/vehicle-brochures/2025/2025-nissan-rogue-brochure-en.pdf)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2023 Nissan Altima SV in Scarlet Ember Tintcoat, Front Left, 09-12-2023.jpg](https://commons.wikimedia.org/wiki/File:2023_Nissan_Altima_SV_in_Scarlet_Ember_Tintcoat,_Front_Left,_09-12-2023.jpg) — Elise240SX, CC BY-SA 4.0 (front three-quarter, side)
- [File:2023 Nissan Altima SV in Scarlet Ember Tintcoat, Rear Right, 09-12-2023.jpg](https://commons.wikimedia.org/wiki/File:2023_Nissan_Altima_SV_in_Scarlet_Ember_Tintcoat,_Rear_Right,_09-12-2023.jpg) — Elise240SX, CC BY-SA 4.0 (rear three-quarter, side)
- [File:2023 Nissan Altima front end.jpg](https://commons.wikimedia.org/wiki/File:2023_Nissan_Altima_front_end.jpg) — deathpallie325, CC BY-SA 4.0 (front three-quarter)
- [File:2023 Nissan Altima rear end.jpg](https://commons.wikimedia.org/wiki/File:2023_Nissan_Altima_rear_end.jpg) — deathpallie325, CC BY-SA 4.0 (rear three-quarter)
- [File:2023 Nissan Altima interior.jpg](https://commons.wikimedia.org/wiki/File:2023_Nissan_Altima_interior.jpg) — deathpallie325, CC BY-SA 4.0 (dashboard)
