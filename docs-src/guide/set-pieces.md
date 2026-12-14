# Set pieces

A set piece is a short staged scene a host plays between moments of its own experience: a crew
chief welcoming a new player on the apron, a briefing before a trip, a cutscene. It is a document
(`molen/set-piece@1`, from `@bendyline/molen-stage`), and it says only *what happens*: a set, the
people on it, and the lines and actions in order. Nothing is timed by hand and no camera is placed
by hand: a line lasts as long as it takes to read (or to speak, when the host voices it), and a
director chooses every shot.

```ts
import { compileSetPiece, directSetPiece } from '@bendyline/molen-stage';
import { mountSetPiece } from '@bendyline/molen-stage/client';

const compiled = compileSetPiece(doc);           // → { ok, scene, plan } or { ok: false, issues }
const player = await mountSetPiece({ canvas, plan: compiled.plan, content });
await player.prepare();                          // models, figures and shaders, before the first frame
const playback = player.play({ pace: 'tap' });   // or 'auto'
player.on('beat', ({ beat }) => showBubble(beat)); // a line: who says what
player.on('frame', () => placeBubble(player.anchor(beat.who, 'head')));
const outcome = await playback.finished;         // 'completed' | 'skipped' | 'cancelled'
```

The player draws on its own canvas with its own small world, on the page's thread and without
SES: a host lays it over whatever it was showing (a paused map, a game still loading behind it).

## The document

```json
{
  "format": "molen/set-piece@1",
  "name": "Welcome to Sound Tours",
  "look": "morning",
  "view": -20,
  "set": {
    "ground": "grass",
    "surfaces": [
      { "ground": "concrete", "at": [0, -4], "size": [54, 48] },
      { "ground": "tarmac", "at": [0, -37], "size": [18, 900], "facing": 90 },
      { "color": "#e3b21b", "at": [0, -37], "size": [0.3, 900], "facing": 90 }
    ],
    "props": [
      { "id": "office", "building": { "size": [14, 6.5, 11], "boards": [{ "graphic": { "shapes": [] }, "width": 6 }] }, "at": [-12, 8], "facing": 180 },
      { "id": "car", "model": "molen.entities.vehicle.sedan", "at": [-7, -1], "facing": 180, "paint": "#b3322a" },
      { "id": "plane", "model": "molen.entities.aircraft.cessna_172s", "at": [9, -10], "facing": 180, "size": [11, 2.7, 8.3] }
    ]
  },
  "marks": { "gate": [-14, 6] },
  "cast": [
    { "id": "chief", "name": "Crew chief", "figure": { "preset": "human.adult" }, "at": [1.1, 0], "facing": "you" },
    { "id": "you", "figure": { "preset": "human.adult" }, "at": [-1.1, 1.2], "facing": "chief", "silent": true },
    { "id": "guest", "name": "Ana P.", "figure": { "preset": "human.elder" }, "at": "gate", "offstage": true }
  ],
  "script": [
    { "pause": 2, "cue": "title" },
    { "say": "You must be the new boss. Welcome to Sound Tours.", "who": "chief", "gesture": "wave", "mood": "happy" },
    { "say": "It's a small outfit. One car, one plane, and me.", "who": "chief", "focus": "car", "gesture": "point" },
    { "do": "enter", "who": "guest", "target": "chief" },
    { "say": "Boss, this is Ana.", "who": "chief", "to": "you", "gesture": "present" },
    { "say": "I've waited forty years for this!", "who": "guest", "to": "you", "mood": "delighted" },
    { "say": "Go on, boss.", "who": "chief", "shot": { "kind": "behind", "on": "you" } }
  ]
}
```

- **The set**: a `ground` to the horizon (`grass`, `plaza`, `sand`, `street`, `wood`, `snow`,
  `dirt`, `tarmac`, `concrete`), with haze in the sky's color so its far edge never shows;
  `surfaces`, flat areas painted on it (a lawn, an apron, a path, a painted line), never obstacles
  and never framed, each later one a few millimeters over the one before; and `props`:
  - a **shape** (`box`, `cylinder`, `lamp`, `bench`, `tree`, `flag`, `fence`, `stall`, … as in a film),
  - a **model**: an entity type from the host's content packs (a car, an aircraft), with its
    `livery`, `paint` and role `markings` (a company's logo on its doors; see [Liveries](liveries.md)),
    and a `size` for framing,
  - a **building**: a box with a roof, a door and a band of windows, and `boards` on its walls:
    livery graphics on a backing (`face` front, back, left or right; `x` along the wall, positive to
    the right as seen facing it).
- **Places** are a ground point `[x, z]` in meters, a mark's name, or a cast member's or prop's id.
  Facings are a place or a compass bearing (0 faces +z, 90 faces +x).
- **The cast**: each person is a `figure` component (a preset and anything the figures capability
  reads: a look, a palette; see [Figure looks](figure-looks.md)). `silent` people never speak (the
  player, standing in their own scene); `offstage` people are hidden until they `enter`.
- **The script**, in order:
  - a **line**: `say`, `who`, and optionally `to` (whom they address: both turn to each other),
    `focus` (a prop or person the line is about: the director cuts to it), `gesture` (`wave`,
    `point`, `present`, `beckon`, `shrug`, `talk`, `nod`), `mood`, `seconds`, `cue`, `shot`;
  - an **action**: `do` `walk-to`, `enter`, `exit`, `look-at`, `face` or `gesture`, with `target`;
    `wait: false` lets the next beat start while it runs (a walk behind a line);
  - a **pause**: seconds of nothing said.

  Any beat may carry a `cue`, a name the host hears when the beat starts (to show a card, a map,
  a key hint), and pin a `shot` (`{ kind, on }`).

`compileSetPiece` checks names (with suggestions), plans who stands where before and after every
beat (a speaker steps beside whom they address, out of the line of sight of everyone else; walks
take as long as walking does, capped at about seven seconds), turns speakers to their listeners,
and returns a data-only `scene@3` (the dressed set and the cast on their marks) and the **plan**
(the beats with their acts, timings and where everyone stands). `lintSetPiece` notices lines too
long for a bubble (over 160 characters), lines said off stage or out of every frame, people
standing inside each other and models of unlikely sizes.

## The director

`directSetPiece(plan, { seed, aspect, sight })` cuts the plan into shots, pure and seeded (the same plan,
seed and frame shape always cut the same way). The player calls it for you; a host calls it to
check a cut in a test. The rules are a film editor's:

- It opens on the set (an establishing shot, low enough to show the sky over it), then goes in to
  the people talking, within the first line when that line is long enough.
- A speaker is seen in a medium or close single or over the listener's shoulder; someone walking on
  or a change of whom they address is a two-shot or a wide one; a line with a `focus` cuts to it
  (an insert); a long line cuts away to the listener (a reaction).
- It keeps to one side of the line between two people talking (the side it first saw them from), so
  each always looks the same way across the frame.
- It never cuts between two near-identical framings, never holds a shot shorter than `minShot`
  (1.6 s), never puts the camera inside or behind a prop or a building, and never lets a bystander
  fill the foreground. A host's `sight(from, to)` adds its own test (on location: the real
  buildings, `view.lineOfSight`): a camera it refuses is not used.
- A portrait frame (a phone held upright) gets tighter singles and no two-shots.
- Each shot pushes in or drifts a little; `shotPose(shot, u)` eases between its two poses.

Framing is measured as films measure it (`frameBounds` in `framing.ts`, shared with
[Films and games as authoring documents](authoring-documents.md)).

## The player

`mountSetPiece({ canvas, plan, content?, shadows?, motion? })` from `@bendyline/molen-stage/client`
builds the scene (`createViewer`, the three.js backend, the figures capability, `buildDataWorld`;
no SES) and acts it. `motion: 'still'` holds each shot at its opening framing, so only cuts move
the eye: pass it for a viewer who asks for reduced motion (people still walk and gesture).

- People walk with the kernel's paths and face where they go, turn on their own, look each other
  in the eye (and follow someone who moves), and gesture. A gesture is an IK curve
  (`gestureFrame`): the hands' goals in the figure's frame, with the way each elbow bends
  (`ikBend` on the figure's intent: a wave's elbow goes down and out, not back over the shoulder).
- Models come from the host's `content` (a pack set and entity types, as `loadEarthContent`
  returns): aircraft and road vehicles with their own visuals, livery, paint and markings. Without
  content a model prop stands as a plain box of its size.
- `prepare()` loads the models, builds the figures, compiles their shaders and draws each planned
  shot once, so playing never stalls on a first sight.
- `play({ pace })` returns `{ advance(), skip(), pause(), resume(), setBeatSeconds(beat, s),
  finished }`. With `pace: 'tap'` a line holds until `advance()`; with `'auto'` it moves on after
  its reading time. `advance()` before a beat's minimum seconds is ignored; an action that was
  moved on early finishes at once (a walker is put where they were going).
- Events: `beat` (each beat as it starts, with its text and speaker), `shot`, `cue` (a beat's cue),
  `frame` (after each frame's camera is set: the moment to place overlays) and `end`.
- `anchor(id, 'head' | 'chest')` is a person's point on the canvas, with whether it is in view:
  where a speech bubble goes.
- `SET_PIECE_FEATURES` names what this version does, for hosts that feature-detect.

A voice is the host's: when a line is spoken, `setBeatSeconds(beat, seconds)` holds the beat as
long as the speech takes.

## On location

`stageSetPieceOnLocation(view, plan, options)` from `@bendyline/molen-stage/earth` plays the same
plan in a molen-earth view instead of on a canvas of its own: the set is the real place (its
buildings, the vehicles the host has parked there, the ground, the light and the weather the view
draws), and the director's shots drive the view's camera (`view.stage.direct`, see
[Directed scenes](./earth-staging.md#directed-scenes)), with the player held and their body drawn in
shot.

```ts
import { compileSetPiece } from '@bendyline/molen-stage';
import { stageSetPieceOnLocation } from '@bendyline/molen-stage/earth';

const { plan } = compileSetPiece(doc);
const piece = stageSetPieceOnLocation(view, plan, {
  anchor: { latitude: 47.5301, longitude: -122.3002, heading: 155 }, // where the set's frame stands
  cast: { chief: { actor: 'hq-chief' }, you: 'viewer' },             // who plays whom
  ids: { tourist: 'fare-1' },
  keep: ['tourist'],                                                  // left standing at the end
});
await piece.prepare({ timeoutMs: 12_000 });
const playback = piece.play({ pace: 'auto', begin: curtainLifted });
piece.on('frame', () => placeBubble(piece.anchor(speaker, 'head')));
```

- **The frame.** `anchor` stands the set's origin on the map, its −z along `heading` (compass
  degrees) and +x to the right of that; y is metres over the ground where a point is. Write the
  document in that frame from where the view actually has things: the host's own frame, if it has
  one (a site), with its people and props at their real places.
- **Props** are stand-ins for real things (a building, a parked car): the director frames them,
  points at them (`focus`) and keeps its cameras out of them, and nothing draws them. Set surfaces
  are ignored. The real buildings are checked too, through `view.lineOfSight`.
- **The cast.** A member named `{ actor }` is an actor the host already has in the view; `'viewer'`
  is the player's walker (silent: it is turned with `walker.place`); any other is added from the
  plan's figure when it first comes on (id `set-piece-<id>`, or `ids`). At the end the added ones are
  taken away but those in `keep`, which a host takes on.
- **Heights.** A directed point's altitude is over the terrain, but people stand on what is
  drawn there (a sidewalk, a graded apron): the camera and its aim ride on how high the shot's
  subjects actually stand (their feet's altitude against `view.groundHeight`), and so does
  `anchor()`.
- **Acting.** Walks are actor `goTo`s, looks `lookAt`, turns a `goTo` in place with a heading,
  gestures hand goals each frame (`view.actors.setIk`, the same `gestureFrame` curves).
- **Time.** The beats run on the canvas player's clock (`createBeatClock`, shared), ticked by the
  view's frames, so a paused or hidden view holds the piece. `play({ begin })` takes the camera to
  the opening shot at once and starts the beats when `begin` resolves: a host lifts a loading
  curtain on that shot.
- `prepare()` adds the cast standing from the start and streams the ground every shot will see
  (`view.stage.prepareShots`). `anchor(id, part)` projects a person's head (just over the
  crown, where a bubble's tail points) or chest (`view.project`). The view draws the scene without
  the host's markers and centred on the whole canvas (`direct`'s defaults). `actorId(castId)` names the view's actor playing a member. The same
  `play()` playback and events as the canvas player; the view taking its camera away (a sequence,
  another scene) ends the piece as cancelled.

## Related

- `packages/stage/src/set-piece.ts`, `director.ts`, `framing.ts`, `gestures.ts`, `beat-clock.ts`,
  `set-piece-lint.ts`, `client/player.ts`, `client/models.ts`, `earth/location.ts`
- `examples/set-piece`: a welcome on an apron, with bubbles
- [Earth staging](earth-staging.md): sequences played over the live Earth view instead
