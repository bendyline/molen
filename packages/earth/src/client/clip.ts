/**
 * Clips: a span of an Earth view as data, to look at again. A recording (`createEarthRecorder`)
 * is the first kind: the last seconds of play, held in memory. A playback view poses its own
 * passive world from a clip and draws it with the view's own visuals; an exporter steps that view
 * frame by frame and encodes a video.
 *
 * A clip answers for any time `t`, seconds from its start, and does not change: a recorder's
 * snapshot is a frozen copy that later play does not touch. Positions are in the metric frame the
 * clip names (`frame`): a playback view built on the same frame latitude shares them exactly.
 *
 * What a recording holds, and from where:
 * - entities of the recorded world (the player, cars, boats, aircraft, trains, actors, weather),
 *   by reference, from a kernel `WorldTape`;
 * - ambient agents as packed poses (clip-ambient.ts);
 * - per rendered frame: the camera, the figures drawn (the walker, actors), wildlife as drawn,
 *   and the sky and weather clocks.
 *
 * Related: clip-recorder.ts, clip-ambient.ts, packages/kernel/src/tape.ts.
 */

import type { WalkerView } from '@bendyline/molen-ambient/client';
import type { WildlifeAgent } from '@bendyline/molen-ambient/kernel';
import type { JsonObject, World, WorldTapeSlice } from '@bendyline/molen-kernel/world';
import type { EngineEvent } from '@bendyline/molen-schema';
import { type AmbientBlock, applyAmbientBlocks } from './clip-ambient';

/** The format id of an Earth clip. */
export const EARTH_CLIP_FORMAT = 'molen/earth-clip@1';

/** A figure as drawn (a walker, an actor, someone seated): the ambient figure drawer's view. */
export type EarthClipFigure = WalkerView;

/** The metric frame a clip's positions are in. */
export interface EarthClipFrame {
  /** The latitude whose Web Mercator scale made the frame metric. */
  latitude: number;
  /** World meters per projected unit (the cosine of `latitude` for a geospatial package). */
  metersPerUnit: number;
}

/** A camera, as the view was given it. */
export interface EarthClipCamera {
  position: [number, number, number];
  /** An explicit orientation (cockpits, chase views through a loop). */
  rotation?: [number, number, number, number];
  /** Or a point looked at, with world up. */
  lookAt?: [number, number, number];
  /** Vertical field of view, degrees, when it is not the view's default. */
  fov?: number;
}

/** Wildlife as it was drawn: the animals and the wildlife clock. */
export interface EarthClipWildlife {
  agents: readonly WildlifeAgent[];
  /** Seconds on the wildlife clock (its animation time). */
  seconds: number;
}

/** The clocks a frame's sky and weather were drawn at, seconds. */
export interface EarthClipEnvironment {
  /** An astronomical sky's time: UTC seconds since 1970. Absent where the sky has no clock. */
  sky?: number;
  /** Seconds the clouds and precipitation were animated at. */
  weather?: number;
}

/** An event the recorded world emitted, at the clip time of the state that follows it. */
export interface EarthClipEvent {
  time: number;
  event: EngineEvent;
}

/** A span of an Earth view, answerable at any time `t` in seconds from its start. */
export interface EarthClip {
  readonly format: typeof EARTH_CLIP_FORMAT;
  readonly kind: 'recording';
  /** Seconds from the first state to the last. */
  readonly duration: number;
  /** Ticks a second of the recorded world. */
  readonly tickRate: number;
  /**
   * Recorded states a second (30 from a 60 Hz world sampled every second tick). Entities are not
   * interpolated between states, so a video at this rate shows each state once.
   */
  readonly sampleRate: number;
  readonly frame: EarthClipFrame;
  /** Clip times where the camera cut (a view change): playback does not blend across them. */
  readonly cuts: readonly number[];
  /** An estimate of the heap the clip holds, bytes. */
  readonly bytes: number;
  /** The recorded world's tick whose state shows at `t` (animation clocks follow it). */
  tickAt(t: number): number;
  /**
   * Make `world` hold the recorded entities at `t`: every entity the clip knows is spawned,
   * posed or destroyed to match. Entities the clip never saw are left alone. Meant for a passive
   * world that nobody steps.
   */
  apply(t: number, world: World): void;
  /** Entity ids alive at `t` (ambient agents not included). */
  entitiesAt(t: number): string[];
  /** A recorded entity's component at `t` (ambient agents not included). Do not mutate it. */
  get(id: string, component: string, t: number): Readonly<JsonObject> | undefined;
  /** The camera the player saw at `t`, blended between frames except across a cut. */
  camera(t: number): EarthClipCamera | undefined;
  /** The figures drawn at `t` by the view's own figure drawers (the walker, actors). */
  figures(t: number): readonly EarthClipFigure[];
  /** Wildlife as drawn at `t`. */
  wildlife(t: number): EarthClipWildlife | undefined;
  /** The sky and weather clocks at `t`. */
  environment(t: number): EarthClipEnvironment;
  /** Events between `from` (exclusive) and `to` (inclusive). */
  events(from: number, to: number): EarthClipEvent[];
}

/** One rendered frame of a recording, stamped on the world's tick clock. */
export interface RecordedFrame {
  /** Fractional tick of the frame: the world tick it showed, plus time since that tick. */
  at: number;
  camera: EarthClipCamera;
  cut: boolean;
  figures: readonly WalkerView[] | undefined;
  wildlife: EarthClipWildlife | undefined;
  environment: EarthClipEnvironment | undefined;
}

/** What a recorder hands over to make a clip. */
export interface RecordedSpan {
  frame: EarthClipFrame;
  tickRate: number;
  /** World ticks between samples. */
  stride: number;
  /** The first and last tick of the span. */
  first: number;
  last: number;
  tape: WorldTapeSlice;
  ambient: readonly AmbientBlock[];
  /** Frames from the last one at or before `first` to the last at or before `last`. */
  frames: readonly RecordedFrame[];
  ambientBytes: number;
}

const FRAME_BYTES = 200;

/** Where a recorded clip keeps its span, for clip-file.ts to write it out. */
export const RECORDED_SPAN: unique symbol = Symbol('molen.earth.recordedSpan');

/** The span a clip was made from, when it is a recording (clip-file.ts). */
export function recordedSpanOf(clip: EarthClip): RecordedSpan | undefined {
  return (clip as { [RECORDED_SPAN]?: RecordedSpan })[RECORDED_SPAN];
}

/** A clip over a recorder's frozen span. */
export function recordedClip(span: RecordedSpan): EarthClip {
  const { tape, ambient, frames, tickRate, first, last } = span;
  const duration = (last - first) / tickRate;
  const clamp = (t: number): number => Math.max(0, Math.min(duration, Number.isFinite(t) ? t : 0));
  /** Fractional tick at `t`. */
  const at = (t: number): number => first + clamp(t) * tickRate;
  /** The world tick whose state shows at `t` (a hair of slack for float time). */
  const tickAt = (t: number): number => Math.min(last, Math.floor(at(t) + 1e-6));
  const toTime = (tick: number): number => (tick - first) / tickRate;
  const cuts: number[] = [];
  for (const frame of frames) {
    if (frame.cut && frame.at > first && frame.at <= last) cuts.push(toTime(frame.at));
  }
  /** Ambient ids each target world was given, to remove those that leave. */
  const appliedAmbient = new WeakMap<World, Set<string>>();

  /** Index of the last frame at or before fractional tick `tick`, or -1. */
  const frameIndex = (tick: number): number => {
    let lo = 0;
    let hi = frames.length - 1;
    let found = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if ((frames[mid] as RecordedFrame).at <= tick + 1e-9) {
        found = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return found;
  };
  /** The frame before `tick` (or the first) and the one after it, with the blend between. */
  const around = (
    t: number,
  ): { a: RecordedFrame; b: RecordedFrame | undefined; f: number } | undefined => {
    if (frames.length === 0) return undefined;
    const tick = at(t);
    const i = frameIndex(tick);
    if (i < 0) return { a: frames[0] as RecordedFrame, b: undefined, f: 0 };
    const a = frames[i] as RecordedFrame;
    const b = frames[i + 1];
    if (b === undefined || b.at <= a.at) return { a, b: undefined, f: 0 };
    return { a, b, f: Math.max(0, Math.min(1, (tick - a.at) / (b.at - a.at))) };
  };

  let frameBytes = frames.length * FRAME_BYTES;
  for (const frame of frames) frameBytes += (frame.figures?.length ?? 0) * 160;

  const clip: EarthClip = {
    format: EARTH_CLIP_FORMAT,
    kind: 'recording',
    duration,
    tickRate,
    sampleRate: tickRate / Math.max(1, span.stride),
    frame: { ...span.frame },
    cuts: Object.freeze(cuts),
    bytes: tape.bytes + span.ambientBytes + frameBytes,
    tickAt,

    apply(t, world) {
      const tick = tickAt(t);
      tape.applyTo(world, tick);
      let applied = appliedAmbient.get(world);
      if (applied === undefined) {
        applied = new Set();
        appliedAmbient.set(world, applied);
      }
      applyAmbientBlocks(ambient, world, tick, applied);
    },

    entitiesAt(t) {
      return tape.entitiesAt(tickAt(t));
    },

    get(id, component, t) {
      return tape.get(id, component, tickAt(t));
    },

    camera(t) {
      const span = around(t);
      if (span === undefined) return undefined;
      const { a, b, f } = span;
      // Hold across a cut: the frame after it shows a different camera.
      if (b === undefined || b.cut || f === 0) return copyCamera(a.camera);
      if (f === 1) return copyCamera(b.camera);
      return blendCamera(a.camera, b.camera, f);
    },

    figures(t) {
      const span = around(t);
      return span?.a.figures ?? [];
    },

    wildlife(t) {
      return around(t)?.a.wildlife;
    },

    environment(t) {
      const span = around(t);
      if (span === undefined) return {};
      const { a, b, f } = span;
      const out: EarthClipEnvironment = {};
      const sky = blendClock(a.environment?.sky, b?.environment?.sky, f);
      const weather = blendClock(a.environment?.weather, b?.environment?.weather, f);
      if (sky !== undefined) out.sky = sky;
      if (weather !== undefined) out.weather = weather;
      return out;
    },

    events(from, to) {
      return tape
        .events(first + clamp(from) * tickRate, first + clamp(to) * tickRate)
        .map((e) => ({ time: toTime(e.tick), event: e.event }));
    },
  };
  Object.defineProperty(clip, RECORDED_SPAN, { value: span, enumerable: false });
  return clip;
}

function copyCamera(camera: EarthClipCamera): EarthClipCamera {
  return {
    position: [...camera.position],
    ...(camera.rotation !== undefined ? { rotation: [...camera.rotation] } : {}),
    ...(camera.lookAt !== undefined ? { lookAt: [...camera.lookAt] } : {}),
    ...(camera.fov !== undefined ? { fov: camera.fov } : {}),
  } as EarthClipCamera;
}

/** Blend two cameras: positions and look points linearly, orientations along the short arc. */
export function blendCamera(a: EarthClipCamera, b: EarthClipCamera, f: number): EarthClipCamera {
  const out: EarthClipCamera = { position: lerp3(a.position, b.position, f) };
  if (a.rotation !== undefined && b.rotation !== undefined) {
    out.rotation = nlerpQuat(a.rotation, b.rotation, f);
  } else if (a.lookAt !== undefined && b.lookAt !== undefined) {
    out.lookAt = lerp3(a.lookAt, b.lookAt, f);
  } else {
    // One gave a rotation and the other a look point: hold the nearer.
    const near = f < 0.5 ? a : b;
    if (near.rotation !== undefined) out.rotation = [...near.rotation];
    if (near.lookAt !== undefined) out.lookAt = [...near.lookAt];
  }
  if (a.fov !== undefined || b.fov !== undefined) {
    out.fov = (a.fov ?? b.fov ?? 60) + ((b.fov ?? a.fov ?? 60) - (a.fov ?? b.fov ?? 60)) * f;
  }
  return out;
}

function lerp3(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
  f: number,
): [number, number, number] {
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

/** Normalized linear blend of unit quaternions, along the shorter arc. */
export function nlerpQuat(
  a: readonly [number, number, number, number],
  b: readonly [number, number, number, number],
  f: number,
): [number, number, number, number] {
  const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  const s = dot < 0 ? -1 : 1;
  const x = a[0] + (s * b[0] - a[0]) * f;
  const y = a[1] + (s * b[1] - a[1]) * f;
  const z = a[2] + (s * b[2] - a[2]) * f;
  const w = a[3] + (s * b[3] - a[3]) * f;
  const n = Math.hypot(x, y, z, w) || 1;
  return [x / n, y / n, z / n, w / n];
}

function blendClock(a: number | undefined, b: number | undefined, f: number): number | undefined {
  if (a === undefined) return b;
  if (b === undefined) return a;
  return a + (b - a) * f;
}
