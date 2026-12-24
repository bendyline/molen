# 2025 Hyundai Tucson

![Molen preview](preview.png)

SEL; suv. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 4.64 × 1.865 × 1.665 m (body, excluding mirrors); wheelbase 2.756 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=hyundai-tucson-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=hyundai-tucson-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://www.hyundainews.com/releases/4182)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2025 Hyundai Tucson XRT (United States) front view.jpg](https://commons.wikimedia.org/wiki/File:2025_Hyundai_Tucson_XRT_(United_States)_front_view.jpg) — Charles, CC BY 2.0 (front three-quarter)
- [File:2025 Hyundai Tucson XRT (United States) rear view.jpg](https://commons.wikimedia.org/wiki/File:2025_Hyundai_Tucson_XRT_(United_States)_rear_view.jpg) — Charles, CC BY 2.0 (rear three-quarter)
- [File:Hyundai Tucson (NX4, SWB) Facelift IMG 2347.jpg](https://commons.wikimedia.org/wiki/File:Hyundai_Tucson_(NX4,_SWB)_Facelift_IMG_2347.jpg) — Alexander-93, CC BY-SA 4.0 (rear three-quarter)
- [File:Hyundai Tucson 1.6 T-GDI PHEV Trend (IV, Facelift) – h 15022025.jpg](https://commons.wikimedia.org/wiki/File:Hyundai_Tucson_1.6_T-GDI_PHEV_Trend_(IV,_Facelift)_%E2%80%93_h_15022025.jpg) — © M 93, CC BY-SA 3.0 de (rear three-quarter)
- [File:Hyundai Tucson (NX4) IMG 3675.jpg](https://commons.wikimedia.org/wiki/File:Hyundai_Tucson_(NX4)_IMG_3675.jpg) — Alexander Migl, CC BY-SA 4.0 (side profile)
- [File:Hyundai Tucson Inspiration NX4 PE Green Black Gray (2).jpg](https://commons.wikimedia.org/wiki/File:Hyundai_Tucson_Inspiration_NX4_PE_Green_Black_Gray_(2).jpg) — Damian B Oh, CC BY 4.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/hyundai-tucson-2025.mjs`: doors folded along a line that rises from the front arch to the rear haunch, angular black arches, windows that taper to a blade under a satin line ending in a fin on the rear pillar, a dark mask across the nose and a thin red line across the tail. The colour is now a grey-green metallic. The cabin is pale grey-green and black with one long curved screen and a four-spoke wheel. The maker's lamp pattern hidden in the grille and the claw-shaped tail lamps are not copied: the nose has two plain raked blades of light and each tail lamp two plain teeth. The door folds are simplified to a few flat facets.
