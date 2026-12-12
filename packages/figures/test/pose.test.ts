import {
  hashBytes,
  quatFromAxisAngle,
  quatRotateVec3,
  yawOf,
} from '@bendyline/molen-kernel/determinism';
import { describe, expect, it } from 'vitest';
import {
  deriveRig,
  evaluatePose,
  FIGURE_MODES,
  type FigureRig,
  type FigureStateData,
  figurePhase,
  jointTransform,
  poseModelSpace,
  resolveFigureDescriptor,
  socketTransform,
  strideRateFor,
} from '../src/kernel';

const TICK_RATE = 60;
const human = deriveRig(resolveFigureDescriptor({ preset: 'human.adult' }));
const horse = deriveRig(resolveFigureDescriptor({ preset: 'horse' }));

function walking(rig: FigureRig, speed: number, mode: 'walk' | 'run' = 'walk'): FigureStateData {
  return {
    mode,
    speed,
    strideRate: strideRateFor(speed, rig.legLength),
    phaseAt: 0,
    phaseAtTick: 0,
    modeAtTick: 0,
  };
}

function bytes(pose: { local: Float32Array }): string {
  return hashBytes(new Uint8Array(pose.local.buffer, pose.local.byteOffset, pose.local.byteLength));
}

describe('pose evaluation', () => {
  it('turns resting forearms and hand backs forward without moving the wrists', () => {
    for (const preset of ['human.adult', 'human.child', 'human.elder']) {
      const rig = deriveRig(resolveFigureDescriptor({ preset }));
      const opts = { tickRate: TICK_RATE, seed: 5 };
      const model = poseModelSpace(evaluatePose(rig, undefined, 30, opts));
      const unturned = poseModelSpace(
        evaluatePose(rig, undefined, 30, {
          ...opts,
          overrides: {
            'foreArm.l': quatFromAxisAngle([1, 0, 0], (-9 * Math.PI) / 180),
            'foreArm.r': quatFromAxisAngle([1, 0, 0], (-9 * Math.PI) / 180),
          },
        }),
      );
      for (const side of ['l', 'r']) {
        const hand = rig.index[`hand.${side}`] as number;
        const forearm = jointTransform(model, rig.index[`foreArm.${side}`] as number);
        const wrist = jointTransform(model, hand);
        const before = jointTransform(unturned, hand);
        for (let k = 0; k < 3; k++) expect(wrist.pos[k]).toBeCloseTo(before.pos[k] as number, 6);
        const sign = side === 'l' ? 1 : -1;
        const back = quatRotateVec3(wrist.rot ?? [0, 0, 0, 1], [sign, 0, 0]);
        const lowerBack = quatRotateVec3(forearm.rot ?? [0, 0, 0, 1], [sign, 0, 0]);
        expect(back[2]).toBeGreaterThan(0.7);
        expect(back[0] * sign).toBeGreaterThan(0.35);
        expect(back.reduce((sum, v, k) => sum + v * (lowerBack[k] as number), 0)).toBeGreaterThan(
          0.98,
        );
      }
    }
  });

  it('rests both hands beside the thighs with loose elbows, across human presets', () => {
    for (const preset of ['human.adult', 'human.child', 'human.elder']) {
      const rig = deriveRig(resolveFigureDescriptor({ preset }));
      for (const tick of [0, 30, 120, 720]) {
        const model = poseModelSpace(
          evaluatePose(rig, undefined, tick, { tickRate: TICK_RATE, seed: 5 }),
        );
        for (const side of ['l', 'r']) {
          const shoulder = jointTransform(model, rig.index[`upperArm.${side}`] as number).pos;
          const elbow = jointTransform(model, rig.index[`foreArm.${side}`] as number).pos;
          const wrist = jointTransform(model, rig.index[`hand.${side}`] as number).pos;
          expect(Math.abs(wrist[0] - shoulder[0])).toBeLessThan(rig.height * 0.045);
          expect(shoulder[1] - wrist[1]).toBeGreaterThan(
            0.95 * (rig.metrics.upperArmLen + rig.metrics.foreArmLen),
          );
          const upper = elbow.map((v, i) => v - (shoulder[i] as number));
          const lower = wrist.map((v, i) => v - (elbow[i] as number));
          const cosine =
            upper.reduce((sum, v, i) => sum + v * (lower[i] as number), 0) /
            (Math.hypot(...upper) * Math.hypot(...lower));
          expect(cosine).toBeGreaterThan(Math.cos((15 * Math.PI) / 180));
          expect(cosine).toBeLessThan(Math.cos((3 * Math.PI) / 180));
        }
      }
    }
  });

  it('is a pure function of its inputs', () => {
    const state = walking(human, 1.4);
    const a = evaluatePose(human, state, 37.25, { tickRate: TICK_RATE, seed: 7 });
    const b = evaluatePose(human, state, 37.25, { tickRate: TICK_RATE, seed: 7 });
    expect(bytes(a)).toBe(bytes(b));
    const reused = evaluatePose(human, state, 37.25, { tickRate: TICK_RATE, seed: 7 }, a);
    expect(reused).toBe(a);
    expect(bytes(reused)).toBe(bytes(b));
  });

  it('stays finite and unit-length across modes, rigs and fractional ticks', () => {
    for (const rig of [human, horse]) {
      for (const mode of FIGURE_MODES) {
        const state: FigureStateData = { ...walking(rig, 2), mode };
        for (let tick = 0; tick <= 120; tick += 7.25) {
          const pose = evaluatePose(rig, state, tick, { tickRate: TICK_RATE, seed: 3 });
          for (let j = 0; j < rig.joints.length; j++) {
            const o = j * 7;
            for (let k = 0; k < 7; k++) expect(Number.isFinite(pose.local[o + k])).toBe(true);
            const len = Math.hypot(
              pose.local[o + 3] as number,
              pose.local[o + 4] as number,
              pose.local[o + 5] as number,
              pose.local[o + 6] as number,
            );
            expect(len).toBeCloseTo(1, 4);
          }
        }
      }
    }
  });

  it('reconstructs a continuous phase from tick-anchored state', () => {
    const slow = walking(human, 1.2);
    const tick = 200;
    const phase = figurePhase(slow, tick, TICK_RATE);
    // Re-anchoring at a speed change (what the locomotion system does) keeps the phase.
    const fast: FigureStateData = {
      ...walking(human, 2.4),
      phaseAt: phase,
      phaseAtTick: tick,
    };
    expect(figurePhase(fast, tick, TICK_RATE)).toBeCloseTo(phase, 12);
    expect(figurePhase(fast, tick + 1, TICK_RATE) - phase).toBeCloseTo(
      fast.strideRate / TICK_RATE,
      12,
    );
    expect(figurePhase(fast, tick - 0.5, TICK_RATE)).toBeGreaterThanOrEqual(0);
  });

  it('moves the legs in opposition while walking', () => {
    const state = walking(human, 1.4);
    const pose = evaluatePose(human, state, 0, { tickRate: TICK_RATE });
    const model = poseModelSpace(pose);
    const left = jointTransform(model, human.index['foot.l'] as number).pos;
    const right = jointTransform(model, human.index['foot.r'] as number).pos;
    // Left heel strike at phase 0: the left foot is ahead (+Z), the right foot behind.
    expect(left[2]).toBeGreaterThan(right[2] + 0.2);
    const half = evaluatePose(human, { ...state, phaseAt: 0.5 }, 0, { tickRate: TICK_RATE });
    const halfModel = poseModelSpace(half);
    expect(jointTransform(halfModel, human.index['foot.r'] as number).pos[2]).toBeGreaterThan(
      jointTransform(halfModel, human.index['foot.l'] as number).pos[2] + 0.2,
    );
  });

  it('blends out of the previous mode over blendTicks', () => {
    const idle = evaluatePose(human, undefined, 0, { tickRate: TICK_RATE, seed: 1 });
    const walk = walking(human, 1.4);
    const blended: FigureStateData = { ...walk, prevMode: 'idle', modeAtTick: 0 };
    const start = evaluatePose(human, blended, 0, { tickRate: TICK_RATE, seed: 1, blendTicks: 12 });
    const end = evaluatePose(human, blended, 12, { tickRate: TICK_RATE, seed: 1, blendTicks: 12 });
    const pureWalk = evaluatePose(human, walk, 12, { tickRate: TICK_RATE, seed: 1 });
    expect(bytes(start)).toBe(bytes(idle));
    expect(bytes(end)).toBe(bytes(pureWalk));
  });

  it('aims the head at a look target within clamps', () => {
    const noLook = evaluatePose(human, undefined, 30, { tickRate: TICK_RATE, seed: 2 });
    const look = evaluatePose(human, undefined, 30, {
      tickRate: TICK_RATE,
      seed: 2,
      lookTarget: [5, human.eyeHeight, 0.5],
    });
    const head = human.index.head as number;
    const yawNoLook = yawOf(jointTransform(poseModelSpace(noLook), head).rot ?? [0, 0, 0, 1]);
    const yawLook = yawOf(jointTransform(poseModelSpace(look), head).rot ?? [0, 0, 0, 1]);
    expect(yawLook - yawNoLook).toBeGreaterThan(0.5);
    expect(yawLook - yawNoLook).toBeLessThanOrEqual((105 * Math.PI) / 180 + 1e-6);
  });

  it('reaches inverse-kinematics goals and clamps beyond reach', () => {
    const shoulder = human.index['upperArm.l'] as number;
    const hand = human.index['hand.l'] as number;
    const bind = poseModelSpace(
      evaluatePose(human, { ...walking(human, 0), mode: 'custom' }, 0, { tickRate: TICK_RATE }),
    );
    const root = jointTransform(bind, shoulder).pos;
    const reach = human.metrics.upperArmLen + human.metrics.foreArmLen;
    const goal: [number, number, number] = [
      root[0] + 0.3 * reach,
      root[1] - 0.2 * reach,
      root[2] + 0.6 * reach,
    ];
    const posed = evaluatePose(human, { ...walking(human, 0), mode: 'custom' }, 0, {
      tickRate: TICK_RATE,
      ik: { 'hand.l': goal },
    });
    const handPos = jointTransform(poseModelSpace(posed), hand).pos;
    for (let i = 0; i < 3; i++) expect(handPos[i]).toBeCloseTo(goal[i] as number, 4);
    const far = evaluatePose(human, { ...walking(human, 0), mode: 'custom' }, 0, {
      tickRate: TICK_RATE,
      ik: { 'hand.l': [root[0], root[1], root[2] + 3 * reach] },
    });
    const farHand = jointTransform(poseModelSpace(far), hand).pos;
    const dist = Math.hypot(farHand[0] - root[0], farHand[1] - root[1], farHand[2] - root[2]);
    expect(dist).toBeCloseTo(reach, 3);
  });

  it('bends an IK elbow the way it is asked to, still reaching the goal', () => {
    const shoulder = human.index['upperArm.r'] as number;
    const elbow = human.index['foreArm.r'] as number;
    const hand = human.index['hand.r'] as number;
    const state: FigureStateData = { ...walking(human, 0), mode: 'custom' };
    const root = jointTransform(
      poseModelSpace(evaluatePose(human, state, 0, { tickRate: TICK_RATE })),
      shoulder,
    ).pos;
    // A wave: the right hand (-x) up and out beside the head.
    const goal: [number, number, number] = [root[0] - 0.3, root[1] + 0.27, root[2] + 0.08];
    const pose = (ikBend?: Partial<Record<'hand.r', [number, number, number]>>) =>
      poseModelSpace(
        evaluatePose(human, state, 0, {
          tickRate: TICK_RATE,
          ik: { 'hand.r': goal },
          ...(ikBend !== undefined ? { ikBend } : {}),
        }),
      );
    const own = pose();
    const out = pose({ 'hand.r': [-0.55, -0.83, 0.05] });
    for (const model of [own, out]) {
      const h = jointTransform(model, hand).pos;
      for (let i = 0; i < 3; i++) expect(h[i]).toBeCloseTo(goal[i] as number, 4);
    }
    // The arm's own bend takes the elbow back and up over the shoulder; asked, it goes down and out.
    expect(jointTransform(own, elbow).pos[1]).toBeGreaterThan(root[1]);
    const e = jointTransform(out, elbow).pos;
    expect(e[1]).toBeLessThan(root[1] + 0.05);
    expect(e[0]).toBeLessThan(root[0] - 0.2);
  });

  it('rests seated feet on a floor their legs would hang through, whatever the height', () => {
    const state: FigureStateData = { ...walking(human, 0), mode: 'sit' };
    for (const height of [1.5, 1.75, 1.95]) {
      const rig = deriveRig(resolveFigureDescriptor({ preset: 'human.adult', height }));
      const feet = (floor?: number): { y: number; z: number; eye: number[]; knee: number } => {
        const pose = evaluatePose(rig, state, 30, {
          tickRate: TICK_RATE,
          anchor: 'eye',
          ...(floor !== undefined ? { floor } : {}),
        });
        const model = poseModelSpace(pose);
        const foot = jointTransform(model, rig.index['foot.l'] as number).pos;
        return {
          y: foot[1],
          z: foot[2],
          eye: socketTransform(rig, pose, 'eye')?.pos ?? [],
          knee: jointTransform(model, rig.index['lowerLeg.l'] as number).pos[1],
        };
      };
      const hanging = feet();
      // A floor out of reach changes nothing.
      expect(feet(5)).toEqual(hanging);
      // The P-51's cockpit floor: 0.88 m below its pilot's eye.
      const resting = feet(0.88);
      expect(hanging.y).toBeLessThan(-0.88);
      expect(resting.y).toBeCloseTo(-0.88 + rig.metrics.ankleHeight, 3);
      expect(resting.z).toBeGreaterThan(hanging.z + 0.1);
      expect(resting.knee).toBeGreaterThan(resting.y + 0.1);
      // The seat is still the eye's.
      for (let k = 0; k < 3; k++) expect(resting.eye[k]).toBeCloseTo(0, 4);
    }
  });

  it('turns an anchored passenger’s head toward a look target without moving the body', () => {
    const state: FigureStateData = { ...walking(human, 0), mode: 'sit' };
    const head = human.index.head as number;
    const hips = human.index.hips as number;
    const forwardY = (rot: readonly number[] | undefined): number =>
      quatRotateVec3((rot ?? [0, 0, 0, 1]) as [number, number, number, number], [0, 0, 1])[1];
    for (const anchor of ['eye', 'pelvis'] as const) {
      const posed = (lookTarget?: [number, number, number]) => {
        const pose = evaluatePose(human, state, 30, {
          tickRate: TICK_RATE,
          seed: 3,
          anchor,
          ...(anchor === 'eye' ? { floor: 0.88 } : {}),
          ...(lookTarget !== undefined ? { lookTarget } : {}),
        });
        const model = poseModelSpace(pose);
        return { hips: jointTransform(model, hips).pos, head: jointTransform(model, head).rot };
      };
      // The driver beside them, level with the eye (or, from a saddle, with the head above it).
      const level = anchor === 'eye' ? 0 : human.eyeHeight - human.metrics.hipHeight;
      const still = posed();
      const turned = posed([0.6, level, 0.1]);
      // The body stays in the seat: only the neck and head turn.
      for (let k = 0; k < 3; k++) expect(turned.hips[k]).toBeCloseTo(still.hips[k] as number, 5);
      expect(
        yawOf(turned.head ?? [0, 0, 0, 1]) - yawOf(still.head ?? [0, 0, 0, 1]),
      ).toBeGreaterThan(0.5);
      // Aimed from the anchor: someone level with them is not looked down at. Measured from the
      // feet, a seated passenger looked down at the driver's lap (forward -0.75).
      expect(forwardY(turned.head)).toBeGreaterThan(-0.1);
      expect(forwardY(turned.head)).toBeLessThan(0.35);
    }
  });

  it('re-anchors the root so the pelvis sits at the origin when seated', () => {
    const seated = evaluatePose(human, { ...walking(human, 0), mode: 'sit' }, 0, {
      tickRate: TICK_RATE,
      anchor: 'pelvis',
    });
    const hips = jointTransform(poseModelSpace(seated), human.index.hips as number).pos;
    for (const v of hips) expect(v).toBeCloseTo(0, 5);
    const eyeAnchored = evaluatePose(human, { ...walking(human, 0), mode: 'sit' }, 0, {
      tickRate: TICK_RATE,
      anchor: 'eye',
    });
    const eye = socketTransform(human, eyeAnchored, 'eye');
    for (const v of eye?.pos ?? [1, 1, 1]) expect(v).toBeCloseTo(0, 5);
  });

  it('keeps sockets on the body: the head top follows the head', () => {
    const pose = evaluatePose(human, walking(human, 1.4), 17, { tickRate: TICK_RATE });
    const model = poseModelSpace(pose);
    const head = jointTransform(model, human.index.head as number);
    const top = socketTransform(human, pose, 'head.top', model);
    const expected = quatRotateVec3(head.rot ?? [0, 0, 0, 1], [0, human.metrics.headLen, 0]);
    for (let i = 0; i < 3; i++)
      expect(top?.pos[i]).toBeCloseTo(head.pos[i] + (expected[i] as number), 5);
    expect(top?.pos[1]).toBeGreaterThan(human.height - 0.08);
  });
});
