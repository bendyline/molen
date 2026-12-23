# 2024 Renault Clio

![Molen preview](preview.png)

Prompt: add diverse recent vehicles for China, Japan, Korea, Europe, South America and Africa, with detailed polygonal driving views and regional traffic weights. Primary target: europe; shared model IDs can serve other markets.

Configuration: left-hand drive regional configuration. Authoring body target 4.053 × 1.798 × 1.44 m, wheelbase 2.583 m. Measurements are rounded reference targets, not a certified dimension sheet. +Y up, +Z forward, ground origin; left-hand steering/driver eye.

Reference: [manufacturer material](https://be.media.renaultgroup.com/nouvelle-renault-clio-la-reference-des-citadines-polyvalentes-inaugure-un-nouveau-style/?lang=bel). Sources inform shape and identity; model-year trim, upholstery, fittings and handling are simplified. Original geometry, no manufacturer CAD, downloaded meshes or bitmap textures. Display graphics are illustrative.

Geometry: hollow cabin, transparent glazing, individual seats, door cards, belts, vents, controls, pedal boxes, wipers, mirror faces, tire sidewalls, wheel spokes, fixed brakes, grille and lamp optics. Named wheel and steering pivots support gameplay. Doors, hood and tailgate open. Budget: 32,000 triangles and 2 MiB per imported GLB.

Build: node packages/entities/scripts/generate-fleet.mjs --ids=renault-clio-2024
Import: molen asset import source/vehicles/renault-clio-2024/models/source.glb --id molen.entities.vehicle.renault_clio_2024 --project content/entities/project.json
Verify: molen asset inspect molen.entities.vehicle.renault_clio_2024 --project content/entities/project.json --verify

See REGIONAL-VEHICLES.md and regional-vehicles-review.json in the entities pack for the batch roster, hash-bound review and capture commands. Bulk captures remain in ignored shots/.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Renault Clio (V, Facelift) – f 02092025](https://commons.wikimedia.org/wiki/File:Renault_Clio_(V,_Facelift)_%E2%80%93_f_02092025.jpg) — M 93, CC BY-SA 3.0 de (front three-quarter)
- [Renault Clio Evolution (V, Facelift) – h 04042026](https://commons.wikimedia.org/wiki/File:Renault_Clio_Evolution_(V,_Facelift)_%E2%80%93_h_04042026.jpg) — M 93, CC BY-SA 3.0 de (rear three-quarter)
- [Renault Clio TCe100 Techno BF Black Diamond (29)](https://commons.wikimedia.org/wiki/File:Renault_Clio_TCe100_Techno_BF_Black_Diamond_(29).jpg) — Damian B Oh, CC BY-SA 4.0 (side profile)
- [Renault Clio Techno BF Black 3D Fabric and Velvet (5)](https://commons.wikimedia.org/wiki/File:Renault_Clio_Techno_BF_Black_3D_Fabric_and_Velvet_(5).jpg) — Damian B Oh, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/renault-clio-2024.mjs`: a rising window line that ends in a point, slim swept headlamps joined by a dark grille with fading rows of studs, a second mouth below and a bright blade along the doors. The maker's half-diamond running lights and C-shaped tail lamps are left out: a plain slanting light stands in each corner duct and the tail lamps are generic. The badges are blank rings. Heights and curves are read from the photos above, not measured.
