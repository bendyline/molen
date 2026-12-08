# 2025 Honda Accord

![Molen preview](preview.png)

EX-L hybrid; sedan. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 4.971 × 1.862 × 1.45 m (body, excluding mirrors); wheelbase 2.83 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=honda-accord-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=honda-accord-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://www.hondainfocenter.com/2025/CR-V/Feature-Guide/Specifications/)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2023 Honda Accord EX in Canyon River Blue Metallic, Front Left, 04-07-2023.jpg](https://commons.wikimedia.org/wiki/File:2023_Honda_Accord_EX_in_Canyon_River_Blue_Metallic,_Front_Left,_04-07-2023.jpg) — Elise240SX, CC BY-SA 4.0 (front three-quarter, side)
- [File:2023 Honda Accord EX in Meteoroid Grey Metallic, Rear Left, 03-17-2023.jpg](https://commons.wikimedia.org/wiki/File:2023_Honda_Accord_EX_in_Meteoroid_Grey_Metallic,_Rear_Left,_03-17-2023.jpg) — Elise240SX, CC BY-SA 4.0 (rear three-quarter, side)
- [File:2023 Honda Accord front view.jpg](https://commons.wikimedia.org/wiki/File:2023_Honda_Accord_front_view.jpg) — deathpallie325, CC BY-SA 4.0 (front three-quarter)
- [File:2023 Honda Accord rear view.jpg](https://commons.wikimedia.org/wiki/File:2023_Honda_Accord_rear_view.jpg) — deathpallie325, CC BY-SA 4.0 (rear three-quarter)
- [File:2023 Honda Accord interior.jpg](https://commons.wikimedia.org/wiki/File:2023_Honda_Accord_interior.jpg) — deathpallie325, CC BY-SA 4.0 (dashboard)
