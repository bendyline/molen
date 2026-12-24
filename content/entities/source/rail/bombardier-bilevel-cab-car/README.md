# Bombardier BiLevel Cab Car

![Molen preview](preview.png)

Source bundle for `molen.entities.rail.bombardier_bilevel_cab_car` (bi-level commuter cab car), part of the
[rail rolling stock](../../../RAIL.md) family. The name identifies what this polygonal
interpretation depicts; the geometry and livery carry no railroad or manufacturer marks, only
the fictional reporting mark `MLNX` with a plain number (see [NOTICE.md](../../../NOTICE.md)).

- Generator: `node packages/entities/scripts/generate-rail.mjs --ids=bombardier-bilevel-cab-car` (builder
  `bilevel` registered in `packages/entities/scripts/rail-models.mjs`; shared parts in
  `rail-geometry.mjs`). It writes `models/source.glb` and `entity.types.json`;
  `models/recipe.json` holds the dimensions and running data.
- Import: `node packages/tooling/dist/cli.mjs asset import content/entities/source/rail/bombardier-bilevel-cab-car/models/source.glb --id molen.entities.rail.bombardier_bilevel_cab_car --project content/entities/project.json --force`
  writes `assets/molen/entities/rail/bombardier_bilevel_cab_car/`.
- Envelope: 25.91 m over coupler faces, 25.3 m body, 2.97 m wide,
  4.84 m tall; truck centres 18.3 m; 36 in wheels. Authoring targets from
  public specification sheets, rounded; running data is gameplay tuning.
- Identity: The BiLevel coach with an operating cab at its front end: a windscreen either side of the end door, a painted forehead (`rail-livery-stripe`) with twin headlights between two number boards, red marker lamps, ditch lights and a horn. The cab takes the front end of the intermediate level, behind a wall across the car, with a window each side and one seat at the engineer's side.
- Cab: a corner stand wedged between the corner post and the end door. A master controller
  (`throttle-handle`) and a turning brake valve (`brake-handle`) stand on a narrow desk under an
  upright board with two gauges, the cab-signal aspects and one screen. `driverEye` is (-0.88, 2.8,
  11.6) m.
- Boarding: as the coach, at the lower-level doors, z = ±5.5 m. `spec.headlamps` lists the twin
  headlights.
- Paint: `rail-livery-body` takes `vehicle.color`; `rail-livery-stripe` is the second livery colour.

## Reference photographs

Shape and proportion only; no railroad's livery, lettering or marks are copied.

- [Caltrain 117 at 22nd Street station, November 2017](https://commons.wikimedia.org/wiki/File:Caltrain_117_at_22nd_Street_station,_November_2017.JPG)
  by Pi.1415926535, CC BY-SA 3.0: cab end.
- [Northbound train arriving at Atherton station, December 2020](https://commons.wikimedia.org/wiki/File:Northbound_train_arriving_at_Atherton_station,_December_2020.jpg)
  by Pi.1415926535, CC BY-SA 4.0: cab end and side.
