# 2024 Chevrolet Onix

![Molen preview](preview.png)

Prompt: add diverse recent vehicles for China, Japan, Korea, Europe, South America and Africa, with detailed polygonal driving views and regional traffic weights. Primary target: south-america; shared model IDs can serve other markets.

Configuration: left-hand drive regional configuration. Authoring body target 4.163 × 1.73 × 1.476 m, wheelbase 2.551 m. Measurements are rounded reference targets, not a certified dimension sheet. +Y up, +Z forward, ground origin; left-hand steering/driver eye.

Reference: [manufacturer material](https://www.chevrolet.com.br/content/dam/chevrolet/south-america/brazil/portuguese/index/portable-navigation/global-footer/lista-de-precos/lista-de-precos-publicos-sugeridos-novembro.pdf). Sources inform shape and identity; model-year trim, upholstery, fittings and handling are simplified. Original geometry, no manufacturer CAD, downloaded meshes or bitmap textures. Display graphics are illustrative.

Geometry: hollow cabin, transparent glazing, individual seats, door cards, belts, vents, controls, pedal boxes, wipers, mirror faces, tire sidewalls, wheel spokes, fixed brakes, grille and lamp optics. Named wheel and steering pivots support gameplay. Doors, hood and tailgate open. Budget: 32,000 triangles and 2 MiB per imported GLB.

Build: node packages/entities/scripts/generate-fleet.mjs --ids=chevrolet-onix-2024
Import: molen asset import source/vehicles/chevrolet-onix-2024/models/source.glb --id molen.entities.vehicle.chevrolet_onix_2024 --project content/entities/project.json
Verify: molen asset inspect molen.entities.vehicle.chevrolet_onix_2024 --project content/entities/project.json --verify

See REGIONAL-VEHICLES.md and regional-vehicles-review.json in the entities pack for the batch roster, hash-bound review and capture commands. Bulk captures remain in ignored shots/.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Chevrolet Onix Mk2 RS 2020 in Maldonado - front](https://commons.wikimedia.org/wiki/File:Chevrolet_Onix_Mk2_RS_2020_in_Maldonado_-_front.jpg) — NaBUru38, CC BY-SA 4.0 (front three-quarter and side)
- [Chevrolet Onix Turbo RS 2023](https://commons.wikimedia.org/wiki/File:Chevrolet_Onix_Turbo_RS_2023.jpg) — RL GNZLZ, CC BY-SA 2.0 (front three-quarter and side)
- [Chevrolet Onix II rear Brazil](https://commons.wikimedia.org/wiki/File:Chevrolet_Onix_II_rear_Brazil.jpg) — Heduardo55, CC0 (rear three-quarter (LTZ launch car))
- [At São Paulo 2023 042](https://commons.wikimedia.org/wiki/File:At_S%C3%A3o_Paulo_2023_042.jpg) — Mike Peel, CC BY-SA 4.0 (instrument cluster (dashboard detail))

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/chevrolet-onix-2024.mjs`: a long arched roof, a window line that rises to the rear door, long swept headlamps and a dark grille in two parts with level slats. A blank ring stands in place of the badge, and no model lettering is drawn. The grille mesh is reduced to six bars. Heights and curves are read from the photos above, not measured.
