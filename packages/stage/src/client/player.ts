// The set-piece player: a compiled set piece played on its own canvas, beat by beat, through the
// director's shots. It runs the scene's data world on the page's thread (no Worker, no scripts,
// no SES), draws the set's models and boards beside it, acts the beats (walks are the kernel's
// paths; looks, turns and gestures are written into the figures each tick) and moves the camera.
// A host shows its own words over it: `anchor` says where a speaker's head is on the canvas, and
// the `beat`, `shot`, `cue` and `frame` events say what is happening. The host decides the pace:
// `auto` moves on when a beat's time is up, `tap` holds each line until `advance()`.

import {
  createViewer,
  InterpolationBuffer,
  type MolenClient,
  SceneMirror,
  ThreeSceneBackend,
} from '@bendyline/molen-client';
import { projectWorldToScreen } from '@bendyline/molen-client/markers';
import { figureKind } from '@bendyline/molen-figures/client';
import { FigureIntent, installFigures } from '@bendyline/molen-figures/kernel';
import { registerFiguresSchema } from '@bendyline/molen-figures/schema';
import {
  buildDataWorld,
  Path,
  Transform,
  takeDelta,
  takeKeyframe,
} from '@bendyline/molen-kernel/data';
import type { World } from '@bendyline/molen-kernel/world';
import { type JsonObject, validate } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { directSetPiece, type SetPieceCameraPose, type SetPieceShot, shotPose } from '../director';
import type { V3, XZ } from '../framing';
import { type GestureHands, gestureFrame } from '../gestures';
import type { PlannedAct, PlannedBeat, SetPiecePlan } from '../set-piece';
import { buildBoard, buildModel, type SetModel, type SetPieceContent } from './models';

/** What this player can do, for hosts that detect features. */
export const SET_PIECE_FEATURES: Readonly<{
  models: true;
  boards: true;
  gestures: true;
  anchors: true;
  pace: true;
  surfaces: true;
  stillMotion: true;
  expressions: false;
}> = Object.freeze({
  models: true,
  boards: true,
  gestures: true,
  anchors: true,
  pace: true,
  surfaces: true,
  stillMotion: true,
  expressions: false,
});

export interface MountSetPieceOptions {
  canvas: HTMLCanvasElement;
  /** A compiled piece (`compileSetPiece(doc).plan`). */
  plan: SetPiecePlan;
  /** The cut; default the director's for the canvas's shape (and again when it turns). */
  shots?: SetPieceShot[];
  /** Seed for the director when it shoots the piece (default the plan's). */
  seed?: string;
  /** Where the set's models come from; without it a model stands as a plain box. */
  content?: SetPieceContent;
  /** Device pixels per CSS pixel (default the screen's, at most 2). */
  pixelRatio?: number;
  /** Graphics backend (default 'webgl': a set piece is small and starts fast without a probe). */
  backend?: 'webgl' | 'auto';
  /** Shadow quality (default 'medium'). */
  shadows?: 'off' | 'low' | 'medium' | 'high';
  /**
   * 'still' holds each shot where it starts, cutting between them with no push-in or drift: for a
   * viewer who asks for reduced motion (people still walk and gesture). Default 'full'.
   */
  motion?: 'full' | 'still';
  signal?: AbortSignal;
}

export type SetPieceOutcome = 'completed' | 'skipped' | 'cancelled';

export interface SetPiecePlayback {
  readonly state: 'playing' | 'paused' | SetPieceOutcome;
  /** The beat playing (an index into the plan's beats). */
  readonly beat: number;
  /** Seconds into the beat. */
  readonly time: number;
  /** Settles when the piece ends however it ends; never rejects. */
  readonly finished: Promise<SetPieceOutcome>;
  /** Move on from this beat (held until its least time has passed): a tap, a key. */
  advance(): void;
  /** End the piece now. */
  skip(): void;
  pause(): void;
  resume(): void;
  /** A line lasts this long (a host that speaks it knows how long it takes); undefined restores it. */
  setBeatSeconds(beat: number, seconds: number | undefined): void;
}

export interface SetPieceAnchor {
  /** CSS pixels from the canvas's left and top. */
  x: number;
  y: number;
  /** In front of the camera and inside the canvas. */
  visible: boolean;
}

export interface SetPieceEvents {
  beat: { index: number; beat: PlannedBeat };
  shot: { shot: SetPieceShot };
  cue: { name: string; beat: number };
  frame: { time: number };
  end: { outcome: SetPieceOutcome };
}

export interface SetPiecePlayer {
  readonly features: typeof SET_PIECE_FEATURES;
  /** The cut being played. */
  readonly shots: readonly SetPieceShot[];
  /**
   * Load the set's models, build every body, warm every shader and draw each shot once out of
   * sight, so the first frames do not stall. Resolves when the set is ready; a model that fails
   * to load stands as a plain box. Rejects only when aborted.
   */
  prepare(options?: { signal?: AbortSignal; timeoutMs?: number }): Promise<void>;
  /** Start the piece (preparing first if it has not been). */
  play(options?: { pace?: 'auto' | 'tap' }): SetPiecePlayback;
  /** Where a cast member's head (or chest) is on the canvas now. */
  anchor(id: string, part?: 'head' | 'chest'): SetPieceAnchor | undefined;
  /** Follow the canvas's size (CSS pixels). */
  resize(width: number, height: number): void;
  on<K extends keyof SetPieceEvents>(
    type: K,
    listener: (event: SetPieceEvents[K]) => void,
  ): () => void;
  /**
   * Escape hatch for tests and tools: the renderer, the scene backend and the world. Unstable,
   * like the client's own `backend`.
   */
  readonly debug: { renderer: MolenClient['renderer']; backend: ThreeSceneBackend; world: World };
  dispose(): void;
}

const TICK_RATE = 30;
const TURN_EASE = (t: number): number => t * t * (3 - 2 * t);
const FIGURE_INTENT = FigureIntent;

interface Running {
  act: PlannedAct;
  /** The beat it belongs to. */
  beat: number;
  /** The piece's clock when it started, seconds. */
  start: number;
  /** Turn: the yaw it started from. */
  from?: number;
  /** Gesture: where the hands rested, figure-local, and the target figure-local. */
  rest?: GestureHands;
  target?: V3;
}

const yawOf = (rot: readonly number[] | undefined): number => {
  const y = rot?.[1] ?? 0;
  const w = rot?.[3] ?? 1;
  return 2 * Math.atan2(y, w);
};
const quatOfYaw = (yaw: number): [number, number, number, number] => [
  0,
  Math.sin(yaw / 2),
  0,
  Math.cos(yaw / 2),
];
const shortest = (from: number, to: number): number => {
  let d = (to - from) % (2 * Math.PI);
  if (d > Math.PI) d -= 2 * Math.PI;
  if (d < -Math.PI) d += 2 * Math.PI;
  return d;
};

/**
 * Mount a compiled set piece on a canvas. The canvas shows the opening shot once `prepare`
 * resolves and plays when `play` is called.
 */
export async function mountSetPiece(options: MountSetPieceOptions): Promise<SetPiecePlayer> {
  const { canvas, plan } = options;
  const width = Math.max(1, canvas.clientWidth || canvas.width);
  const height = Math.max(1, canvas.clientHeight || canvas.height);
  const viewer: MolenClient = await createViewer({
    canvas,
    backend: options.backend ?? 'webgl',
    frameLoop: 'manual',
    pauseWhenInactive: false,
    width,
    height,
    pixelRatio:
      options.pixelRatio ??
      Math.min(2, typeof devicePixelRatio === 'number' ? devicePixelRatio : 1),
    antialias: true,
    // Depth precision for the ground's painted surfaces, centimeters apart: with the default 0.1 m
    // near plane an apron 4 mm over the grass lost to it on a GPU. No shot comes within 25 cm of
    // anything, and the set's haze hides all beyond 1.1 km.
    cameraNear: 0.25,
    cameraFar: 4000,
    ...(options.signal !== undefined ? { signal: options.signal } : {}),
  });
  const renderer = viewer.renderer;
  renderer.setShadowQuality(options.shadows ?? 'medium');
  // The set is small: its shadows are drawn from one square around it.
  const middle = (() => {
    const pts: XZ[] = [...plan.cast.map((c) => c.start), ...plan.props.map((p) => p.at)];
    const x = pts.reduce((a, p) => a + p[0], 0) / Math.max(1, pts.length);
    const z = pts.reduce((a, p) => a + p[1], 0) / Math.max(1, pts.length);
    const r = Math.max(18, ...pts.map((p) => Math.hypot(p[0] - x, p[1] - z) + 8));
    return { center: [x, 0, z] as [number, number, number], radius: r };
  })();
  renderer.setShadowFocus(middle);

  // The scene's world, on this thread. Validated first (the figures vocabulary registered), which
  // writes out the schema's defaults: a renderable without its `ref` is drawn as nothing.
  registerFiguresSchema();
  const checked = validate('scene', plan.scene);
  if (!checked.ok) {
    viewer.dispose();
    throw new Error(checked.formatted);
  }
  const world: World = buildDataWorld(checked.value, {
    capabilities: [(w) => void installFigures(w)],
  });
  const mirror = new SceneMirror();
  const interpolation = new InterpolationBuffer(TICK_RATE, { delayTicks: 1 });
  const backend = new ThreeSceneBackend(renderer.worldRoot, undefined, renderer);
  backend.registerKind(figureKind());
  backend.bindMirror(mirror);
  mirror.applyKeyframe(takeKeyframe(world));
  mirror.reconcile(backend);
  interpolation.push(world.tick, mirror.transforms(), 0);

  const listeners = new Map<string, Set<(event: never) => void>>();
  const emit = <K extends keyof SetPieceEvents>(type: K, event: SetPieceEvents[K]): void => {
    for (const fn of listeners.get(type) ?? []) {
      try {
        (fn as (e: SetPieceEvents[K]) => void)(event);
      } catch (error) {
        console.error(`[molen-stage] ${type} listener failed`, error);
      }
    }
  };

  // --- the cut ---
  let aspect = width / height;
  let shots: SetPieceShot[] =
    options.shots ??
    directSetPiece(plan, { ...(options.seed !== undefined ? { seed: options.seed } : {}), aspect });

  // --- the set's own pieces ---
  const models: SetModel[] = [];
  const extras: { dispose(): void }[] = [];
  const setRoot = new THREE.Group();
  setRoot.name = 'set-piece-set';
  for (const board of plan.boards) {
    const built = buildBoard(board);
    setRoot.add(built.object);
    extras.push(built);
  }
  const placeholder = (m: (typeof plan.models)[number]): THREE.Object3D => {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(m.size[0], m.size[1], m.size[2]),
      new THREE.MeshStandardMaterial({
        color: new THREE.Color(m.paint ?? '#8c939b'),
        roughness: 0.6,
      }),
    );
    box.position.y = m.size[1] / 2;
    box.castShadow = true;
    const holder = new THREE.Group();
    holder.add(box);
    holder.position.set(m.at[0], 0, m.at[1]);
    holder.rotation.y = m.yaw;
    extras.push({
      dispose() {
        box.geometry.dispose();
        (box.material as THREE.Material).dispose();
      },
    });
    return holder;
  };

  // --- acting ---
  const cast = new Map(plan.cast.map((c) => [c.id, c]));
  const hidden = new Set(plan.cast.filter((c) => c.offstage).map((c) => c.id));
  const running: Running[] = [];
  /** Hands each figure's gestures hold now, and the way their elbows bend. */
  const ik = new Map<string, GestureHands>();
  const bends = new Map<string, GestureHands>();
  /** Each figure's look, as the plan set it (an entity id, a point, or none), and its nod. */
  const looks = new Map<string, string | V3 | null>();
  const nods = new Map<string, number>();

  const intentOf = (id: string): JsonObject => ({
    ...((world.get(id, FIGURE_INTENT) as JsonObject | undefined) ?? {}),
  });
  const writeIntent = (id: string): void => {
    if (!world.has(id, Transform)) return;
    const next = intentOf(id);
    const look = looks.get(id);
    const nod = nods.get(id) ?? 0;
    // Someone is looked at in the eye: a look at their entity would aim at their feet.
    if (look === undefined || look === null) delete next.lookAt;
    else {
      const p = typeof look === 'string' ? headOf(look) : look;
      next.lookAt = { pos: [p[0], p[1] - nod, p[2]] };
    }
    const hands = ik.get(id);
    if (hands === undefined || Object.keys(hands).length === 0) delete next.ik;
    else next.ik = hands as unknown as JsonObject;
    const bend = bends.get(id);
    if (next.ik === undefined || bend === undefined || Object.keys(bend).length === 0)
      delete next.ikBend;
    else next.ikBend = bend as unknown as JsonObject;
    world.set(id, FIGURE_INTENT, next as never);
  };
  const positionOf = (id: string): XZ => {
    const t = world.get(id, Transform) as { pos?: number[] } | undefined;
    return [t?.pos?.[0] ?? 0, t?.pos?.[2] ?? 0];
  };
  const headOf = (id: string): V3 => {
    const [x, z] = positionOf(id);
    return [x, (cast.get(id)?.height ?? 1.75) * 0.92, z];
  };
  const objectOf = (id: string): THREE.Object3D | undefined => backend.getObject(id);
  /** A world point in a figure's own frame. */
  const toFigure = (id: string, p: V3): V3 => {
    const object = objectOf(id);
    if (object === undefined) return p;
    object.updateWorldMatrix(true, false);
    const v = object.worldToLocal(
      renderer.worldRoot.localToWorld(new THREE.Vector3(p[0], p[1], p[2])),
    );
    return [v.x, v.y, v.z];
  };
  /** Where a figure's hands are now, in its own frame. */
  const handsOf = (id: string): GestureHands => {
    const object = objectOf(id);
    const out: GestureHands = {};
    if (object === undefined) return out;
    object.updateWorldMatrix(true, true);
    for (const name of ['hand.r', 'hand.l'] as const) {
      const bone = object.getObjectByName(name);
      if (bone === undefined) continue;
      const v = object.worldToLocal(bone.getWorldPosition(new THREE.Vector3()));
      out[name] = [v.x, v.y, v.z];
    }
    return out;
  };

  /** Start an act of beat `beat` at the piece's clock `clock`. */
  const startAct = (act: PlannedAct, beat: number, clock: number): void => {
    switch (act.act) {
      case 'show':
        hidden.delete(act.who);
        return;
      case 'look':
        looks.set(act.who, act.target);
        writeIntent(act.who);
        return;
      case 'walk': {
        // A new walk replaces one still going (it was cut short).
        for (let i = running.length - 1; i >= 0; i--) {
          const r = running[i] as Running;
          if (r.act.who === act.who && (r.act.act === 'walk' || r.act.act === 'turn'))
            running.splice(i, 1);
        }
        const steps = Math.max(1, Math.round(act.seconds * TICK_RATE));
        world.set(act.who, Path, {
          points: [[act.to[0], 0, act.to[1]]],
          ticks: steps,
          face: 'travel',
        } as never);
        running.push({ act, beat, start: clock });
        return;
      }
      case 'turn': {
        const t = world.get(act.who, Transform) as { rot?: number[] } | undefined;
        running.push({ act, beat, start: clock, from: yawOf(t?.rot) });
        return;
      }
      case 'gesture': {
        for (let i = running.length - 1; i >= 0; i--) {
          const r = running[i] as Running;
          if (r.act.who === act.who && r.act.act === 'gesture') running.splice(i, 1);
        }
        running.push({
          act,
          beat,
          start: clock,
          rest: handsOf(act.who),
          ...(act.target !== undefined ? { target: toFigure(act.who, act.target) } : {}),
        });
        return;
      }
    }
  };
  /** Bring a running act to its end at once (a beat moved on early). */
  const finishAct = (r: Running): void => {
    const act = r.act;
    if (act.act === 'walk') {
      world.remove(act.who, Path);
      const t = world.get(act.who, Transform) as { pos: number[]; rot?: number[] };
      const yaw = Math.atan2(act.to[0] - act.from[0], act.to[1] - act.from[1]);
      world.set(act.who, Transform, {
        ...t,
        pos: [act.to[0], t.pos[1] ?? 0, act.to[1]],
        rot: quatOfYaw(yaw),
        teleport: true,
      } as never);
      if (act.hide === true) hidden.add(act.who);
    } else if (act.act === 'turn') {
      const t = world.get(act.who, Transform) as { pos: number[]; rot?: number[] };
      world.set(act.who, Transform, { ...t, rot: quatOfYaw(act.yaw) } as never);
    } else if (act.act === 'gesture') {
      ik.delete(act.who);
      bends.delete(act.who);
      nods.delete(act.who);
      writeIntent(act.who);
    }
  };
  /** Looks at people follow them as they move (a walker looked at, a looker walking). */
  const lookedFrom = new Map<string, string>();
  const refreshLooks = (): void => {
    for (const [id, look] of looks) {
      if (typeof look !== 'string') continue;
      const [x, z] = positionOf(look);
      const [ox, oz] = positionOf(id);
      const key = `${x.toFixed(2)},${z.toFixed(2)}|${ox.toFixed(2)},${oz.toFixed(2)}`;
      if (lookedFrom.get(id) === key) continue;
      lookedFrom.set(id, key);
      writeIntent(id);
    }
  };
  /** Step running acts to the piece's clock `t`; drop the ones that are done. */
  const stepActs = (t: number): void => {
    refreshLooks();
    for (let i = running.length - 1; i >= 0; i--) {
      const r = running[i] as Running;
      const act = r.act;
      const local = t - r.start;
      if (act.act === 'walk') {
        if (local >= act.seconds + 0.05 && !world.has(act.who, Path)) {
          if (act.hide === true) hidden.add(act.who);
          running.splice(i, 1);
        }
      } else if (act.act === 'turn') {
        const k = TURN_EASE(Math.min(1, local / Math.max(0.05, act.seconds)));
        const from = r.from ?? 0;
        const tr = world.get(act.who, Transform) as { pos: number[]; rot?: number[] } | undefined;
        if (tr !== undefined)
          world.set(act.who, Transform, {
            ...tr,
            rot: quatOfYaw(from + shortest(from, act.yaw) * k),
          } as never);
        if (local >= act.seconds) running.splice(i, 1);
      } else if (act.act === 'gesture') {
        const h = cast.get(act.who)?.height ?? 1.75;
        const frame = gestureFrame(act.gesture, local, act.seconds, {
          height: h,
          ...(r.rest !== undefined ? { rest: r.rest } : {}),
          ...(r.target !== undefined ? { target: r.target } : {}),
        });
        if (frame.weight <= 0 && local >= act.seconds) {
          ik.delete(act.who);
          bends.delete(act.who);
          nods.delete(act.who);
          writeIntent(act.who);
          running.splice(i, 1);
          continue;
        }
        ik.set(act.who, frame.hands);
        if (frame.bend !== undefined) bends.set(act.who, frame.bend);
        else bends.delete(act.who);
        nods.set(act.who, frame.nod);
        writeIntent(act.who);
      }
    }
  };

  // --- the clock ---
  let accumulator = 0;
  let timeMs = 0;
  const step = (seconds: number): void => {
    accumulator += Math.min(seconds, 0.2) * TICK_RATE;
    const steps = Math.floor(accumulator + 1e-9);
    timeMs += Math.min(seconds, 0.2) * 1000;
    if (steps > 0) {
      accumulator -= steps;
      const base = world.tick;
      for (let n = 0; n < steps; n++) world.step();
      const delta = takeDelta(world, base);
      if (delta) {
        mirror.applyDelta(delta);
        interpolation.pushDelta(delta.tick, mirror.transformChanges(delta), timeMs);
        mirror.reconcile(backend);
        for (const [id, changed] of Object.entries(delta.changed))
          if (changed.renderable) interpolation.activate(id);
      }
    }
    interpolation.sampleActive(timeMs, (id, transform) => backend.setTransform(id, transform));
    const renderTick = interpolation.estimateRenderTick(timeMs) ?? world.tick;
    backend.updateLiveAnimations(renderTick, TICK_RATE, renderer.camera);
    backend.prepareFrame();
  };

  let lastPose: SetPieceCameraPose | undefined;
  const setCamera = (pose: SetPieceCameraPose): void => {
    renderer.setFov(pose.fov);
    renderer.setCamera({ position: pose.position, lookAt: pose.lookAt });
    lastPose = pose;
  };
  const cameraVector = new THREE.Vector3();
  const draw = (time: number): void => {
    for (const id of cast.keys()) {
      const object = objectOf(id);
      if (object !== undefined) object.visible = !hidden.has(id);
    }
    renderer.camera.getWorldPosition(cameraVector);
    for (const m of models) m.frame(cameraVector, time);
    viewer.renderFrame();
    emit('frame', { time });
  };

  // Opening shot until play starts.
  const firstShot = shots[0];
  if (firstShot !== undefined) setCamera(shotPose(firstShot, 0));
  renderer.worldRoot.add(setRoot);

  let prepared: Promise<void> | undefined;
  const prepare = (opts: { signal?: AbortSignal; timeoutMs?: number } = {}): Promise<void> => {
    prepared ??= (async () => {
      const deadline = new Promise<void>((resolve) =>
        setTimeout(resolve, opts.timeoutMs ?? 20_000),
      );
      const work = (async () => {
        await Promise.all(
          plan.models.map(async (m) => {
            let object: THREE.Object3D;
            try {
              if (options.content === undefined) throw new Error('no content');
              const built = await buildModel(m, options.content, opts.signal);
              models.push(built);
              object = built.object;
            } catch (error) {
              if (options.content !== undefined)
                console.warn(`[molen-stage] model ${m.type} stands as a box:`, error);
              object = placeholder(m);
            }
            await renderer.prepareObject(object, opts.signal, setRoot);
            setRoot.add(object);
          }),
        );
        await viewer.ready();
        await backend.whenReady();
        await renderer.prepareObject(renderer.worldRoot, opts.signal);
        // Settle the figures on their marks, then draw each shot once so its view is warm.
        step(0.1);
        for (const s of shots) {
          setCamera(shotPose(s, 0));
          draw(0);
        }
        if (firstShot !== undefined) setCamera(shotPose(firstShot, 0));
        draw(0);
      })();
      await Promise.race([work, deadline]);
      if (opts.signal?.aborted === true)
        throw new DOMException('Set piece preparation aborted', 'AbortError');
    })();
    return prepared;
  };

  let disposed = false;
  let raf = 0;
  let playback: (SetPiecePlayback & { cancel(): void }) | undefined;

  const play = (playOptions: { pace?: 'auto' | 'tap' } = {}): SetPiecePlayback => {
    if (playback !== undefined) return playback;
    const pace = playOptions.pace ?? 'auto';
    let state: SetPiecePlayback['state'] = 'playing';
    let index = -1;
    let beatTime = 0;
    let advanceWanted = false;
    let settle!: (outcome: SetPieceOutcome) => void;
    const finished = new Promise<SetPieceOutcome>((resolve) => {
      settle = resolve;
    });
    const overrides = new Map<number, number>();
    /** Acts waiting for their moment on the piece's clock. */
    let pending: { act: PlannedAct; beat: number; at: number }[] = [];
    let currentShot: SetPieceShot | undefined;
    /** Seconds since the piece started playing (paused time not counted). */
    let clock = 0;

    const beatSeconds = (b: PlannedBeat): number => overrides.get(b.index) ?? b.seconds;
    const end = (outcome: SetPieceOutcome): void => {
      if (state === 'completed' || state === 'skipped' || state === 'cancelled') return;
      state = outcome;
      cancelAnimationFrame(raf);
      emit('end', { outcome });
      settle(outcome);
    };
    const startBeat = (i: number): void => {
      // A beat moved on before its time finishes what it started (nobody is left mid-stride, or
      // walking through the next shot); a beat that does not wait for its acts leaves them going.
      const leaving = plan.beats[index];
      if (leaving !== undefined && beatSeconds(leaving) > 0 && beatTime < beatSeconds(leaving)) {
        for (let k = running.length - 1; k >= 0; k--) {
          const r = running[k] as Running;
          if (r.beat !== index) continue;
          running.splice(k, 1);
          finishAct(r);
        }
        for (const p of pending.filter((p) => p.beat === index)) startAct(p.act, p.beat, clock);
        pending = pending.filter((p) => p.beat !== index);
      }
      index = i;
      beatTime = 0;
      advanceWanted = false;
      const beat = plan.beats[i];
      if (beat === undefined) {
        end('completed');
        return;
      }
      for (const act of beat.acts) {
        if (act.at <= 0) startAct(act, i, clock);
        else pending.push({ act, beat: i, at: clock + act.at });
      }
      emit('beat', { index: i, beat });
      if (beat.cue !== undefined) emit('cue', { name: beat.cue, beat: i });
      // A beat with no time of its own starts its acts and gives way at once.
      if (beatSeconds(beat) <= 0) startBeat(i + 1);
    };
    const shotAt = (beat: number, t: number): { shot: SetPieceShot; u: number } | undefined => {
      const list = shots.filter((s) => s.beat === beat);
      if (list.length === 0) return undefined;
      let current = list[0] as SetPieceShot;
      for (const s of list) if (s.at <= t) current = s;
      const next = list.find((s) => s.at > current.at);
      const b = plan.beats[beat] as PlannedBeat;
      const endAt = next?.at ?? Math.max(current.at + 0.5, b.seconds);
      return { shot: current, u: (t - current.at) / Math.max(0.1, endAt - current.at) };
    };
    let last = performance.now();
    const loop = (now: number): void => {
      if (disposed || state === 'completed' || state === 'skipped' || state === 'cancelled') return;
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      if (state === 'paused') {
        draw(beatTime);
        return;
      }
      beatTime += dt;
      clock += dt;
      const due = pending.filter((p) => p.at <= clock);
      pending = pending.filter((p) => p.at > clock);
      for (const p of due) startAct(p.act, p.beat, clock);
      stepActs(clock);
      step(dt);
      const beat = plan.beats[index];
      if (beat !== undefined) {
        const at = shotAt(index, beatTime);
        if (at !== undefined) {
          if (at.shot !== currentShot) {
            currentShot = at.shot;
            emit('shot', { shot: at.shot });
          }
          // Still: each shot holds its opening framing (reduced motion), so only cuts move the eye.
          setCamera(shotPose(at.shot, options.motion === 'still' ? 0 : at.u));
        }
        const seconds = beatSeconds(beat);
        const waitsForTap = pace === 'tap' && beat.kind === 'line';
        const done = waitsForTap
          ? beatTime >= beat.minSeconds && advanceWanted
          : beatTime >= seconds || (advanceWanted && beatTime >= beat.minSeconds);
        if (done) startBeat(index + 1);
      }
      if (state === 'playing') draw(beatTime);
    };

    const handle: SetPiecePlayback & { cancel(): void } = {
      get state() {
        return state;
      },
      get beat() {
        return index;
      },
      get time() {
        return beatTime;
      },
      finished,
      advance() {
        if (state !== 'playing') return;
        advanceWanted = true;
      },
      skip() {
        end('skipped');
      },
      pause() {
        if (state === 'playing') state = 'paused';
      },
      resume() {
        if (state === 'paused') {
          state = 'playing';
          last = performance.now();
        }
      },
      setBeatSeconds(beat, seconds) {
        if (seconds === undefined) overrides.delete(beat);
        else overrides.set(beat, Math.max(0.3, seconds));
      },
      cancel() {
        end('cancelled');
      },
    };
    playback = handle;
    void prepare().then(
      () => {
        if (disposed || state !== 'playing') return;
        last = performance.now();
        startBeat(0);
        raf = requestAnimationFrame(loop);
      },
      () => end('cancelled'),
    );
    return handle;
  };

  const anchor = (id: string, part: 'head' | 'chest' = 'head'): SetPieceAnchor | undefined => {
    const c = cast.get(id);
    const object = objectOf(id);
    if (c === undefined || object === undefined || hidden.has(id)) return undefined;
    object.updateWorldMatrix(true, true);
    const bone = object.getObjectByName(part === 'head' ? 'head' : 'chest');
    const p = new THREE.Vector3();
    if (bone !== undefined) {
      bone.getWorldPosition(p);
      if (part === 'head') p.y += c.height * 0.12;
    } else {
      object.getWorldPosition(p);
      p.y += c.height * (part === 'head' ? 1.04 : 0.72);
    }
    const local = renderer.worldRoot.worldToLocal(p);
    const s = projectWorldToScreen(renderer, [local.x, local.y, local.z]);
    const [w, h] = renderer.getViewportSize();
    return { x: s.x, y: s.y, visible: s.visible && s.x >= 0 && s.y >= 0 && s.x <= w && s.y <= h };
  };

  const resize = (w: number, h: number): void => {
    if (w <= 0 || h <= 0) return;
    renderer.setSize(w, h);
    const next = w / h;
    // The director shoots portrait and landscape frames differently: a turned screen is re-cut.
    if (options.shots === undefined && next < 1 !== aspect < 1) {
      shots = directSetPiece(plan, {
        ...(options.seed !== undefined ? { seed: options.seed } : {}),
        aspect: next,
      });
    }
    aspect = next;
    if (lastPose !== undefined) setCamera(lastPose);
    if (playback === undefined || playback.state === 'paused') draw(playback?.time ?? 0);
  };

  return {
    features: SET_PIECE_FEATURES,
    debug: { renderer, backend, world },
    get shots() {
      return shots;
    },
    prepare,
    play,
    anchor,
    resize,
    on(type, listener) {
      const set = listeners.get(type) ?? new Set();
      set.add(listener as (event: never) => void);
      listeners.set(type, set);
      return () => set.delete(listener as (event: never) => void);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(raf);
      playback?.cancel();
      for (const m of models) m.dispose();
      for (const e of extras) e.dispose();
      setRoot.removeFromParent();
      backend.dispose();
      viewer.dispose();
      listeners.clear();
    },
  };
}
