# 52 ft mill gondola

![Molen preview](preview.png)

Source bundle for `molen.entities.rail.gondola_52ft` (gondola), part of the
[rail rolling stock](../../../RAIL.md) family. The name identifies what this polygonal
interpretation depicts; the geometry and livery carry no railroad or manufacturer marks, only
the fictional reporting mark `MLNX` with a plain number (see [NOTICE.md](../../../NOTICE.md)).

- Generator: `node packages/entities/scripts/generate-rail.mjs --ids=gondola-52ft` (builder
  `gondola` registered in `packages/entities/scripts/rail-models.mjs`; shared parts in
  `rail-geometry.mjs`). It writes `models/source.glb` and `entity.types.json`;
  `models/recipe.json` holds the dimensions and running data.
- Import: `node packages/tooling/dist/cli.mjs asset import content/entities/source/rail/gondola-52ft/models/source.glb --id molen.entities.rail.gondola_52ft --project content/entities/project.json --force`
  writes `assets/molen/entities/rail/gondola_52ft/`.
- Envelope: 17 m over coupler faces, 16 m body, 3.2 m wide,
  2.6 m tall; truck centres 12.7 m; 36 in wheels. Authoring targets from
  public specification sheets, rounded; running data is gameplay tuning.
- Identity: Sides with thirteen hat-section posts under a heavy top chord, fixed ends with deep horizontal corrugations and an end ladder, a steel floor, short corner ladders, and a heaped scrap load (node `load`, materials `load-scrap` and `load-scrap-steel`) that a host can hide.
- Paint: `rail-livery-body` takes `vehicle.color`.

## Reference photographs

Shape and proportion only; no railroad's livery, lettering or marks are copied.

- [NKCR 3851 (24634601232)](https://commons.wikimedia.org/wiki/File:NKCR_3851_(24634601232).jpg)
  by Dan from PQ, Canada, CC BY-SA 2.0: side: posts, chord and corner grabs.
- [Gondola BN565825](https://commons.wikimedia.org/wiki/File:Gondola_BN565825.jpg)
  by Roy Luck, CC BY 2.0: end: corrugations, ladder and hand brake.
