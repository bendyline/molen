// Rings, splashes and wakes around people in water (swim-effects.ts).
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { SwimEffects, type SwimEffectsSubject } from '../src/client/swim-effects';

const DT = 1 / 60;

const subject = (over: Partial<SwimEffectsSubject> = {}): SwimEffectsSubject => ({
  id: 'walker',
  water: 'dry',
  x: 0,
  z: 0,
  speed: 0,
  heading: 0,
  ...over,
});

/** Run `seconds` of frames for one subject that `at(t)` describes, returning the rings seen. */
function run(effects: SwimEffects, seconds: number, at: (t: number) => SwimEffectsSubject): number {
  let most = 0;
  for (let i = 0; i < seconds * 60; i++) {
    effects.update([at(i * DT)], DT);
    most = Math.max(most, effects.active);
  }
  return most;
}

describe('swim effects', () => {
  it('draws nothing around someone on dry ground, and builds nothing until someone swims', () => {
    const effects = new SwimEffects();
    expect(run(effects, 3, () => subject({ speed: 1.5 }))).toBe(0);
    expect(effects.group.children).toHaveLength(0);
    effects.dispose();
  });

  it('lets go of everything it drew when disposed', () => {
    const effects = new SwimEffects();
    run(effects, 1, (t) =>
      subject({ water: 'swimming', surface: 0, speed: 1.2, z: -1.2 * t, stroke: (0.6 * t) % 1 }),
    );
    const parent = new THREE.Group();
    parent.add(effects.group);
    expect(effects.group.children.length).toBeGreaterThan(0);
    // Foam is no floor to a walker (a ring once stood a swimmer on the water) and no target for
    // a ray.
    for (const child of effects.group.children) {
      expect(child.userData.walkIgnore).toBe(true);
      const hits: THREE.Intersection[] = [];
      child.raycast(
        new THREE.Raycaster(new THREE.Vector3(0, 5, 0), new THREE.Vector3(0, -1, 0)),
        hits,
      );
      expect(hits).toHaveLength(0);
    }
    effects.dispose();
    expect(effects.group.parent).toBeNull();
    expect(effects.group.children).toHaveLength(0);
    expect(effects.active).toBe(0);
    // Updates after a dispose do nothing.
    effects.update([subject({ water: 'swimming', surface: 0 })], DT);
    expect(effects.group.children).toHaveLength(0);
  });

  it('splashes where someone goes in, harder for a fall, then rings as they tread', () => {
    const effects = new SwimEffects();
    run(effects, 0.5, () => subject());
    // Falling in from a jetty, 6 m/s.
    effects.update([subject({ water: 'swimming', surface: 2, fall: 6 })], DT);
    const splash = run(effects, 0.3, () => subject({ water: 'swimming', surface: 2 }));
    expect(splash).toBeGreaterThanOrEqual(3);
    // Treading water: a ring every so often, at the surface.
    const treading = run(effects, 4, () => subject({ water: 'swimming', surface: 2 }));
    expect(treading).toBeGreaterThan(0);
    for (const ring of effects.group.children)
      if (ring.visible) expect(ring.position.y).toBeCloseTo(2.03, 3);
    effects.dispose();
  });

  it('rings each stroke and leaves a wake swimming, but no wake treading', () => {
    const effects = new SwimEffects();
    const swimming = (t: number) =>
      subject({ water: 'swimming', surface: 0, speed: 1.2, z: -1.2 * t, stroke: (0.6 * t) % 1 });
    run(effects, 2, swimming);
    expect(effects.active).toBeGreaterThan(2);
    expect(effects.wakesShown).toBe(1);
    run(effects, 1, () => subject({ water: 'swimming', surface: 0, speed: 0 }));
    expect(effects.wakesShown).toBe(0);
    effects.dispose();
  });

  it('starts the wake at the chest and spreads it behind the swimmer, whatever the heading', () => {
    // Compass headings: 0 north (-Z), π/2 east (+X). The wedge once opened ahead of the swimmer.
    for (const heading of [0, Math.PI / 2, Math.PI, 4.2]) {
      const effects = new SwimEffects();
      const forward = new THREE.Vector3(Math.sin(heading), 0, -Math.cos(heading));
      run(effects, 1, (t) =>
        subject({
          water: 'swimming',
          surface: 0,
          speed: 1.2,
          heading,
          x: forward.x * 1.2 * t,
          z: forward.z * 1.2 * t,
          stroke: (0.6 * t) % 1,
        }),
      );
      expect(effects.wakesShown).toBe(1);
      // Rings scale evenly; the wake is narrower than it is long.
      const wake = effects.group.children.find(
        (child) => child.visible && child.scale.z > child.scale.x,
      ) as THREE.Mesh;
      wake.updateMatrixWorld(true);
      const at = new THREE.Vector3(forward.x * 1.2 * (1 - DT), 0, forward.z * 1.2 * (1 - DT));
      // The point, at the chest: a little ahead of the swimmer's origin, never behind it.
      const point = wake.localToWorld(new THREE.Vector3(0, 0, 0)).sub(at);
      expect(point.dot(forward)).toBeGreaterThan(0);
      expect(point.dot(forward)).toBeLessThan(0.4);
      // The far, wide end, metres behind.
      const far = wake.localToWorld(new THREE.Vector3(0, 0, -1)).sub(at);
      expect(far.dot(forward)).toBeLessThan(-1.5);
      expect(Math.abs(far.x * forward.z - far.z * forward.x)).toBeLessThan(1e-6);
      effects.dispose();
    }
  });

  it('rings a wader’s steps, and forgets everyone on a clear', () => {
    const effects = new SwimEffects();
    run(effects, 0.2, () => subject());
    const wading = run(effects, 3, (t) =>
      subject({ water: 'wading', surface: 0, speed: 1, z: -t }),
    );
    expect(wading).toBeGreaterThan(1);
    effects.clear();
    expect(effects.active).toBe(0);
    expect(effects.group.children.every((child) => !child.visible)).toBe(true);
    effects.dispose();
  });
});
