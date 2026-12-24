import { describe, expect, it } from 'vitest';
import {
  CourseWatch,
  type CrossingGate,
  MAX_STEP,
  MISS_REACH,
} from '../src/client/course-crossing';

/** A gate 8 m wide across the way north (-z) at the origin. */
const gate = (over: Partial<CrossingGate> = {}): CrossingGate => ({
  id: 'g1',
  x: 0,
  y: 100,
  z: 0,
  dx: 0,
  dz: -1,
  half: 4,
  height: 12,
  shape: 'gate',
  ...over,
});

const at = (x: number, z: number, y = 100): { x: number; y: number; z: number } => ({ x, y, z });

describe('course watch', () => {
  it('times a pass between two frames by how far along the way the gate was', () => {
    const watch = new CourseWatch();
    expect(watch.update(at(0, 3), 10, [gate()])).toEqual([]);
    const [crossing] = watch.update(at(0, -1), 10.1, [gate()]);
    expect(crossing).toMatchObject({ gate: 'g1', inside: true, forward: true });
    expect(crossing?.time).toBeCloseTo(10.075, 9);
    expect(crossing?.speed).toBeCloseTo(40, 6);
    // Going on, it is not passed again.
    expect(watch.update(at(0, -5), 10.2, [gate()])).toEqual([]);
  });

  it('gives the side it was passed on, and tells a pass beside it from one through it', () => {
    const watch = new CourseWatch();
    watch.update(at(3, 1), 0, [gate()]);
    // Heading north, east is to the right.
    expect(watch.update(at(3, -1), 1, [gate()])[0]).toMatchObject({ inside: true, offset: 3 });
    watch.cut();
    watch.update(at(-9, 1), 2, [gate()]);
    expect(watch.update(at(-9, -1), 3, [gate()])[0]).toMatchObject({ inside: false, offset: -9 });
    watch.cut();
    const far = 4 + MISS_REACH + 1;
    watch.update(at(far, 1), 4, [gate()]);
    expect(watch.update(at(far, -1), 5, [gate()])).toEqual([]);
  });

  it('says which way it was passed, and counts a stop on the line once', () => {
    const watch = new CourseWatch();
    watch.update(at(0, -1), 0, [gate()]);
    expect(watch.update(at(0, 1), 1, [gate()])[0]).toMatchObject({ inside: true, forward: false });
    watch.cut();
    watch.update(at(0, 1), 2, [gate()]);
    expect(watch.update(at(0, 0), 3, [gate()])).toHaveLength(1);
    expect(watch.update(at(0, -1), 4, [gate()])).toEqual([]);
  });

  it('is not passed by someone flying over it, and a hoop is a circle', () => {
    const watch = new CourseWatch();
    watch.update(at(0, 1, 130), 0, [gate()]);
    expect(watch.update(at(0, -1, 130), 1, [gate()])[0]).toMatchObject({
      inside: false,
      height: 30,
    });
    const hoop = gate({ shape: 'hoop', half: 10, y: 200 });
    const through = (x: number, y: number): boolean | undefined => {
      watch.cut();
      watch.update(at(x, 1, y), 0, [hoop]);
      return watch.update(at(x, -1, y), 1, [hoop])[0]?.inside;
    };
    // Its middle is a radius above its base; the corners of its square are outside it.
    expect(through(0, 210)).toBe(true);
    expect(through(8, 210)).toBe(true);
    expect(through(8, 218)).toBe(false);
  });

  it('reports a target once on coming down in it, and again after leaving it', () => {
    const target = gate({ shape: 'target', half: 10, height: 2 });
    const watch = new CourseWatch();
    watch.update(at(0, 20, 110), 0, [target]);
    // Over it, still in the air.
    expect(watch.update(at(0, 6, 106), 1, [target])).toEqual([]);
    const [down] = watch.update(at(3, 4, 101), 2, [target]);
    expect(down).toMatchObject({ inside: true, offset: 5 });
    expect(watch.update(at(0, 0), 3, [target])).toEqual([]);
    expect(watch.update(at(0, -20), 4, [target])).toEqual([]);
    expect(watch.update(at(0, -5), 5, [target])).toHaveLength(1);
  });

  it('times walking into a target from where it crossed the edge', () => {
    const target = gate({ shape: 'target', half: 10, height: 2 });
    const watch = new CourseWatch();
    watch.update(at(0, 14), 0, [target]);
    expect(watch.update(at(0, 6), 2, [target])[0]?.time).toBeCloseTo(1, 9);
  });

  it('takes a jump, a cut or a clock set back for no travel at all', () => {
    const watch = new CourseWatch();
    watch.update(at(0, MAX_STEP), 0, [gate()]);
    expect(watch.update(at(0, -1), 1, [gate()])).toEqual([]);
    watch.update(at(0, 5), 2, [gate()]);
    watch.cut();
    expect(watch.update(at(0, -5), 3, [gate()])).toEqual([]);
    watch.update(at(0, 5), 4, [gate()]);
    expect(watch.update(at(0, -5), 1, [gate()])).toEqual([]);
    // Set down inside a target is not reaching it.
    const target = gate({ shape: 'target', half: 10, height: 2 });
    watch.cut();
    expect(watch.update(at(0, 0), 5, [target])).toEqual([]);
    expect(watch.update(at(0, 1), 6, [target])).toEqual([]);
  });

  it('gives several gates passed in one frame in the order they were met', () => {
    const gates = [gate({ id: 'far', z: -8 }), gate({ id: 'near', z: -2 })];
    const watch = new CourseWatch();
    watch.update(at(0, 0), 0, gates);
    expect(watch.update(at(0, -10), 1, gates).map((c) => c.gate)).toEqual(['near', 'far']);
  });
});
