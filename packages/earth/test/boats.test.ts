import { readFileSync } from 'node:fs';
import { Boat, BoatState } from '@bendyline/molen-kernel/boats';
import { createTypeLibrary } from '@bendyline/molen-kernel/content';
import { Mounted, mountEntity } from '@bendyline/molen-kernel/vehicles';
import { Transform } from '@bendyline/molen-kernel/world';
import type { BoatData } from '@bendyline/molen-schema';
import { setTerrainWaterShores, tagTerrainObject } from '@bendyline/molen-terrain/client';
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import type { EarthBerthState, EarthMooredBoat } from '../src/client/harbors';
import { Livery } from '../src/client/liveries';
import { EarthMovingMap } from '../src/client/moving-map';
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
      expect(EarthVehicles.boatTypeIds(types)).toHaveLength(9);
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
      // Until then it is held at the berth: driven off, the driver would ride an invisible double
      // away from the boat still drawn there.
      expect(h.message).toBe('Bendy Speedboat is loading…');
      for (let i = 0; i < 90; i++) h.update(1 / 60, { throttle: -1, steering: 1, brake: false });
      expect(h.pose(id)?.position[0]).toBeCloseTo(0, 3);
      expect(h.pose(id)?.position[2]).toBeCloseTo(0, 3);
      // The picker names the livery of its paint, not the type's default (a black hull).
      expect(h.world.get(id, Livery)?.selected).toBe('ivory-hull');
      loaded();
      for (let i = 0; i < 4; i++) await Promise.resolve();
      await new Promise((resolve) => setTimeout(resolve, 0));
      expect(berths.get(moored.key)).toBe('away');
      expect(h.message).toBe('');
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
  it('tries a boarded boat’s model again after a failed download, holding it at its berth meanwhile', async () => {
    const berths = new Map<string, EarthBerthState>();
    const moored: EarthMooredBoat = { key: 'slip', type: kind, position: [0, 0, 0], yaw: 0 };
    let online = false;
    let loads = 0;
    const h = new EarthVehicles({
      root: new THREE.Group(),
      types,
      sampleHeight: () => -10,
      loadModel: async () => {
        loads++;
        if (!online) throw new TypeError('Failed to fetch');
        return new THREE.Group();
      },
      water: { waves: [] },
      waterAt: () => ({ height: 0, depth: 10 }),
      moorings: () => ({
        mooredNear: () => ((berths.get('slip') ?? 'moored') === 'moored' ? [moored] : []),
        setBerth: (key, state) => berths.set(key, state),
      }),
    });
    const settle = () => new Promise((resolve) => setTimeout(resolve, 0));
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      expect(h.enter([0, 1.6, 0])).toBe(true);
      const id = h.mountedId as string;
      await settle();
      expect(loads).toBe(1);
      expect(h.message).toMatch(/could not load: TypeError: Failed to fetch\. Trying again/);
      // Still drawn at its berth, and the drivable boat lies there with it whatever the helm does.
      expect(berths.get('slip')).toBe('boarding');
      for (let i = 0; i < 90; i++) h.update(1 / 60, { throttle: 1, steering: 0, brake: false });
      expect(h.pose(id)?.position[2]).toBeCloseTo(0, 3);
      // Not before the wait is over, then again, longer each time.
      const now = performance.now();
      h.sync(now + 300, [0, 1.6, 0]);
      await settle();
      expect(loads).toBe(1);
      h.sync(now + 1500, [0, 1.6, 0]);
      await settle();
      expect(loads).toBe(2);
      online = true;
      h.sync(now + 5000, [0, 1.6, 0]);
      await settle();
      expect(loads).toBe(3);
      expect(berths.get('slip')).toBe('away');
      expect(h.message).toBe('');
      expect(h.drawsModel(id)).toBe(true);
      for (let i = 0; i < 90; i++) h.update(1 / 60, { throttle: 1, steering: 0, brake: false });
      expect(h.pose(id)?.position[2]).toBeGreaterThan(0.5);
      expect(errors).toHaveBeenCalledTimes(1);
    } finally {
      errors.mockRestore();
      h.dispose();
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
      expect(h.message).toBe('Come alongside a dock or the shore to step off — again to swim');
      expect(h.mountedId).toBe(id);
    } finally {
      h.dispose();
    }
  });
  it('goes over the side into the water when asked again, at rest, and boards again from it', () => {
    const h = new EarthVehicles({
      root: new THREE.Group(),
      types,
      sampleHeight: () => -10,
      loadModel: async () => new THREE.Group(),
      water: { waves: [] },
      waterAt: () => ({ height: 0, depth: 10 }),
    });
    try {
      const id = h.spawn(kind, [0, 0, 0], 0, { retain: true }) as string;
      expect(h.board(id)).toBe(true);
      // Under way, nobody goes over the side.
      for (let i = 0; i < 90; i++) h.update(1 / 60, { throttle: 1, steering: 0, brake: false });
      expect(h.exit()).toBeUndefined();
      expect(h.exit()).toBeUndefined();
      expect(h.message).toBe('Brake to a stop before exiting');
      for (let i = 0; i < 1200 && (Math.abs(h.speed) > 0.05 || i < 120); i++)
        h.update(1 / 60, { throttle: 0, steering: 0, brake: true });
      // At rest with open water around: the first press says how, the second goes in beside the
      // helm (to port, +x), at the surface, and leaves the boat where it lies.
      expect(h.exit()).toBeUndefined();
      expect(h.mountedId).toBe(id);
      const boat = h.pose(id)?.position as [number, number, number];
      const afloat = h.exit() as [number, number, number];
      expect(afloat).toBeDefined();
      expect(h.mountedId).toBeUndefined();
      expect(h.world.get('world-player', Mounted)).toBeUndefined();
      expect(afloat[1]).toBe(0);
      expect(afloat[0] - boat[0]).toBeCloseTo(2.585 / 2 + 0.7, 1);
      expect(h.isOwned(id)).toBe(true);
      // A swimmer there boards it again.
      expect(h.nearest([afloat[0], afloat[1] + 0.45, afloat[2]])).toBe(id);
      expect(h.enter([afloat[0], afloat[1] + 0.45, afloat[2]])).toBe(true);
      expect(h.mountedId).toBe(id);
    } finally {
      h.dispose();
    }
  });
  it('goes over the side across the hull from the helm where piling stands beside it', () => {
    const root = new THREE.Group();
    const piling = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6, 14), new THREE.MeshBasicMaterial());
    piling.position.set(2.05, 0, 0);
    root.add(piling);
    root.updateMatrixWorld(true);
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
      expect(h.board(id)).toBe(true);
      expect(h.exit()).toBeUndefined();
      const across = h.exit() as [number, number, number];
      expect(across).toBeDefined();
      expect(across[0]).toBeCloseTo(-(2.585 / 2 + 0.7), 2);
    } finally {
      h.dispose();
      piling.geometry.dispose();
      (piling.material as THREE.Material).dispose();
    }
  });
  it('trims a rigged sailboat to the wind: boom and jib to leeward, bellied, luffing head to wind', async () => {
    // A model's rig as the fleet generator lays it out: `sail-main` (boom and mainsail) pivots at
    // the gooseneck, `sail-jib` at its tack; each sail's camber along +x.
    const cloth = new THREE.MeshStandardMaterial({ name: 'sail-cloth' });
    const sheet = (head: [number, number, number], clew: [number, number, number]) => {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute([0, 0.1, 0, ...head, ...clew, 0.2, 0.1, clew[2] / 2], 3),
      );
      geometry.setIndex([0, 1, 2, 0, 2, 3]);
      return new THREE.Mesh(geometry, cloth);
    };
    const main = new THREE.Group();
    main.name = 'sail-main';
    main.position.set(0, 2.75, 0.7);
    const boom = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, 0.1, 4),
      new THREE.MeshStandardMaterial({ name: 'brushed-metal' }),
    );
    boom.position.z = -2;
    main.add(boom, sheet([0, 9.5, -0.08], [0, 0.1, -3.9]));
    const jib = new THREE.Group();
    jib.name = 'sail-jib';
    jib.position.set(0, 1.95, 4.85);
    jib.add(sheet([0, 8.5, -3.8], [0, 0.6, -3.85]));
    const body = new THREE.Group();
    body.name = 'body';
    body.add(main, jib);
    let wind: [number, number, number] = [-7, 0, 0];
    const h = new EarthVehicles({
      root: new THREE.Group(),
      sampleHeight: () => -10,
      types,
      loadModel: async () => new THREE.Group().add(body),
      water: { waves: [], current: [0, 0] },
      waterAt: () => ({ height: 0, depth: 10 }),
      wind: () => wind,
    });
    const boomEnd = () => boom.localToWorld(new THREE.Vector3(0, 0, -2));
    try {
      // Heading south (+Z, yaw 0) with the wind blowing west, from the east: over the port side
      // (a model's +x faces east here), so the sails stand to starboard (-x).
      const id = h.spawn('molen.entities.watercraft.sailboat', [0, 0, 0], 0, {
        retain: true,
      }) as string;
      for (let i = 0; i < 4; i++) await Promise.resolve();
      await new Promise((resolve) => setTimeout(resolve, 0));
      h.render();
      // Furled at rest: the boom on the centerline.
      expect(h.sailStatus(id)?.state).toBe('furled');
      expect(boomEnd().x).toBeCloseTo(0, 3);
      expect(h.board(id)).toBe(true);
      for (let i = 0; i < 600 && h.speed < 3; i++)
        h.update(1 / 60, { throttle: 1, steering: 0, brake: false });
      for (let i = 0; i < 180; i++) h.update(1 / 60, { throttle: 1, steering: 0, brake: false });
      const reaching = h.sailStatus(id);
      expect(['drawing', 'full']).toContain(reaching?.state);
      expect(reaching?.windFrom).toBeCloseTo(Math.PI / 2, 5);
      expect(reaching?.windSpeed).toBeCloseTo(7, 5);
      // Apparent wind over the port side, drawn forward by the boat's own way.
      expect(reaching?.apparentWindAngle).toBeGreaterThan(0.6);
      expect(reaching?.apparentWindAngle).toBeLessThan(Math.PI / 2);
      const t = h.pose(id) as { position: [number, number, number] };
      expect(boomEnd().x - t.position[0]).toBeLessThan(-0.8);
      const camber = (sail: THREE.Object3D) => (sail.children[1] ?? sail.children[0])?.scale.x ?? 0;
      expect(camber(main)).toBeLessThan(-0.5);
      expect(jib.children[0]?.scale.x).toBeLessThan(-0.5);
      // The wind veers round to the starboard side: the boom gybes across to port.
      wind = [7, 0, 0];
      for (let i = 0; i < 240; i++) h.update(1 / 60, { throttle: 1, steering: 0, brake: false });
      expect(boomEnd().x - (h.pose(id)?.position[0] ?? 0)).toBeGreaterThan(0.8);
      expect(camber(main)).toBeGreaterThan(0.5);
      // Head to wind: the sails luff on the centerline.
      wind = [0, 0, -7];
      for (let i = 0; i < 240; i++) h.update(1 / 60, { throttle: 1, steering: 0, brake: false });
      expect(h.sailStatus(id)?.state).toBe('luffing');
      expect(Math.abs(boomEnd().x - (h.pose(id)?.position[0] ?? 0))).toBeLessThan(0.6);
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
  it('shows a chart with the speed over ground on the helm plotter while the boat is boarded', async () => {
    // A 2D canvas that takes any drawing: what was printed is kept.
    const printed: string[] = [];
    class Canvas {
      constructor(
        public width: number,
        public height: number,
      ) {}
      getContext(): unknown {
        return new Proxy(
          { canvas: this, measureText: (text: string) => ({ width: text.length * 10 }) },
          {
            get: (target, key) =>
              key in target
                ? target[key as keyof typeof target]
                : (...args: unknown[]) => {
                    if (key === 'fillText') printed.push(String(args[0]));
                  },
            set: () => true,
          },
        );
      }
    }
    vi.stubGlobal('OffscreenCanvas', Canvas);
    // The sailboat's pedestal plotter, 20 x 10.5 cm, 0.6 m ahead of its helm eye.
    const plotter = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.105, 0.004).translate(0.627, 1.495, -2.874),
      new THREE.MeshStandardMaterial({ name: 'instrument-display' }),
    );
    const helm = new THREE.Group().add(plotter);
    const h = new EarthVehicles({
      root: new THREE.Group(),
      sampleHeight: () => -10,
      types,
      loadModel: async () => new THREE.Group().add(helm),
      water: { waves: [], current: [0, 0] },
      waterAt: () => ({ height: 0, depth: 10 }),
      map: new EarthMovingMap(),
    });
    try {
      const id = h.spawn('molen.entities.watercraft.sailboat', [0, 0, 0], 0, {
        retain: true,
      }) as string;
      for (let i = 0; i < 4; i++) await Promise.resolve();
      await new Promise((resolve) => setTimeout(resolve, 0));
      h.render();
      expect(helm.getObjectByName('vehicle-screen')).toBeUndefined();
      expect(h.board(id)).toBe(true);
      for (let i = 0; i < 300; i++) h.update(1 / 60, { throttle: 1, steering: 0, brake: false });
      // Fitted on boarding, painted from the helm only.
      h.render();
      expect(helm.getObjectByName('vehicle-screen')).toBeDefined();
      expect(printed).toEqual([]);
      h.view = 'cockpit';
      h.render();
      expect(printed).toContain('SOG');
      expect(printed.some((text) => /^COG \d{3}°$/.test(text))).toBe(true);
      h.release();
      h.render();
      expect(helm.getObjectByName('vehicle-screen')).toBeUndefined();
    } finally {
      h.dispose();
      vi.unstubAllGlobals();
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
  it('gives a walker a bed shelving from the shore, streams to wade, and boats no depth', () => {
    const root = new THREE.Group();
    root.position.set(-1000, 0, -2000);
    // A tile at (900, 1900): a 200 m lake surface at 48 m whose one shore is its north edge (tile
    // z = 0, world z = 1900).
    const tile = new THREE.Group();
    tile.position.set(900, 0, 1900);
    root.add(tile);
    const lake = new THREE.Mesh(
      new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2).translate(100, 48, 100),
      new THREE.MeshBasicMaterial(),
    );
    tagTerrainObject('water', lake);
    setTerrainWaterShores(lake, {
      size: 200,
      segments: new Float32Array([0, 0, 200, 0]),
      faces: new Float32Array([0, 0]),
      body: new Uint16Array([0]),
      flags: new Uint8Array([0]),
      bodies: [{ class: 'water', subclass: 'lake', sea: false, bounds: [0, 0, 200, 200] }],
    });
    tile.add(lake);
    // A model's pool beside it: a real floor, no made-up bed.
    const pool = new THREE.Mesh(
      new THREE.PlaneGeometry(10, 10).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial(),
    );
    pool.position.set(1300, 50, 2000);
    tagTerrainObject('water', pool);
    root.add(pool);
    // A creek's ribbon north of the lake, over dry ground.
    const creek = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 40).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial(),
    );
    creek.position.set(1000, 40.5, 1850);
    tagTerrainObject('waterway', creek);
    root.add(creek);
    const field = new EarthWater(root, () => 40);
    field.sync();
    // At the shore the bed is just under the surface; it deepens out into the lake.
    const near = field.sampleWalker(1000, 1901);
    expect(near).toMatchObject({ height: expect.closeTo(48, 4), kind: 'area' });
    expect(near?.depth).toBeLessThan(0.3);
    const out = field.sampleWalker(1000, 1920);
    expect(out?.depth).toBeGreaterThan(1.4);
    // Past the reach of every shore it is open water.
    expect(field.sampleWalker(1000, 2050)?.depth).toBe(Number.POSITIVE_INFINITY);
    // The pool has its own floor: no made-up bed.
    expect(field.sampleWalker(1300, 2000)).toEqual({ height: expect.closeTo(50, 4), kind: 'area' });
    // The creek is water to a walker, on the ground under it; to a boat it is dry land.
    expect(field.sampleWalker(1000, 1850)).toEqual({
      height: expect.closeTo(40.5, 4),
      kind: 'waterway',
    });
    expect(field.sample(1000, 1850)).toBeNull();
    // Boats never get the made-up depth: they would ground on a shelving shore.
    expect(field.sample(1000, 1901)).toEqual({ height: expect.closeTo(48, 4) });
    // Dry land.
    expect(field.sampleWalker(1200, 1850)).toBeNull();
    for (const mesh of [lake, pool, creek]) {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    }
  });
});
