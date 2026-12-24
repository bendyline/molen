# Bendy Passenger Ferry

![Molen preview](preview.png)

Original brief: add diverse cars, motorcycles, bicycles, boats, cargo ships and ferries to Molen.

Editable recipe: models/recipe.json. Shared engine authoring capability: packages/entities/scripts/fleet-geometry.mjs. Regenerate in the engine repository with `node packages/entities/scripts/generate-fleet.mjs --ids=passenger-ferry`. The recipe owns all concrete values; no sibling bundle supplies data.

Dimensions: 32 m long × 8.6 m wide × 8.5 m nominal height. +Y up, +Z forward; Y=0 is the waterline; draft 1.5 m. Bright polygonal medium-fi style, flat PBR colors, no image textures or image-generation prompts. Static pieces merge by material; wheel groups preserve named spin pivots. Convex collision is derived by the importer. Geometry is a stylized generic design, not a licensed make.

Supports powered helm controls, deterministic buoyancy and swells, and driver/passenger seats through `@bendyline/molen-kernel/boats`. Ambient traffic follows authored water routes. Boarding points and deck-height exits are owned by entity.types.json; the sailboat uses its auxiliary motor. See docs-src/guide/boats.md in the engine repository.

## Shape (2026-12-22)

A raked, flared bow with a rubbing strake that closes round the stem, a windlass and a jackstaff. The wheelhouse stands on the saloon roof, glazed forward and plated aft with a door each side, and has open bridge wings behind dodgers. The oval funnel carries two pipes; aft, benches run across an open deck over the after house, which stays inside the hull's sides. Behind the helm are a settee, cupboards, a public-address set and a clock. 11,131 triangles, 22 draws.

Photo references (visual research only; no pixels are used in the model):

- [File:Royal Iris of the Mersey (IMO 8633712) Birkenhead 2021.jpg](https://commons.wikimedia.org/wiki/File:Royal_Iris_of_the_Mersey_%28IMO_8633712%29_Birkenhead_2021.jpg) — Niels Johannes, CC BY-SA 4.0 (three-quarter, from above)
- [File:MV Royal Iris of the Mersey underway.jpg](https://commons.wikimedia.org/wiki/File:MV_Royal_Iris_of_the_Mersey_underway.jpg) — Kizzy Clyne (Sosokizzy490), CC BY 4.0 (side)
