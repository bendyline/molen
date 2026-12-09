// What every night-lit material reads, shared by all of them: how dark it is, the local hour, a
// clock for lights that move, and how full each kind of building is at this hour. One object per
// renderer (`Renderer.night`); writing it once a frame updates every program, as the lamp field's
// uniforms do. Materials take the uniforms themselves (GLSL: `Object.assign(shader.uniforms,
// night)`; TSL: `uniform(night.molenNight.value)`), so a change of hour rebuilds nothing.

import * as THREE from 'three';

/**
 * Who is behind a window, for how many are lit by the hour: homes fill in the evening and empty
 * after midnight, offices empty after work, shops close, hotels and nightlife stay up late, and
 * lamps (`always`) never go out. Index order is the shader's: append, never reorder.
 */
export const NIGHT_SCHEDULE_CLASSES: readonly ['home', 'work', 'shop', 'late', 'always'] = [
  'home',
  'work',
  'shop',
  'late',
  'always',
] as const;

export type NightScheduleClass = (typeof NIGHT_SCHEDULE_CLASSES)[number];

/** The most schedule classes the uniforms carry. */
export const NIGHT_SCHEDULE_SLOTS = 8;

/**
 * Share of a class's windows lit at each local solar hour (0-23), relative to its occupancy
 * (night windows light 55% of panes at 1). Values between hours are interpolated. These are
 * judgments, not measurements: homes peak at 20:00 and fall to under half by midnight; offices
 * are full until five and a fifth lit after ten.
 */
export const NIGHT_SCHEDULES: Readonly<Record<NightScheduleClass, readonly number[]>> = {
  //      0     1     2     3     4     5     6     7     8     9    10    11
  //     12    13    14    15    16    17    18    19    20    21    22    23
  home: [
    0.45, 0.32, 0.22, 0.17, 0.15, 0.2, 0.4, 0.5, 0.35, 0.25, 0.25, 0.25, 0.25, 0.25, 0.25, 0.3,
    0.45, 0.65, 0.8, 0.92, 1, 0.97, 0.85, 0.65,
  ],
  work: [
    0.15, 0.13, 0.12, 0.12, 0.12, 0.15, 0.3, 0.6, 0.9, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.85, 0.6, 0.45,
    0.32, 0.22, 0.18,
  ],
  shop: [
    0.08, 0.06, 0.05, 0.05, 0.05, 0.08, 0.3, 0.6, 0.9, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0.9, 0.7, 0.5,
    0.3, 0.15,
  ],
  late: [
    0.9, 0.8, 0.7, 0.6, 0.5, 0.5, 0.6, 0.7, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.85, 0.9, 1, 1,
    1, 1, 1, 0.95,
  ],
  always: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
};

/** The night uniforms, by name; see the module comment. */
export interface NightUniforms {
  /**
   * x: night factor 0-1; y: local solar hour 0-24; z: seconds (0 when frozen); w: half the
   * drawing buffer's height in pixels (how many pixels a unit of the view's tangent spans).
   */
  molenNight: { value: THREE.Vector4 };
  /**
   * Each schedule class's share for the hour, in `NIGHT_SCHEDULE_CLASSES` order
   * (`NIGHT_SCHEDULE_SLOTS` floats; GLSL `uniform float molenNightShare[8]`).
   */
  molenNightShare: { value: number[] };
}

/** One frame's night: how dark, the local solar hour (default 21:00) and a clock in seconds. */
export interface NightState {
  factor: number;
  hour?: number;
  seconds?: number;
  /** Half the drawing buffer's height, pixels; `Renderer.setNight` fills it in. */
  halfHeight?: number;
}

/** A fresh set of night uniforms at day, 21:00. */
export function createNightUniforms(): NightUniforms {
  const uniforms: NightUniforms = {
    molenNight: { value: new THREE.Vector4(0, 21, 0, 450) },
    molenNightShare: { value: new Array<number>(NIGHT_SCHEDULE_SLOTS).fill(1) },
  };
  writeNightUniforms(uniforms, { factor: 0 });
  return uniforms;
}

/** A class's share at `hour` (wrapping, interpolated between whole hours). */
export function nightScheduleAt(kind: NightScheduleClass, hour: number): number {
  const table = NIGHT_SCHEDULES[kind];
  const h = ((hour % 24) + 24) % 24;
  const i = Math.floor(h);
  const a = table[i] as number;
  const b = table[(i + 1) % 24] as number;
  return a + (b - a) * (h - i);
}

/** The index a class has in the shader's schedule. */
export function nightScheduleIndex(kind: NightScheduleClass): number {
  return NIGHT_SCHEDULE_CLASSES.indexOf(kind);
}

/** Write one frame's night; values are clamped and kept finite. */
export function writeNightUniforms(uniforms: NightUniforms, state: NightState): void {
  if (!Number.isFinite(state.factor)) throw new Error('Night factor must be finite');
  const hour = state.hour ?? 21;
  if (!Number.isFinite(hour)) throw new Error('Night hour must be finite');
  const seconds = state.seconds ?? 0;
  const night = uniforms.molenNight.value;
  night.x = Math.max(0, Math.min(1, state.factor));
  night.y = ((hour % 24) + 24) % 24;
  // Kept small so float32 shaders keep their precision: lights cycle in far less than this.
  night.z = Number.isFinite(seconds) ? ((seconds % 4096) + 4096) % 4096 : 0;
  if (state.halfHeight !== undefined && state.halfHeight > 0) night.w = state.halfHeight;
  const shares = uniforms.molenNightShare.value;
  for (let i = 0; i < NIGHT_SCHEDULE_SLOTS; i++) {
    const kind = NIGHT_SCHEDULE_CLASSES[i];
    shares[i] = kind === undefined ? 1 : nightScheduleAt(kind, night.y);
  }
}
