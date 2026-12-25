/**
 * The pose evaluator shared by both halves: (rig, locomotion state, tick) to local joint
 * transforms. Pure and allocation-light; identical inputs give identical Float32 output in the
 * kernel (sockets) and on the client (bones), which is what keeps hats on heads.
 */

import {
  composeTransforms,
  dmath,
  type Quat,
  quatConjugate,
  quatFromTo,
  quatMul,
  quatNormalize,
  quatRotateVec3,
  type TransformLike,
  type Vec3,
} from '@bendyline/molen-kernel/determinism';
import type {
  FigureAnchor,
  FigureGait,
  FigureIkEffector,
  FigureMode,
  FigureStateData,
} from './components';
import {
  bipedGaitPose,
  fallPose,
  idlePose,
  jumpPose,
  quadrupedGaitPose,
  restHandsOnThighs,
  sitPose,
} from './gait';
import { solveTwoBoneIk } from './ik';
import {
  blendPose,
  type PoseBuffer,
  poseBuffer,
  resetPose,
  rotateX,
  rotateY,
  setQuat,
} from './pose-buffer';
import type { FigureJoint, FigureRig, FigureSocket } from './rig';
import { swimPose, wadingPose } from './swim';

export interface FigurePose {
  rig: FigureRig;
  /** 7 floats per joint in rig order: parent-local position xyz and rotation xyzw. */
  local: Float32Array;
}

export interface PoseEvalOptions {
  tickRate: number;
  /** Seed for idle variation (see `figureSeed`). */
  seed?: number;
  /** Ticks to blend from `state.prevMode` (default 12). */
  blendTicks?: number;
  /**
   * Figure-local point the head aims at: relative to the figure origin, which is the anchor point
   * when `anchor` is set (a seated passenger's target is measured from their eye). Turning the head
   * never moves an anchored body.
   */
  lookTarget?: Vec3;
  /** 0..1 weight of the look-at (default 1). */
  lookWeight?: number;
  /** Joint-local rotations by name that replace the evaluated rotation. */
  overrides?: Record<string, Quat>;
  /** Figure-local effector goals solved after the gait. */
  ik?: Partial<Record<FigureIkEffector, Vec3>>;
  /** The way each `ik` limb's elbow or knee bends, figure-local, instead of the chain's own. */
  ikBend?: Partial<Record<FigureIkEffector, Vec3>>;
  /** Re-anchor the root so this point sits at the figure origin (seats, saddles). */
  anchor?: FigureAnchor;
  /**
   * In water. `swim` (0..1) blends whatever the mode is toward swimming (see `swimPose`), which a
   * host eases as its walker floats off or finds its feet; at 1 it is the `swim` mode. A swimmer's
   * origin is on the surface, so a host moves the figure there as it blends. `depth` is how deep a
   * standing figure's feet are under the surface, meters: an idle, walk or run leans into it and
   * lifts its hands clear (see `wadingPose`). `phase` is the stroke's own phase while blending
   * (default the state's).
   */
  water?: { swim?: number; depth?: number; phase?: number };
  /**
   * Seated, anchored bipeds: how far below the anchor the surface under the feet lies, meters (a
   * cockpit floor below a pilot's eye). Legs too long to hang above it rest on it, reaching forward.
   */
  floor?: number;
  /**
   * Bipeds in a harness under a wing (a hang glider), which replaces `anchor` and `riding`. At
   * `prone` 0 the body is on its feet in whatever gait the state says, its feet `ground` below the
   * figure's origin and its hips over `hips`; at 1 it lies face down, head up, with its hips at
   * `hips` moved by `shift` (a pilot's weight, meters sideways and forward). The hands go from
   * `carry` to `grips`, left then right. Everything is relative to the figure's origin.
   */
  hanging?: {
    prone: number;
    hips: Vec3;
    ground: number;
    grips: [Vec3, Vec3];
    carry?: [Vec3, Vec3];
    shift?: [number, number];
  };
  /** Saddle-relative contact points for a cycle rider, evaluated after the seated pose. */
  riding?: {
    lean: number;
    turn?: number;
    ik: Partial<Record<FigureIkEffector, Vec3>>;
    /**
     * Default `seated`. A `standing` or `sideways` rider stands on the idle pose instead of the
     * seated one, the hips raised or lowered to this body's legs; a sideways rider turns across
     * the board, left foot forward, and looks down it.
     */
    stance?: 'seated' | 'standing' | 'sideways';
    /** Sideways riders: 0 riding across the board to 1 turned forward to push off. */
    push?: number;
    /**
     * Roll of the vehicle with the ground across it, in radians (right side down positive),
     * which an upright rider stands plumb against: on skis crossing a slope the body stays
     * vertical while the feet follow the skis.
     */
    level?: number;
    /** Upright riders: 0 at their usual height to 1 sunk deep into the knees. */
    crouch?: number;
    /**
     * Upright riders on runners thrown across the way: radians their feet are turned with them,
     * to the left positive. A standing rider's hips follow half of it while the shoulders stay
     * facing down the way; a sideways rider turns with the board and looks down the way.
     */
    across?: number;
    /**
     * Seated riders: every point their feet must reach whatever the crank (saddle-relative: the
     * footrests, or the pedal circle). A rider with legs too short for them slides forward and
     * down the saddle by the one amount that reaches all of them, so the body does not shift
     * through a revolution; a rider who already reaches them does not move.
     */
    reach?: { effector: FigureIkEffector; point: Vec3 }[];
    /**
     * Seated riders with their feet on the ground walking the machine (0–1, eased in): they come
     * down off the saddle by up to this share of what their legs need to reach the `ik` feet,
     * and never rise above it. A tall saddle sets a short rider on tiptoe over the frame.
     */
    afoot?: number;
  };
}

const DEG = dmath.PI / 180;
/** Lying face down in a harness: degrees each joint turns forward from standing, the head up. */
const PRONE_JOINTS: readonly (readonly [joint: string, degrees: number])[] = [
  ['hips', 84],
  ['spine', -5],
  ['chest', -9],
  ['neck', -26],
  ['head', -30],
  ['upperLeg.l', 5],
  ['upperLeg.r', 5],
  ['lowerLeg.l', 9],
  ['lowerLeg.r', 9],
  ['foot.l', 52],
  ['foot.r', 52],
];
const IDENTITY: Quat = [0, 0, 0, 1];

/** Gait phase in [0, 1) at a (possibly fractional) tick. */
export function figurePhase(state: FigureStateData, tick: number, tickRate: number): number {
  if (state.strideRate <= 0) return state.phaseAt;
  return dmath.frac(state.phaseAt + (state.strideRate * (tick - state.phaseAtTick)) / tickRate);
}

const scratchBuffers = new Map<number, [PoseBuffer, PoseBuffer]>();
const scratchModels = new Map<number, Float32Array>();

function scratch(jointCount: number): [PoseBuffer, PoseBuffer] {
  let pair = scratchBuffers.get(jointCount);
  if (pair === undefined) {
    pair = [poseBuffer(jointCount), poseBuffer(jointCount)];
    scratchBuffers.set(jointCount, pair);
  }
  return pair;
}

function scratchModel(jointCount: number): Float32Array {
  let model = scratchModels.get(jointCount);
  if (model === undefined) {
    model = new Float32Array(jointCount * 7);
    scratchModels.set(jointCount, model);
  }
  return model;
}

function modePose(
  rig: FigureRig,
  mode: FigureMode,
  phase: number,
  gait: FigureGait | undefined,
  tick: number,
  tickRate: number,
  seed: number,
  buf: PoseBuffer,
  /** Ground covered per gait cycle, meters (bipeds: what keeps the feet planted). */
  stride: number | undefined,
  /** Speed over the ground (or through the water), m/s. */
  speed: number,
): void {
  resetPose(buf);
  switch (mode) {
    case 'swim':
      swimPose(rig, buf, phase, tick / tickRate, seed, speed);
      break;
    case 'idle':
      idlePose(rig, tick / tickRate, seed, buf);
      break;
    case 'walk':
    case 'run':
      if (rig.archetype === 'biped') bipedGaitPose(rig, phase, mode === 'run', buf, stride);
      else quadrupedGaitPose(rig, phase, gait ?? (mode === 'run' ? 'trot' : 'walk'), buf);
      break;
    case 'jump':
      jumpPose(rig, buf);
      break;
    case 'fall':
      fallPose(rig, buf, tick / tickRate, seed);
      break;
    case 'sit':
      sitPose(rig, buf, tick / tickRate, seed);
      break;
    default:
      break;
  }
}

function writeLocals(rig: FigureRig, buf: PoseBuffer, local: Float32Array): void {
  for (let j = 0; j < rig.joints.length; j++) {
    const joint = rig.joints[j] as FigureJoint;
    const o = j * 7;
    const q = j * 4;
    local[o] = joint.bindPos[0] + (j === 0 ? (buf.root[0] as number) : 0);
    local[o + 1] = joint.bindPos[1] + (j === 0 ? (buf.root[1] as number) : 0);
    local[o + 2] = joint.bindPos[2] + (j === 0 ? (buf.root[2] as number) : 0);
    const rot = quatMul(joint.bindRot, [
      buf.q[q] as number,
      buf.q[q + 1] as number,
      buf.q[q + 2] as number,
      buf.q[q + 3] as number,
    ]);
    local[o + 3] = rot[0];
    local[o + 4] = rot[1];
    local[o + 5] = rot[2];
    local[o + 6] = rot[3];
  }
}

function readTransform(data: Float32Array, index: number): TransformLike {
  const o = index * 7;
  return {
    pos: [data[o] as number, data[o + 1] as number, data[o + 2] as number],
    rot: [
      data[o + 3] as number,
      data[o + 4] as number,
      data[o + 5] as number,
      data[o + 6] as number,
    ],
  };
}

function writeTransform(data: Float32Array, index: number, t: TransformLike): void {
  const o = index * 7;
  data[o] = t.pos[0];
  data[o + 1] = t.pos[1];
  data[o + 2] = t.pos[2];
  const r = t.rot ?? IDENTITY;
  data[o + 3] = r[0];
  data[o + 4] = r[1];
  data[o + 5] = r[2];
  data[o + 6] = r[3];
}

/** Forward kinematics: every joint's figure-space transform (7 floats per joint). */
export function poseModelSpace(pose: FigurePose, out?: Float32Array): Float32Array {
  const joints = pose.rig.joints;
  const model = out ?? new Float32Array(joints.length * 7);
  for (let j = 0; j < joints.length; j++) {
    const joint = joints[j] as FigureJoint;
    const local = readTransform(pose.local, j);
    writeTransform(
      model,
      j,
      joint.parent < 0 ? local : composeTransforms(readTransform(model, joint.parent), local),
    );
  }
  return model;
}

/** A joint's figure-space transform from a model buffer. */
export function jointTransform(model: Float32Array, joint: number): TransformLike {
  return readTransform(model, joint);
}

/** A socket's figure-space transform under a pose (`model` = poseModelSpace, computed if absent). */
export function socketTransform(
  rig: FigureRig,
  pose: FigurePose,
  socket: string | number,
  model?: Float32Array,
): TransformLike | undefined {
  const index = typeof socket === 'number' ? socket : rig.socketIndex[socket];
  if (index === undefined) return undefined;
  const s = rig.sockets[index] as FigureSocket;
  const m = model ?? poseModelSpace(pose, scratchModel(rig.joints.length));
  const t = composeTransforms(readTransform(m, s.joint), { pos: s.pos, rot: s.rot });
  return { pos: t.pos, rot: t.rot ?? [0, 0, 0, 1] };
}

const IK_CHAINS: Record<FigureIkEffector, { chain: [string, string, string]; pole: Vec3 }> = {
  'hand.l': { chain: ['upperArm.l', 'foreArm.l', 'hand.l'], pole: [0, 0, -1] },
  'hand.r': { chain: ['upperArm.r', 'foreArm.r', 'hand.r'], pole: [0, 0, -1] },
  'foot.l': { chain: ['upperLeg.l', 'lowerLeg.l', 'foot.l'], pole: [0, 0, 1] },
  'foot.r': { chain: ['upperLeg.r', 'lowerLeg.r', 'foot.r'], pole: [0, 0, 1] },
};

function unit(v: Vec3): Vec3 {
  const l = dmath.hypot(v[0], v[1], v[2]);
  return l === 0 ? [0, -1, 0] : [v[0] / l, v[1] / l, v[2] / l];
}

function applyIk(
  rig: FigureRig,
  buf: PoseBuffer,
  model: Float32Array,
  effector: FigureIkEffector,
  goal: Vec3,
  /** Turns the knee or elbow direction with a body turned this far about Y. */
  poleYaw = 0,
  /** The way the knee or elbow bends, instead of the chain's own. */
  bend?: Vec3,
): void {
  const { chain } = IK_CHAINS[effector];
  let pole = bend ?? IK_CHAINS[effector].pole;
  if (poleYaw !== 0) {
    const c = dmath.cos(poleYaw),
      s = dmath.sin(poleYaw);
    pole = [pole[0] * c + pole[2] * s, pole[1], -pole[0] * s + pole[2] * c];
  }
  const u = rig.index[chain[0]];
  const l = rig.index[chain[1]];
  const e = rig.index[chain[2]];
  if (u === undefined || l === undefined || e === undefined) return;
  const upper = rig.joints[u] as FigureJoint;
  const lower = rig.joints[l] as FigureJoint;
  const end = rig.joints[e] as FigureJoint;
  const root = readTransform(model, u).pos;
  const parentRot =
    upper.parent >= 0 ? (readTransform(model, upper.parent).rot ?? IDENTITY) : IDENTITY;
  const a = dmath.hypot(lower.bindPos[0], lower.bindPos[1], lower.bindPos[2]);
  const b = dmath.hypot(end.bindPos[0], end.bindPos[1], end.bindPos[2]);
  const solved = solveTwoBoneIk(root, goal, pole, a, b);
  const upperModel = quatFromTo(unit(lower.bindPos), solved.upperDir);
  const lowerModel = quatFromTo(unit(end.bindPos), solved.lowerDir);
  setQuat(
    buf,
    u,
    quatNormalize(quatMul(quatConjugate(quatMul(parentRot, upper.bindRot)), upperModel)),
  );
  setQuat(
    buf,
    l,
    quatNormalize(quatMul(quatConjugate(quatMul(upperModel, lower.bindRot)), lowerModel)),
  );
}

function applyLookAt(
  rig: FigureRig,
  buf: PoseBuffer,
  model: Float32Array,
  target: Vec3,
  weight: number,
): void {
  const head = rig.index.head;
  const neck = rig.index.neck;
  if (head === undefined || neck === undefined) return;
  const hp = readTransform(model, head).pos;
  const d: Vec3 = [target[0] - hp[0], target[1] - hp[1], target[2] - hp[2]];
  const planar = dmath.hypot(d[0], 0, d[2]);
  if (planar < 1e-6 && dmath.abs(d[1]) < 1e-6) return;
  const yaw = dmath.atan2(d[0], d[2]);
  const pitch = dmath.atan2(d[1], planar);
  const w = dmath.clamp(weight, 0, 1);
  rotateY(buf, neck, w * dmath.clamp(0.4 * yaw, -35 * DEG, 35 * DEG));
  rotateX(buf, neck, -w * dmath.clamp(0.4 * pitch, -20 * DEG, 20 * DEG));
  rotateY(buf, head, w * dmath.clamp(0.6 * yaw, -70 * DEG, 70 * DEG));
  rotateX(buf, head, -w * dmath.clamp(0.6 * pitch, -35 * DEG, 35 * DEG));
}

/**
 * Evaluate the pose of a rig at a tick. `state` undefined means a standing idle. Pass `out` to
 * reuse a pose buffer of the same rig (no allocation per call).
 */
export function evaluatePose(
  rig: FigureRig,
  state: FigureStateData | undefined,
  tick: number,
  opts: PoseEvalOptions,
  out?: FigurePose,
): FigurePose {
  const jointCount = rig.joints.length;
  const pose =
    out !== undefined && out.rig === rig && out.local.length === jointCount * 7
      ? out
      : { rig, local: new Float32Array(jointCount * 7) };
  const [cur, prev] = scratch(jointCount);
  const hanging = rig.archetype === 'biped' ? opts.hanging : undefined;
  const riding = rig.archetype === 'biped' && hanging === undefined ? opts.riding : undefined;
  const stance = riding?.stance ?? 'seated';
  // A rider standing on a deck or a board stands on the idle pose, whatever the host's seat mode.
  const upright = riding !== undefined && stance !== 'seated';
  const mode = upright ? 'idle' : (state?.mode ?? 'idle');
  const phase = state === undefined ? 0 : figurePhase(state, tick, opts.tickRate);
  const seed = opts.seed ?? 0;
  const stride =
    state !== undefined && state.strideRate > 0 && state.speed > 0
      ? state.speed / state.strideRate
      : undefined;
  const speed = state?.speed ?? 0;
  // Afloat (wholly, or blending toward it as the host's walker floats off or finds its feet).
  const water = upright ? undefined : opts.water;
  const swim = mode === 'swim' ? 1 : dmath.clamp(water?.swim ?? 0, 0, 1);
  const swimPhase = water?.phase ?? phase;
  if (swim >= 1)
    modePose(rig, 'swim', swimPhase, state?.gait, tick, opts.tickRate, seed, cur, stride, speed);
  else {
    modePose(rig, mode, phase, state?.gait, tick, opts.tickRate, seed, cur, stride, speed);
    const blendTicks = opts.blendTicks ?? 12;
    if (state?.prevMode !== undefined && blendTicks > 0) {
      const w = dmath.smoothstep((tick - state.modeAtTick) / blendTicks);
      if (w < 1) {
        modePose(
          rig,
          state.prevMode,
          phase,
          state.gait,
          tick,
          opts.tickRate,
          seed,
          prev,
          stride,
          speed,
        );
        blendPose(prev, cur, w, cur);
      }
    }
    // Standing in deep water, an idle, walk or run leans into it and holds its hands up.
    if (water?.depth !== undefined && (mode === 'idle' || mode === 'walk' || mode === 'run'))
      wadingPose(rig, cur, water.depth, phase);
    if (swim > 0) {
      modePose(rig, 'swim', swimPhase, state?.gait, tick, opts.tickRate, seed, prev, stride, speed);
      blendPose(cur, prev, swim, cur);
    }
  }
  const prone = hanging === undefined ? 0 : dmath.smoothstep(dmath.clamp(hanging.prone, 0, 1));
  if (prone > 0) {
    modePose(rig, 'idle', 0, undefined, tick, opts.tickRate, seed, prev, undefined, 0);
    for (const [name, degrees] of PRONE_JOINTS) {
      const index = rig.index[name];
      if (index !== undefined) rotateX(prev, index, degrees * DEG);
    }
    blendPose(cur, prev, prone, cur);
  }
  if (opts.overrides !== undefined) {
    for (const [name, q] of Object.entries(opts.overrides)) {
      const index = rig.index[name];
      if (index !== undefined) setQuat(cur, index, quatNormalize(q));
    }
  }
  // A sideways rider faces the board's right side; pushing off turns them forward.
  const push = stance === 'sideways' ? dmath.clamp(riding?.push ?? 0, 0, 1) : 0;
  const across = upright ? (riding?.across ?? 0) : 0;
  const crouch = upright ? dmath.clamp(riding?.crouch ?? 0, 0, 1) : 0;
  const bodyYaw =
    stance === 'sideways' ? dmath.lerp(-84 * DEG, -18 * DEG, push) + across : 0.5 * across;
  if (riding !== undefined) {
    // Replace the chair's upright torso with the posture authored for these handlebars.
    const spine = rig.index.spine;
    if (spine !== undefined)
      setQuat(cur, spine, [dmath.sin(riding.lean / 2), 0, 0, dmath.cos(riding.lean / 2)]);
    const hips = rig.index.hips,
      chest = rig.index.chest;
    if (stance === 'sideways') {
      // Hips across the board, shoulders opened a little toward the nose, head down the board.
      const open = (1 - push) * 22 * DEG;
      if (hips !== undefined)
        setQuat(cur, hips, [0, dmath.sin(bodyYaw / 2), 0, dmath.cos(bodyYaw / 2)]);
      if (chest !== undefined)
        setQuat(cur, chest, [0, dmath.sin(open / 2), 0, dmath.cos(open / 2)]);
      // (No further round than a neck and shoulders turn, on their toes across the way.)
      const look = dmath.clamp(-bodyYaw - open, -1.7, 1.7);
      const neck = rig.index.neck,
        head = rig.index.head;
      if (neck !== undefined) rotateY(cur, neck, 0.4 * look);
      if (head !== undefined) rotateY(cur, head, 0.6 * look);
    } else {
      // At walking-speed steering lock the rider counterweights at the saddle and turns their
      // shoulders with the bars. At speed the steering angle fades, so chassis lean dominates.
      // Standing, the counterweight is the hips' smaller sway over the feet.
      const turn = riding.turn ?? 0;
      const sway = turn * (upright ? 0.3 : 0.75) - (riding.level ?? 0);
      if (hips !== undefined) setQuat(cur, hips, [0, 0, dmath.sin(sway / 2), dmath.cos(sway / 2)]);
      if (hips !== undefined) rotateY(cur, hips, bodyYaw);
      const facing = turn - bodyYaw;
      if (chest !== undefined)
        setQuat(cur, chest, [0, dmath.sin(facing / 2), 0, dmath.cos(facing / 2)]);
    }
  }
  writeLocals(rig, cur, pose.local);
  const needsModel =
    hanging !== undefined ||
    opts.riding !== undefined ||
    opts.ik !== undefined ||
    (opts.lookTarget !== undefined && (opts.lookWeight ?? 1) > 0) ||
    (opts.anchor !== undefined && opts.anchor !== 'origin');
  if (!needsModel) return pose;
  const model = scratchModel(jointCount);
  // How far an upright rider's hips sit below the seat, which is an adult's hip position.
  let drop = 0;
  // How far a small seated rider slides forward and down the saddle to reach everything.
  let slide: Vec3 = [0, 0, 0];
  // Where a body in a harness has the figure's origin, model space.
  let slung: Vec3 | undefined;
  if (hanging !== undefined) {
    poseModelSpace(pose, model);
    const index = rig.index.hips;
    const hips = index === undefined ? [0, 0, 0] : readTransform(model, index).pos;
    const [x, y, z] = hanging.hips;
    const [across, ahead] = hanging.shift ?? [0, 0];
    slung = [
      (hips[0] ?? 0) - x - across * prone,
      dmath.lerp(-hanging.ground, (hips[1] ?? 0) - y, prone),
      (hips[2] ?? 0) - z - ahead * prone,
    ];
    for (const [k, effector] of (['hand.l', 'hand.r'] as const).entries()) {
      const grip = hanging.grips[k as 0 | 1];
      const from = hanging.carry?.[k as 0 | 1] ?? grip;
      const out = k === 0 ? 1 : -1;
      applyIk(
        rig,
        cur,
        model,
        effector,
        [
          dmath.lerp(from[0], grip[0], prone) + slung[0],
          dmath.lerp(from[1], grip[1], prone) + slung[1],
          dmath.lerp(from[2], grip[2], prone) + slung[2],
        ],
        0,
        // Elbows out and down on foot, out to the sides lying down.
        [out * 0.7, dmath.lerp(-0.7, 0.1, prone), dmath.lerp(-0.4, -0.5, prone)],
      );
    }
    writeLocals(rig, cur, pose.local);
  }
  if (riding !== undefined) {
    poseModelSpace(pose, model);
    const hips = rig.index.hips;
    const origin = hips === undefined ? [0, 0, 0] : readTransform(model, hips).pos;
    if (upright) drop = fitHips(rig, model, origin, riding.ik, stance, push, crouch);
    else {
      if (riding.reach !== undefined) slide = fitSeat(rig, model, origin, riding.reach);
      const afoot = dmath.clamp(riding.afoot ?? 0, 0, 1);
      if (afoot > 0) {
        const slid = [
          (origin[0] ?? 0) - slide[0],
          (origin[1] ?? 0) - slide[1],
          (origin[2] ?? 0) - slide[2],
        ];
        drop = afoot * dmath.max(0, fitHips(rig, model, slid, riding.ik, 'standing', 0));
      }
    }
    for (const effector of ['hand.l', 'hand.r', 'foot.l', 'foot.r'] as const) {
      const target = riding.ik[effector];
      if (target === undefined) continue;
      // Feet and grips stay where the vehicle has them; a sideways rider's free hands move
      // with the hips instead.
      const free = stance === 'sideways' && effector.startsWith('hand');
      applyIk(
        rig,
        cur,
        model,
        effector,
        [
          target[0] + (origin[0] ?? 0) - slide[0],
          target[1] + (origin[1] ?? 0) + (free ? 0 : drop) - slide[1],
          target[2] + (origin[2] ?? 0) - slide[2],
        ],
        bodyYaw,
      );
    }
    writeLocals(rig, cur, pose.local);
    poseModelSpace(pose, model);
    // Keep the shoes level on the pedals/footrests as the knees flex. A standing rider's rear
    // foot splays out; a sideways rider's feet lie across the board, turning forward to push.
    const feet = across === 0 ? footYaws(riding.ik, stance, push) : [across, across];
    if (across !== 0 && stance === 'sideways')
      for (const [k, yaw] of footYaws(riding.ik, stance, push).entries()) feet[k] = yaw + across;
    for (const [k, name] of (['foot.l', 'foot.r'] as const).entries()) {
      const index = rig.index[name];
      const joint = index === undefined ? undefined : rig.joints[index];
      if (index === undefined || joint === undefined || joint.parent < 0) continue;
      const level = quatConjugate(
        quatMul(readTransform(model, joint.parent).rot ?? IDENTITY, joint.bindRot),
      );
      const yaw = feet[k] ?? 0;
      setQuat(
        cur,
        index,
        yaw === 0 ? level : quatMul(level, [0, dmath.sin(yaw / 2), 0, dmath.cos(yaw / 2)]),
      );
    }
    writeLocals(rig, cur, pose.local);
  }
  if (opts.ik !== undefined) {
    poseModelSpace(pose, model);
    for (const effector of ['hand.l', 'hand.r', 'foot.l', 'foot.r'] as const) {
      const goal = opts.ik[effector];
      if (goal !== undefined) applyIk(rig, cur, model, effector, goal, 0, opts.ikBend?.[effector]);
    }
    writeLocals(rig, cur, pose.local);
  }
  // The anchor point is measured before the head turns: a look turns the head, it does not move
  // the body. Measured after, an eye-anchored passenger turning to the driver slid the other way
  // by as far as the eye swung, out through the door beside them.
  const pelvis = opts.anchor === 'pelvis';
  let p: Vec3 | undefined = slung;
  if (slung === undefined && opts.anchor !== undefined && opts.anchor !== 'origin') {
    poseModelSpace(pose, model);
    if (pelvis) {
      const hips = rig.index.hips;
      if (hips !== undefined) p = readTransform(model, hips).pos;
    } else {
      p = socketTransform(rig, pose, 'eye', model)?.pos;
    }
  }
  // Where the root goes, model space: the anchor point, less a small rider's slide and plus an
  // upright rider's drop. Figure-local points (the look target) are relative to it.
  const origin: Vec3 | undefined =
    p === undefined
      ? undefined
      : pelvis && slung === undefined
        ? [p[0] - slide[0], p[1] + drop - slide[1], p[2] - slide[2]]
        : [p[0], p[1], p[2]];
  if (opts.lookTarget !== undefined && (opts.lookWeight ?? 1) > 0) {
    poseModelSpace(pose, model);
    const target = opts.lookTarget;
    applyLookAt(
      rig,
      cur,
      model,
      origin === undefined
        ? target
        : [target[0] + origin[0], target[1] + origin[1], target[2] + origin[2]],
      opts.lookWeight ?? 1,
    );
    writeLocals(rig, cur, pose.local);
  }
  if (p !== undefined && origin !== undefined) {
    // The limbs move neither the eye nor the pelvis, so the anchor point holds. `model` is the
    // pose before any look, which moved only the neck and head: the legs read from it are current.
    if (
      opts.floor !== undefined &&
      mode === 'sit' &&
      riding === undefined &&
      hanging === undefined &&
      rig.archetype === 'biped' &&
      restFeet(rig, cur, model, p[1] - opts.floor)
    ) {
      // The hands lay on hanging thighs: follow them up.
      restHandsOnThighs(rig, cur);
      writeLocals(rig, cur, pose.local);
    }
    pose.local[0] = (pose.local[0] as number) - origin[0];
    pose.local[1] = (pose.local[1] as number) - origin[1];
    pose.local[2] = (pose.local[2] as number) - origin[2];
  }
  return pose;
}

/** Share of its leg's length between a seated hip and an ankle resting on a floor near the seat. */
const FLOOR_LEG_EXTENSION = 0.8;

/**
 * Rest seated feet on a floor at `floor` (figure space) that their hanging legs would pass
 * through: ankles at their own height above it, legs out in front, knees up. True when a leg moved.
 */
function restFeet(rig: FigureRig, buf: PoseBuffer, model: Float32Array, floor: number): boolean {
  let moved = false;
  const ankle = floor + rig.metrics.ankleHeight;
  for (const effector of ['foot.l', 'foot.r'] as const) {
    const { chain } = IK_CHAINS[effector];
    const u = rig.index[chain[0]],
      l = rig.index[chain[1]],
      e = rig.index[chain[2]];
    if (u === undefined || l === undefined || e === undefined) continue;
    const foot = readTransform(model, e).pos;
    if (foot[1] >= ankle) continue;
    const hip = readTransform(model, u).pos;
    const lower = rig.joints[l] as FigureJoint,
      end = rig.joints[e] as FigureJoint;
    const reach =
      FLOOR_LEG_EXTENSION *
      (dmath.hypot(lower.bindPos[0], lower.bindPos[1], lower.bindPos[2]) +
        dmath.hypot(end.bindPos[0], end.bindPos[1], end.bindPos[2]));
    const drop = hip[1] - ankle;
    const ahead = dmath.sqrt(dmath.max(0, reach * reach - drop * drop));
    applyIk(rig, buf, model, effector, [foot[0], ankle, hip[2] + ahead], 0, [0, 1, 0]);
    moved = true;
  }
  return moved;
}

/**
 * How far an upright rider's hips must drop below the seat (negative: rise) so the farther foot
 * reaches its target with the knee slightly bent: nearly straight standing, a soft crouch riding
 * sideways, the push leg reaching for the ground, and deeper with `crouch` (0–1). Feet are
 * seat-relative, as `riding.ik`.
 */
function fitHips(
  rig: FigureRig,
  model: Float32Array,
  origin: readonly number[],
  ik: Partial<Record<FigureIkEffector, Vec3>>,
  stance: 'seated' | 'standing' | 'sideways',
  push: number,
  crouch = 0,
): number {
  const extension = (stance === 'standing' ? 0.97 : dmath.lerp(0.9, 0.97, push)) - 0.12 * crouch;
  let drop = Number.NEGATIVE_INFINITY;
  for (const effector of ['foot.l', 'foot.r'] as const) {
    const goal = ik[effector];
    const { chain } = IK_CHAINS[effector];
    const u = rig.index[chain[0]],
      l = rig.index[chain[1]],
      e = rig.index[chain[2]];
    if (goal === undefined || u === undefined || l === undefined || e === undefined) continue;
    const lower = rig.joints[l] as FigureJoint,
      end = rig.joints[e] as FigureJoint;
    const reach =
      extension *
      (dmath.hypot(lower.bindPos[0], lower.bindPos[1], lower.bindPos[2]) +
        dmath.hypot(end.bindPos[0], end.bindPos[1], end.bindPos[2]));
    const root = readTransform(model, u).pos;
    const dx = goal[0] + (origin[0] ?? 0) - root[0],
      dz = goal[2] + (origin[2] ?? 0) - root[2];
    const below = root[1] - (goal[1] + (origin[1] ?? 0));
    const vertical = dmath.sqrt(dmath.max(0, reach * reach - dx * dx - dz * dz));
    drop = dmath.max(drop, below - vertical);
  }
  return Number.isFinite(drop) ? drop : 0;
}

/** Forward and down the saddle: the way a small rider slides toward the bars and pedals. */
const SEAT_SLIDE: Vec3 = [0, -0.6, 0.8];
/** How much of a limb's length may reach a contact, legs then arms (the IK reaches full length). */
const SEAT_LEG_EXTENSION = 1;
const SEAT_ARM_EXTENSION = 1;
const SEAT_SLIDE_STEP = 0.005;
/**
 * A foot this close to its farthest pedal point already reads as on it (the IK has always left
 * an average adult a few centimetres short at the bottom of a tall bicycle's stroke): only a
 * rider short by more than this slides.
 */
const SEAT_TOLERANCE = 0.05;
const SEAT_SLIDE_MAX = 0.12;

/**
 * The slide (saddle-relative, meters) that brings every contact a seated rider must reach within
 * this body's reach: zero when they already reach all of them, else the smallest step along
 * SEAT_SLIDE that does, up to SEAT_SLIDE_MAX. It depends only on the body and the vehicle, never
 * on the crank angle or the steering, so the rider does not move through a revolution.
 */
function fitSeat(
  rig: FigureRig,
  model: Float32Array,
  origin: readonly number[],
  reach: readonly { effector: FigureIkEffector; point: Vec3 }[],
): Vec3 {
  const items: { root: readonly number[]; target: Vec3; length: number }[] = [];
  for (const { effector, point } of reach) {
    const { chain } = IK_CHAINS[effector];
    const u = rig.index[chain[0]],
      l = rig.index[chain[1]],
      e = rig.index[chain[2]];
    if (u === undefined || l === undefined || e === undefined) continue;
    const lower = rig.joints[l] as FigureJoint,
      end = rig.joints[e] as FigureJoint;
    const extension = effector.startsWith('foot') ? SEAT_LEG_EXTENSION : SEAT_ARM_EXTENSION;
    items.push({
      root: readTransform(model, u).pos,
      target: [
        point[0] + (origin[0] ?? 0),
        point[1] + (origin[1] ?? 0),
        point[2] + (origin[2] ?? 0),
      ],
      length:
        extension *
        (dmath.hypot(lower.bindPos[0], lower.bindPos[1], lower.bindPos[2]) +
          dmath.hypot(end.bindPos[0], end.bindPos[1], end.bindPos[2])),
    });
  }
  /** The worst shortfall of any contact at a slide (≤ 0: everything is in reach). */
  const shortfall = (s: number): number => {
    let worst = Number.NEGATIVE_INFINITY;
    for (const { root, target, length } of items)
      worst = dmath.max(
        worst,
        dmath.hypot(
          target[0] - (root[0] ?? 0) - s * SEAT_SLIDE[0],
          target[1] - (root[1] ?? 0) - s * SEAT_SLIDE[1],
          target[2] - (root[2] ?? 0) - s * SEAT_SLIDE[2],
        ) - length,
      );
    return worst;
  };
  if (items.length === 0 || shortfall(0) <= SEAT_TOLERANCE) return [0, 0, 0];
  // The smallest slide that reaches everything, or failing that the one that leaves the worst
  // contact least short: sliding never goes on past where it stops helping (a grip out to the
  // side is no nearer for sliding forward).
  let best = 0;
  let bestShort = shortfall(0);
  for (let s = SEAT_SLIDE_STEP; s <= SEAT_SLIDE_MAX + 1e-9; s += SEAT_SLIDE_STEP) {
    const short = shortfall(s);
    if (short < bestShort - 0.002) {
      best = s;
      bestShort = short;
    }
    if (short <= SEAT_TOLERANCE) break;
  }
  return [best * SEAT_SLIDE[0], best * SEAT_SLIDE[1], best * SEAT_SLIDE[2]];
}

/**
 * Each shoe's turn about Y from straight ahead, left then right. Seated riders keep both
 * forward; a standing rider's rear foot splays out; a sideways rider's feet point across the
 * board toward its right side, the front one angled to the nose, both turning forward to push.
 */
function footYaws(
  ik: Partial<Record<FigureIkEffector, Vec3>>,
  stance: 'seated' | 'standing' | 'sideways',
  push: number,
): [number, number] {
  if (stance === 'seated') return [0, 0];
  if (stance === 'sideways')
    return [dmath.lerp(-72 * DEG, -8 * DEG, push), dmath.lerp(-98 * DEG, -24 * DEG, push)];
  // Splay the trailing foot outward: the right toward -x, the left toward +x.
  return (ik['foot.l']?.[2] ?? 0) >= (ik['foot.r']?.[2] ?? 0) ? [0, -20 * DEG] : [20 * DEG, 0];
}

/** A figure-space transform into world space through the entity transform. */
export function figureToWorld(entity: TransformLike, local: TransformLike): TransformLike {
  return composeTransforms(entity, local);
}

/** A world point into figure space (the inverse of the entity transform, scale ignored). */
export function worldToFigure(entity: TransformLike, point: Vec3): Vec3 {
  const inv = quatConjugate(entity.rot ?? IDENTITY);
  return quatRotateVec3(inv, [
    point[0] - entity.pos[0],
    point[1] - entity.pos[1],
    point[2] - entity.pos[2],
  ]);
}
