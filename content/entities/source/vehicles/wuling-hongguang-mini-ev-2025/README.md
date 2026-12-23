# 2025 Wuling Hongguang MINI EV

![Molen preview](preview.png)

Prompt: add diverse recent vehicles for China, Japan, Korea, Europe, South America and Africa, with detailed polygonal driving views and regional traffic weights. Primary target: china; shared model IDs can serve other markets.

Configuration: four-door model introduced in 2025. Authoring body target 3.256 × 1.51 × 1.578 m, wheelbase 2.19 m. Measurements are rounded reference targets, not a certified dimension sheet. +Y up, +Z forward, ground origin; left-hand steering/driver eye.

Reference: [manufacturer material](https://www.gm.com.cn/zh/home/newsroom.detail.html/Pages/news/cn/zh/2024/dec/1210-wuling.html). Sources inform shape and identity; model-year trim, upholstery, fittings and handling are simplified. Original geometry, no manufacturer CAD, downloaded meshes or bitmap textures. Display graphics are illustrative.

Geometry: hollow cabin, transparent glazing, individual seats, door cards, belts, vents, controls, pedal boxes, wipers, mirror faces, tire sidewalls, wheel spokes, fixed brakes, grille and lamp optics. Named wheel and steering pivots support gameplay. Doors remain static. Budget: 32,000 triangles and 2 MiB per imported GLB.

Build: node packages/entities/scripts/generate-fleet.mjs --ids=wuling-hongguang-mini-ev-2025
Import: molen asset import source/vehicles/wuling-hongguang-mini-ev-2025/models/source.glb --id molen.entities.vehicle.wuling_hongguang_mini_ev_2025 --project content/entities/project.json
Verify: molen asset inspect molen.entities.vehicle.wuling_hongguang_mini_ev_2025 --project content/entities/project.json --verify

See REGIONAL-VEHICLES.md and regional-vehicles-review.json in the entities pack for the batch roster, hash-bound review and capture commands. Bulk captures remain in ignored shots/.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Wuling Hongguang Mini EV II 001](https://commons.wikimedia.org/wiki/File:Wuling_Hongguang_Mini_EV_II_001.jpg) — JustAnotherCarDesigner, CC0 (front three-quarter, launch colour)
- [Wuling Hongguang Mini EV (宏光MiniEV) II 5dr 001 China 2025-03-26](https://commons.wikimedia.org/wiki/File:Wuling_Hongguang_Mini_EV_(%E5%AE%8F%E5%85%89MiniEV)_II_5dr_001_China_2025-03-26.jpg) — Navigator84, CC BY-SA 4.0 (front three-quarter)
- [Wuling Hongguang Mini EV (宏光MiniEV) II 5dr 002 China 2025-03-26](https://commons.wikimedia.org/wiki/File:Wuling_Hongguang_Mini_EV_(%E5%AE%8F%E5%85%89MiniEV)_II_5dr_002_China_2025-03-26.jpg) — Navigator84, CC BY-SA 4.0 (side profile)
- [Wuling Hongguang Mini EV (宏光MiniEV) II 5dr 003 China 2025-03-26](https://commons.wikimedia.org/wiki/File:Wuling_Hongguang_Mini_EV_(%E5%AE%8F%E5%85%89MiniEV)_II_5dr_003_China_2025-03-26.jpg) — Navigator84, CC BY-SA 4.0 (rear three-quarter)
- [Wuling Hongguang Mini EV II 005](https://commons.wikimedia.org/wiki/File:Wuling_Hongguang_Mini_EV_II_005.jpg) — JustAnotherCarDesigner, CC0 (dashboard)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/wuling-hongguang-mini-ev-2025.mjs`: a soft egg shape with a short round nose, oval lamps tipped outward, one rounded side window in a white roof and body-colour rear quarters. The nose has no grille, only the charging lid and a dark lip. The badge is a blank ring and the light arc in the lamps a plain curve. The cabin is cream and tan with a central screen. The mint paint is an approximation.
