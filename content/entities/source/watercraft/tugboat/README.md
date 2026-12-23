# Bendy Tugboat

![Molen preview](preview.png)

Original brief: add diverse cars, motorcycles, bicycles, boats, cargo ships and ferries to Molen.

Editable recipe: models/recipe.json. Shared engine authoring capability: packages/entities/scripts/fleet-geometry.mjs. Regenerate in the engine repository with `node packages/entities/scripts/generate-fleet.mjs --ids=tugboat`. The recipe owns all concrete values; no sibling bundle supplies data.

Dimensions: 24 m long × 8.2 m wide × 8.5 m nominal height. +Y up, +Z forward; Y=0 is the waterline; draft 2.7 m. Bright polygonal medium-fi style, flat PBR colors, no image textures or image-generation prompts. Static pieces merge by material; wheel groups preserve named spin pivots. Convex collision is derived by the importer. Geometry is a stylized generic design, not a licensed make.

Supports powered helm controls, deterministic buoyancy and swells, and driver/passenger seats through `@bendyline/molen-kernel/boats`. Ambient traffic follows authored water routes. Boarding points and deck-height exits are owned by entity.types.json; the sailboat uses its auxiliary motor. See docs-src/guide/boats.md in the engine repository.

## Shape (2026-12-22)

A full, round bow under a heavy fender, high forward and falling to a low towing deck. The deckhouse has a deck edge, doors and an outside stair; the wheelhouse is glazed all round, with fire monitors and searchlights on its roof and a braced mast with a radar behind it. An escort winch, a staple and bitts stand on the foredeck, the towing winch, its staple and a locker on the after deck, and liferafts on the deckhouse top. The wheelhouse has an after desk with winch levers and a settee. The fenders make the tug 25.0 m long and 8.6 m wide overall. 14,231 triangles, 23 draws.

Photo references (visual research only; no pixels are used in the model):

- [File:IBAIZABAL DOCE 8447.jpg](https://commons.wikimedia.org/wiki/File:IBAIZABAL_DOCE_8447.jpg) — Ein Dahmer, CC BY-SA 4.0 (bow, from above)
