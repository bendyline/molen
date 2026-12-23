# 2024 Fiat Strada

![Molen preview](preview.png)

Prompt: add diverse recent vehicles for China, Japan, Korea, Europe, South America and Africa, with detailed polygonal driving views and regional traffic weights. Primary target: south-america; shared model IDs can serve other markets.

Configuration: double cab. Authoring body target 4.48 × 1.732 × 1.595 m, wheelbase 2.737 m. Measurements are rounded reference targets, not a certified dimension sheet. +Y up, +Z forward, ground origin; left-hand steering/driver eye.

Reference: [manufacturer material](https://www.media.stellantis.com/br-pt/fiat/fiat-strada-my-2024). Sources inform shape and identity; model-year trim, upholstery, fittings and handling are simplified. Original geometry, no manufacturer CAD, downloaded meshes or bitmap textures. Display graphics are illustrative.

Geometry: hollow cabin, transparent glazing, individual seats, door cards, belts, vents, controls, pedal boxes, wipers, mirror faces, tire sidewalls, wheel spokes, fixed brakes, grille and lamp optics. Named wheel and steering pivots support gameplay. Doors, hood and tailgate are separate hinged parts. Budget: 30,000 triangles and 2 MiB per imported GLB.

Build: node packages/entities/scripts/generate-fleet.mjs --ids=fiat-strada-2024
Import: molen asset import source/vehicles/fiat-strada-2024/models/source.glb --id molen.entities.vehicle.fiat_strada_2024 --project content/entities/project.json
Verify: molen asset inspect molen.entities.vehicle.fiat_strada_2024 --project content/entities/project.json --verify

See REGIONAL-VEHICLES.md and regional-vehicles-review.json in the entities pack for the batch roster, hash-bound review and capture commands. Bulk captures remain in ignored shots/.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Fiat Strada Mk6 Volcano in Uruguay - front.jpg](https://commons.wikimedia.org/wiki/File:Fiat_Strada_Mk6_Volcano_in_Uruguay_-_front.jpg) — NaBUru38, CC BY-SA 4.0 (front three-quarter)
- [Fiat Strada Mk6 Volcano in Uruguay - rear.jpg](https://commons.wikimedia.org/wiki/File:Fiat_Strada_Mk6_Volcano_in_Uruguay_-_rear.jpg) — NaBUru38, CC BY-SA 4.0 (rear three-quarter)
- [2024 Fiat Strada Ultra T200 CVT.jpg](https://commons.wikimedia.org/wiki/File:2024_Fiat_Strada_Ultra_T200_CVT.jpg) — Just a Man, CC BY 4.0 (side, front three-quarter)
- [Fiat Strada 2024 (AutoPapo)](https://autopapo.com.br/noticia/fiat-strada-2024/) — press article, all rights reserved (dashboard equipment text only: 7-inch touchscreen, 3.5-inch TFT between analog dials; no licensed dashboard photo was found on Commons)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/fiat-strada-2024.mjs`: a small car's rounded nose, lamps swept far back over the fenders, a deep dark rear bumper, tapering tail lamps, and black sails from the roof down to the bed rails. The grille is a plain dark mouth with level bars and no lettering. The cabin has a dark dash and grey seats with red stitching; the seat colours are estimated.
