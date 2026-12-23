# 2025 GMC Sierra 1500

![Molen preview](preview.png)

SLE Crew Cab short bed; pickup. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 5.886 × 2.063 × 1.918 m (body, excluding mirrors); wheelbase 3.745 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=gmc-sierra-1500-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=gmc-sierra-1500-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://www.gmc.com/content/dam/gmc/na/us/english/index/about/download-brochures/2024-models/GMTR23CT300_2024_SIERRA_LD_FO_011024_FINAL.pdf)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2023 GMC Sierra front view](https://commons.wikimedia.org/wiki/File:2023_GMC_Sierra_front_view.jpg) — deathpallie325, CC BY-SA 4.0 (front three-quarter)
- [2023 GMC Sierra rear view](https://commons.wikimedia.org/wiki/File:2023_GMC_Sierra_rear_view.jpg) — deathpallie325, CC BY-SA 4.0 (rear three-quarter)
- [2024 GMC Sierra Elevation Crew Cab in Summit White, front left](https://commons.wikimedia.org/wiki/File:2024_GMC_Sierra_Elevation_Crew_Cab_in_Summit_White,_front_left.jpg) — Mr.choppers, CC BY-SA 3.0 (front three-quarter)
- [2025 GMC Sierra 1500 Denali Ultimate in Thunderstorm Gray](https://commons.wikimedia.org/wiki/File:2025_GMC_Sierra_1500_Denali_Ultimate_in_Thunderstorm_Gray.jpg) — ShortlineBuickGMC, CC BY-SA 4.0 (front three-quarter, paint)
- [GMC Sierra GMTT1XX Lavoie-Leblanc](https://commons.wikimedia.org/wiki/File:GMC_Sierra_GMTT1XX_Lavoie-Leblanc.jpg) — Bull-Doser, public domain (side profile, pre-facelift sheet metal)
- [2022 GMC Sierra facelift interior](https://commons.wikimedia.org/wiki/File:2022_GMC_Sierra_facelift_interior.jpg) — deathpallie325, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/gmc-sierra-1500-2025.mjs`: a wide squared hood, a tall dark grille in a satin frame with cut lower corners, lamps with plain square lenses, squared arches and a creased tailgate. The lamps leave out the maker's bracket-shaped running light. The cabin has an upright black dash with a satin strip and light stitching on charcoal seats; the seat colours are estimated.
