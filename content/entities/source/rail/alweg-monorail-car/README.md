# Alweg Monorail Car

![Molen preview](preview.png)

Source bundle for `molen.entities.rail.alweg_monorail_car` (monorail intermediate car), part of
the [rail rolling stock](../../../RAIL.md) family. The name identifies what this polygonal
interpretation depicts, an intermediate car of the two 1962 Alweg straddle-beam trains at
Seattle Center; the geometry and livery carry no operator or manufacturer marks, only a plain
car number (see [NOTICE.md](../../../NOTICE.md)).

- Generator: `node packages/entities/scripts/generate-rail.mjs --ids=alweg-monorail-car` (builder
  `alweg-car` registered in `packages/entities/scripts/rail-models.mjs`, built in
  `rail-monorail.mjs`). It writes `models/source.glb` and `entity.types.json`;
  `models/recipe.json` holds the dimensions and running data.
- Import: `node packages/tooling/dist/cli.mjs asset import content/entities/source/rail/alweg-monorail-car/models/source.glb --id molen.entities.rail.alweg_monorail_car --project content/entities/project.json --force`
  writes `assets/molen/entities/rail/alweg_monorail_car/`.
- Straddle-beam contract: as the [cab car](../alweg-monorail-cab/README.md): y = 0 the beam
  top, skirts to y = -1.15 either side of an open channel 1.10 m wide rising to y = +0.30,
  floor at y = +0.95.
- Envelope: 8.0 m between articulation faces (7.6 m body and 0.2 m of bellows each end),
  3.05 m wide, roof at 3.05 m; truck centres 5.0 m, so on a 60 m curve the body stays within
  0.08 m of the beam centreline; rubber load wheels 1.0 m across. Rounded authoring targets;
  running data is gameplay tuning.
- Identity: the aluminium window band and roof over a livery-coloured lower side with a sill
  stripe, a fluted aluminium skirt from just below the floor down, rounded windows, a row of
  curved skylights along each edge of the roof, two sliding double doors a side over the trucks, dark gangway bellows
  round the section at both ends. Inside: back-to-back benches on the two wheel-housing humps,
  a bay of transverse seat pairs between them, grab rails and poles, ceiling light strips.
- Paint: `rail-livery-body` (the lower side and the seat trim) takes `vehicle.color`; `rail-livery-stripe` is the sill stripe;
  `rail-aluminium` the skirt, upper body and roof.

## Reference photographs

Shape and proportion only; no railroad's livery, lettering or marks are copied.

- [Seattle Monorail - Alaska Airlines advertising](https://commons.wikimedia.org/wiki/File:Seattle_Monorail_-_Alaska_Airlines_advertising.jpg)
  by SounderBruce, CC BY-SA 4.0: whole train from above: skirts, skylights, nose.
- [Seattle, WA - Monorail 02](https://commons.wikimedia.org/wiki/File:Seattle,_WA_-_Monorail_02.jpg)
  by Jrozwado, CC BY-SA 4.0: saloon: benches, windows and skylights.
- [Seattle Center Monorail - red train interior, 2020](https://commons.wikimedia.org/wiki/File:Seattle_Center_Monorail_-_red_train_interior,_2020.jpg)
  by SounderBruce, CC BY-SA 4.0: saloon: seats in the train's colour.
