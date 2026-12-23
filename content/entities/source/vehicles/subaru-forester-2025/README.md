# 2025 Subaru Forester

![Molen preview](preview.png)

Premium; suv. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 4.656 × 1.829 × 1.73 m (body, excluding mirrors); wheelbase 2.67 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=subaru-forester-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=subaru-forester-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://www.subaru.com/content/dam/subaru/downloads/pdf/brochures/2025/2025_Forester_Brochure_120424.pdf)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2025 Subaru Forester Hybrid Touring in Brilliant Bronze Metallic, front right.jpg](https://commons.wikimedia.org/wiki/File:2025_Subaru_Forester_Hybrid_Touring_in_Brilliant_Bronze_Metallic,_front_right.jpg) — Mr.choppers, CC BY-SA 4.0 (front three-quarter)
- [File:2025 Subaru Forester Hybrid Touring in Brilliant Bronze Metallic, rear right.jpg](https://commons.wikimedia.org/wiki/File:2025_Subaru_Forester_Hybrid_Touring_in_Brilliant_Bronze_Metallic,_rear_right.jpg) — Mr.choppers, CC BY-SA 4.0 (rear three-quarter)
- [File:2025 Subaru Forester Limited (United States) front view.jpg](https://commons.wikimedia.org/wiki/File:2025_Subaru_Forester_Limited_(United_States)_front_view.jpg) — Charles, CC BY 2.0 (front three-quarter, near profile)
- [File:Subaru Forester (SL) e-BOXER DSC 8811.jpg](https://commons.wikimedia.org/wiki/File:Subaru_Forester_(SL)_e-BOXER_DSC_8811.jpg) — Alexander Migl, CC BY-SA 4.0 (front three-quarter)
- [File:2025 Subaru Forester Sport (United States) interior.jpg](https://commons.wikimedia.org/wiki/File:2025_Subaru_Forester_Sport_(United_States)_interior.jpg) — Charles, CC BY 2.0 (dashboard)

## Coachwork (2026-12-22)

`packages/entities/scripts/road/cars/subaru-forester-2025.mjs` draws tall upright glass over a low, level belt, a black strip at the rear pillar, squared cladding round the wheels that steps down along the sill, and square tail lamps with small red reflectors in the corners of the bumper. The cabin has its own plank dash with twin dials and a tall centre screen. The grille is a plain dark barred panel and the lamps are level bars, not the maker's framed hexagon and bracket-shaped running lights. No true side view was available, so side proportions are estimated from three-quarter photos.
