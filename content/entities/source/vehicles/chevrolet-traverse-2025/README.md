# 2025 Chevrolet Traverse

![Molen preview](preview.png)

LT; suv. Reference interpretation for Molen, with polygonal bodywork, wheel openings, lamp assemblies, cabin furniture and steering controls.

Authoring envelope: 5.194 × 2.021 × 1.796 m (body, excluding mirrors); wheelbase 3.073 m. Rounded visual targets, not a certified engineering reconstruction. The recipe records the selected year/body and editable proportions. Trim details and dashboard graphics are simplified; handling is gameplay tuning, not manufacturer performance data.

Generate: `node packages/entities/scripts/generate-fleet.mjs --ids=chevrolet-traverse-2025`. Import using the source manifest's asset ID, then capture using `packages/entities/scripts/capture-fleet.mjs --ids=chevrolet-traverse-2025`. The shared generator is `packages/entities/scripts/road-vehicle-geometry.mjs`. No bitmap textures or downloaded geometry.

Reference sources (manufacturer design/specification context; not every authored dimension is independently measured):
- [Manufacturer reference](https://news.gm.com/home.detail.html/Pages/news/us/en/2025/apr/0401-gmsales.html)
- [Manufacturer reference](https://news.chevrolet.com/newsroom.detail.html/Pages/news/us/en/2024/jan/0123-equinox.html)

Bulk current renders belong in ignored `shots/`; batch validation is recorded in `content/entities/US-VEHICLE-REVIEW.md`.

## Likeness pass (2026-12-07)

Photo references (visual research only; no pixels are used in the model):
- [2025 Chevrolet Traverse LT, front 4.4.25](https://commons.wikimedia.org/wiki/File:2025_Chevrolet_Traverse_LT,_front_4.4.25.jpg) — Kevauto, CC BY-SA 4.0 (front three-quarter, LT in Lakeshore Blue)
- [2025 Chevrolet Traverse High Country in Lakeshore Blue Metallic, rear left](https://commons.wikimedia.org/wiki/File:2025_Chevrolet_Traverse_High_Country_in_Lakeshore_Blue_Metallic,_rear_left.jpg) — Mr.choppers, CC BY-SA 4.0 (side and paint, from the 2026-10-29 proportion review)

That pass also looked at five press photos. They are not openly licensed, so they are no longer references:
the coachwork below was drawn without them. Some measurements in the recipe date from that pass.

## Coachwork (2026-12-22)

The body and cabin have their own shape in `packages/entities/scripts/road/cars/chevrolet-traverse-2025.mjs`: a long square body with an almost level roof, a grille in two storeys under a bright beam, lamp pods in bright brackets, tail lamps with a leg raked down and in, and a bright kick in the window line behind the rear doors with dark glass running on to the tail. The cabin has captain's chairs in the second row and a wide screen on an arched dash. It was fitted to the two openly licensed photographs above (the LT front and the High Country rear); the badge is a plain ring. No openly licensed photograph of the cabin was found, so the dash is a generic reading of the layout.
