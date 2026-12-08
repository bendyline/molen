# 2024 Suzuki Swift

![Molen preview](preview.png)

Prompt: add diverse recent vehicles for China, Japan, Korea, Europe, South America and Africa, with detailed polygonal driving views and regional traffic weights. Primary target: africa; shared model IDs can serve other markets.

Configuration: right-hand drive regional configuration. Authoring body target 3.86 × 1.735 × 1.495 m, wheelbase 2.45 m. Measurements are rounded reference targets, not a certified dimension sheet. +Y up, +Z forward, ground origin; right-hand steering/driver eye.

Reference: [manufacturer material](https://www.globalsuzuki.com/globalnews/2023/1206.html). Sources inform shape and identity; model-year trim, upholstery, fittings and handling are simplified. Original geometry, no manufacturer CAD, downloaded meshes or bitmap textures. Display graphics are illustrative.

Geometry: hollow cabin, transparent glazing, individual seats, door cards, belts, vents, controls, pedal boxes, wipers, mirror faces, tire sidewalls, wheel spokes, fixed brakes, grille and lamp optics. Named wheel and steering pivots support gameplay. Doors remain static. Budget: 32,000 triangles and 2 MiB per imported GLB.

Build: node packages/entities/scripts/generate-fleet.mjs --ids=suzuki-swift-2024
Import: molen asset import source/vehicles/suzuki-swift-2024/models/source.glb --id molen.entities.vehicle.suzuki_swift_2024 --project content/entities/project.json
Verify: molen asset inspect molen.entities.vehicle.suzuki_swift_2024 --project content/entities/project.json --verify

See REGIONAL-VEHICLES.md and regional-vehicles-review.json in the entities pack for the batch roster, hash-bound review and capture commands. Bulk captures remain in ignored shots/.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Suzuki Swift (2024) hybrid DSC 7921](https://commons.wikimedia.org/wiki/File:Suzuki_Swift_(2024)_hybrid_DSC_7921.jpg) — Alexander Migl, CC BY-SA 4.0 (front three-quarter)
- [Suzuki Swift (2024) hybrid DSC 7922](https://commons.wikimedia.org/wiki/File:Suzuki_Swift_(2024)_hybrid_DSC_7922.jpg) — Alexander Migl, CC BY-SA 4.0 (front three-quarter)
- [Suzuki Swift (2024) hybrid DSC 7924](https://commons.wikimedia.org/wiki/File:Suzuki_Swift_(2024)_hybrid_DSC_7924.jpg) — Alexander Migl, CC BY-SA 4.0 (rear three-quarter)
- [Suzuki SWIFT HYBRID RS 2WD (DAA-ZC53S) left](https://commons.wikimedia.org/wiki/File:Suzuki_SWIFT_HYBRID_RS_2WD_(DAA-ZC53S)_left.jpg) — Tokumeigakarinoaoshima, CC BY-SA 4.0 (side profile, previous generation)
- [Suzuki Swift HYBRID MX 5MT 2023 JAPAN Interior](https://commons.wikimedia.org/wiki/File:Suzuki_Swift_HYBRID_MX_5MT_2023_JAPAN_Interior.jpg) — Suzuki-Ham, CC0 (dashboard)
