# 89 ft enclosed bi-level autorack

![Molen preview](preview.png)

Source bundle for `molen.entities.rail.autorack_enclosed` (autorack), part of the
[rail rolling stock](../../../RAIL.md) family. The name identifies what this polygonal
interpretation depicts; the geometry and livery carry no railroad or manufacturer marks, only
the fictional reporting mark `MLNX` with a plain number (see [NOTICE.md](../../../NOTICE.md)).

- Generator: `node packages/entities/scripts/generate-rail.mjs --ids=autorack-enclosed` (builder
  `autorack` registered in `packages/entities/scripts/rail-models.mjs`; shared parts in
  `rail-geometry.mjs`). It writes `models/source.glb` and `entity.types.json`;
  `models/recipe.json` holds the dimensions and running data.
- Import: `node packages/tooling/dist/cli.mjs asset import content/entities/source/rail/autorack-enclosed/models/source.glb --id molen.entities.rail.autorack_enclosed --project content/entities/project.json --force`
  writes `assets/molen/entities/rail/autorack_enclosed/`.
- Envelope: 28 m over coupler faces, 27.2 m body, 3.25 m wide,
  5.94 m tall; truck centres 19.5 m; 36 in wheels. Authoring targets from
  public specification sheets, rounded; running data is gameplay tuning.
- Identity: An 89 ft flatcar with a fishbelly centre sill under a fully enclosed rack: twelve bays of galvanised side panels ribbed along the car (`rail-perforated-panel`) between painted posts with flared feet, solid painted panels over the trucks and at the corners, a full-height ladder at the right-hand corner of each side, a bevelled galvanised roof with pressed ribs, and solid two-leaf end doors reaching up into the roof with the lock bar over their joint.
- Paint: `rail-livery-body` takes `vehicle.color`.

## Reference photographs

Shape and proportion only; no railroad's livery, lettering or marks are copied.

- [Freight Graffiti Benching - SoCal (03-06-2021) (51034687567)](https://commons.wikimedia.org/wiki/File:Freight_Graffiti_Benching_-_SoCal_(03-06-2021)_(51034687567).jpg)
  by siamesepuppy, CC BY 2.0: whole side, bay layout and roof line.
- [Auto racks (12072631043)](https://commons.wikimedia.org/wiki/File:Auto_racks_(12072631043).jpg)
  by Mark Levisay, CC BY 2.0: end doors, corner posts and ladder.
