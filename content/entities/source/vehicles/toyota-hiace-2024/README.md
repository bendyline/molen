# 2024 Toyota Hiace Sesfikile

![Molen preview](preview.png)

Prompt: add diverse recent vehicles for China, Japan, Korea, Europe, South America and Africa, with detailed polygonal driving views and regional traffic weights. Primary target: africa; shared model IDs can serve other markets.

Configuration: H200 high-roof minibus; simplified seating. Authoring body target 5.38 × 1.88 × 2.285 m, wheelbase 3.11 m. Measurements are rounded reference targets, not a certified dimension sheet. +Y up, +Z forward, ground origin; right-hand steering/driver eye.

Reference: [manufacturer material](https://www.toyota.co.za/ranges/hiace-sesfikile). Sources inform shape and identity; model-year trim, upholstery, fittings and handling are simplified. Original geometry, no manufacturer CAD, downloaded meshes or bitmap textures. Display graphics are illustrative.

Geometry: hollow cabin, transparent glazing, individual seats, door cards, belts, vents, controls, pedal boxes, wipers, mirror faces, tire sidewalls, wheel spokes, fixed brakes, grille and lamp optics. Named wheel and steering pivots support gameplay. The front doors, the rear side doors, the hood and the tailgate open. Budget: 32,000 triangles and 2 MiB per imported GLB.

Build: node packages/entities/scripts/generate-fleet.mjs --ids=toyota-hiace-2024
Import: molen asset import source/vehicles/toyota-hiace-2024/models/source.glb --id molen.entities.vehicle.toyota_hiace_2024 --project content/entities/project.json
Verify: molen asset inspect molen.entities.vehicle.toyota_hiace_2024 --project content/entities/project.json --verify

See REGIONAL-VEHICLES.md and regional-vehicles-review.json in the entities pack for the batch roster, hash-bound review and capture commands. Bulk captures remain in ignored shots/.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [TOYOTA HIACE COMMUTER (H200) China](https://commons.wikimedia.org/wiki/File:TOYOTA_HIACE_COMMUTER_(H200)_China.jpg) — Dinkun Chen, CC BY-SA 4.0 (front three-quarter, earlier H200 face)
- [TOYOTA HIACE COMMUTER (H200) China (2)](https://commons.wikimedia.org/wiki/File:TOYOTA_HIACE_COMMUTER_(H200)_China_(2).jpg) — Dinkun Chen, CC BY-SA 4.0 (rear three-quarter)
- [TOYOTA HIACE COMMUTER (H200) China (3)](https://commons.wikimedia.org/wiki/File:TOYOTA_HIACE_COMMUTER_(H200)_China_(3).jpg) — Dinkun Chen, CC BY-SA 4.0 (front three-quarter and side)
- [2017 Toyota HiAce (side), Batu City](https://commons.wikimedia.org/wiki/File:2017_Toyota_HiAce_(side),_Batu_City.jpg) — Alex Neman, CC BY-SA 4.0 (side profile)
- [SouthAfricanMinibus](https://commons.wikimedia.org/wiki/File:SouthAfricanMinibus.jpg) — Martinvl, CC BY-SA 4.0 (rear three-quarter, Quantum Sesfikile)
- [Toyota Hiace KDH202L 3.0 Commuter - interior view](https://commons.wikimedia.org/wiki/File:Toyota_Hiace_KDH202L_3.0_Commuter_-_interior_view.jpg) — Ethan Llamas, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The van has its own module, `packages/entities/scripts/road/cars/toyota-hiace-2024.mjs`: the blunt nose over the front wheels, the low windshield under the long high-roof cap, the painted posts that part the cab door from one long glass band, the roof seam, the slide rail and the tailgate window set in a painted panel. Its cabin has an upright dash with round dials, a slim four-spoke wheel, blue-grey seats and rear benches. The driver's eye height (1.62 m) is an estimate set to see out under the low windshield header. The grille and lamps are generic, and seat count and layout are simplified.
