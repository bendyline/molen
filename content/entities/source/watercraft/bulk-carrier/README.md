# Bendy Bulk Carrier

![Molen preview](preview.png)

Original brief: add diverse cars, motorcycles, bicycles, boats, cargo ships and ferries to Molen.

Editable recipe: models/recipe.json. Shared engine authoring capability: packages/entities/scripts/fleet-geometry.mjs. Regenerate in the engine repository with `node packages/entities/scripts/generate-fleet.mjs --ids=bulk-carrier`. The recipe owns all concrete values; no sibling bundle supplies data.

Dimensions: 135 m long × 23 m wide × 24 m nominal height. +Y up, +Z forward; Y=0 is the waterline; draft 7.5 m. Bright polygonal medium-fi style, flat PBR colors, no image textures or image-generation prompts. Static pieces merge by material; wheel groups preserve named spin pivots. Convex collision is derived by the importer. Geometry is a stylized generic design, not a licensed make.

Supports powered helm controls, deterministic buoyancy and swells, and driver/passenger seats through `@bendyline/molen-kernel/boats`. Ambient traffic follows authored water routes. Boarding points and deck-height exits are owned by entity.types.json; the sailboat uses its auxiliary motor. See docs-src/guide/boats.md in the engine repository.

## Shape (2026-12-22)

A fuller bow than the container ship's, over a bulb, with a raised forecastle, an anchor in its pocket each side and draught marks. The side-rolling hatch covers have ribs; between the holds, mast houses with doors and ventilators carry the cranes, their hook blocks hanging from the jibs, and pipes run the length of the deck. The accommodation has deck edges and outside stairs, a full-width bridge with wing dodgers, a radar mast with two scanners, a satellite dome and a narrow funnel casing with louvres. Mooring winches and bitts stand fore and aft. The bridge has a dark floor, a chart table, cupboards, a radio desk, a settee and overhead repeaters. 14,315 triangles, 22 draws.

Photo references (visual research only; no pixels are used in the model):

- [File:Lake Dany in Fremantle 1, June 2017.jpg](https://commons.wikimedia.org/wiki/File:Lake_Dany_in_Fremantle_1,_June_2017.jpg) — Calistemon, CC BY-SA 4.0 (stern)
- [File:Lake Dany in Fremantle 3, June 2017.jpg](https://commons.wikimedia.org/wiki/File:Lake_Dany_in_Fremantle_3,_June_2017.jpg) — Calistemon, CC BY-SA 4.0 (stern)
