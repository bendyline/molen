import { describe, expect, it } from 'vitest';
import {
  deriveRig,
  evaluatePose,
  FIGURE_STROKE_LENGTH,
  type FigureRig,
  type FigureStateData,
  figureStrokeRate,
  poseModelSpace,
  resolveFigureDescriptor,
  socketTransform,
} from '../src/kernel';

const TICK_RATE = 60;
const rigOf = (descriptor: object): FigureRig =>
  deriveRig(resolveFigureDescriptor(descriptor as never));
const adult = rigOf({ preset: 'human.adult' });
const bodies: FigureRig[] = [
  rigOf({ preset: 'human.child' }),
  rigOf({ preset: 'human.adult', height: 1.55 }),
  adult,
  rigOf({ preset: 'human.adult', height: 1.98 }),
];
const dog = rigOf({ preset: 'dog' });

/** A swimmer at `speed` m/s, `phase` through its stroke at tick 0. */
function swimming(rig: FigureRig, speed: number, phase = 0): FigureStateData {
  return {
    mode: 'swim',
    speed,
    strideRate: figureStrokeRate(rig, speed),
    phaseAt: phase,
    phaseAtTick: 0,
    modeAtTick: -1000,
  };
}

/** Joint positions in figure space (the origin on the water's surface for a swimmer). */
function positions(
  rig: FigureRig,
  state: FigureStateData,
  tick = 0,
  water?: { swim?: number; depth?: number },
): Float32Array {
  const pose = evaluatePose(rig, state, tick, {
    tickRate: TICK_RATE,
    seed: 5,
    ...(water ? { water } : {}),
  });
  const model = new Float32Array(rig.joints.length * 7);
  poseModelSpace(pose, model);
  return model;
}

const at = (rig: FigureRig, model: Float32Array, name: string): [number, number, number] => {
  const i = rig.index[name] as number;
  return [model[i * 7] as number, model[i * 7 + 1] as number, model[i * 7 + 2] as number];
};

/** The largest distance any joint moved between two poses, meters. */
function largestMove(rig: FigureRig, a: Float32Array, b: Float32Array): number {
  let most = 0;
  for (let j = 0; j < rig.joints.length; j++)
    most = Math.max(
      most,
      Math.hypot(
        (a[j * 7] as number) - (b[j * 7] as number),
        (a[j * 7 + 1] as number) - (b[j * 7 + 1] as number),
        (a[j * 7 + 2] as number) - (b[j * 7 + 2] as number),
      ),
    );
  return most;
}

const SPEEDS = [0, 0.2, 0.5, 0.9, 1.2, 1.5, 1.8, 4.8];

describe('swimming', () => {
  it('strokes once every 1.15 statures through the water, and treads when still', () => {
    expect(figureStrokeRate(adult, 0)).toBe(0);
    expect(figureStrokeRate(adult, 1.2)).toBeCloseTo(1.2 / (FIGURE_STROKE_LENGTH * adult.height));
  });

  it('keeps the head above the water and the body under it, whatever the stroke or stature', () => {
    for (const rig of bodies)
      for (const speed of SPEEDS)
        for (let phase = 0; phase < 1; phase += 1 / 16) {
          const state = swimming(rig, speed, phase);
          const tick = phase * 90;
          const pose = evaluatePose(rig, state, tick, { tickRate: TICK_RATE, seed: 5 });
          const eye = socketTransform(rig, pose, 'eye');
          const top = socketTransform(rig, pose, 'head.top');
          expect(eye?.pos[1], `${rig.height} @${speed} ${phase}`).toBeGreaterThan(0.03);
          expect(top?.pos[1]).toBeGreaterThan(0.1);
          const model = positions(rig, state, tick);
          // The pelvis is well under, and the swimmer lies within a body's length of the origin.
          expect(at(rig, model, 'hips')[1]).toBeLessThan(-0.05);
          for (let j = 0; j < rig.joints.length; j++)
            expect(Math.hypot(model[j * 7] as number, model[j * 7 + 2] as number)).toBeLessThan(
              1.05 * rig.height,
            );
        }
  });

  it('lies out with the legs trailing when it strokes, and stands upright treading', () => {
    const tread = positions(adult, swimming(adult, 0));
    const stroke = positions(adult, swimming(adult, 1.2));
    const length = (model: Float32Array) =>
      at(adult, model, 'neck')[2] - at(adult, model, 'foot.l')[2];
    expect(length(stroke)).toBeGreaterThan(1.1);
    expect(length(tread)).toBeLessThan(0.7);
    expect(at(adult, tread, 'foot.l')[1]).toBeLessThan(at(adult, stroke, 'foot.l')[1]);
  });

  it('pulls both arms alike in the breaststroke, and in turn in the crawl', () => {
    for (let phase = 0; phase < 1; phase += 0.1) {
      const breast = positions(adult, swimming(adult, 1.2, phase));
      const l = at(adult, breast, 'hand.l');
      const r = at(adult, breast, 'hand.r');
      expect(l[0]).toBeGreaterThan(0);
      expect(l[0] + r[0]).toBeCloseTo(0, 1);
      expect(l[1]).toBeCloseTo(r[1], 1);
      expect(l[2]).toBeCloseTo(r[2], 1);
    }
    // Half a stroke apart: one hand reaches forward as the other pushes back past the hip.
    const crawl = positions(adult, swimming(adult, 1.8, 0.45));
    expect(Math.abs(at(adult, crawl, 'hand.l')[2] - at(adult, crawl, 'hand.r')[2])).toBeGreaterThan(
      0.5,
    );
  });

  it('never jumps as it speeds up, slows down, or goes round its stroke', () => {
    // Changing stroke is a big move: setting off, the feet swing a metre and a half from under the
    // body to trailing behind it, and going from breaststroke to crawl a hand crosses a metre. Each
    // is spread over a range of speeds a host eases through (EarthAvatar over half a second): the
    // most a joint moves for a 0.05 m/s step was 21.6 cm (a hand, at 1.45 m/s).
    for (let speed = 0; speed <= 2; speed += 0.05) {
      for (const phase of [0, 0.3, 0.7]) {
        const a = positions(adult, swimming(adult, speed, phase), 30);
        const b = positions(adult, swimming(adult, speed + 0.05, phase), 30);
        expect(largestMove(adult, a, b), `@${speed} ${phase}`).toBeLessThan(0.25);
      }
    }
    for (const speed of [1.2, 1.8])
      for (let phase = 0; phase < 1; phase += 1 / 64) {
        const a = positions(adult, swimming(adult, speed, phase));
        const b = positions(adult, swimming(adult, speed, phase + 1 / 64));
        expect(largestMove(adult, a, b), `@${speed} ${phase}`).toBeLessThan(0.15);
      }
    // Treading, from one frame to the next.
    for (let tick = 0; tick < 240; tick += 1) {
      const a = positions(adult, swimming(adult, 0), tick);
      const b = positions(adult, swimming(adult, 0), tick + 1);
      expect(largestMove(adult, a, b)).toBeLessThan(0.04);
    }
  });

  it('blends a standing body into a swimmer as the host eases it afloat', () => {
    const idle: FigureStateData = { ...swimming(adult, 0), mode: 'idle' };
    const standing = positions(adult, idle, 20);
    const afloat = positions(adult, swimming(adult, 0), 20);
    expect(largestMove(adult, positions(adult, idle, 20, { swim: 0 }), standing)).toBe(0);
    expect(largestMove(adult, positions(adult, idle, 20, { swim: 1 }), afloat)).toBeLessThan(1e-6);
    let last = standing;
    for (let swim = 0.1; swim <= 1.0001; swim += 0.1) {
      const next = positions(adult, idle, 20, { swim });
      expect(largestMove(adult, last, next)).toBeLessThan(0.2);
      last = next;
    }
  });

  it('lifts a wader’s hands clear of deep water, and leaves the shallows alone', () => {
    for (const mode of ['idle', 'walk'] as const) {
      const state: FigureStateData = {
        ...swimming(adult, mode === 'walk' ? 0.9 : 0),
        mode,
        strideRate: mode === 'walk' ? 0.8 : 0,
      };
      const dry = positions(adult, state, 12);
      expect(largestMove(adult, positions(adult, state, 12, { depth: 0.3 }), dry)).toBe(0);
      for (const depth of [1, 1.2]) {
        const wet = positions(adult, state, 12, { depth });
        for (const hand of ['hand.l', 'hand.r']) {
          expect(at(adult, wet, hand)[1]).toBeGreaterThan(depth);
          expect(at(adult, wet, hand)[1]).toBeLessThan(depth + 0.3);
        }
        // The legs walk on as they would on land.
        expect(at(adult, wet, 'foot.l')).toEqual(at(adult, dry, 'foot.l'));
      }
    }
  });

  it('paddles a dog low in the water with its head up', () => {
    for (const speed of [0, 1]) {
      for (let phase = 0; phase < 1; phase += 0.25) {
        const pose = evaluatePose(dog, swimming(dog, speed, phase), phase * 60, {
          tickRate: TICK_RATE,
        });
        expect(socketTransform(dog, pose, 'eye')?.pos[1]).toBeGreaterThan(0);
        const model = new Float32Array(dog.joints.length * 7);
        poseModelSpace(pose, model);
        expect(at(dog, model, 'hips')[1]).toBeLessThan(0);
      }
    }
  });

  it('is deterministic', () => {
    const a = evaluatePose(adult, swimming(adult, 1.4, 0.37), 41.5, {
      tickRate: TICK_RATE,
      seed: 9,
    });
    const b = evaluatePose(adult, swimming(adult, 1.4, 0.37), 41.5, {
      tickRate: TICK_RATE,
      seed: 9,
    });
    expect([...a.local]).toEqual([...b.local]);
  });
});
