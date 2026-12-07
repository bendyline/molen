import { describe, expect, it } from 'vitest';
import { FlyController } from '../src/navigation/fly';
import { FollowController } from '../src/navigation/follow';
import { idleNavigationInput, type NavigationInput } from '../src/navigation/input-source';
import { type NavigationEnvironment, OrbitController } from '../src/navigation/orbit';

const flat: NavigationEnvironment = { groundHeight: () => 0 };
const unloaded: NavigationEnvironment = { groundHeight: () => undefined };

function input(patch: Partial<NavigationInput> = {}): NavigationInput {
  return { ...idleNavigationInput(), ...patch };
}

function run(orbit: OrbitController, seconds: number, patch: Partial<NavigationInput> = {}) {
  let pose = orbit.update(0, input(), flat);
  for (let t = 0; t < seconds; t += 1 / 60) pose = orbit.update(1 / 60, input(patch), flat);
  return pose;
}

describe('orbit navigation', () => {
  const start = {
    target: [0, 0, 0] as [number, number, number],
    range: 1000,
    heading: 0,
    pitch: 0.5,
  };

  it('frames the target from behind the compass heading, tilted down by pitch', () => {
    const north = new OrbitController(start).update(0, input(), flat);
    // Looking north (-Z) means standing south (+Z) of the target and above it.
    expect(north.position[0]).toBeCloseTo(0, 6);
    expect(north.position[2]).toBeCloseTo(1000 * Math.cos(0.5), 6);
    expect(north.position[1]).toBeCloseTo(1000 * Math.sin(0.5), 6);
    expect(north.direction[2]).toBeLessThan(0);
    const east = new OrbitController({ ...start, heading: Math.PI / 2 }).update(0, input(), flat);
    expect(east.direction[0]).toBeGreaterThan(0.8);
    expect(east.position[0]).toBeLessThan(-800);
  });

  it('zooms geometrically and clamps range and pitch', () => {
    const orbit = new OrbitController(start, { minRange: 100, maxRange: 5000 });
    orbit.update(0, input({ zoom: Math.log(2) }), flat);
    orbit.set({});
    expect(orbit.state.range).toBeCloseTo(500, 6);
    orbit.set({ range: 1, pitch: 3 });
    expect(orbit.state.range).toBe(100);
    expect(orbit.state.pitch).toBeLessThan(Math.PI / 2);
  });

  it('eases back inside tightened range limits, including a running fly-to', () => {
    const orbit = new OrbitController({ ...start, range: 20_000 });
    orbit.setRangeLimits({ maxRange: 5_000 });
    expect(orbit.rangeLimits).toEqual({ minRange: 20, maxRange: 5_000 });
    run(orbit, 2);
    expect(orbit.state.range).toBeCloseTo(5_000, 0);
    orbit.flyTo({ range: 50_000 });
    orbit.setRangeLimits({ maxRange: 3_000 });
    run(orbit, 4);
    expect(orbit.state.range).toBeCloseTo(3_000, 0);
    orbit.set({ range: 1 });
    expect(orbit.state.range).toBe(20);
    expect(() => orbit.setRangeLimits({ minRange: 10, maxRange: 5 })).toThrow(RangeError);
  });

  it('pans the ground under the pointer and moves along the heading with keys', () => {
    const dragged = new OrbitController(start, { smoothing: 0 });
    dragged.update(1 / 60, input({ pan: [100, 0] }), flat);
    // Dragging right pulls the map right: the target moves west (-X) while facing north.
    expect(dragged.state.target[0]).toBeLessThan(0);
    const keyed = new OrbitController({ ...start, heading: Math.PI / 2 }, { smoothing: 0 });
    run(keyed, 0.5, { move: { forward: 1, right: 0, up: 0 } });
    expect(keyed.state.target[0]).toBeGreaterThan(300);
    expect(Math.abs(keyed.state.target[2])).toBeLessThan(1e-6);
  });

  it('rises and sinks straight up and down with ascend, keeping its place, heading and tilt', () => {
    const orbit = new OrbitController(start, { smoothing: 0 });
    const before = run(orbit, 0);
    const risen = run(orbit, 1, { ascend: 1 });
    // Three times as high after a second, over the same ground, looking the same way.
    expect(risen.position[1] / before.position[1]).toBeCloseTo(3, 6);
    expect(risen.position[0]).toBeCloseTo(before.position[0], 6);
    expect(risen.position[2]).toBeCloseTo(before.position[2], 6);
    expect(orbit.state.pitch).toBeCloseTo(start.pitch, 9);
    expect(orbit.state.heading).toBeCloseTo(start.heading, 9);
    for (let axis = 0; axis < 3; axis++)
      expect(risen.direction[axis]).toBeCloseTo(before.direction[axis] as number, 9);
    // Looking north, the target slid north (-Z) as the camera rose behind it.
    expect(orbit.state.target[2]).toBeLessThan(-1000);
    const sunk = run(orbit, 1, { ascend: -1 });
    expect(sunk.position[1]).toBeCloseTo(before.position[1], 6);
    expect(sunk.position[2]).toBeCloseTo(before.position[2], 6);
    expect(orbit.state.target[2]).toBeCloseTo(0, 6);
    // Shift climbs faster.
    const sprinting = new OrbitController(start, { smoothing: 0 });
    expect(run(sprinting, 1, { ascend: 1, sprint: true }).position[1]).toBeGreaterThan(
      risen.position[1] * 2,
    );
  });

  it('tilts down to keep rising at its farthest range, and stops looking straight down', () => {
    const orbit = new OrbitController({ ...start, pitch: 0.2 }, { smoothing: 0, maxRange: 2000 });
    const before = run(orbit, 0);
    let pose = before;
    for (let second = 0; second < 2; second++) {
      const height = pose.position[1];
      pose = run(orbit, 1, { ascend: 1 });
      expect(pose.position[1]).toBeGreaterThan(height);
      expect(pose.position[2]).toBeCloseTo(before.position[2], 6);
    }
    expect(orbit.state.range).toBeCloseTo(2000, 6);
    expect(orbit.state.pitch).toBeGreaterThan(0.2);
    pose = run(orbit, 5, { ascend: 1 });
    // The ceiling: the farthest range, looking straight down.
    expect(pose.position[1]).toBeCloseTo(2000 * Math.sin(Math.PI / 2 - 0.01), 3);
    expect(run(orbit, 1, { ascend: 1 }).position[1]).toBeCloseTo(pose.position[1], 6);
  });

  it('flattens to keep sinking at its nearest range, down to the clearance', () => {
    const orbit = new OrbitController({ ...start, range: 200, pitch: 1 }, { smoothing: 0 });
    const before = run(orbit, 0);
    const pose = run(orbit, 6, { ascend: -1 });
    expect(orbit.state.range).toBeCloseTo(20, 9);
    expect(orbit.state.pitch).toBeCloseTo(0.08, 6);
    expect(pose.position[1]).toBe(3);
    expect(pose.position[2]).toBeCloseTo(before.position[2], 6);
  });

  it('rotates with drags and twists and eases toward the goal', () => {
    const orbit = new OrbitController(start);
    const first = orbit.update(1 / 60, input({ look: [200, 0] }), flat);
    expect(orbit.state.heading).toBeLessThan(0);
    expect(orbit.state.heading).toBeGreaterThan(-1);
    run(orbit, 1);
    expect(orbit.state.heading).toBeCloseTo(-1, 3);
    expect(first.position).not.toEqual(orbit.update(0, input(), flat).position);
    const twisted = new OrbitController(start, { smoothing: 0 });
    twisted.update(1 / 60, input({ twist: 0.3 }), flat);
    expect(twisted.state.heading).toBeCloseTo(-0.3, 9);
  });

  it('flies to a distant framing, rising mid-flight, and lands exactly', () => {
    const orbit = new OrbitController(start);
    orbit.flyTo({ target: [50_000, 0, 0], range: 800, heading: 1 }, { durationMs: 1000 });
    expect(orbit.flying).toBe(true);
    let peak = 0;
    for (let i = 0; i < 70; i++) {
      orbit.update(1 / 60, input(), flat);
      peak = Math.max(peak, orbit.state.range);
    }
    expect(peak).toBeGreaterThan(20_000);
    expect(orbit.flying).toBe(false);
    expect(orbit.state.target[0]).toBeCloseTo(50_000, 6);
    expect(orbit.state.range).toBeCloseTo(800, 6);
    expect(orbit.state.heading).toBeCloseTo(1, 9);
  });

  it('cancels a fly-to when the user takes over', () => {
    const orbit = new OrbitController(start);
    orbit.flyTo({ target: [5000, 0, 0] }, { durationMs: 1000 });
    orbit.update(0.2, input(), flat);
    orbit.update(1 / 60, input({ look: [10, 0] }), flat);
    expect(orbit.flying).toBe(false);
    run(orbit, 2);
    expect(orbit.state.target[0]).toBeLessThan(5000);
    const rising = new OrbitController(start);
    rising.flyTo({ target: [5000, 0, 0] }, { durationMs: 1000 });
    rising.update(0.2, input(), flat);
    rising.update(1 / 60, input({ ascend: 1 }), flat);
    expect(rising.flying).toBe(false);
  });

  it('settles the target onto streamed ground and keeps the camera above it', () => {
    const orbit = new OrbitController({ ...start, pitch: 0.1, range: 200 }, { minClearance: 5 });
    const hill: NavigationEnvironment = { groundHeight: () => 300 };
    let pose = orbit.update(0, input(), unloaded);
    expect(pose.lookAt[1]).toBe(0);
    for (let i = 0; i < 120; i++) pose = orbit.update(1 / 60, input(), hill);
    expect(pose.lookAt[1]).toBeCloseTo(300, 0);
    expect(pose.position[1]).toBeGreaterThanOrEqual(305 - 1e-6);
  });
});

describe('fly navigation', () => {
  it('moves faster the higher it flies and never goes below the ground', () => {
    const low = new FlyController([0, 10, 0], { yaw: 0, pitch: 0 });
    const high = new FlyController([0, 5000, 0], { yaw: 0, pitch: 0 });
    const forward = input({ move: { forward: 1, right: 0, up: 0 } });
    low.update(1, forward, flat);
    high.update(0.1, forward, flat);
    expect(high.position[0] - 0).toBeGreaterThan((low.position[0] - 0) * 10);
    const diving = new FlyController([0, 10, 0], { yaw: 0, pitch: 0 }, { minClearance: 4 });
    for (let i = 0; i < 60; i++)
      diving.update(1 / 30, input({ move: { forward: 0, right: 0, up: -1 } }), flat);
    expect(diving.position[1]).toBe(4);
  });

  it('climbs with ascend as with up, and not faster with both held', () => {
    const up = new FlyController([0, 100, 0], { yaw: 0, pitch: 0 });
    const ascending = new FlyController([0, 100, 0], { yaw: 0, pitch: 0 });
    const both = new FlyController([0, 100, 0], { yaw: 0, pitch: 0 });
    up.update(0.1, input({ move: { forward: 0, right: 0, up: 1 } }), flat);
    ascending.update(0.1, input({ ascend: 1 }), flat);
    both.update(0.1, input({ move: { forward: 0, right: 0, up: 1 }, ascend: 1 }), flat);
    expect(ascending.position[1]).toBeGreaterThan(100);
    expect(ascending.position).toEqual(up.position);
    expect(both.position).toEqual(up.position);
  });

  it('turns with look input and strafes along its right-hand side', () => {
    const fly = new FlyController([0, 100, 0], { yaw: -Math.PI / 2, pitch: 0 });
    const pose = fly.update(0.1, input({ move: { forward: 0, right: 1, up: 0 } }), flat);
    // Facing north, right is east.
    expect(pose.position[0]).toBeGreaterThan(0);
    fly.update(0.1, input({ look: [100, 0] }), flat);
    expect(fly.yaw).toBeGreaterThan(-Math.PI / 2);
  });
});

describe('follow navigation', () => {
  it('trails behind the subject and swings back after a look', () => {
    const follow = new FollowController({ distance: 6, height: 2, smoothing: 0 });
    const subject = { position: [0, 0, 0] as [number, number, number], heading: 0 };
    const pose = follow.update(1 / 60, subject, input(), flat);
    // Facing north, behind is south (+Z).
    expect(pose.position[2]).toBeCloseTo(6, 6);
    expect(pose.position[1]).toBeCloseTo(2, 6);
    follow.update(1 / 60, subject, input({ look: [300, 0] }), flat);
    const swung = follow.update(0, subject, input(), flat);
    expect(Math.abs(swung.position[0])).toBeGreaterThan(1);
    let settled = swung;
    for (let i = 0; i < 600; i++) settled = follow.update(1 / 60, subject, input(), flat);
    expect(Math.abs(settled.position[0])).toBeLessThan(0.05);
  });

  it('eases toward a moving subject instead of welding to it', () => {
    const follow = new FollowController({ smoothing: 0.5 });
    const at = (z: number) => ({ position: [0, 0, z] as [number, number, number], heading: 0 });
    follow.update(0, at(0), input(), flat);
    const lagging = follow.update(1 / 60, at(-10), input(), flat);
    expect(lagging.position[2]).toBeGreaterThan(-10 + 6);
    follow.reset();
    expect(follow.update(1 / 60, at(-10), input(), flat).position[2]).toBeCloseTo(-4, 1);
  });

  it('keeps out of the water as well as the ground, tilted all the way down', () => {
    // A swimmer's feet hang 1.25 m under the surface at 0, over a bed far below.
    const subject = { position: [0, -1.25, 0] as [number, number, number], heading: 0 };
    const deep = { groundHeight: () => -20 };
    const wet = { ...deep, waterHeight: () => 0 };
    const tilted = (environment: typeof deep) => {
      const follow = new FollowController({ distance: 4.5, height: 1.9, smoothing: 0 });
      let pose = follow.update(1 / 60, subject, input({ look: [0, -1000] }), environment);
      for (let i = 0; i < 10; i++)
        pose = follow.update(1 / 60, subject, input({ look: [0, -1000] }), environment);
      return pose.position[1];
    };
    // Without the water's height it dips under the surface.
    expect(tilted(deep)).toBeLessThan(0);
    expect(tilted(wet)).toBeCloseTo(0.35, 6);
    // Dry ground leaves it where it was.
    expect(tilted({ ...deep, waterHeight: () => null } as typeof wet)).toBeCloseTo(tilted(deep), 6);
  });
});
