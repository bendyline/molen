# 2024 BYD Qin Plus DM-i

![Molen preview](preview.png)

Prompt: add diverse recent vehicles for China, Japan, Korea, Europe, South America and Africa, with detailed polygonal driving views and regional traffic weights. Primary target: china; shared model IDs can serve other markets.

Configuration: left-hand drive regional configuration. Authoring body target 4.765 × 1.837 × 1.495 m, wheelbase 2.718 m. Measurements are rounded reference targets, not a certified dimension sheet. +Y up, +Z forward, ground origin; left-hand steering/driver eye.

Reference: [manufacturer material](https://www.byd.com/en-sa/car/qin-plus-dmi). Sources inform shape and identity; model-year trim, upholstery, fittings and handling are simplified. Original geometry, no manufacturer CAD, downloaded meshes or bitmap textures. Display graphics are illustrative.

Geometry: hollow cabin, transparent glazing, individual seats, door cards, belts, vents, controls, pedal boxes, wipers, mirror faces, tire sidewalls, wheel spokes, fixed brakes, grille and lamp optics. Named wheel and steering pivots support gameplay. Doors remain static. Budget: 32,000 triangles and 2 MiB per imported GLB.

Build: node packages/entities/scripts/generate-fleet.mjs --ids=byd-qin-plus-2024
Import: molen asset import source/vehicles/byd-qin-plus-2024/models/source.glb --id molen.entities.vehicle.byd_qin_plus_2024 --project content/entities/project.json
Verify: molen asset inspect molen.entities.vehicle.byd_qin_plus_2024 --project content/entities/project.json --verify

See REGIONAL-VEHICLES.md and regional-vehicles-review.json in the entities pack for the batch roster, hash-bound review and capture commands. Bulk captures remain in ignored shots/.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [BYD Qin Plus DM-i 2021061901](https://commons.wikimedia.org/wiki/File:BYD_Qin_Plus_DM-i_2021061901.jpg) — Evnerd, CC BY-SA 4.0 (front three-quarter)
- [BYD Qin Plus DM-i 2021061902](https://commons.wikimedia.org/wiki/File:BYD_Qin_Plus_DM-i_2021061902.jpg) — Evnerd, CC BY-SA 4.0 (shallow side)
- [BYD Qin Plus DM-i 2021061903](https://commons.wikimedia.org/wiki/File:BYD_Qin_Plus_DM-i_2021061903.jpg) — Evnerd, CC BY-SA 4.0 (front three-quarter)
- [BYD Qin Plus DM-i 2021061904](https://commons.wikimedia.org/wiki/File:BYD_Qin_Plus_DM-i_2021061904.jpg) — Evnerd, CC BY-SA 4.0 (rear three-quarter)
- [BYD Qin Plus DM-i 2021061905](https://commons.wikimedia.org/wiki/File:BYD_Qin_Plus_DM-i_2021061905.jpg) — Evnerd, CC BY-SA 4.0 (rear)
- [BYD Qin Plus DM-i facelift 003](https://commons.wikimedia.org/wiki/File:BYD_Qin_Plus_DM-i_facelift_003.jpg) — JustAnotherCarDesigner, CC0 (dashboard, later facelift)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/byd-qin-plus-2024.mjs`: a high short tail, a roof that runs almost to it, a window drawn out to a kick behind the rear door, a wide studded mouth that is broadest low down, and a dark strip joining smoked tail lamps. The cabin has a flat digital cluster, a large upright screen and pale trim on a dark dash. The mouth, the lamp blades and the wing blades are plain shapes, without the maker's scale pattern, knot tail lamps or lettering. The nose and the lower bumper are simplified, and section shapes are estimated.
