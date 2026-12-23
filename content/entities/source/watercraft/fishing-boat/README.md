# Bendy Fishing Boat

![Molen preview](preview.png)

Original brief: add diverse cars, motorcycles, bicycles, boats, cargo ships and ferries to Molen.

Editable recipe: models/recipe.json. Shared engine authoring capability: packages/entities/scripts/fleet-geometry.mjs. Regenerate in the engine repository with `node packages/entities/scripts/generate-fleet.mjs --ids=fishing-boat`. The recipe owns all concrete values; no sibling bundle supplies data.

Dimensions: 12 m long × 4.2 m wide × 5 m nominal height. +Y up, +Z forward; Y=0 is the waterline; draft 1.2 m. Bright polygonal medium-fi style, flat PBR colors, no image textures or image-generation prompts. Static pieces merge by material; wheel groups preserve named spin pivots. Convex collision is derived by the importer. Geometry is a stylized generic design, not a licensed make.

Supports powered helm controls, deterministic buoyancy and swells, and driver/passenger seats through `@bendyline/molen-kernel/boats`. Ambient traffic follows authored water routes. Boarding points and deck-height exits are owned by entity.types.json; the sailboat uses its auxiliary motor. See docs-src/guide/boats.md in the engine repository.

## Shape (2026-12-22)

A high, flared bow falls in a strong sheer to the working deck. Trawl gear fills the deck: a net drum with flanges, a winch, trawl doors, towing blocks, fish boxes, a net and a flush fish hatch. The wheelhouse carries an exhaust, a liferaft and a stayed mast. Inside, a galley counter with a kettle and mugs stands behind the helm and a fish-finder hangs overhead; the passenger sits on a locker. 10,747 triangles, 24 draws.

Photo references (visual research only; no pixels are used in the model):

- [File:Trawler at Peterhead South Harbour.jpg](https://commons.wikimedia.org/wiki/File:Trawler_at_Peterhead_South_Harbour.jpg) — Bill Harrison, CC BY-SA 2.0 (moored)
- [File:Trawlers in Peterhead's South Harbour - geograph.org.uk - 2567612.jpg](https://commons.wikimedia.org/wiki/File:Trawlers_in_Peterhead%27s_South_Harbour_-_geograph.org.uk_-_2567612.jpg) — Bob Jones, CC BY-SA 2.0 (moored)
- [File:Newlyn south pier July 2026 01.jpg](https://commons.wikimedia.org/wiki/File:Newlyn_south_pier_July_2026_01.jpg) — ArildV, CC BY-SA 4.0 (moored)
