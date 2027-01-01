# Earth replays and video

An Earth view can keep the last seconds of play in memory and show them again: a second view of
the same world, watched from the camera the player had or from a seat, chase, front, fly-by, orbit
or cinematic camera that the viewer can turn and zoom, and exported frame by frame as an MP4 file
with its sound. A replay is a clip (`molen/earth-clip@1`), the recorder makes clips
(`view.recorder`), a view mounted with `playback` plays one (`view.playback`), a replay camera
says how it is watched, and `createClipVideoSource` with `exportVideo` turns a span of it into a
video. `createEarthReplayController` ties these together for a host's replay panel.

## Recording

```ts
import { mountEarthView } from '@bendyline/molen-earth/client';

const view = await mountEarthView({ canvas, terrain, content, camera, recording: { seconds: 60 } });

// Later, when the player asks to see it again:
const clip = view.recorder?.snapshot();
```

`recording` keeps the window you ask for (30 seconds by default, at most
`EARTH_RECORDER_MAX_SECONDS`, 300) and stays under `maxBytes` (96 MiB by default;
`EARTH_LOW_MEMORY_RECORDING_BYTES`, 24 MiB, in the low-memory profile) by shortening it. A clip is
a frozen copy: play goes on recording after a snapshot, and the clip does not change.
`recorder.seconds` says how much is held.

### Marking a span

A host that knows when something worth keeping starts (a scripted flight, a take for a video)
marks it, and freezes it when it is over:

```ts
const span = view.recorder.mark();
// ... the flight ...
const clip = span.whole ? span.snapshot() : undefined;
span.release();
```

The window never trims a marked span, however long it runs. The byte cap still holds: a span that
would pass `maxBytes` is cut instead (`span.whole` false, `span.lost === 'bytes'`), so mount with a
larger `maxBytes` for long takes (a minute over a city is about 30 MB). A re-anchor (`'restart'`),
a detach or a failure end a span the same way. Several spans may run at once.

### Clip files

A recorded clip can be written to bytes and read back in another page or process, so a take
recorded once is played or filmed again later, with another camera, without playing it again:

```ts
import { decodeEarthClip, encodeEarthClip } from '@bendyline/molen-earth/client';

const bytes = encodeEarthClip(clip); // a Uint8Array: save it
const again = decodeEarthClip(bytes); // a clip that answers as the recorded one did
```

The file (`molen/earth-clip-file@1`) stores every object of the clip once however often it is
referred to (a component that did not change, a vehicle's `spec` shared by all its states), and the
traffic's packed poses raw: a minute over a city is a few megabytes. Only recorded clips are written
(`recorder.snapshot()`, a span's `snapshot()`); `EARTH_REPLAY_FEATURES.files` says this molen can.
The world tape underneath has the same pair (`slice.toData()`, `worldTapeSliceFromData` in
`@bendyline/molen-kernel/world`).

A recording marks a cut (playback does not blend across it) whenever the camera rig changes, and
whenever a filming (`view.stage.film`) begins a shot or cuts into or out of a regard
(`filming.cuts`).

The recorder captures, 30 times a second (`clip.sampleRate`), everything in the world the view's
vehicles, aircraft and traffic share: the player and what they ride, parked and driven cars,
boats, aircraft, trains, actors, the weather, and ambient traffic and pedestrians. Each rendered
frame adds what the world does not hold: the camera, the figures drawn (the player's own body,
actors), wildlife, the sky clock (`setSkyClock`), and the moment each scene (`view.dioramas`, a map
override's, a landmark's) and cableway stood at. The player's body is kept even while the
view does not draw it (first person, a cockpit), listed hidden, so a replay's outside cameras
have someone to watch. It costs a fraction of a millisecond a sample: a component that did not
change is not copied again, and traffic is kept as packed poses (about half a megabyte a second
for a flight over a city).

A paused view steps no world and draws no frame, so it records nothing while paused.

Re-anchoring (a long trip that moves the view to a new frame) starts the recording again: a clip
never spans two frames. What was held is kept as `recorder.last` until the new recording is as
long, and `recorder.restarts` counts the restarts.

A scene is a small simulation of its own, and the same one gives the same motion, so the recording
keeps its tick rather than its parts: a Ferris wheel, a carousel, a chairlift. Every five seconds it
also keeps the scene's whole state, so a playback that jumps there need not run the scene from its
start. The playback view runs the scenes itself, at exactly the ticks that were drawn, forward,
backward or frame by frame: give it the placements the recorded view had (its `dioramas`,
`overrides` and content), as it draws only scenes it was given. Cableways come with the clip. A
scene the player was too far off to have drawn is taken to have run on from when it last was, for
ten seconds. An export waits for the scenes in a frame to load. `EARTH_REPLAY_FEATURES.scenes` says
this molen does all that; clips recorded before it did play as they always have, their scenes at
rest.

The aircraft standing at an airport's stands that nobody can board, and the scenes that load some of
them, are planned from the content, the same on every visit, so a playback plans them again rather
than reading them from the clip. The ones that were spawned near the player are vehicles like any
other and come with it; the stand of one the player took stays empty.

> [!NOTE]
> Not recorded yet: the parachute, harbor boats under way, courses and emitters, doors and lifts, and
> the phases of traffic signals. In a replay they are absent or at rest.

## Playing a clip back

```ts
import { earthClipStart, mountEarthView } from '@bendyline/molen-earth/client';

const replay = await mountEarthView({
  canvas: replayCanvas,
  terrain, // the terrain and content the clip was recorded with
  content,
  audio: false,
  camera: earthClipStart(clip), // where the ground first streams
  playback: { clip, camera: 'chase', interactive: true },
});
replay.playback?.play();
replay.playback?.seek(4.5);
replay.playback?.setRange({ from: 10, to: 40 }); // the span played and exported
replay.playback?.setCamera('cinematic');
```

A view mounted with `playback` poses its own world from the clip each frame and draws it with
the same visuals a live view uses. Nothing in it is simulated, spawned or steered. It is drawn in
the clip's frame (the clip's latitude replaces `camera`'s), so mount it over the same terrain
package; a view drawn in another frame reports an error. Everything is posed at the sample in
force (the world holds no state between samples), so the camera never runs ahead of what it
watches. Anyone in a seat (the pilot, a driver, passengers) is seated in their vehicle's pose at
that same sample, as the kernel seats them, and is drawn only while the vehicle's model is: never
someone sitting in the air while it loads.

The models of everything the player rides in the clip are built when the view mounts, before the
playback reaches them, and `readiness` counts them: a recording that starts before the player got
into a car or aircraft shows it from the moment they did.

The `range` is the span played and exported: a looping playback starts again at its `from`, and
`play` from outside it starts there. `seek` is free of it, so a panel can scrub the whole clip
while it moves the ends.

Pause the live view while a replay is open (`view.setPaused(true)`), so the two do not compete for
the graphics card. On a device short of memory, dispose the live view first and mount it again
afterwards: two views do not fit.

## Replay cameras

A replay camera is a shot list over clip time. A **profile** is one made for the whole clip by a
fixed rule:

| Profile | What it shows |
|---|---|
| `recorded` | The camera the player saw. |
| `cockpit` | The seat: a pilot's or driver's eye, a rider's on a cycle, the eyes on foot. |
| `chase` | Behind, riding with it, as the live chase view. |
| `front` | The same from ahead. |
| `flyby` | Beside the way ahead, watching it come and go, as the live fly-by. |
| `orbit` | Circling it, a turn every half minute. |
| `cinematic` | A director's cut: shots chosen from what happens (`directEarthReplay`). |

The subject is what the player was in, or their figure on foot (`describeEarthClipSubject` says
which, and where). A clip without one offers only `recorded` (`earthClipProfiles`).

`setCamera` takes a profile or a spec: `{ profile }` or `{ shots }`, with the viewer's `adjust`.
The **adjust** is the viewer's hand on the camera, kept with the spec so an export films what was
previewed: round a subject (chase, front, orbit, a `follow` shot) it moves the camera round
(`yaw`), up (`pitch`) and nearer (`distance`); from a seat it turns the look; any camera takes a
`zoom`. With `interactive`, the view's own pointer adjusts it (a drag turns it, the wheel or a
pinch zooms); `playback.drag` does the same from a host's own gesture surface.

Shots are the replay's own (`recorded`, `seat`, `chase` with an `angle`, `orbit`) or any
[staging](https://molen.dev/guide/earth-staging) shot (`follow`, `spectator`, `flyby`, `fixed`,
`track`), each from its `at` and with an optional `zoom`. `planEarthReplay(clip, camera)` makes
the plan a playback uses: the shots, with fly-bys compiled to standing shots, and its `cuts`.

Every camera is a function of clip time: an eased shot camera steps on its own grid from the
shot's start and is warmed from a second and a half earlier after a jump, so the frame after a
seek is the one playing would have reached, and an export agrees with the preview.

A shot may carry its own lens (`fov`, degrees in a wide frame; `zoom` narrows it further).

### Tall and square frames

A playback and an export know their frame's shape (`aspect`, width over height), and a spec says
how lenses meet it: `lens: 'vertical'` (the default) keeps every shot's vertical field of view, so a
tall frame is the wide shot with its sides cut off; `lens: 'short'` keeps it across the frame's
shorter side, so a 1080 × 1920 video shows the subject the size a 1920 × 1080 one does
(`shortSideFov`).

A **regard** shot keeps the subject in frame while looking at a place past it (an airplane passing
the Space Needle), framed for the frame it draws: in a tall frame the camera slides less and rises
more, and the lens opens only as far as it must to hold both (`fitFov`, never past 90°). It eases in
from a staging shot and out to another, as a live film's regard does:

```ts
{ kind: 'regard', at: 8, place: { latitude: 47.6205, longitude: -122.3493, altitude: 92 },
  from: { kind: 'follow', on: EARTH_CLIP_PLAYER, at: 0, distance: 26, height: 5, fov: 55 }, easeIn: 2.2,
  outAt: 15, to: { kind: 'follow', on: EARTH_CLIP_PLAYER, at: 0, distance: 26, height: 5, angle: 80 }, easeOut: 2.2 }
```

### Filming a take again

A take filmed live (`view.stage.film`, see [Filming](earth-staging.md)) and recorded can be filmed
again for any frame: pass the film the recording's clock, and turn its log into a shot list.

```ts
const span = view.recorder.mark();
const film = view.stage.film({ clock: () => span.seconds });
// ... the flight ...
const clip = span.snapshot();
const camera = earthFilmReplaySpec(film.log, clip); // { shots, lens: 'short' }
await controller.export({ width: 1080, height: 1920, quality: 'ultra' }); // with setCamera(camera)
```

Each shot the director ran becomes the staging shot it was, sized as the subject was then; an orbit
the replay's orbit from where the film's began; each regard a `regard` shot, easing as the film
eased or cutting where it cut. The shot list is plain data a host can keep with the take, edit and
film again (`earthFilmReplayShots` alone).

A playback draws with the live view's near plane for the moment shown (`PLAYBACK_NEAR`): 5 cm
while the player is on foot or aboard (or a shot watches someone else who is), as walk, drive and
fly draw, so a seat shot sees the cockpit's panel under a meter from the pilot's eye; 1 m over the
orbit camera's stretches.

### The cinematic cut

`analyzeEarthClip` reads a clip's beats: getting in and out, an aircraft's takeoff and touchdown,
an impact, a hard turn, a stop. `directEarthReplay` gives each beat its shot first (a standing
camera beside a takeoff, a touchdown or an impact, a chase as the player gets in, an orbit as they
get out, the outside of a turn, the front at a stop) and fills the time between with a rotation of
chase, side, fly-by, front, cockpit and orbit shots of 3 to 9 seconds. It is seeded and pure: the
same clip and `seed` always cut the same film, and a range's ends move only the cuts near them.

## Exporting a video

```ts
import { exportVideo } from '@bendyline/molen-client/video';
import { createClipVideoSource } from '@bendyline/molen-earth/client';

const source = createClipVideoSource(replay, {
  width: 1920,
  height: 1080,
  // The view's quality while it is filmed; put back by dispose. 'cinema' keeps Ultra's detail much
  // farther out (finer ground, models refined sooner), so fewer levels change on screen. At
  // 'ultra' and 'cinema' the sun's far shadow map covers 24 km round the camera at 8192 texels
  // (EARTH_WIDE_FAR_SHADOW), so nothing in view gains its shadow as the camera nears it.
  quality: 'ultra',
  // Burn the map data credits (view.credits: OpenStreetMap, the terrain and land-cover sources)
  // into a corner of every frame. Their licences ask for the credit to travel with a video you
  // share; the samples' replay dialog turns this on by default.
  credits: true,
  overlay: (context, frame) => context.fillText('Seattle', 24, frame.height - 24),
});
try {
  const { blob, audio, audioSkipped } = await exportVideo(source, {
    quality: 'high',
    signal: abortController.signal,
    onProgress: ({ phase, frame, frames, secondsLeft }) => showProgress(phase, frame, frames),
  });
  saveAs(blob, 'replay.mp4');
  if (source.incomplete.length > 0) say(`${source.incomplete.length} frames drawn before their map data loaded`);
} finally {
  source.dispose(); // the replay view gets its own frame loop, size and quality back
}
```

Creating the source takes the replay view over: its own frame loop stops and it draws at the
export's size and quality, with the renderer's work admitted as at an arrival. It films the
playback's range with its camera (or `from`, `to` and `camera` of its own) at the clip's 30 frames
a second. Before the frames, it walks the span (every `preloadStep` seconds and at each cut) so
the ground ahead is loading, renders the sound, and plays the second and a half before the span
without drawing so eased cameras and figures are settled at frame 0. Each frame is then posed and
held until what the camera sees has loaded (the ground at its selected detail with every layer,
landmarks, vehicle and aircraft models, and the renderer's queued work), so nothing pops in, and
only then drawn. Rendering is as slow as loading makes it; the video's clock is the frame index.

A frame still waiting after `frameTimeoutMs` (20 seconds) is drawn as it is and listed in
`source.incomplete` with what it waited on; after one, frames waiting on no more than that wait
only `stallTimeoutMs` (2 seconds), so a tile that never arrives does not cost every frame twenty
seconds. `onWait` hears about a frame that waits.

The sound is what the view's sound rules would have played, heard from the export's camera:
engines, tires, wind, weather and the soundscape, without music. It is heard from a moment before
the span, so an engine already running is heard from the first sample. It needs the content
packs' sound banks (the `molen.sounds` pack); `audio: false` leaves it out.

`exportVideo` encodes with WebCodecs (H.264 video, AAC sound) into an MP4 held in a Blob, or with
`sink` written as it is made (a File System Access stream, an app's file through its bridge),
so a long video never sits in memory; `estimateVideoBytes` says about how large it will be. It
needs a browser that can encode H.264: desktop Chrome, Edge and Safari can. It pauses while the
page is hidden, keeps the screen awake, and stops with the abort reason when `signal` aborts (a
sink hears `abort`). A browser that cannot encode AAC exports a silent video and says why in
`audioSkipped`.

> [!TIP]
> `exportVideo` takes any frame source: `{ width, height, fps, frameCount, frame(index) }`, where
> `frame` draws frame `index` and returns a canvas holding it. A scripted camera move, a title
> card or a test pattern exports the same way.

## A replay panel

```ts
import { createEarthReplayController, EARTH_REPLAY_FEATURES } from '@bendyline/molen-earth/client';

view.setPaused(true);
const replay = createEarthReplayController({
  clip: view.recorder!.snapshot()!,
  camera: 'chase',
  mount: ({ clip, camera }) =>
    mountEarthView({ canvas: replayCanvas, terrain, content, audio: false,
      camera: earthClipStart(clip), playback: { clip, camera, interactive: true } }),
});
replay.subscribe(() => render(replay.getState()));
await replay.open();
replay.setRange({ from: 20, to: 50 });
const { blob, incomplete } = await replay.export({ width: 1920, height: 1080, quality: 'ultra' });
replay.close();
view.setPaused(false);
```

The controller holds one clip and the view that plays it (mounted through the host's `mount`, so
the host decides where), and keeps what a panel shows: the time, the range, the camera and its
subject, the clip's profiles, cuts and beats for a scrubber, whether the view's first ground and
models have loaded (`settled`; the playback holds at the range's start until then and `autoplay`
starts it there, unless the viewer has played or sought meanwhile), and an export's progress (including `waiting` while a frame waits for map
data). `play`, `pause`, `seek`, `step` (samples), `setRange`, `setCamera`, `drag`, `estimate` and
`export` are what a panel calls; `close` disposes the view. `EARTH_REPLAY_FEATURES` says what this
molen's replays can do, for a host built against an older one.

## Clips as the start of machinima

A clip answers for any time `t`: the world's entities (`apply`, `get`, `entitiesAt`), the camera,
the figures drawn, wildlife and the sky clock. The recorded gameplay clip is the first kind; a
host's shot list of `fixed` and `track` shots, with look-at places, films one along waypoints, and
the controller, export and sink serve any clip the same way.
