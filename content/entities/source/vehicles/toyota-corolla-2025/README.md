# 2025 Toyota Corolla

![Molen preview](preview.png)

LE sedan; sedan. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 4.63 × 1.78 × 1.435 m (body, excluding mirrors); wheelbase 2.7 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=toyota-corolla-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=toyota-corolla-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://pressroom.toyota.com/toyota-motor-north-america-reports-2025-u-s-sales-results/)
- [Manufacturer reference](https://pressroom.toyota.com/whats-new-for-2025/)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2024 Toyota Corolla LE in Classic Silver Metallic, front right.jpg](https://commons.wikimedia.org/wiki/File:2024_Toyota_Corolla_LE_in_Classic_Silver_Metallic,_front_right.jpg) — Mr.choppers, CC BY-SA 3.0 (front three-quarter, side)
- [File:2021 Toyota Corolla LE, Rear Left, 10-19-2020.jpg](https://commons.wikimedia.org/wiki/File:2021_Toyota_Corolla_LE,_Rear_Left,_10-19-2020.jpg) — SsmIntrigue, CC BY-SA 4.0 (rear three-quarter, side)
- [File:2021 Toyota Corolla SE rear view (United States).jpg](https://commons.wikimedia.org/wiki/File:2021_Toyota_Corolla_SE_rear_view_(United_States).jpg) — Gold Pony, CC BY-SA 4.0 (rear)
- [File:2020 Toyota Corolla Altis 1.6 interior view in Brunei.jpg](https://commons.wikimedia.org/wiki/File:2020_Toyota_Corolla_Altis_1.6_interior_view_in_Brunei.jpg) — AIMHO'S REBELLION 8490s, CC BY-SA 4.0 (dashboard (E210 Altis))

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/toyota-corolla-2025.mjs`: a short sloping hood between raised wings, wedge lamps joined by a thin slot, a wide grille down to the lip, and side windows that kick up to a point behind the rear door. Proportions along the side are read from three-quarter photos, so they are estimates. The grille's pattern is plain level bars and the badge a blank ring.
