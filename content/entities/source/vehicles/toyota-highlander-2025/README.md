# 2025 Toyota Highlander

![Molen preview](preview.png)

XLE; suv. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 4.95 × 1.93 × 1.73 m (body, excluding mirrors); wheelbase 2.85 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=toyota-highlander-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=toyota-highlander-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://pressroom.toyota.com/toyota-motor-north-america-reports-2025-u-s-sales-results/)
- [Manufacturer reference](https://pressroom.toyota.com/whats-new-for-2025/)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [21 Toyota Highlander Hybrid XLE](https://commons.wikimedia.org/wiki/File:21_Toyota_Highlander_Hybrid_XLE.jpg) — HJUdall, CC0 (front three-quarter)
- [2021 Toyota Highlander XLE AWD in Ruby Flare Pearl, rear left](https://commons.wikimedia.org/wiki/File:2021_Toyota_Highlander_XLE_AWD_in_Ruby_Flare_Pearl,_rear_left.jpg) — Mr.choppers, CC BY-SA 3.0 (rear three-quarter, paint)
- [2025 Toyota Highlander Limited white rear](https://commons.wikimedia.org/wiki/File:2025_Toyota_Highlander_Limited_white_rear.jpg) — Throwawayacc222, CC0 (rear three-quarter)
- [Moscow, Toyota Highlander (XU70) pearl-white July 2026 04](https://commons.wikimedia.org/wiki/File:Moscow,_Toyota_Highlander_(XU70)_pearl-white_July_2026_04.jpg) — Retired electrician, CC0 (side profile)
- [2023 Toyota Highlander interior](https://commons.wikimedia.org/wiki/File:2023_Toyota_Highlander_interior.jpg) — deathpallie325, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

`packages/entities/scripts/road/cars/toyota-highlander-2025.mjs` draws a haunch rising over the rear wheel, a long third window that tapers to the tail over a bright lower line, lamps swept far back along the fenders, a straight bright bar over a tapering mesh opening, and slanted ducts at the corners. The cabin has its own wave dash with twin dials and second-row captain's chairs. The grille is a plain mesh, not the maker's framed and studded one. The front overhang (0.98 m) is an estimate from the side photo, chosen so the front axle sits where the photo shows it; it is not a published figure.
