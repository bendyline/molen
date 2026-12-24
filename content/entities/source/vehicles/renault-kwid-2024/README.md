# 2024 Renault Kwid

![Molen preview](preview.png)

Prompt: add diverse recent vehicles for China, Japan, Korea, Europe, South America and Africa, with detailed polygonal driving views and regional traffic weights. Primary target: south-america; shared model IDs can serve other markets.

Configuration: left-hand drive regional configuration. Authoring body target 3.68 × 1.579 × 1.479 m, wheelbase 2.423 m. Measurements are rounded reference targets, not a certified dimension sheet. +Y up, +Z forward, ground origin; left-hand steering/driver eye.

Reference: [manufacturer material](https://cdn.group.renault.com/ren/br/renault-new-cars/editorial/2024/catalogos/kwid/AF_RMA000724_Catalogo_Janeiro_Kwid.pdf.asset.pdf/15f0b3332e.pdf). Sources inform shape and identity; model-year trim, upholstery, fittings and handling are simplified. Original geometry, no manufacturer CAD, downloaded meshes or bitmap textures. Display graphics are illustrative.

Geometry: hollow cabin, transparent glazing, individual seats, door cards, belts, vents, controls, pedal boxes, wipers, mirror faces, tire sidewalls, wheel spokes, fixed brakes, grille and lamp optics. Named wheel and steering pivots support gameplay. Doors remain static. Budget: 32,000 triangles and 2 MiB per imported GLB.

Build: node packages/entities/scripts/generate-fleet.mjs --ids=renault-kwid-2024
Import: molen asset import source/vehicles/renault-kwid-2024/models/source.glb --id molen.entities.vehicle.renault_kwid_2024 --project content/entities/project.json
Verify: molen asset inspect molen.entities.vehicle.renault_kwid_2024 --project content/entities/project.json --verify

See REGIONAL-VEHICLES.md and regional-vehicles-review.json in the entities pack for the batch roster, hash-bound review and capture commands. Bulk captures remain in ignored shots/.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2023 Renault Kwid Iconic (Colombia) front view 01](https://commons.wikimedia.org/wiki/File:2023_Renault_Kwid_Iconic_(Colombia)_front_view_01.png) — Autosdeprimera, CC BY 3.0 (front three-quarter)
- [2023 Renault Kwid Iconic (Colombia) rear view](https://commons.wikimedia.org/wiki/File:2023_Renault_Kwid_Iconic_(Colombia)_rear_view.png) — Autosdeprimera, CC BY 3.0 (rear three-quarter)
- [Renault Kwid 1.0 Outsider 2024 (53459301692)](https://commons.wikimedia.org/wiki/File:Renault_Kwid_1.0_Outsider_2024_(53459301692).jpg) — RL GNZLZ from Chile, CC BY-SA 2.0 (side three-quarter)
- [Empalme San Carlos Wikimania 2022- BugWarp 29](https://commons.wikimedia.org/wiki/File:Empalme_San_Carlos_Wikimania_2022-_BugWarp_29.jpg) — BugWarp, CC BY 4.0 (rear three-quarter, pre-facelift body)
- [Renault Kwid catalogue, Brazil, January 2024](https://cdn.group.renault.com/ren/br/renault-new-cars/editorial/2024/catalogos/kwid/AF_RMA000724_Catalogo_Janeiro_Kwid.pdf.asset.pdf/15f0b3332e.pdf) — Renault do Brasil, manufacturer material, visual research only (dashboard and equipment)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/renault-kwid-2024.mjs`: a small hatch on tall dark arches, a window line climbing to a high rear corner, slim lights along the hood's edge and the headlamps low in the bumper. Lamp graphics are plain shapes and the badge is a blank ring. Paint is orange with a black roof, an approximation. The door cladding is a simplified wedge in two pieces.
