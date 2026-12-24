# 2024 Genesis G80

![Molen preview](preview.png)

Prompt: add diverse recent vehicles for China, Japan, Korea, Europe, South America and Africa, with detailed polygonal driving views and regional traffic weights. Primary target: korea; shared model IDs can serve other markets.

Configuration: left-hand drive regional configuration. Authoring body target 5.005 × 1.925 × 1.465 m, wheelbase 3.01 m. Measurements are rounded reference targets, not a certified dimension sheet. +Y up, +Z forward, ground origin; left-hand steering/driver eye.

Reference: [manufacturer material](https://www.genesis.com/worldwide/en/models/luxury-sedan-genesis/g80/specs.html?seq=0000000618). Sources inform shape and identity; model-year trim, upholstery, fittings and handling are simplified. Original geometry, no manufacturer CAD, downloaded meshes or bitmap textures. Display graphics are illustrative.

Geometry: hollow cabin, transparent glazing, individual seats, door cards, belts, vents, controls, pedal boxes, wipers, mirror faces, tire sidewalls, wheel spokes, fixed brakes, grille and lamp optics. Named wheel and steering pivots support gameplay. Doors remain static. Budget: 32,000 triangles and 2 MiB per imported GLB.

Build: node packages/entities/scripts/generate-fleet.mjs --ids=genesis-g80-2024
Import: molen asset import source/vehicles/genesis-g80-2024/models/source.glb --id molen.entities.vehicle.genesis_g80_2024 --project content/entities/project.json
Verify: molen asset inspect molen.entities.vehicle.genesis_g80_2024 --project content/entities/project.json --verify

See REGIONAL-VEHICLES.md and regional-vehicles-review.json in the entities pack for the batch roster, hash-bound review and capture commands. Bulk captures remain in ignored shots/.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:00 Genesis G80 (RG3) 1.jpg](https://commons.wikimedia.org/wiki/File:00_Genesis_G80_%28RG3%29_1.jpg) — Benespit, CC BY-SA 4.0 (front three-quarter)
- [File:00 Genesis G80 (RG3) 2.jpg](https://commons.wikimedia.org/wiki/File:00_Genesis_G80_%28RG3%29_2.jpg) — Benespit, CC BY-SA 4.0 (rear three-quarter / side)
- [File:Genesis G80 (RG3) Rear.jpg](https://commons.wikimedia.org/wiki/File:Genesis_G80_%28RG3%29_Rear.jpg) — Damian B Oh, CC BY-SA 4.0 (rear three-quarter)
- [File:Genesis G80 RG3 Uyuni White (65).jpg](https://commons.wikimedia.org/wiki/File:Genesis_G80_RG3_Uyuni_White_%2865%29.jpg) — Damian B Oh, CC BY-SA 4.0 (side profile)
- [File:GENESIS G80 (RG3) China (4).jpg](https://commons.wikimedia.org/wiki/File:GENESIS_G80_%28RG3%29_China_%284%29.jpg) — Dinkun Chen, CC BY-SA 4.0 (rear)
- [File:Genesis G80 3.5T AWD RG3 PE Tasman Blue (10).jpg](https://commons.wikimedia.org/wiki/File:Genesis_G80_3.5T_AWD_RG3_PE_Tasman_Blue_%2810%29.jpg) — Damian B Oh, CC BY-SA 4.0 (straight front, paint)
- [File:GENESIS G80 (RG3) CHINA VERSION INTERIOR.jpg](https://commons.wikimedia.org/wiki/File:GENESIS_G80_%28RG3%29_CHINA_VERSION_INTERIOR.jpg) — Dinkun Chen, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/genesis-g80-2024.mjs`: a long hood, a roof that falls in one line to a low lifted tail, a window drawn out behind the rear door, a rising bright strip low on the doors and a bright blade on the wing. The cabin has a two-spoke wheel, a low digital cluster, a wide shallow screen and cream trim. The maker's paired lamp lines are left out: each corner has one deep lamp with square lenses, and the diamond-mesh grille is a wide flat-footed opening rather than a crest. Section shapes and the lower bumper are estimated.
