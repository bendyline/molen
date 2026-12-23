# Bombardier BiLevel Coach

![Molen preview](preview.png)

Source bundle for `molen.entities.rail.bombardier_bilevel_coach` (bi-level commuter coach), part of the
[rail rolling stock](../../../RAIL.md) family. The name identifies what this polygonal
interpretation depicts; the geometry and livery carry no railroad or manufacturer marks, only
the fictional reporting mark `MLNX` with a plain number (see [NOTICE.md](../../../NOTICE.md)).

- Generator: `node packages/entities/scripts/generate-rail.mjs --ids=bombardier-bilevel-coach` (builder
  `bilevel` registered in `packages/entities/scripts/rail-models.mjs`; shared parts in
  `rail-geometry.mjs`). It writes `models/source.glb` and `entity.types.json`;
  `models/recipe.json` holds the dimensions and running data.
- Import: `node packages/tooling/dist/cli.mjs asset import content/entities/source/rail/bombardier-bilevel-coach/models/source.glb --id molen.entities.rail.bombardier_bilevel_coach --project content/entities/project.json --force`
  writes `assets/molen/entities/rail/bombardier_bilevel_coach/`.
- Envelope: 25.91 m over coupler faces, 25.3 m body, 2.97 m wide,
  4.84 m tall; truck centres 18.3 m; 36 in wheels. Authoring targets from
  public specification sheets, rounded; running data is gameplay tuning.
- Identity: The characteristic BiLevel shape: vertical lower sides, upper sides sloping inward, and a roof that is level over the upper saloon and falls toward both ends. A row of six lower-level windows runs between two double doors a side, eight upper-level windows run above them, and three intermediate-level windows stand over each truck. Inside: the low-floor lower level with a vestibule at each pair of doors, four steps to the intermediate level, and a stair from there back up to the upper saloon. Flat ends with end doors, diaphragms and couplers; outboard-bearing passenger trucks with air springs.
- Boarding: the four `entries` and `exits` are at the lower-level doors, z = ±5.5 m; the standing
  `vestibule` place is on the lower floor inside the rear pair.
- Paint: `rail-livery-body` takes `vehicle.color`; `rail-livery-stripe` is the second livery colour.

## Reference photographs

Shape and proportion only; no railroad's livery, lettering or marks are copied.

- [JPBX 165 (28108962556)](https://commons.wikimedia.org/wiki/File:JPBX_165_(28108962556).jpg)
  by mliu92, CC BY-SA 2.0: side: windows, doors and the roof line.
- [Caltrain SB254 at Sunnyvale 2](https://commons.wikimedia.org/wiki/File:Caltrain_SB254_at_Sunnyvale_2.jpg)
  by Mliu92, CC BY-SA 3.0: side: the roof falling at the end.
