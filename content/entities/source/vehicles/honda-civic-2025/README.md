# 2025 Honda Civic

![Molen preview](preview.png)

Sport sedan; sedan. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 4.694 × 1.801 × 1.415 m (body, excluding mirrors); wheelbase 2.736 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body, published size and options; the shape is in the car's own module (see Coachwork). Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=honda-civic-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=honda-civic-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://www.hondainfocenter.com/2025/CR-V/Feature-Guide/Specifications/)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [File:2025 Honda Civic Sport Touring Hybrid in Blue Lagoon, front left, 2024-09-24.jpg](https://commons.wikimedia.org/wiki/File:2025_Honda_Civic_Sport_Touring_Hybrid_in_Blue_Lagoon,_front_left,_2024-09-24.jpg) — Elise240SX, CC BY-SA 4.0 (front three-quarter, side)
- [File:2025 Honda Civic Sport Touring Hybrid in Blue Lagoon, rear left, 2024-09-24.jpg](https://commons.wikimedia.org/wiki/File:2025_Honda_Civic_Sport_Touring_Hybrid_in_Blue_Lagoon,_rear_left,_2024-09-24.jpg) — Elise240SX, CC BY-SA 4.0 (rear three-quarter, side)
- [File:2025 Honda Civic Hybrid Sport Touring (facelift), front 4.18.25.jpg](https://commons.wikimedia.org/wiki/File:2025_Honda_Civic_Hybrid_Sport_Touring_(facelift),_front_4.18.25.jpg) — Kevauto, CC BY-SA 4.0 (front three-quarter)
- [File:2025 Honda Civic Hybrid Sport Touring (facelift), rear 4.18.25.jpg](https://commons.wikimedia.org/wiki/File:2025_Honda_Civic_Hybrid_Sport_Touring_(facelift),_rear_4.18.25.jpg) — Kevauto, CC BY-SA 4.0 (rear three-quarter)
- [File:Moscow, Honda Civic sedan, Apr 2026 03.jpg](https://commons.wikimedia.org/wiki/File:Moscow,_Honda_Civic_sedan,_Apr_2026_03.jpg) — Retired electrician, CC0 (side)
- [File:2021 Honda Civic RS 1.5 FE1 interior (20211117).jpg](https://commons.wikimedia.org/wiki/File:2021_Honda_Civic_RS_1.5_FE1_interior_(20211117).jpg) — オーバードライブ83, CC BY-SA 4.0 (dashboard)

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/honda-civic-2025.mjs`: a low nose with a slim black grille over a wide meshed mouth, upright black slots at the corners, a cabin set back over a low belt, windows that end in a sharp point and angular tail lamps stepped down toward the lid. The cabin has a honeycomb strip across the dash, a flat screen and dark sport seats with red stitching. The grille and mouth are plain hexagon mesh with a blank ring for a badge. The black tail lip, the lower valance and section shapes are simplified or estimated.
