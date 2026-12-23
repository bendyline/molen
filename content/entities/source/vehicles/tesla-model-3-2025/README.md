# 2025 Tesla Model 3

![Molen preview](preview.png)

Long Range RWD (Highland); fastback. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 4.72 × 1.85 × 1.44 m (body, excluding mirrors); wheelbase 2.875 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=tesla-model-3-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=tesla-model-3-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://www.tesla.com/ownersmanual/model3/en_lt/GUID-56562137-FC31-4110-A13C-9A9FC6657BF0.html)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2023 Tesla Model 3 Highland Long Range AWD](https://commons.wikimedia.org/wiki/File:2023_Tesla_Model_3_Highland_Long_Range_AWD.jpg) — Chanokchon, CC BY-SA 4.0 (front three-quarter)
- [2023 Tesla Model 3 Highland Long Range AWD (Rear)](https://commons.wikimedia.org/wiki/File:2023_Tesla_Model_3_Highland_Long_Range_AWD_(Rear).jpg) — Chanokchon, CC BY-SA 4.0 (rear three-quarter)
- [Tesla Model 3 (2023), long range, Japan, left-side](https://commons.wikimedia.org/wiki/File:Tesla_Model_3_(2023),_long_range,_Japan,_left-side.jpg) — Kazyakuruma, CC0 (side profile)
- [Upgraded Tesla Model 3 - 2023 - Interior 2](https://commons.wikimedia.org/wiki/File:Upgraded_Tesla_Model_3_-_2023_-_Interior_2.jpg) — Mpelas199, CC0 (dashboard)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/tesla-model-3-2025.mjs`: a low nose with no grille, a hood dipped between high wings, one arc of glass from cowl to tail and arrow-tailed side windows. The running light is one plain strip and each tail lamp two plain red bars, not the maker's own graphics. The cabin has a flat shelf dash with a single center screen and no instrument cluster, and light seats.
