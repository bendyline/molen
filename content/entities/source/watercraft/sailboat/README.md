# Bendy Sailboat

![Molen preview](preview.png)

Original brief: add diverse cars, motorcycles, bicycles, boats, cargo ships and ferries to Molen.

Editable recipe: models/recipe.json. Shared engine authoring capability: packages/entities/scripts/fleet-geometry.mjs. Regenerate in the engine repository with `node packages/entities/scripts/generate-fleet.mjs --ids=sailboat`. The recipe owns all concrete values; no sibling bundle supplies data.

Dimensions: 10.5 m long × 3.3 m wide × 12 m nominal height. +Y up, +Z forward; Y=0 is the waterline; draft 1.5 m. Bright polygonal medium-fi style, flat PBR colors, no image textures or image-generation prompts. Static pieces merge by material; wheel groups preserve named spin pivots. Convex collision is derived by the importer. Geometry is a stylized generic design, not a licensed make.

Supports powered helm controls, deterministic buoyancy and swells, and driver/passenger seats through `@bendyline/molen-kernel/boats`. Ambient traffic follows authored water routes. Boarding points and deck-height exits are owned by entity.types.json; the sailboat uses its auxiliary motor. See docs-src/guide/boats.md in the engine repository.

## Shape (2026-12-22)

A cruising sloop with a plumb, rounded bow, a lively sheer and a sheer stripe. A long, low coachroof carries a hatch, two skylights and grab rails between wide side decks, and an anchor hangs in the bow roller. The cockpit has a coaming with sheet winches, benches and helm seats with navy cushions, a folding table, the companionway and twin wheels, and opens through the stern to a swim step and ladder. The tapered mast has swept spreaders and a wind vane; the boom carries a sail bag, lazy jacks and a vang, and the sails show their panels, with a sun strip along the jib's leech. The mast and its wind vane reach 15.9 m above the water. 8,173 triangles, 24 draws.

Photo references (visual research only; no pixels are used in the model):

- [File:S-Y Seela, FIN-11440, Hanse 320 (28585416334).jpg](https://commons.wikimedia.org/wiki/File:S-Y_Seela,_FIN-11440,_Hanse_320_%2828585416334%29.jpg) — Jukka from Helsinki, Finland, CC BY 2.0 (side, under sail)
