import { TransportNetwork, type TransportNetworkDocument } from '@bendyline/molen-ambient/kernel';
import { describe, expect, it } from 'vitest';
import { WalkAutopilot } from '../src/client/autopilot';

/** Streets 80 m apart with footways, three blocks each way. */
function town(): TransportNetwork {
  const ways: TransportNetworkDocument['ways'] = [];
  for (let i = 0; i <= 3; i++) {
    const c = i * 80 - 120;
    const street = { class: 'road' as const, subclass: 'residential' };
    ways.push({
      id: `ew${i}`,
      ...street,
      points: [
        [-120, c],
        [120, c],
      ],
    });
    ways.push({
      id: `ns${i}`,
      ...street,
      points: [
        [c, -120],
        [c, 120],
      ],
    });
  }
  const net = new TransportNetwork();
  net.addDocument({ format: 'molen/transport-network@1', ways, sidewalks: true });
  return net;
}

const wrap = (angle: number): number => angle - 2 * Math.PI * Math.round(angle / (2 * Math.PI));

/** Walk as the view's walker does: forward and right of the view's heading, at walking pace. */
function walk(
  pilot: WalkAutopilot,
  net: TransportNetwork | undefined,
  seconds: number,
  feet = { x: -100, z: -36 },
  look = { yaw: 0 },
  looked: (t: number) => boolean = () => false,
) {
  const dt = 1 / 30;
  let distance = 0;
  let stray = 0;
  let stood = 0;
  let heading = 0;
  for (let t = 0; t < seconds; t += dt) {
    const stride = pilot.step(net, feet, look, dt, looked(t));
    if (!stride.walking) {
      stood++;
      continue;
    }
    expect(Math.hypot(stride.forward, stride.right)).toBeCloseTo(1, 6);
    const dx = (Math.cos(look.yaw) * stride.forward - Math.sin(look.yaw) * stride.right) * 1.5 * dt;
    const dz = (Math.sin(look.yaw) * stride.forward + Math.cos(look.yaw) * stride.right) * 1.5 * dt;
    feet.x += dx;
    feet.z += dz;
    distance += Math.hypot(dx, dz);
    heading = Math.atan2(dz, dx);
    stray = Math.max(stray, net?.laneAt(feet.x, feet.z, { class: 'walk' })?.distance ?? 99);
  }
  return { distance, stray, stood, heading, feet, look };
}

describe('WalkAutopilot', () => {
  it('walks the footways without stopping and turns the view the way it goes', () => {
    const run = walk(new WalkAutopilot(), town(), 300);
    expect(run.stood).toBe(0);
    expect(run.distance).toBeGreaterThan(445);
    expect(run.stray).toBeLessThan(12);
    // Left alone, the view has come round to the way the walker is going.
    expect(Math.abs(wrap(run.heading - run.look.yaw))).toBeLessThan(0.2);
  });

  it('walks the same route while the viewer looks elsewhere', () => {
    const net = town();
    const alone = walk(new WalkAutopilot(), net, 120);
    // The viewer keeps the view turned away for the whole walk.
    const look = { yaw: 2 };
    const looking = walk(new WalkAutopilot(), net, 120, { x: -100, z: -36 }, look, () => true);
    expect(look.yaw).toBe(2);
    expect(looking.stood).toBe(0);
    expect(looking.distance).toBeCloseTo(alone.distance, 3);
    expect(looking.stray).toBeLessThan(12);
  });

  it('lets the view go again a moment after the viewer stops turning it', () => {
    const look = { yaw: 2.5 };
    const run = walk(new WalkAutopilot(), town(), 30, { x: -60, z: -36 }, look, (t) => t < 10);
    expect(Math.abs(wrap(run.heading - look.yaw))).toBeLessThan(0.2);
  });

  it('stands where there is no network or no footway in reach, and sets off when there is', () => {
    const pilot = new WalkAutopilot();
    const feet = { x: -100, z: -36 };
    const none = walk(pilot, undefined, 2, feet);
    expect(none.distance).toBe(0);
    expect(none.stood).toBe(60);
    const far = walk(pilot, town(), 2, { x: 5000, z: 5000 });
    expect(far.distance).toBe(0);
    // A view rebuilt with a new network: the same autopilot walks on it.
    const on = walk(pilot, town(), 10, feet);
    expect(on.stood).toBe(0);
    expect(on.distance).toBeGreaterThan(14);
  });
});
