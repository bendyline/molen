# Aquatic Gallery at Gujarat Science City

Exterior of the aquarium of Gujarat Science City in Ahmedabad (INI Design Studio, 2021): seven concrete wings round a raised court with a round hall, and a white lattice over the entrance.

- `models/geometry.mjs` holds the wings, walls and heights, read from two photographs of the scale model that were fitted to the mapped outline, and builds all levels of detail.
- `models/generate.mjs` writes the master and all generated JSON. Run it with `node content/worldgen/source/places/ts/ts5/gujarat_science_city_aquatic_gallery/models/generate.mjs`; add `--check` to verify.
- Sources and estimates: [open review](reference-rights/open-review.md).
