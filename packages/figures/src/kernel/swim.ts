/**
 * Swimming at the surface, and standing in deep water. A swimmer treads water when still, swims a
 * head-up breaststroke at an ordinary pace and a head-up front crawl faster, the three blended by
 * speed so setting off, stopping and sprinting never jump. Like the gaits, everything is a pure
 * function of (rig, stroke phase, seconds, seed, speed), so the kernel and the client agree.
 *
 * A swimmer's origin is a point on the water's surface: the body is placed so its collarbones sit
 * just under it, the head clear above, the neck a little ahead of the origin and the legs trailing
 * behind. The arms follow hand paths drawn against the shoulders and the surface (solved onto them
 * as the seated hands are), so a stroke reads the same on a short body and a tall one.
 *
 * Sign conventions are the gaits' (see gait.ts): +Y up, +Z forward, +X the figure's left; the trunk
 * pitches forward with a positive rotation about +X, so a swimmer's pelvis pitched about 70° lays
 * the body out with the legs trailing.
 */

import {
  dmath,
  type Quat,
  quatConjugate,
  quatFromAxisAngle,
  quatFromTo,
  quatMul,
  quatRotateVec3,
  quatSlerp,
  type Vec3,
} from '@bendyline/molen-kernel/determinism';
import { jointFrame, placeTrunk, turnForearm } from './gait';
import { solveTwoBoneIk } from './ik';
import {
  blendPose,
  copyPose,
  getQuat,
  type PoseBuffer,
  poseBuffer,
  resetPose,
  rotateX,
  rotateY,
  rotateZ,
  setQuat,
  translateRoot,
} from './pose-buffer';
import type { FigureRig } from './rig';
import { unit01 } from './seed';

const DEG = dmath.PI / 180;
const TAU = dmath.TAU;

/**
 * Water a swimmer covers per stroke cycle, as a share of stature: a 1.75 m adult's 2 m, a
 * breaststroke at 1.2 m/s taking a stroke every 1.7 s and a crawl at 1.8 m/s one (both arms) every
 * 1.1 s.
 */
export const FIGURE_STROKE_LENGTH: number = 1.15;

/** Stroke cycles a second for a swimmer at `speed` m/s (0 when still: treading keeps time itself). */
export function figureStrokeRate(rig: FigureRig, speed: number): number {
  return speed <= 0 ? 0 : speed / (FIGURE_STROKE_LENGTH * rig.height);
}

/**
 * Below the first speed (m/s) a swimmer treads water; past the second, strokes. Wide, so the legs
 * swing out behind over the half second a swimmer takes to get going, not in a frame or two.
 */
const TREAD_SPEED: readonly [number, number] = [0.05, 0.9];
/** Past the first speed a breaststroke turns into a crawl, wholly past the second. */
const CRAWL_SPEED: readonly [number, number] = [1.3, 1.7];

const ramp = (value: number, [from, to]: readonly [number, number]): number =>
  dmath.smoothstep((value - from) / (to - from));

function j(rig: FigureRig, name: string): number {
  return rig.index[name] ?? -1;
}

function unit(v: Vec3): Vec3 {
  const l = dmath.hypot(v[0], v[1], v[2]);
  return l === 0 ? [0, -1, 0] : [v[0] / l, v[1] / l, v[2] / l];
}

const X: Vec3 = [1, 0, 0];
const Y: Vec3 = [0, 1, 0];

/** A pitch about +X, then a roll about the pitched body's own length (+Y), in figure space. */
function pitchRoll(pitch: number, roll: number): Quat {
  return quatMul(quatFromAxisAngle(X, pitch), quatFromAxisAngle(Y, roll));
}

/**
 * Values along a looping set of keys at phase `p` ∈ [0, 1): each key is [phase, ...values], the
 * phases rising from 0, and the curve through them a Catmull-Rom spline that wraps around, so a
 * stroke flows through its positions rather than stopping at each.
 */
function keyed(keys: readonly (readonly number[])[], p: number, out: number[]): number[] {
  const n = keys.length;
  const q = dmath.frac(p);
  let i = n - 1;
  for (let k = 0; k < n - 1; k++)
    if (q < ((keys[k + 1] as readonly number[])[0] as number)) {
      i = k;
      break;
    }
  const a = keys[(i + n - 1) % n] as readonly number[];
  const b = keys[i] as readonly number[];
  const c = keys[(i + 1) % n] as readonly number[];
  const d = keys[(i + 2) % n] as readonly number[];
  const start = b[0] as number;
  const end = i === n - 1 ? 1 : (c[0] as number);
  const t = end > start ? (q - start) / (end - start) : 0;
  const t2 = t * t;
  const t3 = t2 * t;
  for (let v = 1; v < b.length; v++) {
    const p0 = a[v] as number,
      p1 = b[v] as number,
      p2 = c[v] as number,
      p3 = d[v] as number;
    out[v - 1] =
      0.5 *
      (2 * p1 +
        (p2 - p0) * t +
        (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
        (3 * p1 - p0 - 3 * p2 + p3) * t3);
  }
  return out;
}

/** The arm's two segment lengths and the shoulder's reach, meters. */
function armReach(rig: FigureRig): number {
  const fore = rig.joints[j(rig, 'foreArm.l')];
  const hand = rig.joints[j(rig, 'hand.l')];
  if (!fore || !hand) return 0.3 * rig.height;
  return (
    dmath.hypot(fore.bindPos[0], fore.bindPos[1], fore.bindPos[2]) +
    dmath.hypot(hand.bindPos[0], hand.bindPos[1], hand.bindPos[2])
  );
}

/** Where a shoulder (the upper arm's joint) is in figure space, the root translation left out. */
function shoulderAt(rig: FigureRig, buf: PoseBuffer, side: 'l' | 'r'): Vec3 | undefined {
  const upper = rig.joints[j(rig, `upperArm.${side}`)];
  if (!upper) return undefined;
  const parent = jointFrame(rig, buf, upper.parent);
  const o = quatRotateVec3(parent.rot, upper.bindPos);
  return [parent.pos[0] + o[0], parent.pos[1] + o[1], parent.pos[2] + o[2]];
}

/**
 * Solve an arm onto a hand target (figure space, root left out), the elbow bending toward `pole`,
 * then roll the forearm (`roll`, as `turnForearm`) and flex the wrist.
 */
function reachArm(
  rig: FigureRig,
  buf: PoseBuffer,
  side: 'l' | 'r',
  target: Vec3,
  pole: Vec3,
  roll: number,
  wrist: number,
): void {
  const u = j(rig, `upperArm.${side}`);
  const f = j(rig, `foreArm.${side}`);
  const h = j(rig, `hand.${side}`);
  const upper = rig.joints[u];
  const fore = rig.joints[f];
  const hand = rig.joints[h];
  if (!upper || !fore || !hand) return;
  const parent = jointFrame(rig, buf, upper.parent);
  const o = quatRotateVec3(parent.rot, upper.bindPos);
  const shoulder: Vec3 = [parent.pos[0] + o[0], parent.pos[1] + o[1], parent.pos[2] + o[2]];
  const solved = solveTwoBoneIk(
    shoulder,
    target,
    pole,
    dmath.hypot(fore.bindPos[0], fore.bindPos[1], fore.bindPos[2]),
    dmath.hypot(hand.bindPos[0], hand.bindPos[1], hand.bindPos[2]),
  );
  const upperRot = quatFromTo(unit(fore.bindPos), solved.upperDir);
  const lowerRot = quatFromTo(unit(hand.bindPos), solved.lowerDir);
  setQuat(buf, u, quatMul(quatConjugate(quatMul(parent.rot, upper.bindRot)), upperRot));
  setQuat(buf, f, quatMul(quatConjugate(quatMul(upperRot, fore.bindRot)), lowerRot));
  turnForearm(rig, buf, side, roll);
  setQuat(buf, h, [0, 0, 0, 1]);
  rotateX(buf, h, wrist);
}

/** A hand's place against its shoulder and the surface: [out, down from the surface, ahead] × reach. */
interface HandPath {
  out: number;
  depth: number;
  ahead: number;
  /** Where the elbow points: out to the side, and up. */
  poleOut: number;
  poleUp: number;
  /** Forearm roll and how far the shoulder blade carries the shoulder forward, radians. */
  roll: number;
  protract: number;
}

/**
 * Place the body so its neck sits `collar` of stature under the surface (the origin), `lead` of
 * stature ahead of the origin, then lift it by `rise` and carry it forward by `surge` (both of
 * stature). Returns the surface's height in figure space with the root left out, which the arms'
 * paths are drawn against.
 */
function placeAtSurface(
  rig: FigureRig,
  buf: PoseBuffer,
  collar: number,
  lead: number,
  rise: number,
  surge: number,
): number {
  const H = rig.height;
  const neck = jointFrame(rig, buf, j(rig, 'neck')).pos;
  const rootY = -collar * H - neck[1] + rise * H;
  translateRoot(buf, -neck[0], rootY, (lead + surge) * H - neck[2]);
  return -rootY;
}

/** Both arms onto their paths, the right one mirrored. */
function reachArms(
  rig: FigureRig,
  buf: PoseBuffer,
  surface: number,
  left: HandPath,
  right: HandPath,
): void {
  const reach = armReach(rig);
  for (const [side, sign, path] of [
    ['l', 1, left],
    ['r', -1, right],
  ] as const) {
    // The shoulder blade first: it carries the shoulder forward to reach (see rotateY's sign).
    rotateY(buf, j(rig, `shoulder.${side}`), -sign * path.protract);
    const shoulder = shoulderAt(rig, buf, side);
    if (shoulder === undefined) continue;
    reachArm(
      rig,
      buf,
      side,
      [
        shoulder[0] + sign * path.out * reach,
        surface - path.depth * reach,
        shoulder[2] + path.ahead * reach,
      ],
      [sign * path.poleOut, path.poleUp, -0.3],
      path.roll,
      10 * DEG,
    );
  }
}

/** Trailing legs from the pelvis: hip flexion (negative: toward the belly), spread, knee, foot. */
function placeSwimLeg(
  rig: FigureRig,
  buf: PoseBuffer,
  side: 'l' | 'r',
  flex: number,
  spread: number,
  knee: number,
  point: number,
  toesOut: number,
): void {
  const sign = side === 'l' ? 1 : -1;
  rotateX(buf, j(rig, `upperLeg.${side}`), flex);
  rotateZ(buf, j(rig, `upperLeg.${side}`), sign * spread);
  rotateX(buf, j(rig, `lowerLeg.${side}`), knee);
  rotateX(buf, j(rig, `foot.${side}`), point);
  rotateY(buf, j(rig, `foot.${side}`), sign * toesOut);
}

const scratch = (() => {
  const buffers = new Map<number, [PoseBuffer, PoseBuffer]>();
  return (joints: number): [PoseBuffer, PoseBuffer] => {
    let pair = buffers.get(joints);
    if (pair === undefined) {
      pair = [poseBuffer(joints), poseBuffer(joints)];
      buffers.set(joints, pair);
    }
    return pair;
  };
})();

// ---- Treading water ---------------------------------------------------------------------------

/**
 * Upright and a little forward, the water at the collarbones, the hands sculling at chest depth and
 * the legs eggbeating under the body. A function of time.
 */
function treadPose(rig: FigureRig, buf: PoseBuffer, seconds: number, seed: number): void {
  const s0 = unit01(seed, 7) * TAU;
  const s1 = unit01(seed, 8) * TAU;
  const sway = dmath.sin(TAU * 0.23 * seconds + s0);
  const look = 14 * DEG * dmath.sin(TAU * 0.07 * seconds + s1);
  placeTrunk(
    rig,
    buf,
    pitchRoll(10 * DEG, 2 * DEG * sway),
    pitchRoll(8 * DEG, 1.5 * DEG * sway),
    pitchRoll((6 + dmath.sin(TAU * 0.25 * seconds + s1)) * DEG, 0),
    pitchRoll(-2 * DEG, 0.4 * look),
    pitchRoll(-5 * DEG, look),
  );
  // An eggbeater: thighs out wide and nearly level, the shins hanging and circling in turn.
  for (const [side, offset] of [
    ['l', 0],
    ['r', dmath.PI],
  ] as const) {
    const turn = TAU * 1.1 * seconds + offset + s0;
    placeSwimLeg(
      rig,
      buf,
      side,
      -(84 + 6 * dmath.sin(turn)) * DEG,
      (40 + 6 * dmath.cos(turn)) * DEG,
      (86 + 14 * dmath.cos(turn)) * DEG,
      -5 * DEG,
      25 * DEG,
    );
  }
  const surface = placeAtSurface(rig, buf, 0.03, 0, 0.006 * dmath.sin(TAU * 2.2 * seconds + s0), 0);
  // The hands scull out and in together, palms tilting each way.
  const scull = TAU * 0.85 * seconds + s1;
  const hand = (): HandPath => ({
    out: 0.42 + 0.2 * dmath.sin(scull),
    depth: 0.42 + 0.04 * dmath.cos(2 * scull),
    ahead: 0.48 + 0.05 * dmath.cos(scull),
    poleOut: 1,
    poleUp: 0.1,
    roll: (85 + 28 * dmath.cos(scull)) * DEG,
    protract: 6 * DEG,
  });
  reachArms(rig, buf, surface, hand(), hand());
}

// ---- Breaststroke -------------------------------------------------------------------------------

/**
 * The trunk through a head-up breaststroke: [phase, pelvis, spine, chest, neck and head pitch
 * (degrees), rise and surge (of stature)]. The chest lifts as the hands pull in, and the body
 * lengthens and drives forward on the kick.
 */
const BREAST_TRUNK: readonly (readonly number[])[] = [
  [0, 72, 66, 56, 30, 4, 0, 0],
  [0.3, 70, 62, 50, 26, 2, 0.008, -0.01],
  [0.5, 62, 52, 38, 18, -2, 0.022, 0],
  [0.62, 64, 56, 44, 22, 0, 0.012, -0.02],
  [0.75, 70, 64, 54, 28, 3, 0, 0.03],
  [0.88, 72, 66, 56, 30, 4, -0.004, 0.02],
];
/** The arms: [phase, out, depth, ahead (× reach), elbow out, elbow up, forearm roll, protraction (°)]. */
const BREAST_ARMS: readonly (readonly number[])[] = [
  // Gliding, reached forward under the surface.
  [0, 0.14, 0.2, 0.9, 1, 0.3, 95, 12],
  [0.15, 0.16, 0.2, 0.92, 1, 0.3, 100, 12],
  // Out wide and down, the elbows high.
  [0.32, 0.58, 0.38, 0.68, 1, 0.6, 140, 6],
  // In under the chest, the elbows bent.
  [0.47, 0.32, 0.42, 0.3, 1, 0.8, 120, 0],
  // Together under the chin, then shot forward.
  [0.55, 0.1, 0.28, 0.38, 1, 0.5, 80, 4],
  [0.72, 0.12, 0.22, 0.86, 1, 0.3, 90, 12],
];
/** The legs: [phase, hip flexion, spread, knee, foot pointed, toes out (°)]. */
const BREAST_LEGS: readonly (readonly number[])[] = [
  [0, 0, 3, 6, 45, 0],
  [0.45, 0, 3, 6, 45, 0],
  // Heels drawn up to the seat, feet turned out.
  [0.6, -30, 18, 118, -5, 35],
  // Kicked out and round...
  [0.7, -18, 32, 60, 8, 30],
  // ...and together, gliding.
  [0.8, -2, 5, 8, 45, 5],
];

const values: number[] = [0, 0, 0, 0, 0, 0, 0];

function armPath(keys: readonly (readonly number[])[], p: number): HandPath {
  const [out, depth, ahead, poleOut, poleUp, roll, protract] = keyed(keys, p, values) as [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
  ];
  return { out, depth, ahead, poleOut, poleUp, roll: roll * DEG, protract: protract * DEG };
}

function breastPose(rig: FigureRig, buf: PoseBuffer, phase: number): void {
  const [hips, spine, chest, neck, head, rise, surge] = keyed(BREAST_TRUNK, phase, values) as [
    number,
    number,
    number,
    number,
    number,
    number,
    number,
  ];
  placeTrunk(
    rig,
    buf,
    pitchRoll(hips * DEG, 0),
    pitchRoll(spine * DEG, 0),
    pitchRoll(chest * DEG, 0),
    pitchRoll(neck * DEG, 0),
    pitchRoll(head * DEG, 0),
  );
  const [flex, spread, knee, point, toes] = keyed(BREAST_LEGS, phase, values) as [
    number,
    number,
    number,
    number,
    number,
  ];
  for (const side of ['l', 'r'] as const)
    placeSwimLeg(rig, buf, side, flex * DEG, spread * DEG, knee * DEG, point * DEG, toes * DEG);
  const surface = placeAtSurface(rig, buf, 0.02, 0.06, rise, surge);
  const path = armPath(BREAST_ARMS, phase);
  reachArms(rig, buf, surface, path, { ...path });
}

// ---- Front crawl --------------------------------------------------------------------------------

/**
 * One arm through a head-up crawl: [phase, out, depth, ahead (× reach), elbow out, elbow up,
 * forearm roll, protraction (°)]. It enters ahead of the shoulder, pulls down under the body and
 * pushes back past the hip, then comes out by the thigh and swings forward over the water with
 * the elbow high. A negative depth is above the surface.
 */
const CRAWL_ARM: readonly (readonly number[])[] = [
  [0, 0.16, 0.1, 0.95, 1, 0.2, 100, 18],
  [0.12, 0.2, 0.42, 0.76, 1, 0.5, 120, 12],
  // Under the body, the elbow bent and high.
  [0.3, -0.02, 0.62, 0.1, 1, 0.5, 120, 0],
  [0.45, 0.18, 0.45, -0.68, 0.8, 0.6, 100, -6],
  [0.53, 0.32, -0.02, -0.75, 0.6, 1, 70, -6],
  // Swung forward wide and low over the water.
  [0.68, 0.62, -0.06, -0.12, 0.8, 0.7, 60, 0],
  [0.86, 0.34, -0.06, 0.72, 0.8, 0.5, 80, 14],
];

function crawlPose(rig: FigureRig, buf: PoseBuffer, phase: number): void {
  // The body rolls toward the arm that pulls: the left shoulder down as it does (phase 0.3).
  const roll = -22 * DEG * dmath.sin(TAU * (phase - 0.05));
  placeTrunk(
    rig,
    buf,
    pitchRoll(78 * DEG, 0.8 * roll),
    pitchRoll(74 * DEG, 0.9 * roll),
    pitchRoll(66 * DEG, roll),
    pitchRoll(36 * DEG, 0.4 * roll),
    pitchRoll(6 * DEG, 0),
  );
  // A six-beat flutter: three kicks a leg to each stroke cycle, the legs opposite.
  for (const [side, offset] of [
    ['l', 0],
    ['r', 0.5],
  ] as const) {
    const kick = dmath.sin(TAU * (3 * phase + offset));
    placeSwimLeg(
      rig,
      buf,
      side,
      (-4 + 14 * kick) * DEG,
      3 * DEG,
      (10 + 14 * dmath.max(0, -kick)) * DEG,
      50 * DEG,
      0,
    );
  }
  const bob = 0.004 * dmath.sin(2 * TAU * phase);
  const surface = placeAtSurface(rig, buf, 0.03, 0.05, bob, 0.01 * dmath.sin(2 * TAU * phase));
  reachArms(rig, buf, surface, armPath(CRAWL_ARM, phase), armPath(CRAWL_ARM, phase + 0.5));
}

// ---- Four legs ----------------------------------------------------------------------------------

/** A quadruped paddling: the body level and low in the water, the head held up, legs churning. */
function quadrupedSwimPose(
  rig: FigureRig,
  buf: PoseBuffer,
  phase: number,
  seconds: number,
  speed: number,
): void {
  // Still, it paddles on the spot, slower.
  const p = speed > 0.05 ? phase : 0.7 * seconds;
  rotateX(buf, j(rig, 'neck'), -16 * DEG);
  rotateX(buf, j(rig, 'head'), -6 * DEG);
  const offsets = { fl: 0, fr: 0.5, hl: 0.5, hr: 0 } as const;
  for (const leg of ['fl', 'fr', 'hl', 'hr'] as const) {
    const front = leg.startsWith('f');
    const q = TAU * (p + offsets[leg]);
    rotateX(
      buf,
      j(rig, `upperLeg.${leg}`),
      -(front ? 28 + 32 * dmath.sin(q) : 10 + 24 * dmath.sin(q)) * DEG,
    );
    rotateX(
      buf,
      j(rig, `lowerLeg.${leg}`),
      (front ? 35 + 30 * dmath.max(0, dmath.cos(q)) : 20) * DEG,
    );
    rotateX(buf, j(rig, `foot.${leg}`), 20 * DEG);
  }
  for (let seg = 0; seg < 3; seg++)
    rotateY(buf, j(rig, `tail.${seg}`), 8 * DEG * dmath.sin(TAU * 0.8 * seconds - 0.6 * seg));
  // The back just above the water, under the origin.
  const hips = jointFrame(rig, buf, j(rig, 'hips')).pos;
  translateRoot(buf, 0, -hips[1] - 0.55 * rig.metrics.bodyRadius, 0);
}

/**
 * A swimmer at the surface (see the module notes): treading water when still, a breaststroke at a
 * swimming pace, a crawl faster. `phase` is the stroke cycle (distance over `FIGURE_STROKE_LENGTH`
 * of stature), `seconds` keeps treading alive, `speed` is through the water in m/s.
 */
export function swimPose(
  rig: FigureRig,
  buf: PoseBuffer,
  phase: number,
  seconds: number,
  seed: number,
  speed: number,
): void {
  if (rig.archetype !== 'biped') {
    quadrupedSwimPose(rig, buf, phase, seconds, speed);
    return;
  }
  const still = 1 - ramp(speed, TREAD_SPEED);
  if (still >= 1) {
    treadPose(rig, buf, seconds, seed);
    return;
  }
  const fast = ramp(speed, CRAWL_SPEED);
  const [a, b] = scratch(rig.joints.length);
  if (fast >= 1) crawlPose(rig, buf, phase);
  else if (fast <= 0) breastPose(rig, buf, phase);
  else {
    resetPose(a);
    breastPose(rig, a, phase);
    resetPose(b);
    crawlPose(rig, b, phase);
    blendPose(a, b, fast, buf);
  }
  if (still > 0) {
    resetPose(a);
    treadPose(rig, a, seconds, seed);
    blendPose(buf, a, still, buf);
  }
}

const ARM_JOINTS = ['shoulder', 'upperArm', 'foreArm', 'hand'] as const;

/**
 * A biped standing in water `depth` meters deep (figure space: the surface that far above its
 * feet): from about mid-thigh it leans into the water a little, and from about the waist it lifts
 * its hands clear of the surface, elbows out, forearms resting on the water, swaying with `phase`.
 * Applied over an idle, walk or run already in `buf`.
 */
export function wadingPose(rig: FigureRig, buf: PoseBuffer, depth: number, phase: number): void {
  if (rig.archetype !== 'biped' || !(depth > 0)) return;
  const H = rig.height;
  const lean = dmath.smoothstep((depth - 0.3 * H) / (0.3 * H));
  const lift = dmath.smoothstep((depth - 0.4 * H) / (0.18 * H));
  if (lean <= 0 && lift <= 0) return;
  rotateX(buf, j(rig, 'spine'), 5 * DEG * lean);
  rotateX(buf, j(rig, 'head'), -3 * DEG * lean);
  if (lift <= 0) return;
  const [held] = scratch(rig.joints.length);
  copyPose(buf, held);
  const sway = dmath.sin(TAU * phase);
  // The surface in figure space with the pose's root offset left out (see jointFrame).
  const surface = depth - (buf.root[1] as number);
  for (const [side, sign] of [
    ['l', 1],
    ['r', -1],
  ] as const) {
    for (const name of ARM_JOINTS) setQuat(held, j(rig, `${name}.${side}`), [0, 0, 0, 1]);
    rotateZ(held, j(rig, `shoulder.${side}`), sign * 4 * DEG);
    const shoulder = shoulderAt(rig, held, side);
    if (shoulder === undefined) continue;
    // A hand's breadth over the water, never above the shoulder, out and forward of it.
    reachArm(
      rig,
      held,
      side,
      [
        shoulder[0] + sign * 0.13 * H,
        dmath.min(surface + 0.06 * H, shoulder[1] - 0.04 * H),
        shoulder[2] + (0.17 + 0.02 * sign * sway) * H,
      ],
      [sign, -0.4, -0.6],
      95 * DEG,
      -8 * DEG,
    );
    for (const name of ARM_JOINTS) {
      const index = j(rig, `${name}.${side}`);
      if (index >= 0)
        setQuat(buf, index, quatSlerp(getQuat(buf, index), getQuat(held, index), lift));
    }
  }
}
