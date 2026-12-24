# 2025 Chevrolet Silverado 1500

![Molen preview](preview.png)

LT Crew Cab short bed; pickup. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 5.885 × 2.063 × 1.915 m (body, excluding mirrors); wheelbase 3.745 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=chevrolet-silverado-1500-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=chevrolet-silverado-1500-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://news.gm.com/home.detail.html/Pages/news/us/en/2025/apr/0401-gmsales.html)
- [Manufacturer reference](https://news.chevrolet.com/newsroom.detail.html/Pages/news/us/en/2024/jan/0123-equinox.html)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2022 Chevrolet Silverado 1500 LT in Summit White, Front Left, 06-26-2022](https://commons.wikimedia.org/wiki/File:2022_Chevrolet_Silverado_1500_LT_in_Summit_White,_Front_Left,_06-26-2022.jpg) — Elise240SX, CC BY-SA 4.0 (front three-quarter, LT)
- [2022 Chevrolet Silverado LTZ front view](https://commons.wikimedia.org/wiki/File:2022_Chevrolet_Silverado_LTZ_front_view.jpg) — deathpallie325, CC BY-SA 4.0 (front three-quarter)
- [2022 Chevrolet Silverado LTZ rear view](https://commons.wikimedia.org/wiki/File:2022_Chevrolet_Silverado_LTZ_rear_view.jpg) — deathpallie325, CC BY-SA 4.0 (rear three-quarter)
- [Chevrolet Silverado High Country 2025](https://commons.wikimedia.org/wiki/File:Chevrolet_Silverado_High_Country_2025.jpg) — RL GNZLZ, CC BY-SA 4.0 (side profile)
- [2022 Chevrolet Silverado facelift interior](https://commons.wikimedia.org/wiki/File:2022_Chevrolet_Silverado_facelift_interior.jpg) — deathpallie325, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/chevrolet-silverado-1500-2025.mjs`: a tall square hood with a wide raised middle, stacked lamps joined by a bright upper bar, a level-barred grille running down to a bright bumper, nearly square arches and dark step corners in the rear bumper. The bar and grille are plain, without emblem or lettering. The cabin has an upright black dash with a satin strip and grey seat centres; its colours are estimated.
