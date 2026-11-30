# Earth replays and video

An Earth view can keep the last seconds of play in memory and show them again: a second view of
the same world at the highest quality, watched from the camera the player had or from a chase,
fly-by or orbit camera, and exported frame by frame as an MP4 file with its sound. A replay is a
clip (`molen/earth-clip@1`), the recorder makes clips (`view.recorder`), a view mounted with
`playback` plays one (`view.playback`), and `createClipVideoSource` with `exportVideo` turns one
into a video.

## Recording

```ts
import { mountEarthView } from '@bendyline/molen-earth/client';

const view = await mountEarthView({ canvas, terrain, content, camera, recording: { seconds: 30 } });

// Later, when the player asks to see it again:
const clip = view.recorder?.snapshot();
```

`recording` keeps the window you ask for (30 seconds by default, at most 120) and stays under
`maxBytes` (96 MiB by default) by shortening it. A clip is a frozen copy: play goes on recording
after a snapshot, and the clip does not change.

The recorder captures, 30 times a second, everything in the world the view's vehicles, aircraft
and traffic share: the player and what they ride, parked and driven cars, boats, aircraft, trains,
actors, the weather, and ambient traffic and pedestrians. Each rendered frame adds what the world
does not hold: the camera, the figures drawn (the player's own body, actors), wildlife, and the sky
and weather clocks. It costs a fraction of a millisecond a sample: a component that did not change
is not copied again, and traffic is kept as packed poses (about half a megabyte a second for a
flight over a city).

Re-anchoring (a long trip that moves the view to a new frame) starts the recording again: a clip
never spans two frames.

> [!NOTE]
> Not recorded yet: the parachute, harbor boats under way, dioramas, doors and lifts, and the
> phases of traffic signals. In a replay they are absent or at rest.

## Playing a clip back

```ts
import { earthClipStart, mountEarthView } from '@bendyline/molen-earth/client';

const replay = await mountEarthView({
  canvas: replayCanvas,
  terrain, // the terrain and content the clip was recorded with
  content,
  quality: 'ultra',
  audio: false,
  camera: earthClipStart(clip), // where the ground first streams
  playback: { clip, camera: 'recorded' },
});
replay.playback?.play();
replay.playback?.seek(4.5);
replay.playback?.setCamera('chase'); // 'recorded' | 'chase' | 'flyby' | 'orbit'
```

A view mounted with `playback` poses its own world from the clip each frame and draws it with
the same visuals a live view uses. Nothing in it is simulated, spawned or steered, and it acts on
no input. It is drawn in the clip's frame (the clip's latitude replaces `camera`'s), so mount it
over the same terrain package; a view drawn in another frame reports an error.

The `recorded` camera is the one the player saw, blended between frames except across a cut (a
change of view). `chase`, `flyby` and `orbit` watch what the player was in, or the walker on foot;
early in a clip, before there was one, they show the recorded camera.

Pause the live view while a replay is open (`view.setPaused(true)`), so the two do not compete for
the graphics card.

## Exporting a video

```ts
import { exportVideo } from '@bendyline/molen-client/video';
import { createClipVideoSource } from '@bendyline/molen-earth/client';

const source = createClipVideoSource(replay, { width: 1920, height: 1080, fps: 30 });
try {
  const { blob, audio, audioSkipped } = await exportVideo(source, {
    quality: 'high',
    signal: abortController.signal,
    onProgress: ({ phase, frame, frames, secondsLeft }) => showProgress(phase, frame, frames),
  });
  saveAs(blob, 'replay.mp4');
} finally {
  source.dispose(); // the replay view gets its own frame loop and size back
}
```

Creating the source takes the replay view over: its own frame loop stops and it draws at the
export's size. Before the frames, it walks the clip once so the ground ahead is loading, and
renders the sound. Each frame is then posed and held until what the camera sees has loaded (the
ground at its selected detail with every layer, landmarks, vehicle and aircraft models, and the
renderer's queued work), so nothing pops in, and only then drawn. Rendering is as slow as loading
makes it; the video's clock is the frame index, never the wall clock. A frame still waiting after
`frameTimeoutMs` (20 seconds) is drawn as it is and listed in `source.incompleteFrames`.

The sound is what the view's sound rules would have played, heard from the export's camera:
engines, tires, wind, weather and the soundscape, without music. It needs the content packs'
sound banks (the `molen.sounds` pack); `audio: false` leaves it out.

`exportVideo` encodes with WebCodecs (H.264 video, AAC sound) into an MP4 held in a Blob. It
needs a browser that can encode H.264: desktop Chrome, Edge and Safari can. It pauses while the
page is hidden, keeps the screen awake, and stops with the abort reason when `signal` aborts. A
browser that cannot encode AAC exports a silent video and says why in `audioSkipped`.

> [!TIP]
> `exportVideo` takes any frame source: `{ width, height, fps, frameCount, frame(index) }`, where
> `frame` draws frame `index` and returns a canvas holding it. A scripted camera move, a title
> card or a test pattern exports the same way.

## Clips as the start of machinima

A clip answers for any time `t`: the world's entities (`apply`, `get`, `entitiesAt`), the camera,
the figures drawn, wildlife and the sky clocks. The recorded gameplay clip is the first kind. The
playback cameras are the [staging](https://molen.dev/guide/earth-staging) guide's shots,
so a staged sequence's `follow` and `flyby` shots film a recording too.
