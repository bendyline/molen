# 2024 Peugeot 208

![Molen preview](preview.png)

Prompt: add diverse recent vehicles for China, Japan, Korea, Europe, South America and Africa, with detailed polygonal driving views and regional traffic weights. Primary target: europe; shared model IDs can serve other markets.

Configuration: left-hand drive regional configuration. Authoring body target 4.055 × 1.745 × 1.43 m, wheelbase 2.54 m. Measurements are rounded reference targets, not a certified dimension sheet. +Y up, +Z forward, ground origin; left-hand steering/driver eye.

Reference: [manufacturer material](https://www.media.stellantis.com/em-en/peugeot/press/new-peugeot-e-208-irresistible-and-fun-to-drive). Sources inform shape and identity; model-year trim, upholstery, fittings and handling are simplified. Original geometry, no manufacturer CAD, downloaded meshes or bitmap textures. Display graphics are illustrative.

Geometry: hollow cabin, transparent glazing, individual seats, door cards, belts, vents, controls, pedal boxes, wipers, mirror faces, tire sidewalls, wheel spokes, fixed brakes, grille and lamp optics. Named wheel and steering pivots support gameplay. Doors, hood and tailgate open. Budget: 32,000 triangles and 2 MiB per imported GLB.

Build: node packages/entities/scripts/generate-fleet.mjs --ids=peugeot-208-2024
Import: molen asset import source/vehicles/peugeot-208-2024/models/source.glb --id molen.entities.vehicle.peugeot_208_2024 --project content/entities/project.json
Verify: molen asset inspect molen.entities.vehicle.peugeot_208_2024 --project content/entities/project.json --verify

See REGIONAL-VEHICLES.md and regional-vehicles-review.json in the entities pack for the batch roster, hash-bound review and capture commands. Bulk captures remain in ignored shots/.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Peugeot 208 Hybrid 145 e-DSC6 GT (II, Facelift) – f 25012026](https://commons.wikimedia.org/wiki/File:Peugeot_208_Hybrid_145_e-DSC6_GT_(II,_Facelift)_%E2%80%93_f_25012026.jpg) — M 93, CC BY-SA 3.0 de (front three-quarter)
- [Peugeot 208 Hybrid 145 e-DSC6 GT (II, Facelift) – h 25012026](https://commons.wikimedia.org/wiki/File:Peugeot_208_Hybrid_145_e-DSC6_GT_(II,_Facelift)_%E2%80%93_h_25012026.jpg) — M 93, CC BY-SA 3.0 de (rear three-quarter)
- [2020 Peugeot 208 B - 20-06-03 - 05](https://commons.wikimedia.org/wiki/File:2020_Peugeot_208_B_-_20-06-03_-_05.jpg) — BarnCas, CC BY-SA 4.0 (side profile, same body)
- [Peugeot 208 GT (5BA-P21HN05) interior](https://commons.wikimedia.org/wiki/File:Peugeot_208_GT_(5BA-P21HN05)_interior.jpg) — Tokumeigakarinoaoshima, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/peugeot-208-2024.mjs`: a long hood, a short rounded side window over a broad rear pillar, black wheel-arch lips and a wide dark mouth crossed by rows of painted dashes. The maker's claw-shaped running lights and tail lamps are left out: one slim light stands in each corner duct and level red lines fill the tail lamps. The badges are blank rings. Heights and curves are read from the photos above, not measured.
