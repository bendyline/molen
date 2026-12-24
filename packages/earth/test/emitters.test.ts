// Smoke, fire and water a host lets out (emitters.ts).
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  checkEarthEmitter,
  EARTH_EMITTER_LIMITS,
  type EarthEmitterCraft,
  EarthEmitterDirector,
  type EarthEmitterFrame,
  earthEmitterBudget,
} from '../src/client/emitters';

const HERE = { latitude: 47.6, longitude: -122.3 };

/** A frame of a flat world 20 m above the sea, seen from the south. */
function frame(over: Partial<EarthEmitterFrame> = {}): EarthEmitterFrame {
  return {
    root: new THREE.Group(),
    toWorld: (latitude, longitude) => [
      (longitude - HERE.longitude) * 75_000,
      -(latitude - HERE.latitude) * 111_000,
    ],
    surfaceHeight: () => 20,
    wind: [0, 0, 0],
    camera: {
      position: new THREE.Vector3(0, 40, 300),
      right: new THREE.Vector3(1, 0, 0),
      up: new THREE.Vector3(0, 1, 0),
    },
    budget: 2_000,
    ...over,
  };
}

const lit = (root: THREE.Object3D): THREE.Mesh =>
  root.getObjectByName('earth:emitters-lit') as THREE.Mesh;

/** Where the discs of a mesh stand: the middle of each four corners. */
function middles(mesh: THREE.Mesh): THREE.Vector3[] {
  const at = mesh.geometry.getAttribute('position');
  const count = mesh.geometry.drawRange.count / 6;
  return Array.from({ length: count }, (_, i) => {
    const sum = new THREE.Vector3();
    for (let c = 0; c < 4; c++) sum.add(new THREE.Vector3().fromBufferAttribute(at, i * 4 + c));
    return sum.divideScalar(4);
  });
}

const craft = (z: number, over: Partial<EarthEmitterCraft> = {}): EarthEmitterCraft => ({
  id: 'plane',
  tail: [0, 200, z],
  belly: [0, 199, z],
  velocity: [0, 0, -100],
  ...over,
});

describe('emitters', () => {
  it('stands a full column of smoke at once, rising from its place and leaning with the wind', () => {
    const director = new EarthEmitterDirector();
    director.set({ id: 'fire', kind: 'smoke', from: HERE });
    const calm = frame({ wind: [6, 0, 0] });
    director.update(calm, 1 / 60);
    const puffs = middles(lit(calm.root));
    expect(puffs.length).toBeGreaterThan(20);
    const top = puffs.reduce((a, b) => (b.y > a.y ? b : a));
    expect(top.y).toBeGreaterThan(60);
    expect(top.x).toBeGreaterThan(60);
    expect(Math.min(...puffs.map((p) => p.y))).toBeLessThan(26);
    director.dispose();
  });

  it('waits for the ground, and asks again', () => {
    const director = new EarthEmitterDirector();
    director.set({ id: 'fire', kind: 'fire', from: { ...HERE, height: 3 } });
    let ground: number | undefined;
    const scene = frame({ surfaceHeight: () => ground });
    for (let i = 0; i < 30; i++) director.update(scene, 1 / 60);
    expect(director.particles).toBe(0);
    ground = 50;
    for (let i = 0; i < 60; i++) director.update(scene, 1 / 60);
    const flames = middles(scene.root.getObjectByName('earth:emitters-glow') as THREE.Mesh);
    expect(flames.length).toBeGreaterThan(5);
    expect(Math.min(...flames.map((p) => p.y))).toBeGreaterThan(51);
    director.dispose();
  });

  it('lays a trail evenly along the way flown, whatever the frame rate', () => {
    const gaps = [60, 12].map((rate) => {
      const director = new EarthEmitterDirector();
      director.set({ id: 'smoke', kind: 'smoke', from: 'viewer', size: 1 });
      const scene = frame();
      for (let i = 0; i <= rate * 2; i++)
        director.update({ ...scene, craft: craft(-(i * 100) / rate) }, 1 / rate);
      const along = middles(lit(scene.root))
        .map((p) => p.z)
        .sort((a, b) => a - b);
      director.dispose();
      expect((along.at(-1) as number) - (along[0] as number)).toBeGreaterThan(185);
      return along.length;
    });
    // 200 m of flight at 1.9 m between puffs.
    expect(gaps[0]).toBeGreaterThan(95);
    expect(Math.abs((gaps[0] as number) - (gaps[1] as number))).toBeLessThan(6);
  });

  it('stops with its strength or its removal, and leaves what is in the air to fade', () => {
    const director = new EarthEmitterDirector();
    director.set({ id: 'smoke', kind: 'smoke', from: 'viewer' });
    const scene = frame();
    let z = 0;
    const fly = (seconds: number): void => {
      for (let i = 0; i < seconds * 30; i++) {
        z -= 100 / 30;
        director.update({ ...scene, craft: craft(z) }, 1 / 30);
      }
    };
    fly(1);
    director.set({ id: 'smoke', kind: 'smoke', from: 'viewer', strength: 0 });
    fly(0.5);
    const out = director.particles;
    expect(out).toBeGreaterThan(20);
    fly(1);
    expect(director.particles).toBe(out);
    expect(director.remove('smoke')).toBe(true);
    expect(director.remove('smoke')).toBe(false);
    fly(25);
    expect(director.particles).toBe(0);
    expect(director.idle).toBe(true);
    expect(lit(scene.root).visible).toBe(false);
    director.dispose();
  });

  it('starts no trail across a jump or into another craft', () => {
    const director = new EarthEmitterDirector();
    director.set({ id: 'smoke', kind: 'smoke', from: 'viewer' });
    const scene = frame();
    director.update({ ...scene, craft: craft(0) }, 1 / 60);
    director.update({ ...scene, craft: craft(-4_000) }, 1 / 60);
    director.update({ ...scene, craft: craft(-4_020, { id: 'another' }) }, 1 / 60);
    expect(director.particles).toBe(0);
    director.dispose();
  });

  it('drops water that keeps the way on it had and ends at the ground', () => {
    const director = new EarthEmitterDirector();
    director.set({ id: 'drop', kind: 'water', from: 'viewer' });
    const scene = frame();
    let z = 0;
    const low = (): EarthEmitterCraft => craft(z, { belly: [0, 60, z], velocity: [0, 0, -60] });
    let farthest = 0;
    for (let i = 0; i < 60; i++) {
      z -= 1;
      director.update({ ...scene, craft: low() }, 1 / 60);
    }
    expect(director.particles).toBeGreaterThan(30);
    director.remove('drop');
    for (let i = 0; i < 60 * 8 && director.particles > 0; i++) {
      for (const p of middles(lit(scene.root))) {
        farthest = Math.min(farthest, p.z);
        expect(p.y).toBeGreaterThan(19);
      }
      director.update({ ...scene }, 1 / 60);
    }
    // Let go at -60 at the latest, it went on ahead of there.
    expect(farthest).toBeLessThan(-75);
    expect(director.particles).toBe(0);
    director.dispose();
  });

  it('keeps to its budget by thinning every emitter alike', () => {
    const director = new EarthEmitterDirector();
    for (let i = 0; i < 40; i++)
      director.set({
        id: `fire-${i}`,
        kind: 'smoke',
        from: { ...HERE, longitude: HERE.longitude + i / 500 },
      });
    const scene = frame({ budget: 400 });
    for (let i = 0; i < 120; i++) director.update(scene, 1 / 60);
    expect(director.particles).toBeLessThanOrEqual(400);
    const columns = new Set(middles(lit(scene.root)).map((p) => Math.round(p.x / 150)));
    expect(columns.size).toBe(40);
    // Another quality level keeps what fits.
    director.update({ ...scene, budget: 100 }, 1 / 60);
    expect(director.particles).toBeLessThanOrEqual(100);
    expect(director.particles).toBeGreaterThan(60);
    director.dispose();
  });

  it('stands its columns again in a new frame of coordinates', () => {
    const director = new EarthEmitterDirector();
    director.set({ id: 'fire', kind: 'smoke', from: HERE });
    const before = frame();
    director.update(before, 1 / 60);
    const after = frame({ toWorld: () => [5_000, 5_000] });
    director.update(after, 1 / 60);
    expect(before.root.children).toHaveLength(0);
    for (const p of middles(lit(after.root))) expect(Math.abs(p.x - 5_000)).toBeLessThan(60);
    director.clear();
    expect(director.particles).toBe(0);
    expect(director.list()).toEqual([]);
    director.dispose();
    expect(after.root.children).toHaveLength(0);
  });

  it('lets a splash out for its seconds and is then done with it', () => {
    const director = new EarthEmitterDirector();
    director.set({ id: 'splash', kind: 'water', from: HERE, seconds: 0.4 });
    const scene = frame();
    for (let i = 0; i < 20; i++) director.update(scene, 1 / 60);
    expect(director.particles).toBeGreaterThan(5);
    for (let i = 0; i < 10; i++) director.update(scene, 1 / 60);
    expect(director.list()).toEqual([]);
    for (let i = 0; i < 120; i++) director.update(scene, 1 / 60);
    expect(director.idle).toBe(true);
    director.dispose();
  });

  it('is no floor to a walker, no target for a ray, and casts no shadow', () => {
    const director = new EarthEmitterDirector();
    director.set({ id: 'fire', kind: 'smoke', from: HERE });
    const scene = frame();
    director.update(scene, 1 / 60);
    for (const child of scene.root.children) {
      expect(child.userData.walkIgnore).toBe(true);
      expect(child.castShadow).toBe(false);
      const hits: THREE.Intersection[] = [];
      child.raycast(
        new THREE.Raycaster(new THREE.Vector3(0, 500, 0), new THREE.Vector3(0, -1, 0)),
        hits,
      );
      expect(hits).toHaveLength(0);
    }
    director.dispose();
  });

  it('says what is wrong with an emitter', () => {
    const good = { id: 'a', kind: 'smoke', from: 'viewer' } as const;
    expect(() => checkEarthEmitter(good)).not.toThrow();
    expect(() => checkEarthEmitter({ ...good, id: '' })).toThrow(/id/);
    expect(() => checkEarthEmitter({ ...good, kind: 'steam' as 'smoke' })).toThrow(/steam/);
    expect(() => checkEarthEmitter({ ...good, size: 900 })).toThrow(/size/);
    expect(() => checkEarthEmitter({ ...good, strength: 2 })).toThrow(/strength/);
    expect(() => checkEarthEmitter({ ...good, color: 'red' })).toThrow(/#rrggbb/);
    expect(() => checkEarthEmitter({ ...good, from: { latitude: 99, longitude: 0 } })).toThrow(
      /latitude/,
    );
    const director = new EarthEmitterDirector();
    for (let i = 0; i < EARTH_EMITTER_LIMITS.emitters; i++) director.set({ ...good, id: `${i}` });
    expect(() => director.set({ ...good, id: 'more' })).toThrow(/more than/);
    expect(() => director.set({ ...good, id: '3', strength: 0.5 })).not.toThrow();
  });

  it('gives a low-memory view the least', () => {
    expect(earthEmitterBudget(5)).toBeGreaterThan(earthEmitterBudget(2));
    expect(earthEmitterBudget(5, true)).toBe(earthEmitterBudget(0));
  });
});
