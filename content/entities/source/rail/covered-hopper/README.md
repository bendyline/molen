# 3-bay 5,161 cu ft covered hopper

![Molen preview](preview.png)

Source bundle for `molen.entities.rail.covered_hopper` (covered hopper), part of the
[rail rolling stock](../../../RAIL.md) family. The name identifies what this polygonal
interpretation depicts; the geometry and livery carry no railroad or manufacturer marks, only
the fictional reporting mark `MLNX` with a plain number (see [NOTICE.md](../../../NOTICE.md)).

- Generator: `node packages/entities/scripts/generate-rail.mjs --ids=covered-hopper` (builder
  `covered-hopper` registered in `packages/entities/scripts/rail-models.mjs`; shared parts in
  `rail-geometry.mjs`). It writes `models/source.glb` and `entity.types.json`;
  `models/recipe.json` holds the dimensions and running data.
- Import: `node packages/tooling/dist/cli.mjs asset import content/entities/source/rail/covered-hopper/models/source.glb --id molen.entities.rail.covered_hopper --project content/entities/project.json --force`
  writes `assets/molen/entities/rail/covered_hopper/`.
- Envelope: 18 m over coupler faces, 16.9 m body, 3.2 m wide,
  4.6 m tall; truck centres 13.3 m; 36 in wheels. Authoring targets from
  public specification sheets, rounded; running data is gameplay tuning.
- Identity: Smooth, slightly bowed side sheets with weld seams, standing on a side sill that runs from end to end; their lower corners are cut away along the sloped end sheets. An open frame at each end (corner posts, bolster posts, cross rails and webs on the stub sill) carries the slope over the end platform, with ladders at the right-hand corner. Below the sill three pyramid hoppers converge on outlet gates with capstans; the roof has a continuous trough hatch with eight covers between two running boards on brackets. The hand brake is on the B end.
- Paint: `rail-livery-body` takes `vehicle.color`.

## Reference photographs

Shape and proportion only; no railroad's livery, lettering or marks are copied.

- [Cheyenne June 2024-p1](https://commons.wikimedia.org/wiki/File:Cheyenne_June_2024-p1.jpg)
  by Didier Duforest, CC BY-SA 4.0: side and end frame.
- [Freight Train Graffiti - SoCal - 5-23-2020 (49929047161)](https://commons.wikimedia.org/wiki/File:Freight_Train_Graffiti_-_SoCal_-_5-23-2020_(49929047161).jpg)
  by siamesepuppy, CC BY 2.0: side, hoppers and side sill.
