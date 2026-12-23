# 2024 Skoda Octavia Combi

![Molen preview](preview.png)

Prompt: add diverse recent vehicles for China, Japan, Korea, Europe, South America and Africa, with detailed polygonal driving views and regional traffic weights. Primary target: europe; shared model IDs can serve other markets.

Configuration: left-hand drive regional configuration. Authoring body target 4.698 × 1.829 × 1.468 m, wheelbase 2.686 m. Measurements are rounded reference targets, not a certified dimension sheet. +Y up, +Z forward, ground origin; left-hand steering/driver eye.

Reference: [manufacturer material](https://www.skoda-storyboard.com/en/press-kits/skoda-octavia-media-launch-press-kit/exterior-visual-fine-tuning-as-well-as-advanced-headlight-design-and-technology/). Sources inform shape and identity; model-year trim, upholstery, fittings and handling are simplified. Original geometry, no manufacturer CAD, downloaded meshes or bitmap textures. Display graphics are illustrative.

Geometry: hollow cabin, transparent glazing, individual seats, door cards, belts, vents, controls, pedal boxes, wipers, mirror faces, tire sidewalls, wheel spokes, fixed brakes, grille and lamp optics. Named wheel and steering pivots support gameplay. The four doors open. Budget: 32,000 triangles and 2 MiB per imported GLB.

Build: node packages/entities/scripts/generate-fleet.mjs --ids=skoda-octavia-combi-2024
Import: molen asset import source/vehicles/skoda-octavia-combi-2024/models/source.glb --id molen.entities.vehicle.skoda_octavia_combi_2024 --project content/entities/project.json
Verify: molen asset inspect molen.entities.vehicle.skoda_octavia_combi_2024 --project content/entities/project.json --verify

See REGIONAL-VEHICLES.md and regional-vehicles-review.json in the entities pack for the batch roster, hash-bound review and capture commands. Bulk captures remain in ignored shots/.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [Skoda Octavia Combi Selection (IV, Facelift) – f 13072025](https://commons.wikimedia.org/wiki/File:Skoda_Octavia_Combi_Selection_(IV,_Facelift)_%E2%80%93_f_13072025.jpg) — M 93, CC BY-SA 3.0 de (front three-quarter)
- [Skoda Octavia Combi Selection (IV, Facelift) – h 13072025](https://commons.wikimedia.org/wiki/File:Skoda_Octavia_Combi_Selection_(IV,_Facelift)_%E2%80%93_h_13072025.jpg) — M 93, CC BY-SA 3.0 de (rear three-quarter)
- [Škoda Octavia IV Combi Facelift DSC 6047](https://commons.wikimedia.org/wiki/File:%C5%A0koda_Octavia_IV_Combi_Facelift_DSC_6047.jpg) — Alexander-93, CC BY-SA 4.0 (rear three-quarter)
- [Škoda Octavia IV Combi Facelift IMG 9434](https://commons.wikimedia.org/wiki/File:%C5%A0koda_Octavia_IV_Combi_Facelift_IMG_9434.jpg) — Alexander-93, CC BY-SA 4.0 (front three-quarter, Race Blue)
- [Les 4 Jours de Dunkerque 2025 - Véhicule Uno-X Mobility](https://commons.wikimedia.org/wiki/File:Les_4_Jours_de_Dunkerque_2025_-_V%C3%A9hicule_Uno-X_Mobility.jpg) — Renhour48, CC0 (shallow side three-quarter; no true profile exists on Commons)
- [Skoda Octavia IV interior](https://commons.wikimedia.org/wiki/File:Skoda_Octavia_IV_interior.jpg) — Mike-fiesta, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body follows its own module, `packages/entities/scripts/road/cars/skoda-octavia-combi-2024.mjs`: sharp level creases, angular lamps, side windows tapering into the tail under a long straight roof, and a dark lower bumper that stands up at each corner. The grille is a plain slatted octagon in a bright frame, wider and simpler than the maker's outline. No true profile photo was available, so positions along the side are estimates from three-quarter views.
