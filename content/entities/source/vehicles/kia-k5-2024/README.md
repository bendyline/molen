# 2024 Kia K5

![Molen preview](preview.png)

Prompt: add diverse recent vehicles for China, Japan, Korea, Europe, South America and Africa, with detailed polygonal driving views and regional traffic weights. Primary target: korea; shared model IDs can serve other markets.

Configuration: DL3, simplified pre-facelift export fascia. Authoring body target 4.905 × 1.86 × 1.445 m, wheelbase 2.85 m. Measurements are rounded reference targets, not a certified dimension sheet. +Y up, +Z forward, ground origin; left-hand steering/driver eye.

Reference: [manufacturer material](https://www.kiamedia.com/us/en/models/k5/2024/specifications). Sources inform shape and identity; model-year trim, upholstery, fittings and handling are simplified. Original geometry, no manufacturer CAD, downloaded meshes or bitmap textures. Display graphics are illustrative.

Geometry: hollow cabin, transparent glazing, individual seats, door cards, belts, vents, controls, pedal boxes, wipers, mirror faces, tire sidewalls, wheel spokes, fixed brakes, grille and lamp optics. Named wheel and steering pivots support gameplay. Doors remain static. Budget: 32,000 triangles and 2 MiB per imported GLB.

Build: node packages/entities/scripts/generate-fleet.mjs --ids=kia-k5-2024
Import: molen asset import source/vehicles/kia-k5-2024/models/source.glb --id molen.entities.vehicle.kia_k5_2024 --project content/entities/project.json
Verify: molen asset inspect molen.entities.vehicle.kia_k5_2024 --project content/entities/project.json --verify

See REGIONAL-VEHICLES.md and regional-vehicles-review.json in the entities pack for the batch roster, hash-bound review and capture commands. Bulk captures remain in ignored shots/.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2021 Kia K5 GT-Line in Glacial White Pearl, front left.jpg](https://commons.wikimedia.org/wiki/File:2021_Kia_K5_GT-Line_in_Glacial_White_Pearl,_front_left.jpg) — Mr.choppers, CC BY-SA 3.0 (front three-quarter, side)
- [File:2021 Kia K5 GT-Line in Glacial White Pearl, rear left.jpg](https://commons.wikimedia.org/wiki/File:2021_Kia_K5_GT-Line_in_Glacial_White_Pearl,_rear_left.jpg) — Mr.choppers, CC BY-SA 3.0 (rear three-quarter, side)
- [File:2021 Kia K5 white front.jpg](https://commons.wikimedia.org/wiki/File:2021_Kia_K5_white_front.jpg) — Throwawayacc222, CC0 (front three-quarter)
- [File:2021 Kia K5 white side.jpg](https://commons.wikimedia.org/wiki/File:2021_Kia_K5_white_side.jpg) — Throwawayacc222, CC0 (side)
- [File:2024 Kia K5 interior.jpg](https://commons.wikimedia.org/wiki/File:2024_Kia_K5_interior.jpg) — deathpallie325, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/kia-k5-2024.mjs`: a wide low nose, a roof line that runs on past the rear glass, windows that taper to a point behind the rear door, leaning black slots at the front corners and one red band across the tail. A thin bright line follows the roof from the windshield to the deck, and the lower bumper is black. The cabin has one long dark panel for cluster and screen, a flat-bottomed wheel and brown trim. The lamps are a straight light line over three lenses, not the maker's zigzag, and the grille is a plain studded band. The slots, rear valance and section shapes are estimated.
