# Bendy Speedboat

![Molen preview](preview.png)

Original brief: add diverse cars, motorcycles, bicycles, boats, cargo ships and ferries to Molen.

Editable recipe: models/recipe.json. Shared engine authoring capability: packages/entities/scripts/fleet-geometry.mjs. Regenerate in the engine repository with `node packages/entities/scripts/generate-fleet.mjs --ids=speedboat`. The recipe owns all concrete values; no sibling bundle supplies data.

Dimensions: 6.4 m long × 2.35 m wide × 1.45 m nominal height. +Y up, +Z forward; Y=0 is the waterline; draft 0.5 m. Bright polygonal medium-fi style, flat PBR colors, no image textures or image-generation prompts. Static pieces merge by material; wheel groups preserve named spin pivots. Convex collision is derived by the importer. Geometry is a stylized generic design, not a licensed make.

Supports powered helm controls, deterministic buoyancy and swells, and driver/passenger seats through `@bendyline/molen-kernel/boats`. Ambient traffic follows authored water routes. Boarding points and deck-height exits are owned by entity.types.json; the sailboat uses its auxiliary motor. See docs-src/guide/boats.md in the engine repository.

## Shape (2026-12-22)

An outboard bowrider. Both front seats are bucket seats, the bow has tan cushions, and a lounge bench stands ahead of a sun pad in three parts. The outboard hangs on a bracket, with a chamfered cowl, a tapered leg, a gear case and a skeg. The outboard and the swim platforms make it 7.05 m long overall. 8,775 triangles, 22 draws.

Photo references (visual research only; no pixels are used in the model):

- [File:Bowrider 190.jpg](https://commons.wikimedia.org/wiki/File:Bowrider_190.jpg) — FaceMePLS, CC BY 2.0 (three-quarter)
- [File:Quicksilver Activ 675 Bowrider.jpg](https://commons.wikimedia.org/wiki/File:Quicksilver_Activ_675_Bowrider.jpg) — Quicksilver Boats, CC BY-SA 4.0 (side)
- [File:Bayliner VR5, Interboot 2020, Friedrichshafen (IB200236).jpg](https://commons.wikimedia.org/wiki/File:Bayliner_VR5,_Interboot_2020,_Friedrichshafen_%28IB200236%29.jpg) — Matti Blume, CC BY-SA 4.0 (bow three-quarter)
- [File:Outboard motors on boats in Norra Hamnen, Lysekil 2.jpg](https://commons.wikimedia.org/wiki/File:Outboard_motors_on_boats_in_Norra_Hamnen,_Lysekil_2.jpg) — W.carter, CC0 (outboard motors)
