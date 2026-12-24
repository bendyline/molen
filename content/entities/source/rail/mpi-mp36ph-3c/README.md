# MPI MP36PH-3C

![Molen preview](preview.png)

Source bundle for `molen.entities.rail.mpi_mp36ph_3c` (commuter passenger locomotive), part of the
[rail rolling stock](../../../RAIL.md) family. The name identifies what this polygonal
interpretation depicts; the geometry and livery carry no railroad or manufacturer marks, only
the fictional reporting mark `MLN` with a plain number (see [NOTICE.md](../../../NOTICE.md)).

- Generator: `node packages/entities/scripts/generate-rail.mjs --ids=mpi-mp36ph-3c` (builder
  `mp36` registered in `packages/entities/scripts/rail-models.mjs`; shared parts in
  `rail-geometry.mjs`). It writes `models/source.glb` and `entity.types.json`;
  `models/recipe.json` holds the dimensions and running data.
- Import: `node packages/tooling/dist/cli.mjs asset import content/entities/source/rail/mpi-mp36ph-3c/models/source.glb --id molen.entities.rail.mpi_mp36ph_3c --project content/entities/project.json --force`
  writes `assets/molen/entities/rail/mpi_mp36ph_3c/`.
- Envelope: 20.6 m over coupler faces, 19.8 m body, 3.2 m wide,
  4.75 m tall; truck centres 12.5 m; 40 in wheels. Authoring targets from
  public specification sheets, rounded; running data is gameplay tuning.
- Identity: A full-width cowl carbody with a long, faceted, rounded nose: four windscreen panes swept back into the roof, twin headlights in a pod over the fascia, ditch and marker lamps in pods low on its corners; a cab side window with the crew door behind it, steps and grab irons; head-end-power and radiator grilles, upper intake louvres and roof fans; a commuter livery band (rail-livery-stripe) with a pinstripe (rail-livery-accent) that runs round the nose; Blomberg B trucks.
- Cab: a full-width desk under the windscreen with two screens either side of a round speedometer,
  the power lever (`throttle-handle`, about X) at the left hand and the brake valve
  (`brake-handle`, about Y) at the right. Boarding is at the crew door, z = 5.075 m. `driverEye` is
  (-0.75, 3.3, 7.4) m.
- Paint: `rail-livery-body` takes `vehicle.color`; `rail-livery-stripe` and
  `rail-livery-accent` are the band and pinstripe colours.

## Reference photographs

Shape and proportion only; no railroad's livery, lettering or marks are copied.

- [VRE V58 (MP36PH-3C) at L'Enfant Plaza station, March 2017](https://commons.wikimedia.org/wiki/File:VRE_V58_(MP36PH-3C)_at_L%27Enfant_Plaza_station,_March_2017.jpg)
  by Paulo O, CC BY 2.0: right front three-quarter.
- [MP36PH Union station](https://commons.wikimedia.org/wiki/File:MP36PH_Union_station.JPG)
  by Jaymyang, public domain: side.
- [Metrolink888](https://commons.wikimedia.org/wiki/File:Metrolink888.jpg)
  by The Port of Authority, public domain: front.
