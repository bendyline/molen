# 2024 Toyota Hilux

![Molen preview](preview.png)

Prompt: add diverse recent vehicles for China, Japan, Korea, Europe, South America and Africa, with detailed polygonal driving views and regional traffic weights. Primary target: africa; shared model IDs can serve other markets.

Configuration: double cab. Authoring body target 5.325 × 1.855 × 1.815 m, wheelbase 3.085 m. Measurements are rounded reference targets, not a certified dimension sheet. +Y up, +Z forward, ground origin; right-hand steering/driver eye.

Reference: [manufacturer material](https://www.toyota.co.za/ranges/hilux). Sources inform shape and identity; model-year trim, upholstery, fittings and handling are simplified. Original geometry, no manufacturer CAD, downloaded meshes or bitmap textures. Display graphics are illustrative.

Geometry: hollow cabin, transparent glazing, individual seats, door cards, belts, vents, controls, pedal boxes, wipers, mirror faces, tire sidewalls, wheel spokes, fixed brakes, grille and lamp optics. Named wheel and steering pivots support gameplay. Doors, hood and tailgate are separate hinged parts. Budget: 30,000 triangles and 2 MiB per imported GLB.

Build: node packages/entities/scripts/generate-fleet.mjs --ids=toyota-hilux-2024
Import: molen asset import source/vehicles/toyota-hilux-2024/models/source.glb --id molen.entities.vehicle.toyota_hilux_2024 --project content/entities/project.json
Verify: molen asset inspect molen.entities.vehicle.toyota_hilux_2024 --project content/entities/project.json --verify

See REGIONAL-VEHICLES.md and regional-vehicles-review.json in the entities pack for the batch roster, hash-bound review and capture commands. Bulk captures remain in ignored shots/.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Toyota Hilux 4x2 G 2024.jpg](https://commons.wikimedia.org/wiki/File:Toyota_Hilux_4x2_G_2024.jpg) — Captainmorlypogi1959, CC BY-SA 4.0 (front three-quarter)
- [Toyota Hilux 4x2 G 2024 (3).jpg](https://commons.wikimedia.org/wiki/File:Toyota_Hilux_4x2_G_2024_(3).jpg) — Captainmorlypogi1959, CC BY-SA 4.0 (front three-quarter)
- [Toyota Hilux Rogue 2nd facelift 2020 rear.jpg](https://commons.wikimedia.org/wiki/File:Toyota_Hilux_Rogue_2nd_facelift_2020_rear.jpg) — EurovisionNim, CC BY-SA 4.0 (rear three-quarter, side)
- [Toyota Hilux GUN126 2.8 GR Sport - interior view.jpg](https://commons.wikimedia.org/wiki/File:Toyota_Hilux_GUN126_2.8_GR_Sport_-_interior_view.jpg) — Ethan Llamas, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/toyota-hilux-2024.mjs`: a dark surround holding a bright-rimmed grille above an open lower mesh, lamps running far back along the fenders, fog lamps in bright brackets, broad dark arch flares and a bright rear bumper. The grille is a plain shape without an emblem. No side-on photo was at hand, so the side creases and window line are estimated from the three-quarter photos. The cabin has a black dash with twin deep gauges, satin trim and grey seat centres; the seat colours are estimated.
