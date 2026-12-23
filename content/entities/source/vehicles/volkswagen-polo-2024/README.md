# 2024 Volkswagen Polo

![Molen preview](preview.png)

Prompt: add diverse recent vehicles for China, Japan, Korea, Europe, South America and Africa, with detailed polygonal driving views and regional traffic weights. Primary target: south-america; shared model IDs can serve other markets.

Configuration: left-hand drive regional configuration. Authoring body target 4.074 × 1.751 × 1.471 m, wheelbase 2.566 m. Measurements are rounded reference targets, not a certified dimension sheet. +Y up, +Z forward, ground origin; left-hand steering/driver eye.

Reference: [manufacturer material](https://newsroom-br.itd.vw.com.br/news/2309). Sources inform shape and identity; model-year trim, upholstery, fittings and handling are simplified. Original geometry, no manufacturer CAD, downloaded meshes or bitmap textures. Display graphics are illustrative.

Geometry: hollow cabin, transparent glazing, individual seats, door cards, belts, vents, controls, pedal boxes, wipers, mirror faces, tire sidewalls, wheel spokes, fixed brakes, grille and lamp optics. Named wheel and steering pivots support gameplay. Doors remain static. Budget: 32,000 triangles and 2 MiB per imported GLB.

Build: node packages/entities/scripts/generate-fleet.mjs --ids=volkswagen-polo-2024
Import: molen asset import source/vehicles/volkswagen-polo-2024/models/source.glb --id molen.entities.vehicle.volkswagen_polo_2024 --project content/entities/project.json
Verify: molen asset inspect molen.entities.vehicle.volkswagen_polo_2024 --project content/entities/project.json --verify

See REGIONAL-VEHICLES.md and regional-vehicles-review.json in the entities pack for the batch roster, hash-bound review and capture commands. Bulk captures remain in ignored shots/.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [VW Polo MOVE (VI, Facelift) – f 18042025](https://commons.wikimedia.org/wiki/File:VW_Polo_MOVE_(VI,_Facelift)_%E2%80%93_f_18042025.jpg) — M 93, CC BY-SA 3.0 de (front three-quarter)
- [VW Polo MOVE (VI, Facelift) – h 18042025](https://commons.wikimedia.org/wiki/File:VW_Polo_MOVE_(VI,_Facelift)_%E2%80%93_h_18042025.jpg) — M 93, CC BY-SA 3.0 de (rear three-quarter)
- [2019 Volkswagen Polo SEL TSI, Side](https://commons.wikimedia.org/wiki/File:2019_Volkswagen_Polo_SEL_TSI_-_999cc_1.0_(115PS)_Petrol_-_Flash_Red_-_03-2024,_Side.jpg) — Harvey Bold, CC BY 4.0 (side profile, same AW body)
- [2018 Volkswagen Polo SE TSi BlueMotion 1.0 Interior](https://commons.wikimedia.org/wiki/File:2018_Volkswagen_Polo_SE_TSi_BlueMotion_1.0_Interior.jpg) — Vauxford, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/volkswagen-polo-2024.mjs`: two stacked creases under the windows, a side window drawn back to a raised point, a slim grille with one thin line of light, and wide dark tail lamps reaching onto the hatch. The badge is a blank ring and the lamp graphics are plain shapes. The photos show the European car; bumper and trim differences of the car sold in South America were not checked.
