# 2024 Honda N-BOX

![Molen preview](preview.png)

Prompt: add diverse recent vehicles for China, Japan, Korea, Europe, South America and Africa, with detailed polygonal driving views and regional traffic weights. Primary target: japan; shared model IDs can serve other markets.

Configuration: Japan-market configuration. Authoring body target 3.395 × 1.475 × 1.79 m, wheelbase 2.52 m. Measurements are rounded reference targets, not a certified dimension sheet. +Y up, +Z forward, ground origin; right-hand steering/driver eye.

Reference: [manufacturer material](https://global.honda/en/design/project/2024nbox/). Sources inform shape and identity; model-year trim, upholstery, fittings and handling are simplified. Original geometry, no manufacturer CAD, downloaded meshes or bitmap textures. Display graphics are illustrative.

Geometry: hollow cabin, transparent glazing, individual seats, door cards, belts, vents, controls, pedal boxes, wipers, mirror faces, tire sidewalls, wheel spokes, fixed brakes, grille and lamp optics. Named wheel and steering pivots support gameplay. Doors remain static. Budget: 32,000 triangles and 2 MiB per imported GLB.

Build: node packages/entities/scripts/generate-fleet.mjs --ids=honda-n-box-2024
Import: molen asset import source/vehicles/honda-n-box-2024/models/source.glb --id molen.entities.vehicle.honda_n_box_2024 --project content/entities/project.json
Verify: molen asset inspect molen.entities.vehicle.honda_n_box_2024 --project content/entities/project.json --verify

See REGIONAL-VEHICLES.md and regional-vehicles-review.json in the entities pack for the batch roster, hash-bound review and capture commands. Bulk captures remain in ignored shots/.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Honda N-BOX (6BA-JF5) front](https://commons.wikimedia.org/wiki/File:Honda_N-BOX_(6BA-JF5)_front.jpg) — Tokumeigakarinoaoshima, CC BY-SA 4.0 (front three-quarter)
- [Honda N-BOX (6BA-JF5)](https://commons.wikimedia.org/wiki/File:Honda_N-BOX_(6BA-JF5).jpg) — Tokumeigakarinoaoshima, CC BY-SA 4.0 (front three-quarter, Fjord Mist Pearl)
- [Honda N-BOX (6BA-JF5) rear](https://commons.wikimedia.org/wiki/File:Honda_N-BOX_(6BA-JF5)_rear.jpg) — Tokumeigakarinoaoshima, CC BY-SA 4.0 (rear three-quarter)
- [3rd generation Honda N-BOX Custom](https://commons.wikimedia.org/wiki/File:3rd_generation_Honda_N-BOX_Custom.jpg) — TTTNIS, CC0 (side, shallow angle; proportion reference)
- [Honda N-BOX (3rd generation)](https://commons.wikimedia.org/wiki/File:Honda_N-BOX_(3rd_generation).jpg) — Tokumeigakarinoaoshima, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/honda-n-box-2024.mjs`: a tall flat-sided box on small wheels with black windscreen posts, slim upright tail lamps and the sliding door's track along the rear quarter. The body-colour panel between the ringed lamps is pierced with a field of small dark holes; there are far fewer of them than on the real panel and they are drawn on the surface, not cut through it. The badge is a blank ring. The cabin is pale, with a high instrument screen seen over the wheel rim.
