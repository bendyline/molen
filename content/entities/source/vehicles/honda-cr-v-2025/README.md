# 2025 Honda CR-V

![Molen preview](preview.png)

EX-L; suv. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 4.694 × 1.866 × 1.681 m (body, excluding mirrors); wheelbase 2.701 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=honda-cr-v-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=honda-cr-v-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://www.hondainfocenter.com/2025/CR-V/Feature-Guide/Specifications/)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2023 Honda CR-V EX-L AWD, front right, 11-13-2022.jpg](https://commons.wikimedia.org/wiki/File:2023_Honda_CR-V_EX-L_AWD,_front_right,_11-13-2022.jpg) — MercurySable99, CC BY-SA 4.0 (front three-quarter)
- [File:2023 Honda CR-V EX-L AWD, rear right, 11-13-2022.jpg](https://commons.wikimedia.org/wiki/File:2023_Honda_CR-V_EX-L_AWD,_rear_right,_11-13-2022.jpg) — MercurySable99, CC BY-SA 4.0 (rear three-quarter)
- [File:2023 Honda CR-V EX-L in Urban Grey Pearl, Rear Left, 10-27-2022.jpg](https://commons.wikimedia.org/wiki/File:2023_Honda_CR-V_EX-L_in_Urban_Grey_Pearl,_Rear_Left,_10-27-2022.jpg) — Elise240SX, CC BY-SA 4.0 (side, rear three-quarter)
- [File:2023 Honda CR-V EX-L, rear 4.15.23.jpg](https://commons.wikimedia.org/wiki/File:2023_Honda_CR-V_EX-L,_rear_4.15.23.jpg) — Kevauto, CC BY-SA 4.0 (rear)
- [File:2023 Honda CR-V interior.jpg](https://commons.wikimedia.org/wiki/File:2023_Honda_CR-V_interior.jpg) — deathpallie325, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/honda-cr-v-2025.mjs`: a long level hood over a plain barred grille, slim lamps running back from its top bar, a bright line under the windows that turns up round the quarter glass, a black lower body and tail lamps that stand up both sides of the rear glass. The colour is now the grey of the EX-L in the photographs. The cabin has a full-width honeycomb vent, three round knobs, a tablet and a lever. The badge is a plain ring. The lamp posts are simplified to one flat red strip each, and the seats are estimated.
