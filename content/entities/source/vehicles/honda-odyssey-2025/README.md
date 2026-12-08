# 2025 Honda Odyssey

![Molen preview](preview.png)

EX-L; van. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 5.212 × 1.994 × 1.767 m (body, excluding mirrors); wheelbase 3 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=honda-odyssey-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=honda-odyssey-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://www.hondainfocenter.com/2025/CR-V/Feature-Guide/Specifications/)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2025 Honda Odyssey front view](https://commons.wikimedia.org/wiki/File:2025_Honda_Odyssey_front_view.jpg) — Deathpallie325, CC BY 4.0 (front three-quarter)
- [2025 Honda Odyssey rear view](https://commons.wikimedia.org/wiki/File:2025_Honda_Odyssey_rear_view.jpg) — Deathpallie325, CC BY 4.0 (rear three-quarter)
- [V10132P008 (NHTSA side-impact test vehicle)](https://commons.wikimedia.org/wiki/File:V10132P008.jpg) — MGA Research Corporation, NHTSA, public domain (side profile, RL6 body)
- [Honda Odyssey (RL6) Washington DC Metro Area, USA (7)](https://commons.wikimedia.org/wiki/File:Honda_Odyssey_(RL6)_Washington_DC_Metro_Area,_USA_(7).jpg) — OWS Photography, CC BY 4.0 (front three-quarter, pre-2025 face; belt line)
- [2023 Honda Odyssey interior](https://commons.wikimedia.org/wiki/File:2023_Honda_Odyssey_interior.jpg) — deathpallie325, CC BY-SA 4.0 (dashboard)
