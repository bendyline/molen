# 53 ft double-stack well car

![Molen preview](preview.png)

Source bundle for `molen.entities.rail.well_car_double_stack` (double-stack well car), part of the
[rail rolling stock](../../../RAIL.md) family. The name identifies what this polygonal
interpretation depicts; the geometry and livery carry no railroad or manufacturer marks, only
the fictional reporting mark `MLNX` with a plain number (see [NOTICE.md](../../../NOTICE.md)).

- Generator: `node packages/entities/scripts/generate-rail.mjs --ids=well-car-double-stack` (builder
  `well-car` registered in `packages/entities/scripts/rail-models.mjs`; shared parts in
  `rail-geometry.mjs`). It writes `models/source.glb` and `entity.types.json`;
  `models/recipe.json` holds the dimensions and running data.
- Import: `node packages/tooling/dist/cli.mjs asset import content/entities/source/rail/well-car-double-stack/models/source.glb --id molen.entities.rail.well_car_double_stack --project content/entities/project.json --force`
  writes `assets/molen/entities/rail/well_car_double_stack/`.
- Envelope: 22.9 m over coupler faces, 21.8 m body, 3 m wide,
  6.14 m tall; truck centres 19.1 m; 36 in wheels. Authoring targets from
  public specification sheets, rounded; running data is gameplay tuning.
- Identity: Deep side girders with top and bottom chords and hat-section stakes; at each end the girder's lower edge rises on a diagonal to clear the truck and its top steps down to a shallow sill round an end platform with railings, ladders, hand brake and brake gear. Braced guide arms stand at the well corners. The load is two unbranded 53 ft high-cube containers with corrugated sides, corner castings and rear doors with locking bars (node `load`; materials `container-lower` and `container-upper`).
- Paint: `rail-livery-body` takes `vehicle.color`.

## Reference photographs

Shape and proportion only; no railroad's livery, lettering or marks are copied.

- [DBLSTK 8454 (10741758696)](https://commons.wikimedia.org/wiki/File:DBLSTK_8454_(10741758696).jpg)
  by Dan from PQ, Canada, CC BY-SA 2.0: empty car, side.
- [SoCal Freight Graff. 04-19-2020 (49804501922)](https://commons.wikimedia.org/wiki/File:SoCal_Freight_Graff._04-19-2020_(49804501922).jpg)
  by siamesepuppy, CC BY 2.0: loaded car, side.
- [Well car-6](https://commons.wikimedia.org/wiki/File:Well_car-6.jpg)
  by Wikideas1, CC0: car from above.
