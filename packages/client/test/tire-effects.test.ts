import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  TireEffects,
  type TireEffectsSubject,
  type TireEffectsWheel,
  tireMarkStrength,
} from '../src/vehicles';

const HZ = 60;
/** A car's four wheels at a place, facing +Z, all on the same ground and sliding the same. */
function car(
  z: number,
  speed: number,
  wheel: Partial<TireEffectsWheel> | readonly Partial<TireEffectsWheel>[],
  at: readonly [number, number] = [0, 0],
): TireEffectsSubject {
  return {
    id: 'car',
    yaw: 0,
    pitch: 0,
    roll: 0,
    velocity: [0, speed],
    wheels: [0, 1, 2, 3].map((i) => ({
      x: at[0] + (i % 2 === 0 ? 0.8 : -0.8),
      y: 0,
      z: at[1] + z + (i < 2 ? 1.35 : -1.35),
      width: 0.24,
      slide: 0,
      load: 1,
      ...(Array.isArray(wheel) ? wheel[i] : wheel),
    })),
  };
}
const REAR_SPIN = [{}, {}, { slide: 6 }, { slide: 6 }];
/** Drive for some seconds at a speed, and return where the car has got to. */
function run(
  effects: TireEffects,
  seconds: number,
  speed: number,
  wheel: Parameters<typeof car>[2],
  from = 0,
  air: Parameters<TireEffects['update']>[2] = {},
): number {
  let z = from;
  for (let i = 0; i < Math.round(seconds * HZ); i++) {
    z += speed / HZ;
    effects.update([car(z, speed, wheel)], 1 / HZ, air);
  }
  return z;
}
const meshes = (effects: TireEffects, name: string): THREE.Mesh[] =>
  effects.group.children.filter((child) => child.name === name) as THREE.Mesh[];
/** Every corner of the marks a mesh draws, in world meters, with its opacity. */
function corners(mesh: THREE.Mesh): Array<{ x: number; y: number; z: number; alpha: number }> {
  const position = mesh.geometry.getAttribute('position');
  const color = mesh.geometry.getAttribute('color');
  return Array.from({ length: (mesh.geometry.drawRange.count / 6) * 4 }, (_, i) => ({
    x: position.getX(i) + mesh.position.x,
    y: position.getY(i) + mesh.position.y,
    z: position.getZ(i) + mesh.position.z,
    alpha: color.getW(i),
  }));
}

describe('tire effects', () => {
  it('builds nothing for a car that only rolls along a road', () => {
    const effects = new TireEffects();
    run(effects, 2, 20, {});
    expect(effects.group.children).toHaveLength(0);
    expect(effects.stats).toEqual({ rubber: 0, tracks: 0, puffs: 0 });
    effects.dispose();
  });

  it('paints two black stripes behind the wheels that spin, and only those', () => {
    const effects = new TireEffects();
    const end = run(effects, 1.5, 8, REAR_SPIN);
    const [rubber] = meshes(effects, 'tire-rubber');
    if (!rubber) throw new Error('no rubber');
    const marks = corners(rubber);
    // Under each rear tire and no wider, just over the road, from where it began to where it is.
    for (const { x, y } of marks) {
      expect(Math.abs(Math.abs(x) - 0.8)).toBeCloseTo(0.12, 2);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(0.04);
    }
    const along = marks.map(({ z }) => z);
    expect(Math.min(...along)).toBeLessThan(-1.2);
    expect(Math.max(...along)).toBeCloseTo(end - 1.35 + 0.11, 2);
    // Laid without a gap: each stretch starts where one before it ended.
    const left = marks.filter(({ x }) => x > 0);
    const starts = [...new Set(left.map(({ z }) => z.toFixed(3)))];
    expect(starts.length).toBeLessThanOrEqual(left.length / 4 + 1);
    expect(Math.max(...marks.map(({ alpha }) => alpha))).toBeGreaterThan(0.6);
    expect(effects.stats.tracks).toBe(0);
    expect(effects.stats.puffs).toBeGreaterThan(10);
    effects.dispose();
  });

  it('marks darker the faster a tire slides, and thicker where the car is slow', () => {
    expect(tireMarkStrength(0.2, 10)).toBe(0);
    expect(tireMarkStrength(1, 20)).toBeGreaterThan(0);
    expect(tireMarkStrength(6, 20)).toBeGreaterThan(tireMarkStrength(1, 20));
    expect(tireMarkStrength(3, 2)).toBeGreaterThan(tireMarkStrength(3, 20));
    expect(tireMarkStrength(40, 0)).toBeLessThanOrEqual(1);
    expect(tireMarkStrength(Number.NaN, 0)).toBe(0);
  });

  it('leaves tracks in soft ground just by rolling, and dust off the dry ones', () => {
    const effects = new TireEffects();
    run(effects, 2, 15, { surface: 'dirt' });
    expect(effects.stats.rubber).toBe(0);
    expect(effects.stats.tracks).toBeGreaterThan(50);
    expect(effects.stats.puffs).toBeGreaterThan(20);
    effects.clear();
    expect(effects.stats).toEqual({ rubber: 0, tracks: 0, puffs: 0 });
    // Soaked, it is not dusty; nor is a lawn dry.
    run(effects, 2, 15, { surface: 'dirt' }, 0, { wet: 1 });
    expect(effects.stats.tracks).toBeGreaterThan(50);
    expect(effects.stats.puffs).toBe(0);
    effects.clear();
    run(effects, 2, 15, { surface: 'lawn' });
    expect(effects.stats.puffs).toBe(0);
    effects.dispose();
  });

  it('changes from rubber to a track where the car runs off the road', () => {
    const effects = new TireEffects();
    const z = run(effects, 0.5, 10, { slide: 5 });
    const { rubber } = effects.stats;
    expect(rubber).toBeGreaterThan(0);
    run(effects, 0.5, 10, { slide: 5, surface: 'lawn' }, z);
    expect(effects.stats.rubber).toBe(rubber);
    expect(effects.stats.tracks).toBeGreaterThan(0);
    effects.dispose();
  });

  it('leaves nothing under a wheel in the air, nor a line to where a car was moved', () => {
    const effects = new TireEffects();
    run(effects, 0.5, 10, { slide: 8, load: 0 });
    expect(effects.stats).toEqual({ rubber: 0, tracks: 0, puffs: 0 });
    const z = run(effects, 0.5, 10, { slide: 8 });
    effects.update([car(z + 200, 10, { slide: 8 })], 1 / HZ);
    run(effects, 0.5, 10, { slide: 8 }, z + 200);
    for (const mesh of meshes(effects, 'tire-rubber')) {
      const marks = corners(mesh);
      for (let i = 0; i < marks.length; i += 4) {
        const zs = marks.slice(i, i + 4).map((corner) => corner.z);
        expect(Math.max(...zs) - Math.min(...zs)).toBeLessThan(3);
      }
    }
    effects.dispose();
  });

  it('keeps no more than it was told to, the oldest marks giving way to the newest', () => {
    const effects = new TireEffects({ marks: 120, puffs: 30 });
    const end = run(effects, 40, 20, { slide: 8 });
    expect(effects.stats.rubber).toBeLessThanOrEqual(120);
    expect(effects.stats.puffs).toBeLessThanOrEqual(30);
    const all = meshes(effects, 'tire-rubber')
      .filter((mesh) => mesh.visible)
      .flatMap(corners);
    expect(Math.max(...all.map(({ z }) => z))).toBeGreaterThan(end);
    expect(Math.min(...all.map(({ z }) => z))).toBeGreaterThan(end - 200);
    effects.dispose();
    const none = new TireEffects({ marks: 0, puffs: 0 });
    run(none, 1, 10, { slide: 8 });
    expect(none.stats).toEqual({ rubber: 0, tracks: 0, puffs: 0 });
    none.dispose();
  });

  it('is exact millions of meters from the origin', () => {
    const effects = new TireEffects();
    const far = [9_123_456.75, -5_234_567.25] as const;
    for (let i = 0; i < 60; i++)
      effects.update([car(i * 0.2, 12, REAR_SPIN, far)], 1 / HZ, { wind: [3, 0, 0] });
    const [rubber] = meshes(effects, 'tire-rubber');
    if (!rubber) throw new Error('no rubber');
    for (const { x } of corners(rubber))
      expect(Math.abs(Math.abs(x - far[0]) - 0.8)).toBeCloseTo(0.12, 3);
    const array = rubber.geometry.getAttribute('position').array as Float32Array;
    expect(Math.max(...array.map(Math.abs))).toBeLessThan(100);
    effects.dispose();
  });

  it('is only to be looked at: no pick, no shadow, no floor', () => {
    const effects = new TireEffects();
    run(effects, 1, 5, REAR_SPIN);
    expect(effects.group.children.length).toBeGreaterThan(1);
    const down = new THREE.Raycaster(new THREE.Vector3(0.8, 5, 2), new THREE.Vector3(0, -1, 0));
    expect(down.intersectObject(effects.group, true)).toHaveLength(0);
    effects.group.traverse((child) => {
      expect(child.castShadow).toBe(false);
      if (child !== effects.group) expect(child.userData.walkIgnore).toBe(true);
    });
    const parent = new THREE.Group();
    parent.add(effects.group);
    effects.dispose();
    expect(parent.children).toHaveLength(0);
    // Asked again after it is gone, it does nothing.
    run(effects, 0.5, 5, REAR_SPIN);
    expect(effects.group.children).toHaveLength(0);
  });
});
