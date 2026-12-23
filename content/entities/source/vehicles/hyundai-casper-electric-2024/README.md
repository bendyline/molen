# 2024 Hyundai Casper Electric

![Molen preview](preview.png)

Prompt: add diverse recent vehicles for China, Japan, Korea, Europe, South America and Africa, with detailed polygonal driving views and regional traffic weights. Primary target: korea; shared model IDs can serve other markets.

Configuration: left-hand drive regional configuration. Authoring body target 3.825 × 1.61 × 1.575 m, wheelbase 2.58 m. Measurements are rounded reference targets, not a certified dimension sheet. +Y up, +Z forward, ground origin; left-hand steering/driver eye.

Reference: [manufacturer material](https://www.hyundai.com/kr/ko/brand/brandstory/heritage/2024-casper-ev). Sources inform shape and identity; model-year trim, upholstery, fittings and handling are simplified. Original geometry, no manufacturer CAD, downloaded meshes or bitmap textures. Display graphics are illustrative.

Geometry: hollow cabin, transparent glazing, individual seats, door cards, belts, vents, controls, pedal boxes, wipers, mirror faces, tire sidewalls, wheel spokes, fixed brakes, grille and lamp optics. Named wheel and steering pivots support gameplay. Doors remain static. Budget: 32,000 triangles and 2 MiB per imported GLB.

Build: node packages/entities/scripts/generate-fleet.mjs --ids=hyundai-casper-electric-2024
Import: molen asset import source/vehicles/hyundai-casper-electric-2024/models/source.glb --id molen.entities.vehicle.hyundai_casper_electric_2024 --project content/entities/project.json
Verify: molen asset inspect molen.entities.vehicle.hyundai_casper_electric_2024 --project content/entities/project.json --verify

See REGIONAL-VEHICLES.md and regional-vehicles-review.json in the entities pack for the batch roster, hash-bound review and capture commands. Bulk captures remain in ignored shots/.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Hyundai Inster DSC 7945](https://commons.wikimedia.org/wiki/File:Hyundai_Inster_DSC_7945.jpg) — Alexander Migl, CC BY-SA 4.0 (front three-quarter; Inster is the export Casper Electric)
- [Hyundai Inster DSC 8775](https://commons.wikimedia.org/wiki/File:Hyundai_Inster_DSC_8775.jpg) — Alexander Migl, CC BY-SA 4.0 (rear three-quarter)
- [Hyundai Casper Electric Inspiration AX1 EV (1)](https://commons.wikimedia.org/wiki/File:Hyundai_Casper_Electric_Inspiration_AX1_EV_(1).jpg) — Damian B Oh, CC BY-SA 4.0 (side three-quarter, Korean market)
- [Hyundai Casper Inspiration AX1 PE Tomboy Khaki (2)](https://commons.wikimedia.org/wiki/File:Hyundai_Casper_Inspiration_AX1_PE_Tomboy_Khaki_(2).jpg) — Damian B Oh, CC BY-SA 4.0 (front; colour reference)
- [2024 Hyundai Casper Electric interior](https://commons.wikimedia.org/wiki/File:2024_Hyundai_Casper_Electric_interior.png) — jasonryudotnet, CC BY 3.0 (dashboard)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/hyundai-casper-electric-2024.mjs`: a stubby upright crossover on squared black arches, a wide painted post between two separate side windows, and the rear door handles set in the window corners. The maker's light pattern of small squares is left out: three plain dashes stand at each end of the front band and one plain bar at each end of the rear one. The badge is a blank ring. Paint is khaki with a body-colour roof, an approximation.
