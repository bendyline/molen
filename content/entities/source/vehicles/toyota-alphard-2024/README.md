# 2024 Toyota Alphard

![Molen preview](preview.png)

Prompt: add diverse recent vehicles for China, Japan, Korea, Europe, South America and Africa, with detailed polygonal driving views and regional traffic weights. Primary target: japan; shared model IDs can serve other markets.

Configuration: Japan-market configuration. Authoring body target 4.995 × 1.85 × 1.935 m, wheelbase 3 m. Measurements are rounded reference targets, not a certified dimension sheet. +Y up, +Z forward, ground origin; right-hand steering/driver eye.

Reference: [manufacturer material](https://global.toyota/en/mobility/toyota-brand/toyota-design/alphard-vellfire/). Sources inform shape and identity; model-year trim, upholstery, fittings and handling are simplified. Original geometry, no manufacturer CAD, downloaded meshes or bitmap textures. Display graphics are illustrative.

Geometry: hollow cabin, transparent glazing, individual seats, door cards, belts, vents, controls, pedal boxes, wipers, mirror faces, tire sidewalls, wheel spokes, fixed brakes, grille and lamp optics. Named wheel and steering pivots support gameplay. The front doors, the rear side doors, the hood and the tailgate open. Budget: 32,000 triangles and 2 MiB per imported GLB.

Build: node packages/entities/scripts/generate-fleet.mjs --ids=toyota-alphard-2024
Import: molen asset import source/vehicles/toyota-alphard-2024/models/source.glb --id molen.entities.vehicle.toyota_alphard_2024 --project content/entities/project.json
Verify: molen asset inspect molen.entities.vehicle.toyota_alphard_2024 --project content/entities/project.json --verify

See REGIONAL-VEHICLES.md and regional-vehicles-review.json in the entities pack for the batch roster, hash-bound review and capture commands. Bulk captures remain in ignored shots/.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2023 Toyota Alphard Hybrid Z](https://commons.wikimedia.org/wiki/File:2023_Toyota_Alphard_Hybrid_Z.jpg) — TTTNIS, CC0 (front three-quarter, paint)
- [Toyota ALPHARD Z 2WD (3BA-AGH40W-PFXLK) front](https://commons.wikimedia.org/wiki/File:Toyota_ALPHARD_Z_2WD_(3BA-AGH40W-PFXLK)_front.jpg) — Tokumeigakarinoaoshima, CC BY-SA 4.0 (front three-quarter, grille outline)
- [Toyota ALPHARD Z 2WD (3BA-AGH40W-PFXLK) rear](https://commons.wikimedia.org/wiki/File:Toyota_ALPHARD_Z_2WD_(3BA-AGH40W-PFXLK)_rear.jpg) — Tokumeigakarinoaoshima, CC BY-SA 4.0 (rear three-quarter)
- [TOYOTA ALPHARD HYBRID (AH40) China (3)](https://commons.wikimedia.org/wiki/File:TOYOTA_ALPHARD_HYBRID_(AH40)_China_(3).jpg) — Dinkun Chen, CC BY-SA 4.0 (side profile)
- [Toyota ALPHARD Z 2WD (3BA-AGH40W-PFXLK) interior](https://commons.wikimedia.org/wiki/File:Toyota_ALPHARD_Z_2WD_(3BA-AGH40W-PFXLK)_interior.jpg) — Tokumeigakarinoaoshima, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The car has its own module, `packages/entities/scripts/road/cars/toyota-alphard-2024.mjs`: the tall upright face, the window line that steps down ahead of the sliding door, the dark glass and panel round the tail, and the winged tail lamps. Its cabin has a waved dash with a wood-coloured band, a tall console, beige lounge seats and captain's chairs in the second row. The grille is a generic field of dark courses with short bright dashes, not the maker's pattern, and a neutral ring marks the badge. The driver's eye height (1.52 m) and the cabin colours are estimates.
