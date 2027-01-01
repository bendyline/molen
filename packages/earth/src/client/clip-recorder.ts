/**
 * The Earth recorder: the last seconds of an Earth view, kept in memory while it plays, from
 * which `snapshot` makes a clip (see clip.ts) for a replay camera or a video.
 *
 * A host attaches it to the world its vehicles, aircraft and ambient life share, and calls
 * `frame` once a rendered frame with what the world does not hold: the camera, the figures drawn,
 * wildlife and the sky and weather clocks. Entities are captured from inside the world's step, at
 * the end of it (a `late` system that runs last), every `tickStride` ticks: 30 samples a second
 * from the Earth's 60 Hz world, so frame `k` of a 30 fps video is exactly sample `k`. Code that
 * writes the world after its step (actors, the walker's figure) lands in the next sample.
 *
 * The record costs little during play: entities by reference (a kernel `WorldTape` keeps a
 * component only when the world installed a new object for it), ambient agents as packed poses.
 * The window shortens to stay under `maxBytes`. Recording never throws into the world's step: a
 * failure stops the recording and is reported once.
 *
 * Re-anchoring the view builds a new world in a new frame, so attaching a different world starts
 * the recording again: a clip never spans two frames. What was held is kept as `last` (a frozen
 * clip) until the new recording is as long, and `restarts` counts the restarts.
 *
 * A paused view steps no world and draws no frame, so it records nothing: pausing the recorder
 * as well is only needed while the view keeps running.
 *
 * A host that knows when something worth keeping starts (a scripted flight, a take for a video)
 * marks it: `mark()` starts a span that the window never trims, however long it runs, and
 * `span.snapshot()` freezes it from the mark. The byte cap still holds: a span that would pass it
 * is cut (`whole` false, `lost: 'bytes'`) rather than letting the page run out of memory, so a
 * host asks for a larger `maxBytes` for long takes. A restart, a detach or a failure ends a span
 * the same way. Spans cost nothing until the window would have trimmed them.
 *
 * Scenes (a turning Ferris wheel) and cableways are kept as the moment each was drawn at, with a
 * state of the scene every few seconds (`DioramaInstance.moment`), counted in `bytes`.
 *
 * Related: clip.ts (the clip), clip-ambient.ts (the ambient lane), packages/kernel/src/tape.ts.
 */

import { AmbientAgent } from '@bendyline/molen-ambient/kernel';
import {
  createWorldTape,
  type System,
  type World,
  type WorldTape,
} from '@bendyline/molen-kernel/world';
import type { Keyframe } from '@bendyline/molen-schema';
import {
  type EarthClip,
  type EarthClipCableway,
  type EarthClipCamera,
  type EarthClipEnvironment,
  type EarthClipFigure,
  type EarthClipFrame,
  type EarthClipScene,
  type EarthClipWildlife,
  type RecordedFrame,
  recordedClip,
  sceneStateBytes,
} from './clip';
import { AmbientTape, ambientBlockBytes } from './clip-ambient';

/** `createEarthRecorder` options. */
export interface EarthRecorderOptions {
  /** Seconds kept (default 30, between 1 and {@link EARTH_RECORDER_MAX_SECONDS}). */
  seconds?: number;
  /** The most heap the recording may hold; the window shortens to stay under it (96 MiB). */
  maxBytes?: number;
  /** World ticks between samples (default 2: 30 a second from a 60 Hz world). */
  tickStride?: number;
  /** Told once if recording fails; it stops until the next `attach`. */
  onError?: (error: unknown) => void;
}

/** What a rendered frame showed besides the world's entities. */
export interface EarthRecorderFrame {
  /** Seconds since the previous frame (the host's frame time step). */
  dt: number;
  camera: EarthClipCamera;
  /** The camera jumped this frame (a change of view): playback does not blend across it. */
  cut?: boolean;
  /** Figures drawn this frame by the view's own figure drawers (the walker, actors). */
  figures?: readonly EarthClipFigure[];
  /** Wildlife as drawn this frame. */
  wildlife?: EarthClipWildlife;
  /** The sky and weather clocks this frame was drawn at. */
  environment?: EarthClipEnvironment;
  /** The scenes drawn this frame. */
  scenes?: readonly EarthClipScene[];
  /** The cableways standing this frame. */
  cableways?: readonly EarthClipCableway[];
}

/** The last seconds of an Earth view. */
export interface EarthRecorder {
  /**
   * Record `world`, whose positions are in `frame`. Attaching another world (a re-anchor) drops
   * what was recorded; attaching the same one again does nothing.
   */
  attach(world: World, frame: EarthClipFrame): void;
  /** Stop recording and drop what was recorded. */
  detach(): void;
  /** Once a rendered frame, after the camera is set. Ignored while detached or paused. */
  frame(sample: EarthRecorderFrame): void;
  /** Hold recording (while a playback dialog is open, say); what was recorded is kept. */
  setPaused(paused: boolean): void;
  readonly paused: boolean;
  /** Whether a world is attached and recording has not failed. */
  readonly recording: boolean;
  /** Seconds held now. */
  readonly seconds: number;
  /**
   * How many times recording started again on another world (a re-anchor). Hosts compare it to
   * know that what was held before is now `last`.
   */
  readonly restarts: number;
  /**
   * What was recorded before the last restart, frozen as a clip: the end of play in the previous
   * frame, so a replay opened just after a re-anchor still has something to show. It is dropped
   * once the new recording is as long, and by `detach`.
   */
  readonly last: EarthClip | undefined;
  /** An estimate of the heap held now, bytes. */
  readonly bytes: number;
  /** The window asked for, seconds. */
  readonly window: number;
  /** Change the window (1 to {@link EARTH_RECORDER_MAX_SECONDS}); a shorter one trims at once. */
  setWindow(seconds: number): void;
  /**
   * Freeze the last `seconds` (default everything held) into a clip, or undefined with less than
   * two samples. The clip does not change as recording goes on.
   */
  snapshot(options?: { seconds?: number }): EarthClip | undefined;
  /**
   * Start a span here: nothing from now on is trimmed by the window until the span is released
   * (the byte cap still applies; see the file comment). Several spans may run at once.
   */
  mark(): EarthRecorderSpan;
  dispose(): void;
}

/** Why a span stopped being whole. */
export type EarthRecorderSpanLoss = 'bytes' | 'restart' | 'detached' | 'failed';

/** A marked span of a recording: see {@link EarthRecorder.mark}. */
export interface EarthRecorderSpan {
  /** Seconds recorded since the mark (0 once it is no longer whole). */
  readonly seconds: number;
  /** Whether everything since the mark is still held. */
  readonly whole: boolean;
  /** Why it is not whole, once it is not. */
  readonly lost: EarthRecorderSpanLoss | undefined;
  /**
   * Freeze everything since the mark into a clip (undefined with less than two samples, or once
   * the span is not whole). The clip does not change as recording goes on.
   */
  snapshot(): EarthClip | undefined;
  /** Let the window trim it again. A released span freezes nothing more. */
  release(): void;
}

interface SpanState {
  /** The tick it starts at. */
  tick: number;
  lost: EarthRecorderSpanLoss | undefined;
  released: boolean;
}

/** The longest window a recorder keeps (a marked span may run longer). */
export const EARTH_RECORDER_MAX_SECONDS = 300;
const DEFAULT_SECONDS = 30;
const MAX_SECONDS = EARTH_RECORDER_MAX_SECONDS;
const DEFAULT_MAX_BYTES = 96 * 1024 * 1024;
/**
 * The byte cap a view in the low-memory profile records under unless told otherwise (about half a
 * minute over a city): a phone's page has no room for a recorder's desktop share.
 */
export const EARTH_LOW_MEMORY_RECORDING_BYTES: number = 24 * 1024 * 1024;
const SYSTEM = 'earth-recorder';
/** A frame entry and its camera arrays. */
const FRAME_BYTES = 200;

/** Start a recorder. Nothing is recorded until `attach`. */
export function createEarthRecorder(options: EarthRecorderOptions = {}): EarthRecorder {
  const stride = Math.max(1, Math.round(options.tickStride ?? 2));
  const maxBytes = Math.max(1024 * 1024, options.maxBytes ?? DEFAULT_MAX_BYTES);
  let window = clampWindow(options.seconds ?? DEFAULT_SECONDS);
  let world: World | undefined;
  let frameOfReference: EarthClipFrame | undefined;
  let tape: WorldTape | undefined;
  const ambient = new AmbientTape();
  let frames: RecordedFrame[] = [];
  let frameHead = 0;
  /** The scenes' kept states the frames refer to, and the last frame that does. */
  const sceneStates = new Map<Keyframe, { until: number; bytes: number }>();
  let sceneBytes = 0;
  let lastAt: number | undefined;
  let paused = false;
  let failed = false;
  let restarts = 0;
  let previous: EarthClip | undefined;
  /** Spans marked and still whole. */
  const spans = new Set<SpanState>();

  const loseSpans = (reason: EarthRecorderSpanLoss): void => {
    for (const span of spans) span.lost = reason;
    spans.clear();
  };
  /** The tick the earliest whole span starts at. */
  const markedFrom = (): number | undefined => {
    let from: number | undefined;
    for (const span of spans) if (from === undefined || span.tick < from) from = span.tick;
    return from;
  };

  const fail = (error: unknown): void => {
    if (failed) return;
    failed = true;
    loseSpans('failed');
    try {
      options.onError?.(error);
    } catch {
      // A reporting hook that throws must not fault the world either.
    }
  };

  const frameCount = (): number => frames.length - frameHead;
  const heldBytes = (): number =>
    (tape?.bytes ?? 0) + ambient.bytes + frameCount() * FRAME_BYTES + sceneBytes;

  /** Keep the window, and the byte cap by shortening it. */
  const trim = (): void => {
    if (tape === undefined || world === undefined) return;
    const first = tape.first;
    const last = tape.last;
    if (first === undefined || last === undefined) return;
    const span = window * world.tickRate;
    let keep = first;
    // A second of slack, so trimming is not a per-sample cost.
    if (last - first > span + world.tickRate) keep = last - span;
    // A marked span is never trimmed by the window.
    const marked = markedFrom();
    if (marked !== undefined) keep = Math.min(keep, marked);
    if (keep > first) cut(keep);
    // Over the cap: drop the oldest quarter at a time, down to two seconds. What is before a span
    // goes first; a span that still does not fit is cut and stops being whole.
    const floor = last - 2 * world.tickRate;
    for (let guard = 0; guard < 12 && heldBytes() > maxBytes; guard++) {
      const from = tape.first ?? last;
      let limit = floor;
      const spanFrom = markedFrom();
      if (spanFrom !== undefined) {
        if (from >= spanFrom) {
          loseSpans('bytes');
          continue;
        }
        limit = Math.min(floor, spanFrom);
      }
      if (from >= limit) break;
      cut(Math.min(limit, from + Math.ceil((last - from) / 4)));
    }
  };
  const cut = (tick: number): void => {
    if (tape === undefined) return;
    tape.trim(tick);
    ambient.trim(tick);
    // Keep the frame in force at `tick`, for blending into the first sample.
    while (frameHead + 1 < frames.length && (frames[frameHead + 1] as RecordedFrame).at <= tick) {
      frameHead++;
    }
    if (frameHead > 256 && frameHead * 2 > frames.length) {
      frames = frames.slice(frameHead);
      frameHead = 0;
    }
    const from = (frames[frameHead] as RecordedFrame | undefined)?.at ?? tick;
    for (const [state, { until, bytes }] of sceneStates) {
      if (until >= from) continue;
      sceneStates.delete(state);
      sceneBytes -= bytes;
    }
  };

  const system: System = (w, ctx) => {
    if (paused || failed || tape === undefined) return;
    const tick = ctx.tick + 1;
    if (tick % stride !== 0) return;
    try {
      tape.capture(tick);
      ambient.capture(w, tick);
      trim();
      // The previous frame's clip goes once this one is as long (or holds the whole window).
      if (previous !== undefined) {
        const held = recorder.seconds;
        if (held >= previous.duration || held >= window) previous = undefined;
      }
    } catch (error) {
      fail(error);
    }
  };

  const reset = (): void => {
    tape?.dispose();
    tape = undefined;
    ambient.clear();
    frames = [];
    frameHead = 0;
    sceneStates.clear();
    sceneBytes = 0;
    lastAt = undefined;
  };

  const recorder: EarthRecorder = {
    attach(next, frame) {
      if (next === world && !failed) return;
      // A re-anchor: what was held becomes `last`, and recording starts again in the new frame.
      const before = world !== undefined && !failed ? recorder.snapshot() : undefined;
      const restarted = world !== undefined;
      loseSpans('restart');
      recorder.detach();
      if (restarted) restarts++;
      previous = before;
      world = next;
      frameOfReference = { ...frame };
      failed = false;
      tape = createWorldTape(next, { skipEntity: (id, w) => w.has(id, AmbientAgent) });
      next.addSystem(system, { phase: 'late', name: SYSTEM, priority: Number.MAX_SAFE_INTEGER });
    },

    detach() {
      loseSpans('detached');
      if (world !== undefined) world.removeSystem(SYSTEM);
      world = undefined;
      frameOfReference = undefined;
      previous = undefined;
      reset();
    },

    frame(sample) {
      if (world === undefined || tape === undefined || paused || failed) return;
      try {
        const tick = world.tick;
        const dt = Number.isFinite(sample.dt) ? Math.max(0, sample.dt) : 0;
        // The frame's own clock, held within the tick it showed: frames between ticks (a fast
        // display) keep their order, and a stalled frame never runs ahead of the world.
        const at =
          lastAt === undefined
            ? tick
            : Math.min(tick + 0.999, Math.max(tick, lastAt + dt * world.tickRate));
        if (lastAt !== undefined && at <= lastAt) return;
        lastAt = at;
        frames.push({
          at,
          camera: {
            position: [...sample.camera.position],
            ...(sample.camera.rotation !== undefined
              ? { rotation: [...sample.camera.rotation] }
              : {}),
            ...(sample.camera.lookAt !== undefined ? { lookAt: [...sample.camera.lookAt] } : {}),
            ...(sample.camera.fov !== undefined ? { fov: sample.camera.fov } : {}),
          } as EarthClipCamera,
          cut: sample.cut === true,
          figures: sample.figures,
          wildlife: sample.wildlife,
          environment: sample.environment === undefined ? undefined : { ...sample.environment },
          ...(sample.scenes !== undefined && sample.scenes.length > 0
            ? { scenes: sample.scenes }
            : {}),
          ...(sample.cableways !== undefined && sample.cableways.length > 0
            ? { cableways: sample.cableways }
            : {}),
        });
        for (const { moment } of sample.scenes ?? []) {
          if (moment.from === undefined) continue;
          const known = sceneStates.get(moment.from);
          if (known !== undefined) known.until = at;
          else {
            const bytes = sceneStateBytes(moment.from);
            sceneStates.set(moment.from, { until: at, bytes });
            sceneBytes += bytes;
          }
        }
      } catch (error) {
        fail(error);
      }
    },

    setPaused(next) {
      if (next === paused) return;
      paused = next;
      // Resuming continues the timeline: blend nothing across the gap.
      if (!paused) lastAt = undefined;
    },
    get paused() {
      return paused;
    },
    get recording() {
      return world !== undefined && !failed;
    },
    get seconds() {
      if (world === undefined || tape?.first === undefined || tape.last === undefined) return 0;
      return (tape.last - tape.first) / world.tickRate;
    },
    get restarts() {
      return restarts;
    },
    get last() {
      return previous;
    },
    get bytes() {
      return heldBytes() + (previous?.bytes ?? 0);
    },
    get window() {
      return window;
    },
    setWindow(seconds) {
      window = clampWindow(seconds);
      trim();
    },

    snapshot(snapshotOptions = {}) {
      if (world === undefined || tape === undefined) return undefined;
      const first = tape.first;
      const last = tape.last;
      if (first === undefined || last === undefined || last <= first) return undefined;
      const wanted = snapshotOptions.seconds;
      let from = first;
      if (wanted !== undefined && Number.isFinite(wanted) && wanted > 0) {
        from = Math.max(first, last - Math.round(wanted * world.tickRate));
      }
      return freeze(from);
    },

    mark() {
      const state: SpanState = {
        tick: tape?.last ?? world?.tick ?? 0,
        lost: world === undefined || failed ? 'detached' : undefined,
        released: false,
      };
      if (state.lost === undefined) spans.add(state);
      const span: EarthRecorderSpan = {
        get seconds() {
          if (state.lost !== undefined || world === undefined || tape?.last === undefined) return 0;
          return Math.max(0, (tape.last - state.tick) / world.tickRate);
        },
        get whole() {
          return state.lost === undefined;
        },
        get lost() {
          return state.lost;
        },
        snapshot() {
          if (state.lost !== undefined || state.released) return undefined;
          return freeze(Math.max(state.tick, tape?.first ?? state.tick));
        },
        release() {
          state.released = true;
          spans.delete(state);
        },
      };
      return span;
    },

    dispose() {
      recorder.detach();
    },
  };

  /** Freeze from `from` (a tick) to the last sample into a clip. */
  function freeze(from: number): EarthClip | undefined {
    if (world === undefined || tape === undefined || frameOfReference === undefined) {
      return undefined;
    }
    const last = tape.last;
    if (last === undefined) return undefined;
    // Start on a sample, so the first frame shows a captured state.
    const start = Math.ceil(from / stride) * stride;
    if (start >= last) return undefined;
    const blocks = ambient.slice(start, last);
    let ambientBytes = 0;
    for (const block of blocks) ambientBytes += ambientBlockBytes(block);
    const spanFrames: RecordedFrame[] = [];
    for (let i = frameHead; i < frames.length; i++) {
      const frame = frames[i] as RecordedFrame;
      const next = frames[i + 1];
      // From the last frame at or before `start`, to the last at or before `last`.
      if (next !== undefined && next.at <= start) continue;
      if (frame.at > last) break;
      spanFrames.push(frame);
    }
    return recordedClip({
      frame: frameOfReference,
      tickRate: world.tickRate,
      stride,
      first: start,
      last,
      tape: tape.slice(start, last),
      ambient: blocks,
      frames: spanFrames,
      ambientBytes,
    });
  }

  return recorder;
}

function clampWindow(seconds: number): number {
  if (!Number.isFinite(seconds)) return DEFAULT_SECONDS;
  return Math.max(1, Math.min(MAX_SECONDS, seconds));
}
