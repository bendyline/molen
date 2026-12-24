# 2025 Jeep Grand Cherokee

![Molen preview](preview.png)

Limited two-row; suv. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 4.915 × 1.979 × 1.798 m (body, excluding mirrors); wheelbase 2.964 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=jeep-grand-cherokee-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=jeep-grand-cherokee-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://www.jeep.ca/en/grandcherokee/2025/models)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2025 Jeep Grand Cherokee Laredo in Silver Zynith, front left, 2025-08-24](https://commons.wikimedia.org/wiki/File:2025_Jeep_Grand_Cherokee_Laredo_in_Silver_Zynith,_front_left,_2025-08-24.jpg) — Elise240SX, CC BY-SA 4.0 (front three-quarter and side, from the 2026-10-29 proportion review)
- [2022 Jeep Grand Cherokee Limited, rear 4.24.23](https://commons.wikimedia.org/wiki/File:2022_Jeep_Grand_Cherokee_Limited,_rear_4.24.23.jpg) — Kevauto, CC BY-SA 4.0 (rear three-quarter, Limited)

That pass also looked at three press photos. They are not openly licensed, so they are no longer references:
the coachwork below was drawn without them. Some measurements in the recipe date from that pass.

## Coachwork (2026-12-22)

`packages/entities/scripts/road/cars/jeep-grand-cherokee-2025.mjs` draws a level hood over an upright nose, a straight belt line, a painted rear pillar that leans forward, bright trim over the windows, and slim tail lamps joined by a black band. The cabin has its own wave dash, box cluster and high tunnel console. The grille is deliberately a wide panel of level bars, not the maker's row of upright slots. The shapes follow only the two Wikimedia Commons photos listed above; neither is a true side view, so side proportions are estimated from three-quarter views.
