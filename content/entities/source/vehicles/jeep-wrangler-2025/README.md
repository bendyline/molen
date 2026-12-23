# 2025 Jeep Wrangler

![Molen preview](preview.png)

Sport S four-door hardtop; offroad. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 4.785 × 1.877 × 1.868 m (the length includes the rear spare; mirrors excluded); wheelbase 3.008 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=jeep-wrangler-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=jeep-wrangler-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://www.jeep.ca/en/grandcherokee/2025/models)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:26 Jeep Wrangler Sport S.jpg](https://commons.wikimedia.org/wiki/File:26_Jeep_Wrangler_Sport_S.jpg) — HJUdall, CC0 (front three-quarter, current face)
- [File:23 Jeep Wrangler Sport S.jpg](https://commons.wikimedia.org/wiki/File:23_Jeep_Wrangler_Sport_S.jpg) — HJUdall, CC0 (front three-quarter)
- [File:Jeep Wrangler Sahara Seite.JPG](https://commons.wikimedia.org/wiki/File:Jeep_Wrangler_Sahara_Seite.JPG) — KarleHorn, CC BY-SA 4.0 (side)
- [File:2018 Jeep Wrangler Sport S 2-door, rear left, 09-30-2023.jpg](https://commons.wikimedia.org/wiki/File:2018_Jeep_Wrangler_Sport_S_2-door,_rear_left,_09-30-2023.jpg) — MercurySable99, CC BY-SA 4.0 (rear three-quarter)
- [File:Rücklicht Jeep Wrangler 2018.jpg](https://commons.wikimedia.org/wiki/File:R%C3%BCcklicht_Jeep_Wrangler_2018.jpg) — Peteratkins, CC BY-SA 4.0 (tail lamp detail)
- [File:2024 Jeep Wrangler Unlimited interior.jpg](https://commons.wikimedia.org/wiki/File:2024_Jeep_Wrangler_Unlimited_interior.jpg) — Deathpallie325, CC BY 4.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/jeep-wrangler-2025.mjs`: a hood that narrows to an upright face, flat fenders standing clear of it, doors on outside hinges, hood latches, a black hard top and square tail lamps standing proud of the tub. The face is made generic: it has five broad bevelled openings, not the maker's grille, and no lettering or badge. The fender outline, the body's taper and the cabin are estimated from the photographs, and the tailgate is set back so that the spare fits inside the published length.
