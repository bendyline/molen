# EMD GP38-2

![Molen preview](preview.png)

Source bundle for `molen.entities.rail.emd_gp38_2` (four-axle road switcher), part of the
[rail rolling stock](../../../RAIL.md) family. The name identifies what this polygonal
interpretation depicts; the geometry and livery carry no railroad or manufacturer marks, only
the fictional reporting mark `MLN` with a plain number (see [NOTICE.md](../../../NOTICE.md)).

- Generator: `node packages/entities/scripts/generate-rail.mjs --ids=emd-gp38-2` (builder
  `gp38` registered in `packages/entities/scripts/rail-models.mjs`; shared parts in
  `rail-geometry.mjs`). It writes `models/source.glb` and `entity.types.json`;
  `models/recipe.json` holds the dimensions and running data.
- Import: `node packages/tooling/dist/cli.mjs asset import content/entities/source/rail/emd-gp38-2/models/source.glb --id molen.entities.rail.emd_gp38_2 --project content/entities/project.json --force`
  writes `assets/molen/entities/rail/emd_gp38_2/`.
- Envelope: 18.03 m over coupler faces, 17.3 m body, 3.13 m wide,
  4.7 m tall; truck centres 10.36 m; 40 in wheels. Authoring targets from
  public specification sheets, rounded; running data is gameplay tuning.
- Identity: A low short hood with chamfered top edges and its own sand filler and grab irons; a standard cab standing just above the long hood, with the twin headlight and number boards over its windscreens, a tall window ahead of the engineer and a sliding side window under an awning; behind it the narrower long hood with its filter intake, dynamic-brake blister and fan, engine-room doors, exhaust stacks and two radiator fans over the rear radiator grilles; Blomberg B trucks with coil springs and swing hangers; a rounded fuel tank; the rear headlight on the long hood end.
- Cab: the upright AAR control stand at the engineer's left hand, angled toward him: gauges and
  lamps on top, the throttle, dynamic-brake and reverser levers through slots in its side, and the
  brake valves at its foot. `throttle-handle` and `brake-handle` turn about Y in the stand's own
  rotated frame, the node `control-stand`. `driverEye` is (-0.92, 3.3, 5.4) m.
- Paint: `rail-livery-body` takes `vehicle.color`; `rail-livery-stripe` is the second livery colour.

## Reference photographs

Shape and proportion only; no railroad's livery, lettering or marks are copied.

- [IANR 3809 conductor's](https://commons.wikimedia.org/wiki/File:IANR_3809_conductor%27s.jpg)
  by Feddacheenee, CC BY-SA 3.0: left side.
- [NS Loco No. 5356](https://commons.wikimedia.org/wiki/File:NS_Loco_No._5356.JPG)
  by Railfan Jack, CC BY-SA 3.0: left side.
- [NPBL 5008 (4620360568)](https://commons.wikimedia.org/wiki/File:NPBL_5008_(4620360568).jpg)
  by jpmueller99, CC BY 2.0: right side (a high-nose unit).
- [WSOR 3803 side view](https://commons.wikimedia.org/wiki/File:WSOR_3803_side_view.jpg)
  by Cliff from Arlington, Virginia, CC BY 2.0: cab and nose.
