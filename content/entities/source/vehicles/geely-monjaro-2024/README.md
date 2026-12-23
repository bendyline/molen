# 2024 Geely Monjaro

![Molen preview](preview.png)

Prompt: add diverse recent vehicles for China, Japan, Korea, Europe, South America and Africa, with detailed polygonal driving views and regional traffic weights. Primary target: china; shared model IDs can serve other markets.

Configuration: left-hand drive regional configuration. Authoring body target 4.77 × 1.895 × 1.689 m, wheelbase 2.845 m. Measurements are rounded reference targets, not a certified dimension sheet. +Y up, +Z forward, ground origin; left-hand steering/driver eye.

Reference: [manufacturer material](https://www.geely.com/en/models/monjaro). Sources inform shape and identity; model-year trim, upholstery, fittings and handling are simplified. Original geometry, no manufacturer CAD, downloaded meshes or bitmap textures. Display graphics are illustrative.

Geometry: hollow cabin, transparent glazing, individual seats, door cards, belts, vents, controls, pedal boxes, wipers, mirror faces, tire sidewalls, wheel spokes, fixed brakes, grille and lamp optics. Named wheel and steering pivots support gameplay. Doors, hood and tailgate are separate hinged parts. Budget: 30,000 triangles and 2 MiB per imported GLB.

Build: node packages/entities/scripts/generate-fleet.mjs --ids=geely-monjaro-2024
Import: molen asset import source/vehicles/geely-monjaro-2024/models/source.glb --id molen.entities.vehicle.geely_monjaro_2024 --project content/entities/project.json
Verify: molen asset inspect molen.entities.vehicle.geely_monjaro_2024 --project content/entities/project.json --verify

See REGIONAL-VEHICLES.md and regional-vehicles-review.json in the entities pack for the batch roster, hash-bound review and capture commands. Bulk captures remain in ignored shots/.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Geely Monjaro](https://commons.wikimedia.org/wiki/File:Geely_Monjaro.jpg) — Milhouse35, CC BY-SA 4.0 (front three-quarter, Russian-market car)
- [Moscow, Geely Monjaro, June 2025 11](https://commons.wikimedia.org/wiki/File:Moscow,_Geely_Monjaro,_June_2025_11.jpg) — Retired electrician, CC0 (side profile)
- [2021 Geely Xingyue L (front)](https://commons.wikimedia.org/wiki/File:2021_Geely_Xingyue_L_(front).jpg) — User3204, CC BY-SA 4.0 (front three-quarter, same body sold in China)
- [2021 Geely Xingyue L (rear)](https://commons.wikimedia.org/wiki/File:2021_Geely_Xingyue_L_(rear).jpg) — User3204, CC BY-SA 4.0 (rear three-quarter)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/geely-monjaro-2024.mjs`: a broad rounded nose with a grille of upright flutes, swept lamps with a light strip along the foot, bright hooks round the corner vents, a window line that narrows to a point, and a red bar across the tail. The cabin has a low wide dash with joined screens. The badge is a plain ring and the flutes are evenly spaced plain blades. No photograph of the cabin was used, so its layout and the seats are estimated.
