# 2025 Chevrolet Trax

![Molen preview](preview.png)

LT; suv. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 4.537 × 1.824 × 1.56 m (body, excluding mirrors); wheelbase 2.7 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=chevrolet-trax-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=chevrolet-trax-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://news.gm.com/home.detail.html/Pages/news/us/en/2025/apr/0401-gmsales.html)
- [Manufacturer reference](https://news.chevrolet.com/newsroom.detail.html/Pages/news/us/en/2024/jan/0123-equinox.html)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2024 Chevrolet Trax LS, front right, 05-26-2024](https://commons.wikimedia.org/wiki/File:2024_Chevrolet_Trax_LS,_front_right,_05-26-2024.jpg) — MercurySable99, CC BY-SA 4.0 (front three-quarter)
- [2024 Chevrolet Trax LS, rear right, 05-26-2024](https://commons.wikimedia.org/wiki/File:2024_Chevrolet_Trax_LS,_rear_right,_05-26-2024.jpg) — MercurySable99, CC BY-SA 4.0 (rear three-quarter)
- [Chevrolet Trax LT (2023) (53488000235)](https://commons.wikimedia.org/wiki/File:Chevrolet_Trax_LT_(2023)_(53488000235).jpg) — Charles from Port Chester, New York, CC BY 2.0 (side, LT)
- [2024 Chevrolet Trax ACTIV, rear left, 07-12-2023](https://commons.wikimedia.org/wiki/File:2024_Chevrolet_Trax_ACTIV,_rear_left,_07-12-2023.jpg) — MercurySable99, CC BY-SA 4.0 (rear three-quarter)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/chevrolet-trax-2025.mjs`: a low, long hatchback-like body, a roof that falls early to a raked tail, thin lamps high on a deep nose with the main lamps in dark pods below, black sills and wheels, and tail lamps that turn down at the corner. The cabin has round outer vents, a flat-bottomed wheel and a screen turned to the driver. The badge is a plain ring. No photograph of the cabin was used in this round, so the dash and seats are estimated.
