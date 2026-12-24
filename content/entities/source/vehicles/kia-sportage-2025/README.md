# 2025 Kia Sportage

![Molen preview](preview.png)

EX; suv. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 4.661 × 1.864 × 1.66 m (body, excluding mirrors); wheelbase 2.756 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=kia-sportage-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=kia-sportage-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Kia Sportage, fifth generation (Wikipedia)](https://en.wikipedia.org/wiki/Kia_Sportage)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:Kia Sportage EX 2023 (52550365085).jpg](https://commons.wikimedia.org/wiki/File:Kia_Sportage_EX_2023_(52550365085).jpg) — RL GNZLZ from Chile, CC BY-SA 2.0 (front three-quarter)
- [File:2023 Kia Sportage X-Line AWD, front right, 12-08-2022.jpg](https://commons.wikimedia.org/wiki/File:2023_Kia_Sportage_X-Line_AWD,_front_right,_12-08-2022.jpg) — MercurySable99, CC BY-SA 4.0 (front three-quarter)
- [File:2023 Kia Sportage LX in Gravity Grey, Rear Left, 05-22-2022.jpg](https://commons.wikimedia.org/wiki/File:2023_Kia_Sportage_LX_in_Gravity_Grey,_Rear_Left,_05-22-2022.jpg) — Elise240SX, CC BY-SA 4.0 (rear three-quarter)
- [File:Kia Sportage Limited 2022 (54272299674).jpg](https://commons.wikimedia.org/wiki/File:Kia_Sportage_Limited_2022_(54272299674).jpg) — RL GNZLZ from Chile, CC BY-SA 2.0 (side, shallow angle)
- [File:Kia Sportage NQ5 Black Interior (1).jpg](https://commons.wikimedia.org/wiki/File:Kia_Sportage_NQ5_Black_Interior_(1).jpg) — Damian B Oh, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

`packages/entities/scripts/road/cars/kia-sportage-2025.mjs` draws a wide nose under a black brow, tall dark lamps each with one slanted light bar, a bright lower window line that flicks up into a polished blade on the rear pillar, a sill strip that rises toward the rear wheel, and notched tail lamps. The cabin has its own driver-facing dash with one long blade of screens. The running lights and the grille mesh are simplified to plain shapes. No true side view was available, so side proportions are estimated from three-quarter and shallow-angle photos.
