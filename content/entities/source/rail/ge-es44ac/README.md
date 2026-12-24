# GE ES44AC

![Molen preview](preview.png)

Source bundle for `molen.entities.rail.ge_es44ac` (six-axle freight locomotive), part of the
[rail rolling stock](../../../RAIL.md) family. The name identifies what this polygonal
interpretation depicts; the geometry and livery carry no railroad or manufacturer marks, only
the fictional reporting mark `MLN` with a plain number (see [NOTICE.md](../../../NOTICE.md)).

- Generator: `node packages/entities/scripts/generate-rail.mjs --ids=ge-es44ac` (builder
  `es44ac` registered in `packages/entities/scripts/rail-models.mjs`; shared parts in
  `rail-geometry.mjs`). It writes `models/source.glb` and `entity.types.json`;
  `models/recipe.json` holds the dimensions and running data.
- Import: `node packages/tooling/dist/cli.mjs asset import content/entities/source/rail/ge-es44ac/models/source.glb --id molen.entities.rail.ge_es44ac --project content/entities/project.json --force`
  writes `assets/molen/entities/rail/ge_es44ac/`.
- Envelope: 22.3 m over coupler faces, 21.4 m body, 3.12 m wide,
  4.72 m tall; truck centres 15.9 m; 42 in wheels. Authoring targets from
  public specification sheets, rounded; running data is gameplay tuning.
- Identity: A wide-nose safety cab over a tall, tapered nose with twin headlights and a front door; broad raked windscreens under the number boards, a shouldered roof with its air conditioner; the dynamic-brake housing and an inertial intake behind the cab on a narrow long hood; the flared radiator wings overhanging the walkways at the rear; C-C trucks with coil springs either side of each journal box; a deep fuel tank between the trucks; corner steps, walkway and end railings, pilots with snowplows, ditch lights, MU hoses.
- Cab: a wide console under the windscreen with three screens, and a control pedestal with sliding
  levers beside the engineer's left hand. `throttle-handle` and `brake-handle` turn about X in the
  pedestal's own rotated frame, the node `control-stand`. `driverEye` is (-0.85, 3.5, 7.85) m.
- Paint: `rail-livery-body` takes `vehicle.color`; `rail-livery-stripe` is the second livery colour.

## Reference photographs

Shape and proportion only; no railroad's livery, lettering or marks are copied.

- [Norfolk Southern diesel locomotive, 50V 4-23-19 (32739020947)](https://commons.wikimedia.org/wiki/File:Norfolk_Southern_diesel_locomotive,_50V_4-23-19_(32739020947).jpg)
  by Reginald McDowell, CC BY 2.0: right front three-quarter.
- [NS 8065 Leads WB 21T Intermodal Birmingham, MO 5-30-20](https://commons.wikimedia.org/wiki/File:NS_8065_Leads_WB_21T_Intermodal_Birmingham,_MO_5-30-20.jpg)
  by Tyler Silvest, CC BY 2.0: front.
- [Cheyenne June 2024-g3](https://commons.wikimedia.org/wiki/File:Cheyenne_June_2024-g3.jpg)
  by Didier Duforest, CC BY-SA 4.0: left side.
- [DPU on SB Grain Near Iowa Falls, IA 6-5-24](https://commons.wikimedia.org/wiki/File:DPU_on_SB_Grain_Near_Iowa_Falls,_IA_6-5-24.jpg)
  by Tyler Silvest, CC BY 2.0: right front three-quarter.
