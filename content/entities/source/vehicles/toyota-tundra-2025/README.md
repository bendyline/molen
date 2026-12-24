# 2025 Toyota Tundra

![Molen preview](preview.png)

SR5 CrewMax 5.5-foot bed; pickup. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 5.933 × 2.032 × 1.981 m (body, excluding mirrors); wheelbase 3.701 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=toyota-tundra-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=toyota-tundra-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://pressroom.toyota.com/toyota-motor-north-america-reports-2025-u-s-sales-results/)
- [Manufacturer reference](https://pressroom.toyota.com/whats-new-for-2025/)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2022 Toyota Tundra CrewMax SR5, front 6.7.22](https://commons.wikimedia.org/wiki/File:2022_Toyota_Tundra_CrewMax_SR5,_front_6.7.22.jpg) — Kevauto, CC BY-SA 4.0 (front three-quarter)
- [2022 Toyota Tundra CrewMax SR5, rear 6.7.22](https://commons.wikimedia.org/wiki/File:2022_Toyota_Tundra_CrewMax_SR5,_rear_6.7.22.jpg) — Kevauto, CC BY-SA 4.0 (rear three-quarter)
- [Toyota Tundra Las Vegas Fall 2024](https://commons.wikimedia.org/wiki/File:Toyota_Tundra_Las_Vegas_Fall_2024.jpg) — TaurusEmerald, CC BY-SA 4.0 (side profile)
- [2023 Toyota Tundra interior](https://commons.wikimedia.org/wiki/File:2023_Toyota_Tundra_interior.jpg) — deathpallie325, CC BY-SA 4.0 (dashboard, 1794 trim)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/toyota-tundra-2025.mjs`: a towering eight-sided grille, lamps under the hood's edge with a dark duct dropping beside the grille, blistered arches, a long four-door cab, a black lip on the tailgate and a dark middle in the rear bumper. The lamps are plain lenses in place of the maker's own running-light shape. The cabin has a tall black centre stack, a satin band and warm grey seats; the seat colours are estimated.
