# 2025 Toyota Tacoma

![Molen preview](preview.png)

SR5 Double Cab 5-foot bed; pickup. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 5.41 × 1.953 × 1.88 m (body, excluding mirrors); wheelbase 3.35 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=toyota-tacoma-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=toyota-tacoma-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://pressroom.toyota.com/toyota-motor-north-america-reports-2025-u-s-sales-results/)
- [Manufacturer reference](https://pressroom.toyota.com/whats-new-for-2025/)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Toyota Tacoma N400 Double Cab.jpg](https://commons.wikimedia.org/wiki/File:Toyota_Tacoma_N400_Double_Cab.jpg) — Bull-Doser, Public domain (front three-quarter, SR5 in Blue Crush)
- [2024 Toyota Tacoma TRD Sport front view.jpg](https://commons.wikimedia.org/wiki/File:2024_Toyota_Tacoma_TRD_Sport_front_view.jpg) — Deathpallie325, CC BY-SA 4.0 (front three-quarter)
- [2024 Toyota Tacoma TRD Sport rear view.jpg](https://commons.wikimedia.org/wiki/File:2024_Toyota_Tacoma_TRD_Sport_rear_view.jpg) — Deathpallie325, CC BY-SA 4.0 (rear three-quarter)
- [Toyota Tacoma TRD Off Road (N400) IMG 9735.jpg](https://commons.wikimedia.org/wiki/File:Toyota_Tacoma_TRD_Off_Road_(N400)_IMG_9735.jpg) — Alexander-93, CC BY-SA 4.0 (side and rear three-quarter)
- [2024 Toyota Tacoma TRD Sport interior.jpg](https://commons.wikimedia.org/wiki/File:2024_Toyota_Tacoma_TRD_Sport_interior.jpg) — Deathpallie325, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/toyota-tacoma-2025.mjs`: a raised hood middle, wedge-shaped lamps with a slatted duct under each, an eight-sided grille with broad blades, blistered body-colour arches and tail lamps set high in the corners. No side-on photo was at hand, so the side creases and window line are estimated from the three-quarter photos. The blue dash panel follows the cited dashboard photo, which shows a TRD Sport rather than an SR5; the seat colours are estimated.
