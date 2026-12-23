# 2024 Toyota Yaris

![Molen preview](preview.png)

Prompt: add diverse recent vehicles for China, Japan, Korea, Europe, South America and Africa, with detailed polygonal driving views and regional traffic weights. Primary target: japan; shared model IDs can serve other markets.

Configuration: Japan-market configuration. Authoring body target 3.94 × 1.695 × 1.5 m, wheelbase 2.55 m. Measurements are rounded reference targets, not a certified dimension sheet. +Y up, +Z forward, ground origin; right-hand steering/driver eye.

Reference: [manufacturer material](https://global.toyota/en/mobility/toyota-brand/gallery/yaris.html). Sources inform shape and identity; model-year trim, upholstery, fittings and handling are simplified. Original geometry, no manufacturer CAD, downloaded meshes or bitmap textures. Display graphics are illustrative.

Geometry: hollow cabin, transparent glazing, individual seats, door cards, belts, vents, controls, pedal boxes, wipers, mirror faces, tire sidewalls, wheel spokes, fixed brakes, grille and lamp optics. Named wheel and steering pivots support gameplay. Doors remain static. Budget: 32,000 triangles and 2 MiB per imported GLB.

Build: node packages/entities/scripts/generate-fleet.mjs --ids=toyota-yaris-2024
Import: molen asset import source/vehicles/toyota-yaris-2024/models/source.glb --id molen.entities.vehicle.toyota_yaris_2024 --project content/entities/project.json
Verify: molen asset inspect molen.entities.vehicle.toyota_yaris_2024 --project content/entities/project.json --verify

See REGIONAL-VEHICLES.md and regional-vehicles-review.json in the entities pack for the batch roster, hash-bound review and capture commands. Bulk captures remain in ignored shots/.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2020-2024 Toyota Yaris Hybrid](https://commons.wikimedia.org/wiki/File:2020-2024_Toyota_Yaris_Hybrid.jpg) — TTTNIS, CC0 (front three-quarter, Japan market)
- [2020-2024 Toyota Yaris Z rear](https://commons.wikimedia.org/wiki/File:2020-2024_Toyota_Yaris_Z_rear.jpg) — TTTNIS, CC0 (rear three-quarter, red with black roof)
- [Toyota YARiS HYBRID G (XP210 prototype) left](https://commons.wikimedia.org/wiki/File:Toyota_YARiS_HYBRID_G_(XP210_prototype)_left.jpg) — Tokumeigakarinoaoshima, CC BY-SA 4.0 (side profile)
- [The interior of Toyota YARIS HYBRID G 2WD (6AA-MXPH10-AHXGB)](https://commons.wikimedia.org/wiki/File:The_interior_of_Toyota_YARIS_HYBRID_G_2WD_(6AA-MXPH10-AHXGB).jpg) — Tokumeigakarinoaoshima, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/toyota-yaris-2024.mjs`: a cabin set back over wide rear haunches, a rounded nose over one deep mouth, and a black band joining the tail lamps under the rear glass. The mouth is a plain opening with level bars, not the maker's outline, and the badge is a blank ring. Paint is red with a black roof, as on the car in the rear photo. The roof's black edge behind the rear doors is cut in straight facets and is coarser than on the car.
