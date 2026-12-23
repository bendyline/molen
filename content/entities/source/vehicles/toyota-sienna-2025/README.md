# 2025 Toyota Sienna

![Molen preview](preview.png)

XLE hybrid; van. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 5.175 × 1.994 × 1.775 m (body, excluding mirrors); wheelbase 3.06 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=toyota-sienna-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=toyota-sienna-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`; `packages/entities/scripts/road/cars/toyota-sienna-2025.mjs` draws what is particular to this car. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://pressroom.toyota.com/toyota-motor-north-america-reports-2025-u-s-sales-results/)
- [Manufacturer reference](https://pressroom.toyota.com/whats-new-for-2025/)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2021 Toyota Sienna XLE Hybrid, front 12.21.21](https://commons.wikimedia.org/wiki/File:2021_Toyota_Sienna_XLE_Hybrid,_front_12.21.21.jpg) — Kevauto, CC BY-SA 4.0 (front three-quarter)
- [2021 Toyota Sienna XLE Hybrid, rear 12.21.21](https://commons.wikimedia.org/wiki/File:2021_Toyota_Sienna_XLE_Hybrid,_rear_12.21.21.jpg) — Kevauto, CC BY-SA 4.0 (rear three-quarter)
- [TOYOTA SIENNA (XL40) China (63)](https://commons.wikimedia.org/wiki/File:TOYOTA_SIENNA_(XL40)_China_(63).jpg) — Dinkun Chen, CC BY-SA 4.0 (side profile)
- [Toyota Sienna (XL40) DSC 2921](https://commons.wikimedia.org/wiki/File:Toyota_Sienna_(XL40)_DSC_2921.jpg) — Alexander Migl, CC BY-SA 4.0 (rear three-quarter)
- [TOYOTA GRANVIA (XL40) (TOYOTA SIENNA (XL40)) INTERIOR](https://commons.wikimedia.org/wiki/File:TOYOTA_GRANVIA_(XL40)_(TOYOTA_SIENNA_(XL40))_INTERIOR.jpg) — Dinkun Chen, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The car has its own module, `packages/entities/scripts/road/cars/toyota-sienna-2025.mjs`: the nose that drops away under long swept lamps, the side window tapering to both ends, the hip over the rear wheel, and the forward-pointing tail lamps with a dark blade below each. Its cabin has a sweeping dash with a tall tablet, a bridge console, light grey seats and captain's chairs in the second row. The wide mouth is plain slats and a neutral ring marks the badge. Hip depth, lamp graphics and cabin colours are estimated from the photos.
