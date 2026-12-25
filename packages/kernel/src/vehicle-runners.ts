/**
 * What somebody riding on runners does beyond steering them: works the poles (`dig`), swings round
 * one planted beside them (`pivot`), throws the skis or board across the way to scrub speed
 * (`skid`), and backs up. The forces are applied by `stepVehicle`; this module holds their sizes
 * and where the hands carry the poles meanwhile. Pure functions of the state, no host.
 */
import { dmath as m } from './dmath';

/** Share of extra side grip of an edge set hard, with the weight on a pole planted inside the turn. */
export const PIVOT_BITE = 0.6;
/** Radians further over than `cycle.maxLean` the rider goes for it. */
export const PIVOT_LEAN = 0.2;
/** How much tighter than the sidecut's arc the runners are swung round, as a share of its curve. */
export const PIVOT_CURVE = 1.5;
/** Radians a second a rider steps round on the spot, and the speed in m/s by which they glide. */
export const PIVOT_STEP = 1.3;
export const PIVOT_STEP_SPEED = 2.5;
/** Share of `brakeDeceleration` that runners thrown right across the way take off. */
export const SKID_BRAKE = 0.85;
/** Share of a slope's pull they hold on top of that: the steeper it is, the deeper the edges dig. */
export const SKID_EDGE = 0.25;
/** The slowest a rider throws them across at, m/s: standing still there is nothing to scrub. */
export const SKID_FROM = 1;
/** Radians the runners are turned across the way at `VehicleStateData.across` 1. */
export const RUNNER_ACROSS_ANGLE = 1.2;
/** Seconds one double push of the poles takes, reach to recovery. */
export const STROKE_SECONDS = 0.95;
/** Meters a second under its pace over which a rider backing up on runners eases off. */
export const RUNNER_BACKING_EASE = 0.08;
/** Kicks a second a boarder can make, however fast the snow goes by. */
export const KICKS_PER_SECOND = 1.6;

/** The stretch of a stroke in which the pole tips are in the snow. */
const PLANTED = 0.28;
const LIFTED = 0.7;

/** Where one hand carries its pole, against holding it upright in the grip (`cycle.grips`). */
export type PoleCarry = {
  /** Meters the hand has moved from its grip: left, up and forward. */
  reach: [number, number, number];
  /** Radians the pole leans about the hand: its tip back positive, and its tip left positive. */
  tilt: number;
  cant: number;
};

/**
 * The push of the poles at phase `stroke` of a double push, against its average over the whole of
 * it: nothing while they swing forward and recover, all of it while they are planted.
 */
export function strokePush(stroke: number): number {
  if (stroke <= PLANTED || stroke >= LIFTED) return 0;
  const planted = LIFTED - PLANTED;
  return (m.PI / (2 * planted)) * m.sin((m.PI * (stroke - PLANTED)) / planted);
}

/** 0–1: how far the rider has folded over the poles at phase `stroke` of a double push. */
export function strokeBend(stroke: number): number {
  if (stroke <= 0.05 || stroke >= 1) return 0;
  return stroke < LIFTED
    ? m.smoothstep((stroke - 0.05) / (LIFTED - 0.05))
    : 1 - m.smoothstep((stroke - LIFTED) / (1 - LIFTED));
}

/** Radians poles hang back in the hands at `speed`: upright at a stand, trailing under way. */
function trailing(speed: number): number {
  return 0.95 * m.smoothstep((speed - 0.6) / 2.4);
}

/** Tip of a planted pole, meters into the snow. */
const TIP_DEPTH = 0.02;
/** Meters from the grip down to the tip of a pole that stands planted under the hand. */
const poleLength = (grip: number): number => grip + 0.035;

/** Lean of a pole from upright that puts its tip in the snow, with its hand at `height`. */
function planted(height: number, grip: number): number {
  return m.acos(m.clamp((height + TIP_DEPTH) / poleLength(grip), -1, 1));
}

/** A double push: phase, then the hand up and forward of its grip. */
const STROKE: readonly (readonly [phase: number, up: number, ahead: number])[] = [
  [0, 0, 0],
  [0.16, 0.13, 0.22],
  [PLANTED, -0.03, 0.26],
  [LIFTED, -0.21, -0.23],
  [0.84, -0.1, -0.16],
  [1, 0, 0],
];

function strokeCarry(stroke: number, grip: number, rest: number): PoleCarry {
  let k = 1;
  while (k < STROKE.length - 1 && stroke > (STROKE[k]?.[0] ?? 1)) k++;
  const [from, up0, ahead0] = STROKE[k - 1] ?? [0, 0, 0];
  const [to, up1, ahead1] = STROKE[k] ?? [1, 0, 0];
  const f = m.smoothstep((stroke - from) / (to - from));
  const up = up0 + (up1 - up0) * f;
  // Tips forward for the plant, held by the snow through the push, then flicked up behind.
  const tilts = [
    rest,
    -0.05,
    planted(grip + (STROKE[2]?.[1] ?? 0), grip),
    planted(grip + (STROKE[3]?.[1] ?? 0), grip),
    1.1,
    rest,
  ];
  const a = tilts[k - 1] ?? rest;
  const b = tilts[k] ?? rest;
  const inSnow = stroke >= PLANTED && stroke <= LIFTED;
  return {
    reach: [0, up, ahead0 + (ahead1 - ahead0) * f],
    tilt: inSnow ? planted(grip + up, grip) : a + (b - a) * f,
    cant: 0,
  };
}

/** Backing up: the pole planted ahead and pushed away, then lifted and set down again. */
function backingCarry(phase: number, grip: number): PoleCarry {
  const push = 0.6;
  const near = 0.2;
  const far = 0.6;
  if (phase < push) {
    const tilt = near + (far - near) * (phase / push);
    const up = poleLength(grip) * m.cos(tilt) - TIP_DEPTH - grip;
    return { reach: [0, up, 0.08], tilt: -tilt, cant: 0 };
  }
  const t = (phase - push) / (1 - push);
  const tilt = far + (near - far) * m.smoothstep(t);
  const up = poleLength(grip) * m.cos(tilt) - TIP_DEPTH - grip;
  return { reach: [0, up + 0.07 * m.sin(m.PI * t), 0.08], tilt: -tilt, cant: 0 };
}

function blend(a: PoleCarry, b: PoleCarry, w: number): PoleCarry {
  const mix = (x: number, y: number): number => x + (y - x) * w;
  return {
    reach: [mix(a.reach[0], b.reach[0]), mix(a.reach[1], b.reach[1]), mix(a.reach[2], b.reach[2])],
    tilt: mix(a.tilt, b.tilt),
    cant: mix(a.cant, b.cant),
  };
}

/**
 * Where a skier's hands carry the two poles while they work them, or undefined while the poles
 * only hang in the hands. `grip` is the height of the grips; the rest is the vehicle's state
 * (`VehicleStateData`). The model's poles and the rider's hands are both placed by this.
 */
export function poleCarries(
  state: {
    speed: number;
    stroke?: number;
    plant?: number;
    paddle?: number;
    paddleAngle?: number;
  },
  grip: number,
): { left: PoleCarry; right: PoleCarry } | undefined {
  const stroke = state.stroke ?? 0;
  const plant = state.plant ?? 0;
  const backing = m.clamp(state.paddle ?? 0, 0, 1);
  if (stroke <= 0 && plant === 0 && backing <= 0) return undefined;
  const rest = trailing(state.speed);
  const pole = (side: 1 | -1): PoleCarry => {
    let carry: PoleCarry =
      stroke > 0 ? strokeCarry(stroke, grip, rest) : { reach: [0, 0, 0], tilt: rest, cant: 0 };
    if (plant !== 0) {
      // Right is positive in `plant` and is the right hand's (side -1) turn to plant.
      const inside = plant > 0 === side < 0;
      const down = grip - 0.09;
      const tilt = 0.12;
      const out = m.acos(m.clamp((down + TIP_DEPTH) / (poleLength(grip) * m.cos(tilt)), -1, 1));
      carry = blend(
        carry,
        inside
          ? { reach: [side * 0.1, -0.09, 0.18], tilt, cant: side * out }
          : { reach: [side * 0.06, 0.08, 0.04], tilt: m.max(rest, 0.6), cant: 0 },
        m.smoothstep(m.min(1, m.abs(plant))),
      );
    }
    if (backing > 0)
      carry = blend(
        carry,
        // Half a step apart, so one of them is always in the snow.
        backingCarry(m.frac((state.paddleAngle ?? 0) / m.TAU + (side > 0 ? 0 : 0.5)), grip),
        backing,
      );
    return carry;
  };
  return { left: pole(1), right: pole(-1) };
}
