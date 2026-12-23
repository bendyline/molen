# 2024 Dacia Duster

![Molen preview](preview.png)

Prompt: add diverse recent vehicles for China, Japan, Korea, Europe, South America and Africa, with detailed polygonal driving views and regional traffic weights. Primary target: europe; shared model IDs can serve other markets.

Configuration: left-hand drive regional configuration. Authoring body target 4.343 × 1.813 × 1.656 m, wheelbase 2.657 m. Measurements are rounded reference targets, not a certified dimension sheet. +Y up, +Z forward, ground origin; left-hand steering/driver eye.

Reference: [manufacturer material](https://media.dacia.com/more-duster-still-duster-2/?lang=eng). Sources inform shape and identity; model-year trim, upholstery, fittings and handling are simplified. Original geometry, no manufacturer CAD, downloaded meshes or bitmap textures. Display graphics are illustrative.

Geometry: hollow cabin, transparent glazing, individual seats, door cards, belts, vents, controls, pedal boxes, wipers, mirror faces, tire sidewalls, wheel spokes, fixed brakes, grille and lamp optics. Named wheel and steering pivots support gameplay. Doors, hood and tailgate are separate hinged parts. Budget: 30,000 triangles and 2 MiB per imported GLB.

Build: node packages/entities/scripts/generate-fleet.mjs --ids=dacia-duster-2024
Import: molen asset import source/vehicles/dacia-duster-2024/models/source.glb --id molen.entities.vehicle.dacia_duster_2024 --project content/entities/project.json
Verify: molen asset inspect molen.entities.vehicle.dacia_duster_2024 --project content/entities/project.json --verify

See REGIONAL-VEHICLES.md and regional-vehicles-review.json in the entities pack for the batch roster, hash-bound review and capture commands. Bulk captures remain in ignored shots/.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Dacia Duster 2025 Front 1 (cropped)](https://commons.wikimedia.org/wiki/File:Dacia_Duster_2025_Front_1_(cropped).jpg) — Mihnea Lazăr, CC BY-SA 4.0 (front three-quarter)
- [Dacia Duster 2025 Rear 1 (cropped)](https://commons.wikimedia.org/wiki/File:Dacia_Duster_2025_Rear_1_(cropped).jpg) — Mihnea Lazăr, CC BY-SA 4.0 (rear three-quarter)
- [Dacia Duster III IMG 8961](https://commons.wikimedia.org/wiki/File:Dacia_Duster_III_IMG_8961.jpg) — Alexander-93, CC BY-SA 4.0 (front three-quarter)
- [Dacia Duster 162443](https://commons.wikimedia.org/wiki/File:Dacia_Duster_162443.jpg) — Trop86, CC0 (shallow-angle side, proportion fit)
- [Dacia Duster III (P1310) 02](https://commons.wikimedia.org/wiki/File:Dacia_Duster_III_(P1310)_02.png) — La Revue Automobile (YouTube), CC BY 3.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/dacia-duster-2024.mjs`: a high square hood, one dark band across the nose for grille and lamps, a deep unpainted bumper, trapezoid arches, a black panel from the front arch up the wing, front pull handles and rear ones hidden in the black window corner. The colour is now a cedar green sold on this car. The cabin has a plank dash, copper-coloured vent rims, a squared wheel and a manual lever. The maker's Y-shaped light graphics are replaced by level bars and plain lenses, and the grille carries plain blocks without lettering.
