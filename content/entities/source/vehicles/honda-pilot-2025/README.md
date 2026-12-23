# 2025 Honda Pilot

![Molen preview](preview.png)

EX-L; suv. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 5.077 × 1.994 × 1.801 m (body, excluding mirrors); wheelbase 2.891 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=honda-pilot-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=honda-pilot-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://www.hondainfocenter.com/2025/CR-V/Feature-Guide/Specifications/)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2023 Honda Pilot EX-L in Modern Steel Metallic, Front Left, 04-07-2023](https://commons.wikimedia.org/wiki/File:2023_Honda_Pilot_EX-L_in_Modern_Steel_Metallic,_Front_Left,_04-07-2023.jpg) — Elise240SX, CC BY-SA 4.0 (front three-quarter, EX-L)
- [2023 Honda Pilot EX-L in Modern Steel Metallic, Rear Left, 04-07-2023](https://commons.wikimedia.org/wiki/File:2023_Honda_Pilot_EX-L_in_Modern_Steel_Metallic,_Rear_Left,_04-07-2023.jpg) — Elise240SX, CC BY-SA 4.0 (rear three-quarter, EX-L)
- [2023 Honda Pilot front view](https://commons.wikimedia.org/wiki/File:2023_Honda_Pilot_front_view.jpg) — deathpallie325, CC BY-SA 4.0 (front, TrailSport in Sonic Gray Pearl)
- [Honda Pilot 3.5 Elite AWD 2024 (54210182186)](https://commons.wikimedia.org/wiki/File:Honda_Pilot_3.5_Elite_AWD_2024_(54210182186).jpg) — RL GNZLZ from Chile, CC BY-SA 2.0 (side profile)
- [2023 Honda Pilot interior](https://commons.wikimedia.org/wiki/File:2023_Honda_Pilot_interior.jpg) — deathpallie325, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/honda-pilot-2025.mjs`: a blunt upright nose, a dark grille with cut corners level with square lamps, upright air slots at the corners, painted pillars both sides of the third-row window, dark panels where the rear glass turns the corner, raised rails and stubby wedge tail lamps joined by a dark band. The cabin has an upright dash, a tablet, a row of three knobs, button shifting and captain's chairs. The badge is a plain ring and the lettering on the tail band is left out. Section shapes and the seats are estimated.
