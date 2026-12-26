# Mirador Building

Exterior of the Edificio Mirador in Sanchinarro, Madrid (MVRDV and Blanca Lleó, 2005) for the Molen Earth city landmarks. Ten blocks with different cladding are stacked to 63.4 m: slate, silver concrete, white panels, gray concrete and black and gray mosaic. Red stair slots and open red storeys separate them, and a sky plaza 39 m long and 14 m high is cut through the middle.

The recipe is [models/mirador-building.mjs](models/mirador-building.mjs). Each face is a list of blocks with their extent, storeys and window positions in meters; slots, open storeys and the plaza are cut out of these lists, so no two walls share a plane. Rebuild the source master with `node models/generate.mjs` from this bundle. Units are meters, +Y is up, and +Z faces Calle Princesa de Éboli to the southeast. Of [models/native-frame.json](models/native-frame.json) only the foundation depth is still in use.

[Design and placement](design-and-placement.json) · [Review](review.md) · [Open sources](reference-rights/open-review.md) · [Earlier references](reference-rights/sources.json)

`native-placement-review.json` describes the first version of the model.
