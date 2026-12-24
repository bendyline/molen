# 2025 Kia Telluride

![Molen preview](preview.png)

EX; suv. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 5.001 × 1.989 × 1.75 m (body, excluding mirrors); wheelbase 2.9 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=kia-telluride-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=kia-telluride-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://www.kiamedia.com/us/en/models/telluride/2025/specifications)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2023 Kia Telluride front end (cropped)](https://commons.wikimedia.org/wiki/File:2023_Kia_Telluride_front_end_(cropped).jpg) — deathpallie325, CC BY-SA 4.0 (front three-quarter, facelift)
- [2023 Kia Telluride rear end (cropped)](https://commons.wikimedia.org/wiki/File:2023_Kia_Telluride_rear_end_(cropped).jpg) — deathpallie325, CC BY-SA 4.0 (rear three-quarter, facelift)
- [2022 Kia Telluride EX (facelift), front 4.16.23](https://commons.wikimedia.org/wiki/File:2022_Kia_Telluride_EX_(facelift),_front_4.16.23.jpg) — Kevauto, CC BY-SA 4.0 (front three-quarter and side, EX body)
- [2023 Kia Telluride interior](https://commons.wikimedia.org/wiki/File:2023_Kia_Telluride_interior.jpg) — deathpallie325, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

`packages/entities/scripts/road/cars/kia-telluride-2025.mjs` draws a tall, square body with a long level roof, upright corner lamps beside a wide framed grille, a bright window line that turns up round the last pane, and upright tail lamps with an arm running forward along the side. The cabin has its own upright dash, blade screens, lounge seats and second-row captain's chairs. The lamp graphics and grille mesh are simplified to plain bars and blocks. No true side view was available, so side proportions are estimated from three-quarter photos.
