# 2025 Ram 1500

![Molen preview](preview.png)

Big Horn Crew Cab 5-foot-7 bed; pickup. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 5.916 × 2.085 × 1.971 m (body, excluding mirrors); wheelbase 3.673 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=ram-1500-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=ram-1500-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://www.ramtrucks.com/content/dam/fca-brands/na/ramtrucks/en_us/towing/towing-capacity-guide/brochure/25MY_Ram_1500_Customer_PayTow_2.0.pdf)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2025 Ram 1500 front view](https://commons.wikimedia.org/wiki/File:2025_Ram_1500_front_view.jpg) — Deathpallie325, CC BY-SA 4.0 (front three-quarter, Laramie)
- [2025 Ram 1500 rear view](https://commons.wikimedia.org/wiki/File:2025_Ram_1500_rear_view.jpg) — Deathpallie325, CC BY-SA 4.0 (rear three-quarter)
- ['19 Ram 1500 Hemi Crew Cab](https://commons.wikimedia.org/wiki/File:%2719_Ram_1500_Hemi_Crew_Cab.jpg) — Bull-Doser, public domain (side profile, DT body)
- [2022 Ram 1500 interior](https://commons.wikimedia.org/wiki/File:2022_Ram_1500_interior.jpg) — deathpallie325, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/ram-1500-2025.mjs`: a wide hood with a raised middle and a slot either side of it, a broad framed grille with level bars, slim lamps, a bright bumper with its own intake, and tail lamps with clear centres. The grille carries no emblem or lettering and the lamps are plain. The cabin has a black dash around the tall screen, a satin band and grey seat centres; the seat colours are estimated.
