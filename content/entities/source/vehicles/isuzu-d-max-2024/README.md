# 2024 Isuzu D-MAX

![Molen preview](preview.png)

Prompt: add diverse recent vehicles for China, Japan, Korea, Europe, South America and Africa, with detailed polygonal driving views and regional traffic weights. Primary target: africa; shared model IDs can serve other markets.

Configuration: double cab. Authoring body target 5.265 × 1.87 × 1.79 m, wheelbase 3.125 m. Measurements are rounded reference targets, not a certified dimension sheet. +Y up, +Z forward, ground origin; right-hand steering/driver eye.

Reference: [manufacturer material](https://www.isuzu.co.za/newsroom/isuzu-unveils-the-all-new-isuzu-d-max-x-rider). Sources inform shape and identity; model-year trim, upholstery, fittings and handling are simplified. Original geometry, no manufacturer CAD, downloaded meshes or bitmap textures. Display graphics are illustrative.

Geometry: hollow cabin, transparent glazing, individual seats, door cards, belts, vents, controls, pedal boxes, wipers, mirror faces, tire sidewalls, wheel spokes, fixed brakes, grille and lamp optics. Named wheel and steering pivots support gameplay. Doors, hood and tailgate are separate hinged parts. Budget: 30,000 triangles and 2 MiB per imported GLB.

Build: node packages/entities/scripts/generate-fleet.mjs --ids=isuzu-d-max-2024
Import: molen asset import source/vehicles/isuzu-d-max-2024/models/source.glb --id molen.entities.vehicle.isuzu_d_max_2024 --project content/entities/project.json
Verify: molen asset inspect molen.entities.vehicle.isuzu_d_max_2024 --project content/entities/project.json --verify

See REGIONAL-VEHICLES.md and regional-vehicles-review.json in the entities pack for the batch roster, hash-bound review and capture commands. Bulk captures remain in ignored shots/.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2024 Isuzu D-Max 1.9 turbodiesel bluepower front.jpg](https://commons.wikimedia.org/wiki/File:2024_Isuzu_D-Max_1.9_turbodiesel_bluepower_front.jpg) — LuvsMG481, CC BY-SA 4.0 (front three-quarter, side)
- [2024 Isuzu D-Max 1.9 turbodiesel bluepower rear.jpg](https://commons.wikimedia.org/wiki/File:2024_Isuzu_D-Max_1.9_turbodiesel_bluepower_rear.jpg) — LuvsMG481, CC BY-SA 4.0 (rear three-quarter)
- [Isuzu D-Max 4x4 LSE 2024.jpg](https://commons.wikimedia.org/wiki/File:Isuzu_D-Max_4x4_LSE_2024.jpg) — Captainmorlypogi1959, CC BY-SA 4.0 (front three-quarter)
- [2020 Isuzu D-Max X-Series Hi-Lander 4-Door 1.9 Ddi (Cockpit).jpg](https://commons.wikimedia.org/wiki/File:2020_Isuzu_D-Max_X-Series_Hi-Lander_4-Door_1.9_Ddi_(Cockpit).jpg) — Chanokchon, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/isuzu-d-max-2024.mjs`: a wedge-shaped nose whose tapering grille holds two broad satin blades, swept lamps, two small lamps stacked in each bumper corner, a rising shoulder line and tall tail lamps. No side-on photo was at hand, so the side creases and window line are estimated from the three-quarter photos. The cabin has a black dash with twin hooded gauges, satin trim and charcoal seats; the seat colours are estimated.
