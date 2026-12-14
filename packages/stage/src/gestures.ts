// Gestures as curves: for a gesture `t` seconds in, where each hand goes (an IK goal in the
// figure's own frame: +x to its left, +y up, +z ahead, meters from its feet) and how far its gaze
// dips (a nod). Pure, so the set-piece player and its tests read the same motion. A hand eases out
// from where it rested and back to it, so taking the arm over and handing it back never jumps.

import type { V3 } from './framing';
import type { SetPieceGesture } from './set-piece';

export interface GestureHands {
  'hand.r'?: V3;
  'hand.l'?: V3;
}

/** What a gesture does at one moment. */
export interface GestureFrame {
  /** IK goals, figure-local; a hand that is not named is left to the body's own pose. */
  hands: GestureHands;
  /**
   * The way a hand's elbow bends, figure-local (a figure's `ikBend`), where it is not the arm's
   * own (back): a wave's elbow goes down and out, or the forearm points at whoever is waved to.
   */
  bend?: GestureHands;
  /** How far the gaze dips below its target, meters (a nod). */
  nod: number;
  /** 0 before and after, 1 while the gesture is held: how much of it is showing. */
  weight: number;
}

export interface GestureOptions {
  /** The figure's standing height, meters (default 1.75): reaches scale with it. */
  height?: number;
  /** Where each hand rests, figure-local (default an adult's arms at their sides). */
  rest?: GestureHands;
  /** What the gesture is toward (a point, figure-local): point, present and beckon turn to it. */
  target?: V3;
}

const ADULT = 1.75;
const smooth = (x: number): number => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};
const lerp3 = (a: V3, b: V3, k: number): V3 => [
  a[0] + (b[0] - a[0]) * k,
  a[1] + (b[1] - a[1]) * k,
  a[2] + (b[2] - a[2]) * k,
];

/** An adult's hands hanging at rest, figure-local (scaled by height). */
export function restingHands(height: number = ADULT): Required<GestureHands> {
  const s = height / ADULT;
  return { 'hand.r': [-0.2 * s, 0.82 * s, 0.04 * s], 'hand.l': [0.2 * s, 0.82 * s, 0.04 * s] };
}

/** How the gesture comes in and goes out over `seconds`. */
function envelope(t: number, seconds: number, rise = 0.35, fall = 0.4): number {
  if (t <= 0 || t >= seconds) return 0;
  const r = Math.min(rise, seconds / 3);
  const f = Math.min(fall, seconds / 3);
  return Math.min(smooth(t / r), smooth((seconds - t) / f));
}

/** The direction to a target in the figure's frame, flattened to the ground and turned at most `max` radians off ahead. */
function toward(target: V3 | undefined, max: number): { x: number; z: number } {
  if (target === undefined) return { x: 0, z: 1 };
  const yaw = Math.max(-max, Math.min(max, Math.atan2(target[0], target[2])));
  return { x: Math.sin(yaw), z: Math.cos(yaw) };
}

/**
 * A gesture `t` seconds after it started, if it lasts `seconds`. Outside 0..seconds it has no
 * weight and names no hands: the host takes its goals away and the body's own arms come back.
 */
export function gestureFrame(
  gesture: SetPieceGesture,
  t: number,
  seconds: number,
  options: GestureOptions = {},
): GestureFrame {
  const height = options.height ?? ADULT;
  const s = height / ADULT;
  const rest = { ...restingHands(height), ...(options.rest ?? {}) };
  const w = envelope(t, seconds);
  if (w <= 0) return { hands: {}, nod: 0, weight: 0 };
  const sc = (v: V3): V3 => [v[0] * s, v[1] * s, v[2] * s];
  const right = rest['hand.r'];
  const left = rest['hand.l'];
  switch (gesture) {
    case 'wave': {
      // The right hand up and out beside the head, the elbow out to the side at shoulder height
      // and the forearm upright, swinging side to side. The elbow must bend down and out: with
      // the arm's own bend (back) it rose over the shoulder and the forearm pointed ahead at
      // whoever was waved to, a straight-armed salute in profile.
      const swing = Math.sin(t * 2 * Math.PI * 2.1) * 0.07 * smooth((t - 0.25) / 0.2);
      const up = sc([-0.5 + swing, 1.7, 0.08]);
      return {
        hands: { 'hand.r': lerp3(right, up, w) },
        bend: { 'hand.r': [-0.55, -0.83, 0.05] },
        nod: 0,
        weight: w,
      };
    }
    case 'point': {
      // The right arm out toward the target, at shoulder height, as far round as out to the side:
      // turned no further than 63 degrees, a point at a car beside the speaker went at the
      // person they were talking to.
      const d = toward(options.target, 1.55);
      const reach = 0.6;
      const shoulder: V3 = [-0.18, 1.42, 0.02];
      const goal = sc([
        shoulder[0] + d.x * reach - 0.04,
        shoulder[1] - 0.04,
        shoulder[2] + d.z * reach,
      ]);
      return { hands: { 'hand.r': lerp3(right, goal, w) }, nod: 0, weight: w };
    }
    case 'present': {
      // An open hand out low toward the target: "this is...".
      const d = toward(options.target, 1.3);
      const goal = sc([-0.2 + d.x * 0.36, 1.02, 0.08 + d.z * 0.3]);
      return { hands: { 'hand.r': lerp3(right, goal, w) }, nod: 0, weight: w };
    }
    case 'beckon': {
      // The right hand forward, drawing back toward the body twice.
      const curl = (0.5 - 0.5 * Math.cos(t * 2 * Math.PI * 1.6)) * 0.12;
      const goal = sc([-0.16, 1.16 + curl * 0.3, 0.4 - curl]);
      return { hands: { 'hand.r': lerp3(right, goal, w) }, nod: 0, weight: w };
    }
    case 'shrug': {
      // Both hands out and up a little, palms open.
      const lift = 0.04 * Math.sin(Math.min(1, t / Math.max(0.1, seconds)) * Math.PI);
      return {
        hands: {
          'hand.r': lerp3(right, sc([-0.32, 1.0 + lift, 0.2]), w),
          'hand.l': lerp3(left, sc([0.32, 1.0 + lift, 0.2]), w),
        },
        // Elbows out to the sides, not straight back.
        bend: { 'hand.r': [-0.7, -0.4, -0.5], 'hand.l': [0.7, -0.4, -0.5] },
        nod: 0,
        weight: w,
      };
    }
    case 'talk': {
      // The hands at the waist, turning over slowly as one talks.
      const a = Math.sin(t * 2 * Math.PI * 0.55);
      const b = Math.sin(t * 2 * Math.PI * 0.55 + 1.9);
      return {
        hands: {
          'hand.r': lerp3(right, sc([-0.19 + 0.03 * a, 1.0 + 0.05 * a, 0.27 + 0.03 * b]), w * 0.85),
          'hand.l': lerp3(left, sc([0.19 - 0.03 * b, 0.98 + 0.05 * b, 0.25 + 0.03 * a]), w * 0.7),
        },
        nod: 0,
        weight: w,
      };
    }
    case 'nod': {
      // The gaze dips and comes back up, twice.
      const dip = Math.max(
        0,
        Math.sin((Math.min(t, seconds) / seconds) * 2 * Math.PI * 2 - Math.PI / 2) * 0.5 + 0.5,
      );
      return { hands: {}, nod: 0.3 * s * dip * w, weight: w };
    }
  }
}
