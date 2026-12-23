# Bendy Car Ferry

![Molen preview](preview.png)

Original brief: add diverse cars, motorcycles, bicycles, boats, cargo ships and ferries to Molen.

Editable recipe: models/recipe.json. Shared engine authoring capability: packages/entities/scripts/fleet-geometry.mjs. Regenerate in the engine repository with `node packages/entities/scripts/generate-fleet.mjs --ids=car-ferry`. The recipe owns all concrete values; no sibling bundle supplies data.

Dimensions: 64 m long × 16 m wide × 13 m nominal height. +Y up, +Z forward; Y=0 is the waterline; draft 3 m. Bright polygonal medium-fi style, flat PBR colors, no image textures or image-generation prompts. Static pieces merge by material; wheel groups preserve named spin pivots. Convex collision is derived by the importer. Geometry is a stylized generic design, not a licensed make.

Supports powered helm controls, deterministic buoyancy and swells, and driver/passenger seats through `@bendyline/molen-kernel/boats`. Ambient traffic follows authored water routes. Boarding points and deck-height exits are owned by entity.types.json; the sailboat uses its auxiliary motor. See docs-src/guide/boats.md in the engine repository.

## Shape (2026-12-22)

The hull is the same at both ends, raked and drawn in over the car-deck portals; the casings along the sides follow it in, with rows of openings, and a centre casing and lane lines divide the car deck. An open promenade crosses each portal ahead of the passenger deck's end windows, with a chain gate below it. The sun deck has an edge in the hull colour, a pilothouse near each end, liferafts in cradles, and one broad funnel amidships with sloped ends, a colour band and four pipes. The pilothouse has a row of lockers and a bench behind the console. 13,195 triangles, 23 draws.

Photo references (visual research only; no pixels are used in the model):

- [File:Tillikum sailing to Fauntleroy.JPG](https://commons.wikimedia.org/wiki/File:Tillikum_sailing_to_Fauntleroy.JPG) — Compdude123, CC BY-SA 3.0 (side)
- [File:Ferry Tokitae Whidbey Mukilteo Washington Mar23 R16 07084.jpg](https://commons.wikimedia.org/wiki/File:Ferry_Tokitae_Whidbey_Mukilteo_Washington_Mar23_R16_07084.jpg) — Timothy A. Gonsalves, CC BY-SA 4.0 (side)
