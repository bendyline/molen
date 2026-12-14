# @bendyline/molen-stage

Authoring documents a language model can write: a short film (`molen/film@1`) and a simple game
(`molen/game@1`), each compiled into an ordinary data-only `molen/scene@3` with no scripts, plus
a lint for each and short primers that teach them. And set pieces (`molen/set-piece@1`): staged
scenes a host plays between moments of its own experience, cut by a director and played on their
own canvas by the `/client` player.

Part of [Molen](https://molen.dev), an AI-legible 3D experience engine: a deterministic headless
kernel, a three.js client, and a dev loop an agent can drive end to end.

## Install

```sh
npm i @bendyline/molen-stage
```

Node >= 22.13, ESM only. The `.` export depends on `@bendyline/molen-schema`, `zod`, and the
figures vocabulary (`@bendyline/molen-figures/schema`): it compiles and checks documents and never
runs a scene. Run the compiled scene with `buildDataWorld` from `@bendyline/molen-kernel/data`,
which loads no script runtime, and install figures with `@bendyline/molen-figures/kernel`.

The `./client` export is the set-piece player (`mountSetPiece`), for browsers: it needs the
optional peers `@bendyline/molen-client` and `three`.

## Use

```ts
import { compileFilm, filmPrimer } from '@bendyline/molen-stage';

// Give a model filmPrimer as part of its prompt, then compile what it writes.
const result = compileFilm(answer);
if (!result.ok) console.log(result.formatted); // hand these issues back to the model
else console.log(result.scene.cameraTrack?.keyframes.length, result.info.lengthTicks);
```

| Export | What it does |
| --- | --- |
| `checkDocument(doc)` | check any of the three documents a model writes (film, game, or data-only scene) as a host that will play it: the scene it plays as, notices and a one-line summary, or the issues |
| `compileFilm(doc)`, `compileGame(doc)` | validate a document and compile it to a scene, or return its issues and a formatted block |
| `lintFilm(doc)`, `lintGame(doc)` | what a viewer or play test would notice: subjects out of frame or hidden, cast overlapping, a game that cannot be lost, an unreachable pickup |
| `generateLayout(name, kind, spec, pieces)` | draw a level from an archetype (`garden`, `maze`, `arena`, `level`) and its knobs |
| `filmPrimer`, `gamePrimer`, `scenePrimer` | prompt blocks of about 600 to 700 words, each with a worked example |
| `filmSchema`, `gameSchema` | the Zod schemas, also registered as the `film` and `game` kinds for `validateByKind` |

The documents, the compiler's staging and level rules, and the game contract (entity `player`,
role tags, the `move`, `jump` and `restart` commands, the `win` and `lose` events) are described
in [Films and games as authoring documents](https://molen.dev/guide/authoring-documents.html).

## Set pieces

```ts
import { compileSetPiece } from '@bendyline/molen-stage';
import { mountSetPiece } from '@bendyline/molen-stage/client';

const compiled = compileSetPiece(doc); // a set, a cast, and lines and actions in order
if (!compiled.ok) throw new Error(compiled.formatted);
const player = await mountSetPiece({ canvas, plan: compiled.plan, content });
await player.prepare();
player.on('beat', ({ beat }) => console.log(beat.who, beat.text));
const outcome = await player.play({ pace: 'tap' }).finished;
```

| Export | What it does |
| --- | --- |
| `compileSetPiece(doc)` | validate a set piece; plan where everyone stands and how long each beat lasts; a data-only scene and the plan |
| `directSetPiece(plan, { seed, aspect, sight })` | the cut: each beat's shots by an editor's rules, pure and seeded; `sight` adds a host's line-of-sight test |
| `lintSetPiece(doc)` | lines too long for a bubble, lines said off stage or out of frame, people inside each other |
| `gestureFrame`, `restingHands` | the gestures as IK curves (wave, point, present, beckon, shrug, talk, nod) |
| `frameBounds`, `acrossTheLine` | framing shared by films and set pieces |
| `mountSetPiece` (`/client`) | play a plan on a canvas: `prepare`, `play`, beat, shot, cue and frame events, `anchor` for bubbles |
| `stageSetPieceOnLocation` (`/earth`) | film a plan in a molen-earth view: the real place, the host's actors and the player as the cast, the director's shots on the view's camera (`view.stage.direct`) |
| `createBeatClock` | the beats' clock both players share: acts, shots, cues, auto or tap pace |

See [Set pieces](https://molen.dev/guide/set-pieces.html).
