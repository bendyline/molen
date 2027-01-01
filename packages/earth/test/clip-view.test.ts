import { readFileSync } from 'node:fs';
import { createTypeLibrary } from '@bendyline/molen-kernel/content';
import { componentHandle, World } from '@bendyline/molen-kernel/world';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { EarthContent } from '../src/client/content';
import { FLAT_ARCHIVE, FLAT_EARTH, fakeCanvas, pump, stubFrameGlobals } from './view-harness';

vi.mock('@bendyline/molen-client', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@bendyline/molen-client')>();
  const { stubCreateViewer } = await import('./view-harness');
  return { ...actual, applyEnvironment: () => {}, createViewer: stubCreateViewer(actual) };
});
const { mountEarthView } = await import('../src/client/earth-view');
beforeEach(stubFrameGlobals);
afterEach(() => vi.unstubAllGlobals());

const Vehicle = componentHandle('vehicle');
const Transform = componentHandle('transform');

function cycleContent(): EarthContent {
  const types = createTypeLibrary([
    JSON.parse(
      readFileSync(
        new URL('../../../content/entities/types/cycle.types.json', import.meta.url),
        'utf8',
      ),
    ),
  ]);
  return {
    types,
    parkedVehicles: [],
    assets: { load: async () => new Uint8Array(), loadText: async () => '' },
    stars: async () => [],
    packs: {
      readBytes: async () => {
        throw new Error('No GLBs needed for the headless recorder test');
      },
    },
  } as unknown as EarthContent;
}

async function mount(
  recording: false | { seconds: number },
  playback?: import('../src/client/clip-playback').EarthPlaybackOptions,
  dioramas?: import('../src/client/dioramas').EarthDioramaOptions,
) {
  return mountEarthView({
    canvas: fakeCanvas() as unknown as HTMLCanvasElement,
    terrain: FLAT_EARTH,
    archives: { elevation: FLAT_ARCHIVE },
    content: cycleContent(),
    ambient: false,
    audio: false,
    style: { sky: false },
    camera: { latitude: 47.6, longitude: -122.33, range: 500 },
    recording,
    ...(playback !== undefined ? { playback } : {}),
    ...(dioramas !== undefined ? { dioramas } : {}),
  });
}

/** Record a ride on the first cycle type: ten frames idle, a minute and a half of riding. */
async function recordRide() {
  const view = await mount({ seconds: 5 });
  try {
    await pump(10);
    const type = cycleContent().types.idsWith('vehicle')[0] as string;
    expect(view.setMode('drive', { vehicle: type, force: true })).toBe(true);
    await pump(60);
    view.input.map.setVirtual('test', 'nav-forward', 1);
    await pump(90);
    view.input.map.clearVirtual('test');
    const clip = view.recorder?.snapshot();
    if (clip === undefined) throw new Error('no clip');
    return clip;
  } finally {
    view.dispose();
  }
}

it('records nothing unless asked to', async () => {
  const view = await mount(false);
  try {
    await pump(10);
    expect(view.recorder).toBeUndefined();
  } finally {
    view.dispose();
  }
});

it('records a ride through the public Earth view and replays it into a passive world', async () => {
  const view = await mount({ seconds: 5 });
  try {
    await pump(10);
    const type = cycleContent().types.idsWith('vehicle')[0] as string;
    expect(view.setMode('drive', { vehicle: type, force: true })).toBe(true);
    await pump(60);
    view.input.map.setVirtual('test', 'nav-forward', 1);
    await pump(90);
    view.input.map.clearVirtual('test');
    const recorder = view.recorder;
    expect(recorder?.recording).toBe(true);
    expect(recorder?.seconds).toBeGreaterThan(2);
    const clip = recorder?.snapshot();
    if (clip === undefined) throw new Error('no clip');
    expect(clip.frame.latitude).toBe(47.6);
    expect(clip.frame.metersPerUnit).toBeGreaterThan(0.6);
    expect(clip.duration).toBeGreaterThan(2);
    // Getting on the cycle changed the camera rig: a cut.
    expect(clip.cuts.length).toBeGreaterThanOrEqual(1);
    // The ridden cycle is on the tape and moves forward over the clip.
    const ridden = clip
      .entitiesAt(clip.duration)
      .find((id) => clip.get(id, 'vehicle', clip.duration));
    if (ridden === undefined) throw new Error('no vehicle recorded');
    const passive = new World({ tickRate: 60, devFreeze: false });
    clip.apply(clip.duration - 1, passive);
    const before = passive.get(ridden, Transform) as { pos: number[] } | undefined;
    clip.apply(clip.duration, passive);
    const after = passive.get(ridden, Transform) as { pos: number[] } | undefined;
    expect(passive.get(ridden, Vehicle)).toBeDefined();
    if (before === undefined || after === undefined) throw new Error('no transform');
    const moved = Math.hypot(after.pos[0] - before.pos[0], after.pos[2] - before.pos[2]);
    expect(moved).toBeGreaterThan(0.5);
    // The camera rode with it.
    const start = clip.camera(clip.duration - 1);
    const end = clip.camera(clip.duration);
    if (start === undefined || end === undefined) throw new Error('no camera');
    expect(
      Math.hypot(end.position[0] - start.position[0], end.position[2] - start.position[2]),
    ).toBeGreaterThan(0.5);
    // The weather clock ran with the frames and is on the tape, so rain falls in the replay too.
    const weatherStart = clip.environment(clip.duration - 1).weather;
    const weatherEnd = clip.environment(clip.duration).weather;
    if (weatherStart === undefined || weatherEnd === undefined) throw new Error('no weather clock');
    expect(weatherEnd - weatherStart).toBeCloseTo(1, 0);
    // The world it applied into is a plain passive one: nothing there steps.
    expect(passive.describeSystems()).toEqual([]);
  } finally {
    view.dispose();
  }
  expect(view.recorder?.recording).toBe(false);
});

it('plays a recording back in a second view, from the recorded camera or a chase camera', async () => {
  const clip = await recordRide();
  const view = await mount(false, { clip, autoplay: false });
  try {
    await pump(5);
    const playback = view.playback;
    if (playback === undefined) throw new Error('no playback');
    // A playback view never records.
    expect(view.recorder).toBeUndefined();
    expect(playback.duration).toBe(clip.duration);
    expect(playback.camera).toBe('recorded');
    // Paused, the clock holds.
    expect(playback.time).toBe(0);
    await pump(10);
    expect(playback.time).toBe(0);
    // The view's camera is the one the player saw, at any time sought: at the sample in force,
    // as the world is (it holds no state between samples).
    const camera = view.viewer.renderer.camera.position;
    for (const t of [0, clip.duration / 2, clip.duration]) {
      playback.seek(t);
      await pump(1);
      const recorded = clip.camera(Math.floor(t * clip.sampleRate + 1e-6) / clip.sampleRate);
      expect(camera.x).toBeCloseTo(recorded?.position[0] ?? Number.NaN, 6);
      expect(camera.y).toBeCloseTo(recorded?.position[1] ?? Number.NaN, 6);
      expect(camera.z).toBeCloseTo(recorded?.position[2] ?? Number.NaN, 6);
    }
    // Playing moves the clock on by the frames' time (16 ms each in the harness).
    playback.seek(1);
    playback.play();
    await pump(30);
    expect(playback.time).toBeCloseTo(1 + 30 * 0.016, 6);
    // The chase camera rides behind the cycle the player rode, not where the player looked from.
    playback.pause();
    playback.setCamera('chase');
    await pump(1);
    const ridden = clip
      .entitiesAt(playback.time)
      .find((id) => clip.get(id, 'vehicle', playback.time) !== undefined) as string;
    const at = clip.get(ridden, 'transform', playback.time) as unknown as { pos: number[] };
    const behind = Math.hypot(camera.x - (at.pos[0] ?? 0), camera.z - (at.pos[2] ?? 0));
    expect(behind).toBeGreaterThan(5);
    expect(behind).toBeLessThan(40);
    // At the end a looping playback starts again.
    playback.setCamera('recorded');
    playback.seek(clip.duration - 0.01);
    playback.play();
    await pump(3);
    expect(playback.time).toBeLessThan(0.1);
    expect(playback.playing).toBe(true);
    // Without looping it stops at the end.
    playback.setLoop(false);
    playback.seek(clip.duration - 0.01);
    await pump(3);
    expect(playback.time).toBe(clip.duration);
    expect(playback.playing).toBe(false);
  } finally {
    view.dispose();
  }
});

it("draws a playback with the live view's near plane, so a seat sees its own cockpit", async () => {
  // The ride starts in orbit, with nobody to watch, then the player gets on a cycle.
  const clip = await recordRide();
  const { earthClipSubjectBody } = await import('../src/client/replay-subject');
  expect(earthClipSubjectBody(clip, 0)).toBeUndefined();
  const view = await mount(false, { clip, autoplay: false, camera: 'cockpit' });
  try {
    const playback = view.playback;
    if (playback === undefined) throw new Error('no playback');
    const camera = view.viewer.renderer.camera as { near: number };
    // From the seat: the walk, drive and fly views' 5 cm, never orbit's meter, which cut away
    // everything nearer the pilot's eye than that (a cockpit's whole panel).
    playback.seek(clip.duration);
    await pump(2);
    expect(camera.near).toBe(0.05);
    // Back over the orbit camera's stretch, its own meter again; and so in every profile.
    for (const profile of ['cockpit', 'recorded', 'chase'] as const) {
      playback.setCamera(profile);
      playback.seek(0);
      await pump(2);
      expect(camera.near, profile).toBe(1);
      playback.seek(clip.duration);
      await pump(2);
      expect(camera.near, profile).toBe(0.05);
    }
  } finally {
    view.dispose();
  }
});

/** Resolve `promise` while pumping frames, as a browser keeps drawing. */
async function pumping<T>(promise: Promise<T>): Promise<T> {
  let settled = false;
  let value: T | undefined;
  let failure: unknown;
  promise.then(
    (result) => {
      settled = true;
      value = result;
    },
    (error: unknown) => {
      settled = true;
      failure = error;
    },
  );
  while (!settled) await pump(1);
  if (failure !== undefined) throw failure;
  return value as T;
}

it('draws a playback frame by frame at a fixed size, each once its ground has loaded', async () => {
  const clip = await recordRide();
  const view = await mount(false, { clip, autoplay: true });
  const copies: { source: unknown; width: number; height: number }[] = [];
  // The 2D canvas frames are copied into (the harness has no DOM).
  vi.stubGlobal('document', {
    hidden: false,
    visibilityState: 'visible',
    addEventListener: () => {},
    removeEventListener: () => {},
    createElement: () => ({
      width: 0,
      height: 0,
      getContext: () => ({
        imageSmoothingEnabled: false,
        imageSmoothingQuality: 'low',
        clearRect: () => {},
        drawImage: (source: unknown, _x: number, _y: number, width: number, height: number) => {
          copies.push({ source, width, height });
        },
      }),
    }),
  });
  try {
    await pump(5);
    const { createClipVideoSource } = await import('../src/client/clip-export');
    const source = createClipVideoSource(view, {
      width: 320,
      height: 180,
      fps: 10,
      camera: 'recorded',
      preloadStep: 1,
      frameTimeoutMs: 5_000,
    });
    expect(source.frameCount).toBe(Math.floor(clip.duration * 10 + 1e-6) + 1);
    const progress: number[] = [];
    await pumping(
      source.prepare?.(new AbortController().signal, (f) => progress.push(f)) as Promise<void>,
    );
    expect(progress.at(-1)).toBe(1);
    // The export's size, not the canvas's layout.
    expect(view.viewer.renderer.getViewportSize()).toEqual([320, 180]);
    const camera = view.viewer.renderer.camera.position;
    const signal = new AbortController().signal;
    for (let k = 0; k < source.frameCount; k++) {
      const frame = await pumping(source.frame(k, signal));
      const recorded = clip.camera(Math.min(clip.duration, k / 10));
      expect(camera.x).toBeCloseTo(recorded?.position[0] ?? Number.NaN, 6);
      expect(camera.z).toBeCloseTo(recorded?.position[2] ?? Number.NaN, 6);
      // Each frame is copied out of the view's own canvas at the export's size.
      expect(copies.at(-1)).toMatchObject({ width: 320, height: 180 });
      expect(copies.at(-1)?.source).toBe(copies[0]?.source);
      expect(frame).toBeDefined();
    }
    // Flat ground, no buildings: every frame's scene was ready.
    expect(source.incompleteFrames).toEqual([]);
    expect(source.lastReadiness?.ready).toBe(true);
    // Handed back: the view's own size and loop, and the playback as it was.
    source.dispose();
    expect(view.viewer.renderer.getViewportSize()).not.toEqual([320, 180]);
    const before = view.playback?.time ?? 0;
    await pump(10);
    expect(view.playback?.playing).toBe(true);
    expect(view.playback?.time).not.toBe(before);
  } finally {
    view.dispose();
  }
});

it('films a span at an export quality with credits and an overlay, then hands the view back', async () => {
  const clip = await recordRide();
  const view = await mount(false, { clip, autoplay: false, camera: 'chase' });
  const overlays: { index: number; time: number }[] = [];
  const credited: string[] = [];
  vi.stubGlobal('document', {
    hidden: false,
    visibilityState: 'visible',
    addEventListener: () => {},
    removeEventListener: () => {},
    createElement: () => ({
      width: 0,
      height: 0,
      getContext: () => ({
        imageSmoothingEnabled: false,
        imageSmoothingQuality: 'low',
        clearRect: () => {},
        drawImage: () => {},
        save: () => {},
        restore: () => {},
        measureText: (text: string) => ({ width: text.length * 6 }),
        fillRect: () => {},
        fillText: (text: string) => credited.push(text),
      }),
    }),
  });
  try {
    await pump(5);
    const quality = view.quality;
    const { createClipVideoSource } = await import('../src/client/clip-export');
    const from = 0.5;
    const to = 1.5;
    const source = createClipVideoSource(view, {
      width: 320,
      height: 180,
      from,
      to,
      quality: 'ultra',
      preloadStep: 0,
      prerollSeconds: 0.5,
      audio: false,
      credits: true,
      overlay: (_context, frame) => overlays.push({ index: frame.index, time: frame.time }),
    });
    // A second at the clip's 30 samples a second, both ends drawn.
    expect(source.fps).toBe(30);
    expect(source.frameCount).toBe(31);
    expect(view.quality).toBe('ultra');
    expect(view.playback?.range).toEqual({ from, to });
    await pumping(source.prepare?.(new AbortController().signal, () => {}) as Promise<void>);
    const signal = new AbortController().signal;
    for (let k = 0; k < source.frameCount; k++) await pumping(source.frame(k, signal));
    expect(overlays.map((o) => o.index)).toEqual([...Array(31).keys()]);
    // Every frame carries the view's map credit.
    expect(credited).toEqual(Array(31).fill('© OpenStreetMap contributors'));
    expect(overlays[0]?.time).toBeCloseTo(from, 9);
    expect(overlays.at(-1)?.time).toBeCloseTo(to, 9);
    expect(source.incomplete).toEqual([]);
    source.dispose();
    expect(view.quality).toBe(quality);
    expect(view.playback?.range).toEqual({ from: 0, to: clip.duration });
    expect(view.playback?.camera).toBe('chase');
  } finally {
    view.dispose();
  }
});

it('drives a replay through a controller: camera, drag, span and steps', async () => {
  const clip = await recordRide();
  const { createEarthReplayController } = await import('../src/client/replay-controller');
  let mounted: Awaited<ReturnType<typeof mount>> | undefined;
  const controller = createEarthReplayController({
    clip,
    camera: 'chase',
    autoplay: false,
    mount: async ({ clip: asked, camera }) => {
      mounted = await mount(false, { clip: asked, camera, autoplay: false, interactive: true });
      return mounted;
    },
  });
  const heard: string[] = [];
  controller.subscribe(() => heard.push(controller.getState().phase));
  await controller.open();
  try {
    await pump(3);
    const state = controller.getState();
    expect(state.phase).toBe('ready');
    expect(state.camera).toBe('chase');
    expect(state.profiles).toContain('cinematic');
    // On the cycle at the end (the recording starts before getting on).
    controller.seek(clip.duration);
    expect(controller.getState().subject?.kind).toBe('cycle');
    expect(heard).toContain('ready');
    controller.drag(30, 10, 2);
    expect(controller.getState().cameraSpec.adjust).toMatchObject({ yaw: 30, pitch: 10, zoom: 2 });
    controller.setCamera('front');
    expect(controller.getState().cameraSpec.adjust).toBeUndefined();
    controller.setRange({ from: 1, to: 2 });
    expect(controller.getState().range).toEqual({ from: 1, to: 2 });
    controller.seek(1);
    controller.step(3);
    expect(controller.getState().time).toBeCloseTo(1.1, 6);
    expect(controller.getState().playing).toBe(false);
    const estimate = await controller.estimate({
      width: 1280,
      height: 720,
      videoQuality: 'normal',
    });
    expect(estimate.frames).toBe(31);
    expect(estimate.bytes).toBeGreaterThan(0);
    // The view's own pointer turns an interactive camera.
    mounted?.playback?.setCamera('chase');
  } finally {
    controller.close();
  }
  expect(controller.getState().phase).toBe('closed');
  expect(mounted?.playback).toBeDefined();
});

it('holds a replay at the start of its span until the view has settled, then plays it', async () => {
  const clip = await recordRide();
  const { createEarthReplayController } = await import('../src/client/replay-controller');
  const controller = createEarthReplayController({
    clip,
    range: { from: 1, to: 2 },
    mount: async ({ clip: asked, camera }) =>
      mount(false, { clip: asked, camera, autoplay: false }),
  });
  await controller.open();
  try {
    // Mounted, not yet settled: held at the span's start.
    expect(controller.getState().settled).toBe(false);
    expect(controller.getState().playing).toBe(false);
    expect(controller.getState().time).toBeCloseTo(1, 6);
    await until(() => controller.getState().settled, 600);
    expect(controller.getState().settled).toBe(true);
    expect(controller.getState().playing).toBe(true);
    // A seek before settling would have left the start to the viewer; after, play runs on.
    await pump(5);
    expect(controller.getState().time).toBeGreaterThan(1);
  } finally {
    controller.close();
  }
});

/** Pump frames until `done` holds (or `limit` frames pass). */
async function until(done: () => boolean, limit: number): Promise<void> {
  for (let i = 0; i < limit && !done(); i++) await pump(1);
}

it('builds the model of what the player rides before the playback reaches the boarding', async () => {
  const clip = await recordRide();
  const ridden = clip
    .entitiesAt(clip.duration)
    .find((id) => clip.get(id, 'vehicle', clip.duration) !== undefined) as string;
  const type = (clip.get(ridden, 'vehicle', clip.duration) as unknown as { kind: string }).kind;
  // The recording starts before the player got on: at its start the cycle is not there yet.
  expect(clip.get('world-player', 'mounted', 0)).toBeUndefined();
  expect(clip.get(ridden, 'transform', 0)).toBeUndefined();
  const asked: string[] = [];
  const content = cycleContent();
  (content.packs as { readBytes: (id: string) => Promise<Uint8Array> }).readBytes = async (id) => {
    asked.push(id);
    throw new Error('No GLBs needed for the headless recorder test');
  };
  const view = await mountEarthView({
    canvas: fakeCanvas() as unknown as HTMLCanvasElement,
    terrain: FLAT_EARTH,
    archives: { elevation: FLAT_ARCHIVE },
    content,
    ambient: false,
    audio: false,
    style: { sky: false },
    camera: { latitude: 47.6, longitude: -122.33, range: 500 },
    playback: { clip, autoplay: false },
  });
  try {
    await pump(3);
    // Held at the start, the ride's model was asked for already.
    expect(view.playback?.time).toBe(0);
    expect(asked).toContain(type);
  } finally {
    view.dispose();
  }
});

/** The shipped Ferris wheel beside where the view looks, as slow to load as `wait` says. */
function wheel(wait = () => Promise.resolve()) {
  const read = (file: string) =>
    JSON.parse(
      readFileSync(
        new URL(`../../../content/dioramas/ferris-wheel/${file}`, import.meta.url),
        'utf8',
      ),
    );
  const load = vi.fn(async () => {
    await wait();
    return { scene: read('scene.json'), bounds: read('bounds.json') };
  });
  const placements = [
    { id: 'wheel', latitude: 47.6, longitude: -122.33, enterDistance: 900, load },
  ];
  return { load, options: { placements } };
}

/** Where a gondola of the wheel is drawn in a view. */
function gondola(view: { dioramas: unknown }): number[] {
  const director = view.dioramas as import('../src/client/dioramas').EarthDioramaDirector;
  const entity = director.mounts('wheel')[0]?.entity;
  const pose = entity === undefined ? undefined : director.pose('wheel', entity);
  if (pose === undefined) throw new Error('the wheel is not drawn');
  return [...pose.position];
}
const apart = (a: readonly number[], b: readonly number[]): number =>
  Math.hypot(...a.map((value, axis) => value - (b[axis] as number)));

it('replays a Ferris wheel and a chairlift as they turned, to an exporter as well', async () => {
  const live = await mount({ seconds: 20 }, undefined, wheel().options);
  let clip: import('../src/client/clip').EarthClip;
  let last: number[];
  try {
    live.cableways.set({
      id: 'lift',
      title: 'Test Chair',
      kind: 'chairlift',
      line: [
        { latitude: 47.601, longitude: -122.33 },
        { latitude: 47.604, longitude: -122.33 },
      ],
    });
    for (let i = 0; i < 40 && live.dioramas.status('wheel') !== 'playing'; i++) await pump(5);
    await pump(420);
    last = gondola(live);
    const recorded = live.recorder?.snapshot();
    if (recorded === undefined) throw new Error('no clip');
    clip = recorded;
  } finally {
    live.dispose();
  }
  const { decodeEarthClip, encodeEarthClip } = await import('../src/client/clip-file');
  // Written to a file and read back, it says the same.
  const again = decodeEarthClip(encodeEarthClip(clip));
  for (const t of [clip.duration - 5, clip.duration / 2 + 0.01, clip.duration]) {
    expect(again.scene('wheel', t)?.tick).toBe(clip.scene('wheel', t)?.tick);
    expect(again.cableways(t)).toEqual(clip.cableways(t));
  }
  const late = clip.scene('wheel', clip.duration)?.tick ?? 0;
  const early = clip.scene('wheel', clip.duration - 5)?.tick ?? 0;
  expect(late - early).toBeCloseTo(5 * 30, 0);
  expect(clip.scene('no such scene', 1)).toBeUndefined();

  let release: (() => void) | undefined;
  const slow = wheel(() => new Promise<void>((resolve) => (release = resolve)));
  const replay = await mount(false, { clip: again, autoplay: false }, slow.options);
  try {
    const { playback } = replay;
    if (playback === undefined) throw new Error('no playback');
    playback.seek(clip.duration);
    await pump(20);
    expect(slow.load).toHaveBeenCalledOnce();
    // A replay holds at its start for a scene in shot, and an exporter holds its frame.
    expect(replay.readiness().models).toBe(1);
    expect(playback.offline?.readiness()).toMatchObject({ ready: false, scenes: 1 });
    release?.();
    for (let i = 0; i < 40 && replay.dioramas.status('wheel') !== 'playing'; i++) await pump(2);
    await pump(2);
    expect(playback.offline?.readiness().scenes).toBe(0);
    expect(apart(gondola(replay), last)).toBeLessThan(0.1);
    // It stands there however long the frames go on.
    await pump(60);
    const atEnd = gondola(replay);
    expect(apart(atEnd, last)).toBeLessThan(0.1);
    // Five seconds back it stood elsewhere; and at the end again, exactly as before.
    playback.seek(clip.duration - 5);
    await pump(2);
    expect(apart(gondola(replay), last)).toBeGreaterThan(2);
    playback.seek(clip.duration);
    await pump(2);
    expect(gondola(replay)).toEqual(atEnd);
    // The lift the host never gave this view.
    expect(replay.cableways.status('lift')?.standing).toBe(true);
  } finally {
    replay.dispose();
  }
});
