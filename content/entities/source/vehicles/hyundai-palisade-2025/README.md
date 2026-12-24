# 2025 Hyundai Palisade

![Molen preview](preview.png)

SEL; suv. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 4.995 × 1.976 × 1.75 m (body, excluding mirrors); wheelbase 2.9 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=hyundai-palisade-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=hyundai-palisade-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://www.hyundainews.com/releases/4182)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [23 Hyundai Palisade Limited](https://commons.wikimedia.org/wiki/File:23_Hyundai_Palisade_Limited.jpg) — HJUdall, CC0 (front three-quarter, facelift)
- [2024 Hyundai Palisade SEL Premium in Abyss Black Pearl, rear left](https://commons.wikimedia.org/wiki/File:2024_Hyundai_Palisade_SEL_Premium_in_Abyss_Black_Pearl,_rear_left.jpg) — Mr.choppers, CC BY-SA 3.0 (rear three-quarter, SEL)
- [Hyundai Palisade Calligraphy LX2 FL Abyss Black Pearl (1)](https://commons.wikimedia.org/wiki/File:Hyundai_Palisade_Calligraphy_LX2_FL_Abyss_Black_Pearl_(1).jpg) — Damian B Oh, CC BY-SA 4.0 (side profile)
- [2023 Hyundai Palisade interior](https://commons.wikimedia.org/wiki/File:2023_Hyundai_Palisade_interior.jpg) — deathpallie325, CC BY-SA 4.0 (dashboard, from the 2026-11-27 interior review)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/hyundai-palisade-2025.mjs`: a grille of staggered bright blocks across the whole nose, lamps stacked in tall posts at the corners, one bright line that runs over the doors and down the pillar behind them, tall upright tail lamps and a broad silver lip. The colour is now a dark burgundy. The cabin is cream and taupe with a wood band, joined screens, a four-spoke wheel and captain's chairs. The grille's blocks and the lamp posts are plain rectangles, not the maker's pattern, and the badge is a plain ring. Section shapes and the seats are estimated.
