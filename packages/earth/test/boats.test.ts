import { readFileSync } from 'node:fs';
import { Boat, BoatState } from '@bendyline/molen-kernel/boats';
import { createTypeLibrary } from '@bendyline/molen-kernel/content';
import { Mounted, mountEntity } from '@bendyline/molen-kernel/vehicles';
import { Transform } from '@bendyline/molen-kernel/world';
import type { BoatData } from '@bendyline/molen-schema';
import { tagTerrainObject } from '@bendyline/molen-terrain/client';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { EarthBerthState, EarthMooredBoat } from '../src/client/harbors';
import { EarthVehicles } from '../src/client/vehicles';
import { EarthWater } from '../src/client/water';

const types = createTypeLibrary([
  JSON.parse(
    readFileSync(
      new URL('../../../content/entities/types/watercraft.types.json', import.meta.url),
      'utf8',
    ),
  ),
]);
const kind = 'molen.entities.watercraft.speedboat';
function host() {
  return new EarthVehicles({
    root: new THREE.Group(),
    sampleHeight: () => -10,
    types,
    loadModel: async () => new THREE.Group(),
    water: { waves: [], current: [0, 0] },
    waterAt: (x, z) => (Math.abs(x) < 100 && Math.abs(z) < 100 ? { height: 5, depth: 10 } : null),
  });
}
describe('Earth boats', () => {
  it('resolves all authored boats, boards, drives, carries a passenger and retains owned hulls', async () => {
    const h = host();
    try {
      expect(EarthVehicles.boatTypeIds(types)).toHaveLength(8);
      expect(EarthVehicles.typeIds(types)).toEqual([]);
      const id = h.spawn(kind, [0, -10, 0], 0, { retain: true }) as string;
      expect(id).toBeTruthy();
      expect(h.pose(id)?.position[1]).toBe(5);
      expect(h.board(id)).toBe(true);
      const pos = h.world.get('world-player', Transform)?.pos;
      h.world.spawnRaw({ transform: { pos, rot: [0, 0, 0, 1] } }, 'guest');
      expect(mountEntity(h.world, 'guest', id, 'passenger')).toBe(true);
      for (let i = 0; i < 120; i++) h.update(1 / 60, { throttle: 1, steering: 0.3, brake: false });
      expect(h.pose(id)?.speed).toBeGreaterThan(2);
      expect(h.cameraPose()?.position.every(Number.isFinite)).toBe(true);
      expect(h.world.get('guest', Mounted)?.vehicle).toBe(id);
      expect(h.exit()).toBeUndefined();
      h.release();
      expect(h.pose(id)?.occupied).toBe(false);
      expect(h.isOwned(id)).toBe(true);
      await Promise.resolve();
      h.remove(id);
      h.world.step();
      expect(h.world.get('guest', Mounted)).toBeUndefined();
    } finally {
      h.dispose();
    }
  });
  it('refuses a dry launch and never settles a boat onto the ground below its waterline', () => {
    const h = host();
    try {
      expect(h.spawn(kind, [150, 0, 0], 0)).toBeUndefined();
      const id = h.spawn(kind, [0, -10, 0], 0) as string;
      h.update(0.1, { throttle: 0, steering: 0, brake: false });
      expect(h.pose(id)?.position[1]).toBe(5);
      expect(h.world.get(id, BoatState)?.anchored).toBe(true);
    } finally {
      h.dispose();
    }
  });
  it('boards from a gangway and exits onto a dry dock above water, not the lake bed', () => {
    const root = new THREE.Group();
    const dock = new THREE.Mesh(new THREE.BoxGeometry(4, 0.4, 8), new THREE.MeshBasicMaterial());
    dock.position.set(3.7, 0.5, 0);
    root.add(dock);
    const h = new EarthVehicles({
      root,
      types,
      sampleHeight: () => -10,
      loadModel: async () => new THREE.Group(),
      water: { waves: [] },
      waterAt: () => ({ height: 0, depth: 10 }),
    });
    try {
      const id = h.spawn(kind, [0, 0, 0], 0, { retain: true }) as string;
      expect(id).toBeTruthy();
      expect(h.enter([2.1, 2.3, -0.64])).toBe(true);
      const feet = h.exit();
      expect(feet?.[1]).toBeCloseTo(0.72);
      expect(feet?.[0]).toBeGreaterThan(1.7);
    } finally {
      h.dispose();
      dock.geometry.dispose();
      (dock.material as THREE.Material).dispose();
    }
  });
  it('boards a boat moored bow-in from the dock, drives it off its berth and steps off over the bow', async () => {
    // A floating dock across the head of the slip, 0.45 m above the water, ahead of the bow.
    const root = new THREE.Group();
    const dock = new THREE.Mesh(new THREE.BoxGeometry(20, 0.4, 3), new THREE.MeshBasicMaterial());
    dock.position.set(0, 0.25, 3.3 + 0.55 + 1.5);
    root.add(dock);
    root.updateMatrixWorld(true);
    const berths = new Map<string, EarthBerthState>();
    const moored: EarthMooredBoat = {
      key: `${kind}@0:0`,
      type: kind,
      position: [0, 0, 0],
      yaw: 0,
      paint: '#d9dfce',
    };
    let loaded: () => void = () => {};
    const models = new Promise<void>((resolve) => {
      loaded = resolve;
    });
    const h = new EarthVehicles({
      root,
      types,
      sampleHeight: () => -10,
      loadModel: async () => {
        await models;
        return new THREE.Group();
      },
      water: { waves: [] },
      waterAt: (_x, z) => (z < 3.3 + 0.55 ? { height: 0, depth: 10 } : null),
      moorings: () => ({
        mooredNear: (x, z, radius) =>
          (berths.get(moored.key) ?? 'moored') === 'moored' && Math.hypot(x, z) - 3.3 <= radius
            ? [moored]
            : [],
        setBerth: (key, state) => berths.set(key, state),
      }),
    });
    try {
      // On the dock just past the bow, eye height: the moored boat is in reach, and named.
      const eye: [number, number, number] = [0.4, 0.45 + 1.6, 4.6];
      const id = h.nearest(eye) as string;
      expect(id).toBe(`earth-moored-${moored.key}`);
      expect(h.isBoat(id)).toBe(true);
      expect(h.label(id)).toBe('Bendy Speedboat');
      expect(h.typeOf(id)).toBe(kind);
      expect(h.pose(id)).toEqual({ position: [0, 0, 0], yaw: 0, speed: 0, occupied: false });
      // Out of reach along the dock, it is not offered.
      expect(h.nearest([9, 2.05, 4.6])).toBeUndefined();
      // R: a drivable boat of its paint stands at its berth; the berth's own is drawn until the
      // drivable one's model shows, then nothing is.
      expect(h.enter(eye)).toBe(true);
      expect(h.mountedId).toBe(id);
      expect(h.isOwned(id)).toBe(true);
      expect(h.pose(id)?.position).toEqual([0, 0, 0]);
      expect((h.world.get(id, Boat) as BoatData).color).toBe('#d9dfce');
      expect(berths.get(moored.key)).toBe('boarding');
      loaded();
      for (let i = 0; i < 4; i++) await Promise.resolve();
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(berths.get(moored.key)).toBe('away');
      // Astern off the berth, then back alongside: the driver steps off over the bow onto the dock.
      for (let i = 0; i < 90; i++) h.update(1 / 60, { throttle: -0.6, steering: 0, brake: false });
      expect(h.pose(id)?.position[2]).toBeLessThan(-0.5);
      for (let i = 0; i < 400 && (h.pose(id)?.position[2] ?? 0) < -0.05; i++)
        h.update(1 / 60, { throttle: 0.15, steering: 0, brake: false });
      for (let i = 0; i < 600 && Math.abs(h.speed) > 0.05; i++)
        h.update(1 / 60, { throttle: 0, steering: 0, brake: true });
      const shown = h.object.children.length;
      expect(shown).toBeGreaterThan(0);
      const feet = h.exit();
      expect(feet).toBeDefined();
      expect(feet?.[1]).toBeCloseTo(0.47, 2);
      expect(feet?.[2]).toBeGreaterThan(3.85);
      expect(h.mountedId).toBeUndefined();
      // Stepped off and still beside it: it keeps its model and its place, and boards again.
      h.sync(performance.now() + 1000, [feet?.[0] ?? 0, (feet?.[1] ?? 0) + 1.6, feet?.[2] ?? 0]);
      expect(h.object.children.length).toBe(shown);
      expect(h.nearest([0.4, 2.05, 4.6])).toBe(id);
      // Removed, it goes back to its berth.
      h.remove(id);
      expect(berths.get(moored.key)).toBe('moored');
    } finally {
      h.dispose();
      dock.geometry.dispose();
      (dock.material as THREE.Material).dispose();
    }
  });
  it('keeps the helm where the elevation under drawn water stands just above it, with no floor', () => {
    // A marina's shallows: the elevation reads 10 cm over the surface, but nothing is drawn there.
    const h = new EarthVehicles({
      root: new THREE.Group(),
      types,
      sampleHeight: () => 0.1,
      loadModel: async () => new THREE.Group(),
      water: { waves: [] },
      waterAt: () => ({ height: 0 }),
    });
    try {
      const id = h.spawn(kind, [0, 0, 0], 0, { retain: true }) as string;
      expect(h.board(id)).toBe(true);
      expect(h.exit()).toBeUndefined();
      expect(h.message).toBe('Come alongside a dock or the shore to step off');
      expect(h.mountedId).toBe(id);
    } finally {
      h.dispose();
    }
  });
  it('furls a sailboat at rest and sets its sails once it is under way', async () => {
    const sail = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 8, 3),
      new THREE.MeshStandardMaterial({ name: 'sail-cloth' }),
    );
    const hull = new THREE.Mesh(
      new THREE.BoxGeometry(3, 1, 10),
      new THREE.MeshStandardMaterial({ name: 'ivory' }),
    );
    const h = new EarthVehicles({
      root: new THREE.Group(),
      sampleHeight: () => -10,
      types,
      loadModel: async () => new THREE.Group().add(hull, sail),
      water: { waves: [], current: [0, 0] },
      waterAt: () => ({ height: 0, depth: 10 }),
    });
    try {
      const id = h.spawn('molen.entities.watercraft.sailboat', [0, 0, 0], 0, {
        retain: true,
      }) as string;
      for (let i = 0; i < 4; i++) await Promise.resolve();
      await new Promise((resolve) => setTimeout(resolve, 0));
      h.render();
      expect(sail.visible).toBe(false);
      expect(hull.visible).toBe(true);
      expect(h.board(id)).toBe(true);
      for (let i = 0; i < 600 && h.speed < 3; i++)
        h.update(1 / 60, { throttle: 1, steering: 0, brake: false });
      expect(sail.visible).toBe(true);
      for (let i = 0; i < 1200 && h.speed > 0.2; i++)
        h.update(1 / 60, { throttle: 0, steering: 0, brake: true });
      expect(sail.visible).toBe(false);
    } finally {
      h.dispose();
    }
  });
  it('samples rendered lake height in absolute coordinates through a floating origin and eviction', () => {
    const root = new THREE.Group();
    root.position.set(-1000, 0, -2000);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshBasicMaterial());
    water.rotation.x = -Math.PI / 2;
    water.position.set(1000, 48, 2000);
    water.userData.terrainWaterSurface = true;
    tagTerrainObject('water', water);
    root.add(water);
    const field = new EarthWater(root, () => 40);
    field.sync();
    expect(field.sample(1000, 2000)?.height).toBeCloseTo(48);
    expect(field.sample(1030, 2000)).toBeNull();
    root.remove(water);
    expect(field.sample(1000, 2000)).toBeNull();
    water.geometry.dispose();
    (water.material as THREE.Material).dispose();
  });
});
