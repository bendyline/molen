# 50 ft high-cube boxcar

![Molen preview](preview.png)

Source bundle for `molen.entities.rail.boxcar_50ft` (boxcar), part of the
[rail rolling stock](../../../RAIL.md) family. The name identifies what this polygonal
interpretation depicts; the geometry and livery carry no railroad or manufacturer marks, only
the fictional reporting mark `MLNX` with a plain number (see [NOTICE.md](../../../NOTICE.md)).

- Generator: `node packages/entities/scripts/generate-rail.mjs --ids=boxcar-50ft` (builder
  `boxcar` registered in `packages/entities/scripts/rail-models.mjs`; shared parts in
  `rail-geometry.mjs`). It writes `models/source.glb` and `entity.types.json`;
  `models/recipe.json` holds the dimensions and running data.
- Import: `node packages/tooling/dist/cli.mjs asset import content/entities/source/rail/boxcar-50ft/models/source.glb --id molen.entities.rail.boxcar_50ft --project content/entities/project.json --force`
  writes `assets/molen/entities/rail/boxcar_50ft/`.
- Envelope: 17.3 m over coupler faces, 16.2 m body, 3.25 m wide,
  5.18 m tall; truck centres 12.4 m; 36 in wheels. Authoring targets from
  public specification sheets, rounded; running data is gameplay tuning.
- Identity: A single 10 ft plug door with pressed horizontal ribs, four full-height lock rods with cams, an operating wheel and the tracks it slides along; six hat-section posts either side of it; side sills that deepen under the door; ends with deep horizontal corrugations between corner posts; a galvanised peaked roof with panel seams; low side and end ladders, a crossover platform on each end sill, and the hand brake over its step on the B (rear) end.
- Paint: `rail-livery-body` takes `vehicle.color`.

## Reference photographs

Shape and proportion only; no railroad's livery, lettering or marks are copied.

- [Boxcar, C&O - 10586785516](https://commons.wikimedia.org/wiki/File:Boxcar,_C&O_-_10586785516.jpg)
  by Gary Lee Todd, Ph.D., CC0: side, door and corrugated end.
- [Boxcar, D&H - 10587560343](https://commons.wikimedia.org/wiki/File:Boxcar,_D&H_-_10587560343.jpg)
  by Gary Lee Todd, Ph.D., CC0: side and door.
