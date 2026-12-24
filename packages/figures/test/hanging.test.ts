import type { AircraftStateData } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import { molenAircraft } from '../../kernel/test/helpers/entities';
import type { FigureData } from '../src/kernel/components';
import { resolveFigureDescriptor } from '../src/kernel/descriptor';
import { evaluatePose, poseModelSpace } from '../src/kernel/pose';
import { harnessPose } from '../src/kernel/riding';
import { deriveRig } from '../src/kernel/rig';

const glider = molenAircraft('molen.entities.aircraft.hang_glider');
const seat = {
  id: 'driver',
  role: 'driver' as const,
  position: glider.spec.pilotEye as [number, number, number],
};
type Point = [number, number, number];

/** Where a pilot's joints are in the craft's own frame, for a body and how far they lie down. */
function joints(figure: FigureData, state: Partial<AircraftStateData>) {
  const rig = deriveRig(resolveFigureDescriptor(figure));
  const hanging = harnessPose(glider, state as AircraftStateData, seat);
  if (!hanging) throw new Error('No harness');
  const pose = evaluatePose(rig, undefined, 0, { tickRate: 60, hanging });
  const model = poseModelSpace(pose, new Float32Array(rig.joints.length * 7));
  return (name: string): Point => {
    const o = (rig.index[name] as number) * 7;
    return [0, 1, 2].map((k) => (model[o + k] as number) + (seat.position[k] as number)) as Point;
  };
}
const apart = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const bodies = [
  // How near the wrist comes to a grip: a short pilot's arms are straight before they reach it.
  ['an adult', { preset: 'human.adult' }, 0.12],
  ['a tall one', { preset: 'human.adult', height: 1.92 }, 0.12],
  ['a short one', { preset: 'human.adult', height: 1.55 }, 0.2],
] as const;

describe('hanging in a harness', () => {
  const held = glider.spec.harness?.seats.driver;
  if (!held) throw new Error('No pilot');

  it.each(bodies)('%s stands on the ground with both hands on the frame', (_, figure, reach) => {
    const at = joints(figure, { prone: 0 });
    for (const foot of ['foot.l', 'foot.r']) {
      expect(at(foot)[1]).toBeGreaterThan(0.02);
      expect(at(foot)[1]).toBeLessThan(0.2);
    }
    expect(at('head')[1]).toBeGreaterThan(at('hips')[1] + 0.4);
    expect(apart(at('hand.l'), held.carry?.[0] as Point)).toBeLessThan(reach);
    expect(apart(at('hand.r'), held.carry?.[1] as Point)).toBeLessThan(reach);
  });

  it.each(bodies)('%s lies face down in flight, hands on the bar', (_, figure, reach) => {
    const at = joints(figure, { prone: 1 });
    expect(apart(at('hips'), held.hips)).toBeLessThan(0.02);
    // Head ahead of the hips and a little above them, feet as far behind.
    expect(at('head')[2]).toBeGreaterThan(at('hips')[2] + 0.35);
    expect(Math.abs(at('head')[1] - at('hips')[1])).toBeLessThan(0.3);
    expect(at('foot.l')[2]).toBeLessThan(at('hips')[2] - 0.6);
    expect(Math.abs(at('foot.l')[1] - at('hips')[1])).toBeLessThan(0.3);
    expect(apart(at('hand.l'), held.grips[0])).toBeLessThan(reach);
    expect(apart(at('hand.r'), held.grips[1])).toBeLessThan(reach);
  });

  it('moves the body with the bar and the roll, not the hands', () => {
    const still = joints({ preset: 'human.adult' }, { prone: 1 });
    const pulled = joints({ preset: 'human.adult' }, { prone: 1, elevator: -1, rollRate: 0.5 });
    expect(pulled('hips')[2]).toBeGreaterThan(still('hips')[2] + 0.1);
    expect(pulled('hips')[0]).toBeLessThan(still('hips')[0] - 0.1);
    expect(apart(pulled('hand.l'), still('hand.l'))).toBeLessThan(0.1);
  });
});
