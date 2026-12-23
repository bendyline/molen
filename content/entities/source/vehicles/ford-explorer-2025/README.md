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
- [Ford Explorer XLT 2024](https://commons.wikimedia.org/wiki/File:Ford_Explorer_XLT_2024.jpg) — RL GNZLZ, CC BY-SA 4.0 (side, from the 2026-10-29 proportion review)

That pass also looked at four press photos. They are not openly licensed, so they are no longer references:
the coachwork below was drawn without them. Some measurements in the recipe date from that pass.

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/ford-explorer-2025.mjs`: a long, level, square-shouldered body, a broad painted pillar leaning forward behind the rear doors, a long third-row window that runs into the tailgate glass, a tall grille with rows of short dashes and tail lamps square on the corners. The cabin has a shelf-like dash, a tall tablet, a rotary selector and captain's chairs. The only openly licensed photograph found is the side view of a 2024 car, so the nose, the lamps and the tail are generic estimates of the 2025 face rather than a fit to it. The badge is a plain ring.

Photo references added (visual research only):
- [2025 Ford Explorer Active (facelift), front 12.20.24](https://commons.wikimedia.org/wiki/File:2025_Ford_Explorer_Active_(facelift),_front_12.20.24.jpg) — Kevauto, CC BY-SA 4.0 (front three-quarter)
- [2025 Ford Explorer Active (facelift), rear 12.20.24](https://commons.wikimedia.org/wiki/File:2025_Ford_Explorer_Active_(facelift),_rear_12.20.24.jpg) — Kevauto, CC BY-SA 4.0 (rear three-quarter)
- [Ford Explorer 2.3L EcoBoost 4WD Platinum U625 FL Agate Black Metallic (2)](https://commons.wikimedia.org/wiki/File:Ford_Explorer_2.3L_EcoBoost_4WD_Platinum_U625_FL_Agate_Black_Metallic_(2).jpg) — Damian B Oh, CC BY-SA 4.0 (front)
