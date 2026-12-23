# 2025 Chevrolet Colorado

![Molen preview](preview.png)

LT Crew Cab; pickup. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 5.41 × 1.902 × 1.803 m (body, excluding mirrors); wheelbase 3.338 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=chevrolet-colorado-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=chevrolet-colorado-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://news.gm.com/home.detail.html/Pages/news/us/en/2025/apr/0401-gmsales.html)
- [Manufacturer reference](https://news.chevrolet.com/newsroom.detail.html/Pages/news/us/en/2024/jan/0123-equinox.html)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2023 Chevrolet Colorado LT, front 1.7.24.jpg](https://commons.wikimedia.org/wiki/File:2023_Chevrolet_Colorado_LT,_front_1.7.24.jpg) — Kevauto, CC BY-SA 4.0 (front three-quarter)
- [23 Chevrolet Colorado LT.jpg](https://commons.wikimedia.org/wiki/File:23_Chevrolet_Colorado_LT.jpg) — HJUdall, CC0 (front three-quarter, side)
- [2023 Chevrolet Colorado ZR2.jpg](https://commons.wikimedia.org/wiki/File:2023_Chevrolet_Colorado_ZR2.jpg) — 42-BRT, CC BY-SA 4.0 (front three-quarter, side)
- [2024 Chevrolet Colorado ZR2, rear right, 07-18-2024.jpg](https://commons.wikimedia.org/wiki/File:2024_Chevrolet_Colorado_ZR2,_rear_right,_07-18-2024.jpg) — MercurySable99, CC BY-SA 4.0 (rear three-quarter)
- [2024 Chevrolet Colorado interior.jpg](https://commons.wikimedia.org/wiki/File:2024_Chevrolet_Colorado_interior.jpg) — Deathpallie325, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/chevrolet-colorado-2025.mjs`: a low hood with two soft ridges, slim lamps with a second lamp lower down, a level-barred dark grille between them, squared arches, a painted post between the side windows and a bright rear bumper. The grille and lamps are plain shapes without the maker's emblem. No side-on photo was at hand, so the side creases and window line are estimated from the three-quarter photos. The cabin has a black dash with a satin panel, wide joined screens and grey seat centres; its colours are estimated.
