# 2025 Chevrolet Equinox

![Molen preview](preview.png)

LT; suv. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 4.653 × 1.902 × 1.667 m (body, excluding mirrors); wheelbase 2.73 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=chevrolet-equinox-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=chevrolet-equinox-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://news.gm.com/home.detail.html/Pages/news/us/en/2025/apr/0401-gmsales.html)
- [Manufacturer reference](https://news.chevrolet.com/newsroom.detail.html/Pages/news/us/en/2024/jan/0123-equinox.html)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2025 Chevrolet Equinox front view](https://commons.wikimedia.org/wiki/File:2025_Chevrolet_Equinox_front_view.jpg) — Deathpallie325, CC BY 4.0 (front three-quarter)
- [2025 Chevrolet Equinox rear view](https://commons.wikimedia.org/wiki/File:2025_Chevrolet_Equinox_rear_view.jpg) — Deathpallie325, CC BY 4.0 (rear three-quarter)
- [25 Chevrolet Equinox LT](https://commons.wikimedia.org/wiki/File:25_Chevrolet_Equinox_LT.jpg) — HJUdall, CC0 (front three-quarter, LT in red)
- [Chevrolet Equinox Plus (探界者Plus) RS 03 China 2025-03-28](https://commons.wikimedia.org/wiki/File:Chevrolet_Equinox_Plus_(%E6%8E%A2%E7%95%8C%E8%80%85Plus)_RS_03_China_2025-03-28.jpg) — Navigator84, CC BY-SA 4.0 (side profile, same body)
- [2025 Chevrolet Equinox interior](https://commons.wikimedia.org/wiki/File:2025_Chevrolet_Equinox_interior.jpg) — Deathpallie325, CC BY 4.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/chevrolet-equinox-2025.mjs`: a high square hood over a tall grille of waved bars, slim running lamps on the hood's edge with the main lamps lower down in dark pods, rounded black arches, and a painted fin leaning forward between the doors and a dark quarter window. The cabin is black over tan with round outer vents and a wide screen. The badge is a plain ring. Side sections and the seats are estimated from the photographs, and the side view comes from the Equinox Plus sold in China, which shares the body.
