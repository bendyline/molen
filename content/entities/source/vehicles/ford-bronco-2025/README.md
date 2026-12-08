# 2025 Ford Bronco

![Molen preview](preview.png)

Big Bend four-door hardtop; offroad. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 4.811 × 1.928 × 1.854 m (body, excluding mirrors); wheelbase 2.95 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=ford-bronco-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=ford-bronco-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://s205.q4cdn.com/882619693/files/doc_news/2026/Jan/06/Ford-U-S-Q4-2025-Sales-Release.pdf)
- [Manufacturer reference](https://content.fordpro.com/content/dam/fordpro/us/en-us/pdf/fleet-vehicles/fleet-solutions/2025_FordPro_Solutions_Guide.pdf)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2021 Ford Bronco Outer Banks 4-dr in Area 51, front right.jpg](https://commons.wikimedia.org/wiki/File:2021_Ford_Bronco_Outer_Banks_4-dr_in_Area_51,_front_right.jpg) — Mr.choppers, CC BY-SA 3.0 (front three-quarter)
- [File:2021 Ford Bronco Outer Banks 4-dr in Area 51, rear right.jpg](https://commons.wikimedia.org/wiki/File:2021_Ford_Bronco_Outer_Banks_4-dr_in_Area_51,_rear_right.jpg) — Mr.choppers, CC BY-SA 3.0 (rear three-quarter)
- [File:Ford Bronco 2.7 4 Door Outer Banks U725 Area 51 (8).jpg](https://commons.wikimedia.org/wiki/File:Ford_Bronco_2.7_4_Door_Outer_Banks_U725_Area_51_%288%29.jpg) — Damian B Oh, CC BY-SA 4.0 (side)
- [File:2022 Ford Bronco interior.jpg](https://commons.wikimedia.org/wiki/File:2022_Ford_Bronco_interior.jpg) — deathpallie325, CC BY-SA 4.0 (dashboard)
