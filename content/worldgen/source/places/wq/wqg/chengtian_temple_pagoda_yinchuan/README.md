# Chengtian Temple Pagoda

The West Pagoda of Yinchuan: eleven octagonal brick storeys, rebuilt in 1820, on a railed square platform with a stair on its east side. The heights of the eaves and the width of every storey come from four open photos whose cameras were fitted to the tower, with the published length of a base side (5 metres) as the scale; the top of the rod then comes out at 64.8 metres, against 64.5 metres published.

- `models/geometry.mjs` holds the four levels of detail; `models/site-controls.json` the mapped outline, the platform and the stair.
- `design.json` holds the description, the facts and the review cameras; `map-frame.json` the position.
- `reference-rights/open-review.md` lists the photos, what was read from them and what is estimated.

Regenerate with `node models/generate.mjs` and verify with `--check`.
