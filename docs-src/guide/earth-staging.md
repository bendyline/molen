# Earth staging

Staged sequences play short scenes over the Earth view's live map: an airliner takes off from a
real runway while the camera watches from beside it, then hands the view back to the walker who
asked for it. A sequence is data (`molen/earth-sequence@1`), the view plays it (`view.stage`), and
generators write the common ones.

## A first sequence

```ts
const view = await mountEarthView({ /* … */ content });
// On foot at the terminal; the runway streamed in around it (see the Airfields guide).
const [runway] = view.airfields.near(latitude, longitude, 3_000);
const departure = view.stage.runwayDeparture({ runway: runway.id, from: 0 });
await view.stage.prepare(departure);           // load the airliner, prepare the ground the shots see
const playback = view.stage.play(departure, { shade: shadeElement });
await playback.started;                        // its first staged frame
const outcome = await playback.finished;       // 'completed' | 'skipped' | 'cancelled'
```

While it plays, the cast is drawn over the map, the shot of the moment has the camera, and the
walker stands where they were with travel input swallowed. The view key (V) or the interact key
(R) skips a skippable sequence. At the end the view's own camera comes back with a cut, and the
walker walks on.

## The sequence document

```json
{
  "format": "molen/earth-sequence@1",
  "name": "Low pass",
  "length": 14,
  "skippable": true,
  "player": "hold",
  "fade": { "in": 0.5, "out": 0.5 },
  "cast": [
    {
      "id": "plane",
      "type": "molen.entities.aircraft.p51d",
      "path": [
        { "t": 0, "latitude": 47.53, "longitude": -122.3, "altitude": 120, "gear": "up", "throttle": 0.9 },
        { "t": 8, "latitude": 47.545, "longitude": -122.3, "altitude": 40 },
        { "t": 14, "latitude": 47.56, "longitude": -122.3, "altitude": 150 }
      ]
    }
  ],
  "shots": [
    { "at": 0, "kind": "spectator", "on": "plane", "from": { "latitude": 47.546, "longitude": -122.297, "altitude": 2 } },
    { "at": 10, "kind": "follow", "on": "plane", "distance": 40 }
  ],
  "markers": [{ "at": 8, "name": "overhead" }]
}
```

Places are latitude and longitude, times are seconds from the start, and angles are degrees, with
headings in compass degrees (0 north, 90 east). The words follow the
[authoring documents](authoring-documents.md): a `cast`, `shots` that start `at` a second and cut
to the next, `on` naming a shot's subject.

### Cast and paths

Each cast member is an entity `type` from the content packs, with an optional `livery` variant,
moving along `path` keys. It is drawn from its first key's time to its last's, without physics or
an entity in the simulation. A key needs `t`, `latitude` and `longitude`:

- `altitude` is meters above the `datum`: `ground` (the default: 0 stands on the ground) or `sea`.
  A member's `datum` sets the default for its keys. Between two `ground` keys the member rides the
  drawn ground plus its interpolated height, however the terrain runs. Elsewhere the keys'
  absolute altitudes are interpolated, so a climb from a runway to a height above sea level is one
  smooth curve that does not follow the hills under it.
- `heading`, `pitch` and `roll` are interpolated between the keys that give them. A path that never
  gives one follows its own motion: heading along the ground track, pitch along the climb, and in
  the air roll into its turns as a coordinated turn banks.
- `gear` (`up` or `down`), `flaps` (0 to 1) and `lights` (`{ "landing": true }`; the switches are
  `nav`, `beacon`, `strobe`, `landing`, `taxi`, `logo` and `cabin`) hold from their key on. The gear
  legs and flaps travel at the type's own rates. Switches no key sets are worked as a crew would
  work them for the moment of flight. `throttle` (0 to 1) eases between keys and turns propellers
  and fans.

Keys about a second apart move smoothly: they are joined by monotone cubic curves, which change
speed without steps and never overshoot, so a path running level along the ground never dips
under it between keys.

An aircraft type is drawn with its full entity visual, the one a flown aircraft uses: its own
shadow on the runway, the cockpit only when the camera is near, gear legs, flaps, propellers or
fans and lamps moving. The path's point is where its main wheels touch, so a rotating airliner
lifts its nose about its wheels. Any other type is drawn as its still model.

An `opacity` under 1 (down to 0.05) draws a member see-through and without a shadow, as a ghost to
race against: the path of an earlier drive, a key about every second.

### Shots

| `kind` | The camera | Fields |
|---|---|---|
| `follow` | Rides with the subject, its heading eased over half a second | `distance`, `height`, `angle` (0 behind, 90 its right side, 180 ahead) |
| `spectator` | Stands at one place and turns to keep the subject in view | `from` |
| `flyby` | The view's fly-by camera: beside the way ahead, moving on once the subject has gone by | |
| `fixed` | Stands and looks one way | `from`, `look` (a place, or `{ heading, pitch }`) |
| `track` | Moves along keys of its own, looking at each key's `look` or at the subject | `keys`, `easing` (`smooth` or `linear`) |

A shot runs from `at` to the next shot's `at`, or to its own `until`. Where no shot runs, the view's
own camera shows. A place without an `altitude` is a person's eyes, 1.7 m over the ground, and no
camera goes under the ground.

### Player, skipping, fades and markers

- `player: 'hold'` (the default) keeps the walker where they stand, swallows travel and look
  input, and leaves a car braked. `free` leaves the player in control; shots still take the camera
  while they run.
- `skippable` (default true): while the player is held, V or R ends the sequence as `skipped`.
- `fade` fades from black over `in` seconds at the start and to black over `out` at the end, on the
  `shade` element `play` is given (its `style.opacity`); without one a fade is a cut. A sequence
  that fades out leaves the shade dark, and one that fades in starts it dark, so one sequence can
  hand over to the next under black. A cancelled one lifts it.
- `markers` are moments the host hears: a `stage` event with `marker` on the frame the sequence
  reaches each one.

## Playing

```ts
const playback = view.stage.play(doc, { signal, shade, prepareTimeoutMs: 10_000 });
playback.id;        // 'stage-3', as stage events name it
playback.state;     // 'preparing' | 'playing' | 'completed' | 'skipped' | 'cancelled'
playback.time;      // seconds into the sequence
playback.skip();    // end it as skipped
playback.cancel();  // end it as cancelled
view.on('stage', ({ id, state, marker }) => {
  if (marker === 'liftoff') rumble();
});
view.stage.playback; // the one preparing or playing, if any
```

`play` validates the document and throws, with its issues formatted in the message, for one that
is not valid; a playback already running is cancelled. A playback first prepares: it loads the
cast's models and waits for the ground under the cast's first keys and the standing cameras, for at
most `prepareTimeoutMs` (10 s); a document `prepare`d before starts at once. A model that cannot
be loaded is announced with a `message` event, and the sequence plays without it.

Time moves with the frames, at most a quarter second a frame, so a hitch slows a sequence rather
than jumping it. While the view re-anchors its frame the sequence waits, and the cast and its paths
are projected again into the new frame.

`clock` puts a host's own time in place of that: a function read every frame that returns the seconds
into the sequence. A ghost car on the [course clock](courses.md#the-course-clock) stands on the grid
until the start (a time before 0 is the start), and stops when the view is paused:

```ts
view.stage.play({ ...ghost, player: 'free', skippable: false }, {
  clock: () => view.courses.time - startedAt,
});
```

A playback on a host's clock has no deadline in wall time, so cancel it when you are done with it.

`started` resolves on the first staged frame, and `finished` with the outcome. Neither rejects,
and both always settle: each playback has a deadline in wall time (its preparation allowance, three
times its length, and ten seconds more), so a hidden tab or a browser that draws no frames cannot
leave a host waiting. Aborting `signal` cancels it.

### Preparing

`view.stage.prepare(doc, { signal, timeoutMs })` loads the cast's models and asks the terrain stream
to prepare the ground the shots will see (their cameras feed its look-ahead, beside its own
prediction), reading it into the byte cache when the view has one. It resolves once the models are
in and the ground under the cast and the cameras has streamed, or after `timeoutMs` (10 s), and
rejects only on abort or an invalid document. Prepared models wait a minute for the `play` that
uses them.

### Checking a document

```ts
view.stage.validate(doc);   // { ok: true, value } | { ok: false, issues, formatted }
view.stage.lint(doc);       // notices: what a viewer would notice
```

Validation checks the schema and the rules it cannot say: every shot's subject is in the cast
(with a did-you-mean), keys and shots are in time order. Lints return notices, and the document
plays either way:

| Code | What a viewer would notice |
|---|---|
| `subject_absent` | A shot's subject is not there for all of it (before its first key or after its last) |
| `subject_far` | A standing camera is more than 2.5 km from its subject for most of the shot |
| `camera_gap` | No shot runs for a while: the view's own camera shows there |
| `underground` | A key stands under the ground |
| `implausible_speed` | Faster than 350 m/s, or than 110 m/s on the ground |
| `shot_past_end`, `marker_past_end` | Something comes after the end |

The `@bendyline/molen-earth/client` package exports the same as `validateEarthSequence` and
`lintEarthSequence`, the zod schema as `earthSequenceSchema` (registered with
`@bendyline/molen-schema`'s registry as `earth-sequence`), and `EARTH_SEQUENCE_PRIMER`, a short
primer for a language model writing one.

## Directed scenes

A host that cuts its own scene (a set piece filmed in the view: `@bendyline/molen-stage`'s
`stageSetPieceOnLocation`, see [Set pieces](./set-pieces.md#on-location)) takes the camera frame by
frame instead of handing over a document:

```ts
const scene = view.stage.direct({
  camera: (now) => ({
    from: { latitude: 47.5301, longitude: -122.3002, altitude: 1.7 },
    look: { latitude: 47.5303, longitude: -122.2999, altitude: 1.5 },
    fov: 35,
  }),
  player: 'hold',      // travel and look input swallowed, the walker stands (default)
  showViewer: true,    // the player's body drawn in shot, even in first person (default)
  markers: false,      // the host's pins and labels hidden meanwhile (default)
  skippable: false,    // whether the view's own skip keys end it (default false)
});
view.stage.directing;  // true while it has the camera
scene.end();           // or a sequence played, or another direct(): `finished` says how
await scene.finished;  // 'ended' | 'skipped' | 'cancelled'
```

Each frame `camera(now)` returns where the camera stands and what it looks at, as points on the map
with `altitude` metres over the ground there (default 1.7, eye height), and a field of view in
degrees (10–100; default the view's lens). Returning `undefined` keeps the last pose. A camera put
under the ground is lifted 0.3 m clear of it. The scene draws centred on the whole canvas, ignoring
`setViewInsets` (a host hides its interface while it films). A sequence played, or another `direct`, ends the
scene as `cancelled`.

`view.stage.prepareShots(shots, { signal, timeoutMs })` streams the ground every `from` and `look`
will see, as `prepare` does for a document's standing cameras, and resolves once it has, or after
`timeoutMs` (10 s); it rejects only on abort.

Two view calls help such a host: `view.project(point)` says where a point on the map is on the
canvas (`{ x, y, visible }`, CSS pixels: a speech bubble over a head), and
`view.lineOfSight(from, to)` whether nothing loaded (buildings, the ground) stands between two
points, so a director keeps its cameras out of and in front of real buildings. Actors take hand
goals for gestures with `view.actors.setIk(id, goals, bend)` ([The Earth view](./earth-view.md#actors-companions-and-npcs)).

## Filming

A sequence's cast has no physics. To film the real thing (the car or aircraft the viewer is in,
flown or driven by the pilot, the autopilot or a host steering it) a host hands the camera to a
director that cuts between outside shots of it, as a television director cuts a race. A
screensaver over a city, an attract loop or a long-run test of the view are all this:

```ts
const film = view.stage.film({
  shots: ['chase', 'side', 'front', 'quarter', 'high', 'low', 'flyby', 'orbit'], // the default
  director: { seed: 7, minShot: 6, maxShot: 12 },  // or false: hold the first shot until cut()
  controls: 'locked',  // travel, look and the view key swallowed (default): nothing overrides
                       // the autopilot; 'free' leaves them alone
  markers: false,      // the host's pins hidden meanwhile (default)
  onShot: (shot) => {},
  onRegard: (state, regard) => {}, // 'easing' | 'framed' | 'passed' | 'hidden' | 'ended'
});
film.cut('orbit');     // cut now, to a shot or (no argument) the director's next
film.regard({ place: { latitude: 47.6205, longitude: -122.3493, altitude: 90 } });
film.regard(null);     // ease back
film.end();            // or a sequence, a directed scene or another film(): `finished` says how
view.stage.features;   // { film: true, regard: true, filmShots, filmSubjects }: feature-detect
```

`film()` throws when the viewer is in no car or aircraft and not on foot. On foot the walker is
filmed (their body drawn while the camera is outside, whatever the walk view), as a car is: a
walk on the autopilot (`setAutopilot(true)`) filmed by the director. While it films, the vehicle is drawn
whole from outside (its chase view, its driver seated in it; never the cockpit), its sound is heard
from where it is, not at the camera, and the picture is composed for the whole canvas, as a directed
scene's is.

- **Shots** are named presets of three kinds: `follow` (riding with the vehicle at a distance,
  height and angle around it: `chase` behind, `side`, `front`, `quarter`, `high` above, `low` below),
  `flyby` (V's fly-by: standing beside the way ahead, moving on once it has gone by) and `orbit`
  (circling it). A shot may be given as an object instead of a name (`{ kind: 'follow', angle: 120,
  rise: 0.3, fov: 45 }`); distances default to the subject's size (`earthFilmDistance`): 2.4
  lengths, 14–120 m, for a vehicle; four times the height, 5–14 m, for a person on foot, who
  then fills about a quarter of the frame.
- **The director** holds each shot `minShot` to `maxShot` seconds and cuts to another at random,
  never the same twice running; a `seed` makes a run repeatable.
- **A regard** keeps the vehicle in frame while looking at a place past it: the camera stands on the
  far side of the vehicle from the place, raised and a little to the side, on a longer lens (34°),
  so the vehicle sits toward the frame's edge with the place beyond it (an airplane passing the Space
  Needle). It stands back 5.5 times the subject's size (`regardDistance`): at least 60 m from an
  aircraft and 16 m from anything smaller, so a boat or a car is not a speck in front of the place. `altitude` is metres over the ground there (aim at a tower's middle, not its foot). It
  eases in from the shot on screen, or cuts when the two cameras stand far apart (`transition:
  'cut'` always cuts), and the director holds meanwhile. It reports `framed` once in, then ends by
  itself as `passed` when the place falls more than 115° behind the vehicle or out of `reach` (4.5
  km), or `hidden` when the drawn ground stands between camera and place for a second and a half; on
  the way out the director cuts to a fresh shot. Only the ground is tested for sight: buildings are
  not.

A regard is framed for the canvas's shape: in a tall one the camera slides less and rises more,
and the lens opens as far as it must to hold the vehicle and the place (regard-camera.ts, shared
with replays).

`film.log` lists what the director did (each shot begun, each regard asked for and let go), on the
host's `clock` when one is given (seconds since filming began otherwise). A host recording the take
passes the recording's clock, and `earthFilmReplaySpec(film.log, clip)` films the clip again shot
for shot, for any frame (see [Earth replays and video](earth-replay.md), "Filming a take again").

`film.cuts` counts the camera's jumps (each shot begun, each regard that cut in or out instead of
easing). A view mounted with `recording` marks every one as a clip cut, so a replay of a filmed
take (the `recorded` camera) never blends two shots together; a host making videos of a take
marks the span it keeps with `recorder.mark()` (see [Earth replays and video](earth-replay.md)).

`StageFilm` in `@bendyline/molen-earth/client` is the same director for a host with its own frame
loop: `pose(now, scene)` with a scene that answers for the subject.

## Runway departures and arrivals

```ts
const departure = view.stage.runwayDeparture({ runway: runway.id, from: 0 });
const arrival = view.stage.runwayArrival({
  runway: { ends: [{ latitude: 47.4636, longitude: -122.3079 }, { latitude: 47.4375, longitude: -122.3079 }] },
  from: 0,                 // the end it lands at
  type: 'molen.entities.aircraft.boeing_737_800',
  seconds: 15,
  side: 'left',            // which side of the runway the cameras stand
});
```

`runway` is an id from `view.airfields` (its ends and elevation are read from the streamed map;
an id no streamed tile carries throws) or the two ends of its centreline, with its `elevation` when
known. `from` is the end the takeoff roll starts from, or the end the aircraft lands at. Without a
`type` the view picks an airliner the content packs carry (the A320neo in the stock pack), at
speeds for its weight: a light single or a business jet flies its own, slower profile.

- A departure (about 13 s) rolls down the runway, rotates at about 72 m/s at 3° a second to 9°
  nose up, lifts off three seconds later, raises its gear and climbs at about 7° with the nose at
  15°. Markers `rotate` and `liftoff`. Three spectators beside the runway watch it roll past, rotate
  and lift off, and climb past and away. It fades out at the end.
- An arrival (about 15 s) flies a 3° final at 70 m/s, crossing the threshold at about 15 m, flares
  from 9 m, touches down some 330 m in with the nose up, lowers the nose and brakes. Markers `flare`
  and `touchdown`. A camera follows it down final, then a spectator by the touchdown zone watches it
  land. It fades in at the start.

A short runway shrinks the profile (lower speeds, harder braking) until lift-off, touchdown and the
rollout fit inside the strip with a margin. On the runway the keys stand on the drawn ground; in
the air, with an elevation, they are heights above it.

The same generators are `runwayDepartureSequence` and `runwayArrivalSequence` in
`@bendyline/molen-earth/client`, which take the ends, for tests and for Node.

### A trip between airports

A host that moves the player from one airport to another plays both, under one shade:

```ts
const shade = document.querySelector('#shade');
await view.stage.play(view.stage.runwayDeparture({ runway: here.id }), { shade }).finished;
view.walker.place(destinationTerminal);          // a far place re-anchors the view
await view.walker.whenPlaced();
const [there] = await view.airfields.whenNear(destination.latitude, destination.longitude, { radiusM: 4_000 });
const arrival = view.stage.runwayArrival({ runway: there.id });
await view.stage.prepare(arrival);
await view.stage.play(arrival, { shade }).finished; // fades in, then hands back to the walker
```

## Limits

- The cast has no physics and no collision: it passes through anything on its path, and ambient
  traffic does not make way for it.
- Engines are not heard: a staged aircraft is drawn, not voiced.
- A sequence's shots cannot change the field of view (a directed scene's can).
- A sequence plays in one view at a time; a new `play` cancels the one running.

`EarthStage` in `@bendyline/molen-earth/client` is the same player for a host that runs its own
frame loop: give it an `EarthStageHost` (the frame, model loading, events), filter each frame's input
through `input`, call `frame` after the frame's own camera and use the pose it returns, and feed
`preloadPoses` to the terrain stream.
