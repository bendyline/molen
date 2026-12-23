# Alweg Monorail Cab Car

![Molen preview](preview.png)

Source bundle for `molen.entities.rail.alweg_monorail_cab` (monorail cab car), part of the
[rail rolling stock](../../../RAIL.md) family. The name identifies what this polygonal
interpretation depicts, the end car of the two 1962 Alweg straddle-beam trains at Seattle
Center; the geometry and livery carry no operator or manufacturer marks, only a plain car number
(see [NOTICE.md](../../../NOTICE.md)).

- Generator: `node packages/entities/scripts/generate-rail.mjs --ids=alweg-monorail-cab` (builder
  `alweg-cab` registered in `packages/entities/scripts/rail-models.mjs`, built in
  `rail-monorail.mjs`). It writes `models/source.glb` and `entity.types.json`;
  `models/recipe.json` holds the dimensions and running data.
- Import: `node packages/tooling/dist/cli.mjs asset import content/entities/source/rail/alweg-monorail-cab/models/source.glb --id molen.entities.rail.alweg_monorail_cab --project content/entities/project.json --force`
  writes `assets/molen/entities/rail/alweg_monorail_cab/`.
- Straddle-beam contract: y = 0 is the top of the 0.90 × 1.50 m guideway beam (the host draws
  it). The skirts reach to y = -1.15 either side of an open channel 1.10 m wide (1.24 m beyond
  the trucks, where the overhangs swing furthest off the beam on curves) rising to y = +0.30;
  nothing comes inside |x| < 0.475 below the beam top. The floor is at y = +0.95, platform height.
- Envelope: 10.6 m from the nose tip to the articulation face (10.4 m body and 0.2 m of
  bellows), 3.05 m wide, roof at 3.05 m (4.2 m from the skirt bottom); truck centres 6.0 m;
  rubber load wheels 1.0 m across. Rounded authoring targets; running data is gameplay tuning.
- Train: cab + car + car + cab, about 37.2 m; the rear cab is this type coupled turned round.
- Identity: the streamlined nose with a raked windscreen wrapping round it in one sweep of glass over a
  livery-coloured chin with round headlights, the sill stripe wrapping round the nose, a fluted
  aluminium skirt from just below the floor down, carried round the nose, the aluminium window
  band with rounded windows, a row of curved skylights along each edge of the roof, two sliding double doors a side, a dark
  gangway bellows round the section at the rear. Inside: a driver's seat on the centreline on
  the platform over the front truck, a low desk under the windscreen with two gauges and live
  throttle and brake handles, a return at the driver's left with lit door buttons and an
  annunciator box, a glazed cab bulkhead, back-to-back benches on the wheel-housing
  hump over the rear truck and a bay of transverse seat pairs.
- Paint: `rail-livery-body` (the lower side, the nose and the seat trim) takes `vehicle.color` (red `#b3262c` or blue `#1f4f9b` trains);
  `rail-livery-stripe` is the sill stripe; `rail-aluminium` the skirt, upper body and
  roof.

## Reference photographs

Shape and proportion only; no railroad's livery, lettering or marks are copied.

- [Seattle Monorail - Alaska Airlines advertising](https://commons.wikimedia.org/wiki/File:Seattle_Monorail_-_Alaska_Airlines_advertising.jpg)
  by SounderBruce, CC BY-SA 4.0: whole train from above: skirts, skylights, nose.
- [Seattle monorail controls 03](https://commons.wikimedia.org/wiki/File:Seattle_monorail_controls_03.jpg)
  by Joe Mabel, CC BY-SA 3.0: driver's controls.
- [Seattle, WA - Monorail 02](https://commons.wikimedia.org/wiki/File:Seattle,_WA_-_Monorail_02.jpg)
  by Jrozwado, CC BY-SA 4.0: saloon: benches, windows and skylights.
- [Seattle Center Monorail - red train interior, 2020](https://commons.wikimedia.org/wiki/File:Seattle_Center_Monorail_-_red_train_interior,_2020.jpg)
  by SounderBruce, CC BY-SA 4.0: saloon: seats in the train's colour.
