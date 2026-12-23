# 2025 Toyota RAV4

![Molen preview](preview.png)

XLE; suv. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 4.6 × 1.855 × 1.685 m (body, excluding mirrors); wheelbase 2.69 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=toyota-rav4-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=toyota-rav4-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://pressroom.toyota.com/toyota-motor-north-america-reports-2025-u-s-sales-results/)
- [Manufacturer reference](https://pressroom.toyota.com/whats-new-for-2025/)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:Toyota RAV4 XLE (facelift) (front).jpg](https://commons.wikimedia.org/wiki/File:Toyota_RAV4_XLE_(facelift)_(front).jpg) — Jason Lawrence from New York, CC BY 2.0 (front three-quarter)
- [File:Toyota RAV4 XLE (facelift) (rear).jpg](https://commons.wikimedia.org/wiki/File:Toyota_RAV4_XLE_(facelift)_(rear).jpg) — Jason Lawrence from New York, CC BY 2.0 (rear three-quarter)
- [File:2021 Toyota RAV4 XLE AWD, front right, 05-24-2026.jpg](https://commons.wikimedia.org/wiki/File:2021_Toyota_RAV4_XLE_AWD,_front_right,_05-24-2026.jpg) — MercurySable99, CC BY-SA 4.0 (front three-quarter)
- [File:2021 Toyota RAV4 XLE AWD, rear right, 05-24-2026.jpg](https://commons.wikimedia.org/wiki/File:2021_Toyota_RAV4_XLE_AWD,_rear_right,_05-24-2026.jpg) — MercurySable99, CC BY-SA 4.0 (rear three-quarter)
- [File:Moscow, Toyota RAV4 pearl-white, July 2026 03.jpg](https://commons.wikimedia.org/wiki/File:Moscow,_Toyota_RAV4_pearl-white,_July_2026_03.jpg) — Retired electrician, CC0 (side profile)
- [File:The interior of Toyota RAV4 Adventure (6BA-MXAA54-ANXVB).jpg](https://commons.wikimedia.org/wiki/File:The_interior_of_Toyota_RAV4_Adventure_(6BA-MXAA54-ANXVB).jpg) — Tokumeigakarinoaoshima, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

`packages/entities/scripts/road/cars/toyota-rav4-2025.mjs` draws eight-sided wheel arches, a chamfered nose, a thick painted rear pillar with a black wedge under the roof, and tail lamps joined by a bright bar. The cabin has its own plank dash with a standing screen, bucket seats and square-cut door cards. The grille is a plain dark panel of level bars and the lamps are plain blocks. Section shapes were matched by eye to the photos listed above.
