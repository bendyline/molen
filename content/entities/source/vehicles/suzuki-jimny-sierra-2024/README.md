# 2024 Suzuki Jimny Sierra

![Molen preview](preview.png)

Prompt: add diverse recent vehicles for China, Japan, Korea, Europe, South America and Africa, with detailed polygonal driving views and regional traffic weights. Primary target: japan; shared model IDs can serve other markets.

Configuration: Japan-market configuration. Authoring body target 3.645 × 1.645 × 1.72 m (the length includes the rear spare), wheelbase 2.25 m. Measurements are rounded reference targets, not a certified dimension sheet. +Y up, +Z forward, ground origin; right-hand steering/driver eye.

Reference: [manufacturer material](https://www.globalsuzuki.com/globalnews/2021/0120.html). Sources inform shape and identity; model-year trim, upholstery, fittings and handling are simplified. Original geometry, no manufacturer CAD, downloaded meshes or bitmap textures. Display graphics are illustrative.

Geometry: hollow cabin, transparent glazing, individual seats, door cards, belts, vents, controls, pedal boxes, wipers, mirror faces, tire sidewalls, wheel spokes, fixed brakes, grille and lamp optics. Named wheel and steering pivots support gameplay. The front doors open on named pivots. Budget: 32,000 triangles and 2 MiB per imported GLB.

Build: node packages/entities/scripts/generate-fleet.mjs --ids=suzuki-jimny-sierra-2024
Import: molen asset import source/vehicles/suzuki-jimny-sierra-2024/models/source.glb --id molen.entities.vehicle.suzuki_jimny_sierra_2024 --project content/entities/project.json
Verify: molen asset inspect molen.entities.vehicle.suzuki_jimny_sierra_2024 --project content/entities/project.json --verify

See REGIONAL-VEHICLES.md and regional-vehicles-review.json in the entities pack for the batch roster, hash-bound review and capture commands. Bulk captures remain in ignored shots/.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:Suzuki Jimny XC (3BA-JB64W-JXCR-J) front.jpg](https://commons.wikimedia.org/wiki/File:Suzuki_Jimny_XC_%283BA-JB64W-JXCR-J%29_front.jpg) — Tokumeigakarinoaoshima, CC BY-SA 4.0 (front three-quarter (same face))
- [File:Suzuki Jimny XC (3BA-JB64W-JXCR-J) rear.jpg](https://commons.wikimedia.org/wiki/File:Suzuki_Jimny_XC_%283BA-JB64W-JXCR-J%29_rear.jpg) — Tokumeigakarinoaoshima, CC BY-SA 4.0 (rear three-quarter)
- [File:Suzuki Jimny 2018 Side View.jpg](https://commons.wikimedia.org/wiki/File:Suzuki_Jimny_2018_Side_View.jpg) — Lusky64, CC BY-SA 4.0 (side (Sierra body, Kinetic Yellow))
- [File:Suzuki Jimny SIERRA JC (3BA-JB74W-GJCR-J) interior.jpg](https://commons.wikimedia.org/wiki/File:Suzuki_Jimny_SIERRA_JC_%283BA-JB74W-GJCR-J%29_interior.jpg) — Tokumeigakarinoaoshima, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/suzuki-jimny-sierra-2024.mjs`: a tiny upright box with a flat hood, two square side windows in thick painted pillars, squared black arches, round lamps in a black face and tail lamps in the rear bumper. The face has six plain upright slots and no emblem, and the spare's cover is plain. The window frames, arches and twin-dial dash are estimated from the photographs, and the tailgate is set back so that the spare fits inside the length.
