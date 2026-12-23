# Bendy Container Ship

![Molen preview](preview.png)

Original brief: add diverse cars, motorcycles, bicycles, boats, cargo ships and ferries to Molen.

Editable recipe: models/recipe.json. Shared engine authoring capability: packages/entities/scripts/fleet-geometry.mjs. Regenerate in the engine repository with `node packages/entities/scripts/generate-fleet.mjs --ids=container-ship`. The recipe owns all concrete values; no sibling bundle supplies data.

Dimensions: 150 m long × 24 m wide × 25 m nominal height. +Y up, +Z forward; Y=0 is the waterline; draft 7 m. Bright polygonal medium-fi style, flat PBR colors, no image textures or image-generation prompts. Static pieces merge by material; wheel groups preserve named spin pivots. Convex collision is derived by the importer. Geometry is a stylized generic design, not a licensed make.

Supports powered helm controls, deterministic buoyancy and swells, and driver/passenger seats through `@bendyline/molen-kernel/boats`. Ambient traffic follows authored water routes. Boarding points and deck-height exits are owned by entity.types.json; the sailboat uses its auxiliary motor. See docs-src/guide/boats.md in the engine repository.

## Shape (2026-12-22)

The bow flares over a bulb: concave topsides, a forecastle raised by a sweep in the sheer, an anchor in its pocket each side and draught marks. Boxes stand up to five tiers high in uneven stacks with door bars on their ends, behind a V breakwater and a foremast. The accommodation aft has deck edges and outside stairs, a full-width bridge with wing dodgers, a radar mast with two scanners and a satellite dome, and a narrow funnel casing behind it with louvres and a dark top. Mooring winches and bitts stand fore and aft, and the ship's side, bow and stern carry the plain name. On the bridge a chart table, cupboards, a flag locker, a settee and overhead repeaters stand behind the console, with a mate's chair beside the helm. 14,619 triangles, 22 draws.

Photo references (visual research only; no pixels are used in the model):

- [File:Andromeda J (IMO 9355422) Kiel Canal 2008.jpg](https://commons.wikimedia.org/wiki/File:Andromeda_J_%28IMO_9355422%29_Kiel_Canal_2008.jpg) — Niels Johannes, CC BY-SA 4.0 (stern three-quarter)
- [File:Petuja (IMO 9138367) Kiel Canal 2005.jpg](https://commons.wikimedia.org/wiki/File:Petuja_%28IMO_9138367%29_Kiel_Canal_2005.jpg) — Niels Johannes, CC BY-SA 4.0 (bow three-quarter)
- [File:2025-02-02 IMO 9330953 ALREK side.jpg](https://commons.wikimedia.org/wiki/File:2025-02-02_IMO_9330953_ALREK_side.jpg) — Kq-hit, CC BY 4.0 (side)
- [File:2025-02-02 IMO 9330953 ALREK front1.jpg](https://commons.wikimedia.org/wiki/File:2025-02-02_IMO_9330953_ALREK_front1.jpg) — Kq-hit, CC BY 4.0 (bow three-quarter)
