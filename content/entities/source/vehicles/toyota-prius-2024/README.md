# 2024 Toyota Prius

![Molen preview](preview.png)

XLE; fastback. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 4.6 × 1.782 × 1.43 m (body, excluding mirrors); wheelbase 2.75 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=toyota-prius-2024`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=toyota-prius-2024`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://pressroom.toyota.com/toyota-motor-north-america-reports-2025-u-s-sales-results/)
- [Manufacturer reference](https://pressroom.toyota.com/whats-new-for-2025/)
- [Manufacturer reference](https://www.toyota.com/content/dam/toyota/brochures/pdf/2024/prius_ebrochure.pdf)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2024 Toyota Prius XLE AWD, front right, 06-01-2024](https://commons.wikimedia.org/wiki/File:2024_Toyota_Prius_XLE_AWD,_front_right,_06-01-2024.jpg) — MercurySable99, CC BY-SA 4.0 (front three-quarter)
- [2024 Toyota Prius XLE AWD, rear left, 06-01-2024](https://commons.wikimedia.org/wiki/File:2024_Toyota_Prius_XLE_AWD,_rear_left,_06-01-2024.jpg) — MercurySable99, CC BY-SA 4.0 (rear three-quarter)
- [2024 Toyota Prius Excel PHEV - Silver Metallic - 10-2024, Side](https://commons.wikimedia.org/wiki/File:2024_Toyota_Prius_Excel_PHEV_-_1987cc_2.0_(225PS)_Plug-in_Hybrid_-_Silver_Metallic_-_10-2024,_Side.jpg) — Harvey Bold, CC0 (side profile)
- [Toyota PRIUS HEV Z (6AA-MXWH60-AHXHB) rear](https://commons.wikimedia.org/wiki/File:Toyota_PRIUS_HEV_Z_(6AA-MXWH60-AHXHB)_rear.jpg) — Tokumeigakarinoaoshima, CC0 (straight rear)
- [Toyota PRIUS Z 2WD (6AA-MXWH60-AHXHB) interior](https://commons.wikimedia.org/wiki/File:Toyota_PRIUS_Z_2WD_(6AA-MXWH60-AHXHB)_interior.jpg) — Tokumeigakarinoaoshima, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/toyota-prius-2024.mjs`: one arc from the nose tip over a peak behind the front seats to a high tail, side windows tapering to a blade, and a flank crease that dives from haunch to sill. The front lamps are plain swept strips, not the maker's own graphic, and the tail is a black panel with one level light bar. Only the front doors have visible handles; the rear ones, hidden in the window corners on the car, are not drawn.
