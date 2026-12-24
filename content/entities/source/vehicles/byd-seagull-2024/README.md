# 2024 BYD Seagull

![Molen preview](preview.png)

Prompt: add diverse recent vehicles for China, Japan, Korea, Europe, South America and Africa, with detailed polygonal driving views and regional traffic weights. Primary target: china; shared model IDs can serve other markets.

Configuration: left-hand drive regional configuration. Authoring body target 3.78 × 1.715 × 1.54 m, wheelbase 2.5 m. Measurements are rounded reference targets, not a certified dimension sheet. +Y up, +Z forward, ground origin; left-hand steering/driver eye.

Reference: [manufacturer material](https://prod.byd.com/en/news-list/The-1-Millionth-BYD-DOLPHIN-MINI-BYD-SEAGULL-Rolled-Off-Production-Line.html). Sources inform shape and identity; model-year trim, upholstery, fittings and handling are simplified. Original geometry, no manufacturer CAD, downloaded meshes or bitmap textures. Display graphics are illustrative.

Geometry: hollow cabin, transparent glazing, individual seats, door cards, belts, vents, controls, pedal boxes, wipers, mirror faces, tire sidewalls, wheel spokes, fixed brakes, grille and lamp optics. Named wheel and steering pivots support gameplay. Doors, hood and tailgate open. Budget: 32,000 triangles and 2 MiB per imported GLB.

Build: node packages/entities/scripts/generate-fleet.mjs --ids=byd-seagull-2024
Import: molen asset import source/vehicles/byd-seagull-2024/models/source.glb --id molen.entities.vehicle.byd_seagull_2024 --project content/entities/project.json
Verify: molen asset inspect molen.entities.vehicle.byd_seagull_2024 --project content/entities/project.json --verify

See REGIONAL-VEHICLES.md and regional-vehicles-review.json in the entities pack for the batch roster, hash-bound review and capture commands. Bulk captures remain in ignored shots/.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [BYD Seagull EV Sprout Green - front](https://commons.wikimedia.org/wiki/File:BYD_Seagull_EV_Sprout_Green_-_front.jpg) — Ethan Llamas, CC BY-SA 4.0 (front three-quarter)
- [2025 BYD Seagull EV in Sprout Green, front left](https://commons.wikimedia.org/wiki/File:2025_BYD_Seagull_EV_in_Sprout_Green,_front_left.jpg) — Ethan Llamas, CC BY-SA 4.0 (front)
- [BYD Seagull 005](https://commons.wikimedia.org/wiki/File:BYD_Seagull_005.jpg) — JustAnotherCarDesigner, CC BY-SA 4.0 (rear three-quarter and side)
- [BYD Seagull 011](https://commons.wikimedia.org/wiki/File:BYD_Seagull_011.jpg) — JustAnotherCarDesigner, CC0 (rear three-quarter)
- [BYD Seagull interior](https://commons.wikimedia.org/wiki/File:BYD_Seagull_interior.jpg) — GZrex, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/byd-seagull-2024.mjs`: a short wedge nose, a window line that climbs to a point under the roof, black quarter panels behind it and smoked tail lamps joined by a dark bar. The headlamps carry one plain light line along their lower edge in place of the maker's slashes, and the badge is a blank ring. The black fins and slats in the bumpers are simplified to a few flat pieces. Heights and curves are read from the photos above, not measured.
