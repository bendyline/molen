import {
  AmbientAgent,
  carOccupants,
  fmix32,
  signalColor,
  signalTiming,
} from '@bendyline/molen-ambient/kernel';
import { World } from '@bendyline/molen-kernel/world';
import type {
  TerrainPyramidTileLayerContext,
  TerrainSemanticTile,
  TerrainSemanticTileRenderer,
} from '@bendyline/molen-terrain/client';
import { Heightfield } from '@bendyline/molen-terrain/kernel';
import * as THREE from 'three';
import { OBB } from 'three/addons/math/OBB.js';
import { describe, expect, it, vi } from 'vitest';
import { EarthAmbient } from '../src/client/ambient';
import { observeSemanticTiles, SemanticTileBuffer } from '../src/client/ambient-tiles';
import { earthPerformanceTier } from '../src/client/performance';

const ORIGIN: [number, number] = [5000, -3000];
const SIZE = 400;

function tile(): TerrainSemanticTile {
  return {
    format: 'molen/terrain-semantics@1',
    landcover: [],
    water: [],
    buildings: [],
    transportation: [
      {
        class: 'major_road',
        subclass: 'secondary',
        lines: [
          [
            [0, 0.5],
            [1, 0.5],
          ],
        ],
      },
      {
        class: 'minor_road',
        subclass: 'residential',
        lines: [
          [
            [0.5, 0],
            [0.5, 1],
          ],
        ],
      },
    ],
  };
}

function context(level = 15): TerrainPyramidTileLayerContext {
  return {
    address: { level, x: 1, z: 2 },
    pyramid: { maxLevel: 15 } as TerrainPyramidTileLayerContext['pyramid'],
    descriptor: {} as TerrainPyramidTileLayerContext['descriptor'],
    heightfield: new Heightfield(new Float32Array(9).fill(0.5), 3, 3, {
      origin: ORIGIN,
      worldSize: [SIZE, SIZE],
      height: { min: 0, max: 10 },
    }),
    surfaceResolution: 3,
    origin: ORIGIN,
    tileSize: SIZE,
    signal: new AbortController().signal,
  };
}

function agents(world: World): number {
  return world.query(AmbientAgent).count();
}

describe('semantic tile observation', () => {
  it('reports built tiles (not aborted ones) and their disposal', async () => {
    const built = new THREE.Group();
    const inner: TerrainSemanticTileRenderer = {
      createTile: vi.fn(() => built),
      disposeTile: vi.fn(),
    };
    const buffer = new SemanticTileBuffer();
    const observed = observeSemanticTiles(inner, buffer);
    const aborted = new AbortController();
    aborted.abort();
    await observed.createTile(tile(), { ...context(), signal: aborted.signal });
    expect(await observed.createTile(tile(), context())).toBe(built);
    const target = { added: vi.fn(), removed: vi.fn() };
    buffer.attach(target);
    expect(target.added).toHaveBeenCalledTimes(1);
    observed.disposeTile?.(built);
    expect(target.removed).toHaveBeenCalledWith(built);
    expect(inner.disposeTile).toHaveBeenCalledWith(built);
  });
});

describe('earth ambient life', () => {
  it.each([
    undefined,
    'right',
  ] as const)('resolves tile driving sides with explicit override %s', (override) => {
    const parent = new THREE.Group();
    const layer = new THREE.Group();
    parent.add(layer);
    const drivingSideAt = vi.fn(() => 'left' as const);
    const ambient = new EarthAmbient({
      parent,
      settings: override ? { drivingSide: override } : {},
      drivingSideAt,
    });
    ambient.added(layer, tile(), context());
    ambient.sync(0, { position: [5200, 2, -2800], direction: [0, 0, 1] });
    ambient.handle.flush();
    const roads = [...ambient.handle.network.edgeList()].filter((e) => e.class === 'road');
    expect(roads.length).toBeGreaterThan(0);
    expect(roads.every((e) => e.drivingSide === (override ?? 'left'))).toBe(true);
    if (!override) expect(drivingSideAt).toHaveBeenCalledWith(5200, -2800);
    else expect(drivingSideAt).not.toHaveBeenCalled();
    ambient.dispose();
  });
  // A full signal cycle steps a live traffic world: 6 s on CI, beyond Vitest's 5 s default.
  it('shows the same signal colour as NPC control and invalidates matches on tile unload', () => {
    const parent = new THREE.Group();
    const layer = new THREE.Group();
    parent.add(layer);
    const ambient = new EarthAmbient({ parent, settings: {} });
    const mapped = tile();
    mapped.pois = [{ class: 'traffic_signals', point: [0.5, 0.5] }];
    ambient.added(layer, mapped, context());
    ambient.sync(0, { position: [5200, 2, -2800], direction: [0, 0, 1] });
    ambient.handle.flush();
    const junction = [...ambient.handle.network.junctionList()].find((j) => j.control === 'signal');
    expect(junction).toBeDefined();
    if (!junction) throw new Error('Fixture must contain a signalised junction');
    const timing = signalTiming(junction, ambient.world.tickRate);
    const heads = junction.arms.map((arm) => ({
      junction: [junction.x, junction.z] as const,
      direction: [arm.dx, arm.dz] as const,
      radius: junction.radius,
    }));
    const observed = new Set<string>();
    for (let tick = 0; tick <= timing.cycleTicks; tick += 60) {
      if (tick > 0) for (let step = 0; step < 60; step++) ambient.world.step();
      for (const [i, arm] of junction.arms.entries()) {
        const color = ambient.surfaceSignalColor(heads[i] as (typeof heads)[number]);
        expect(color).toBe(
          signalColor(junction, arm.group, ambient.world.tick, ambient.world.tickRate),
        );
        observed.add(color as string);
      }
    }
    expect(observed).toEqual(new Set(['red', 'amber', 'green']));
    const arm = junction.arms[0];
    if (!arm) throw new Error('Fixture must contain a road arm');
    const head = {
      junction: [junction.x, junction.z] as const,
      direction: [arm.dx, arm.dz] as const,
      radius: junction.radius,
    };
    expect(ambient.surfaceSignalColor(head)).toBeDefined();
    ambient.removed(layer);
    ambient.handle.flush();
    expect(ambient.surfaceSignalColor(head)).toBeUndefined();
    ambient.dispose();
  }, 60_000);
  it('keeps a street closed to traffic clear', () => {
    const parent = new THREE.Group();
    const layer = new THREE.Group();
    parent.add(layer);
    const ambient = new EarthAmbient({
      parent,
      settings: { density: 1, pedestrians: true, rail: false, aircraft: false },
    });
    ambient.setBudget(earthPerformanceTier(3).ambient);
    ambient.added(layer, tile(), context());
    // The main road runs across the middle of the tile, a hundred-thousandth of a degree a meter.
    const [x0, z0] = [ORIGIN[0], ORIGIN[1] + SIZE / 2];
    ambient.setClosures(
      [
        {
          line: [
            [0, 0],
            [SIZE * 1e-5, 0],
          ],
          width: 12,
        },
      ],
      (latitude, longitude) => [x0 + longitude * 1e5, z0 - latitude * 1e5],
    );
    const observer = {
      position: [ORIGIN[0] + SIZE / 2, 2, ORIGIN[1] + SIZE / 2] as [number, number, number],
      direction: [0, 0, 1] as [number, number, number],
    };
    let seen = 0;
    for (let i = 0; i < 240; i++) {
      ambient.sync((i * 1000) / 60, observer);
      ambient.update(1 / 60);
      for (const [, a, t] of ambient.world.query(AmbientAgent, {
        name: 'transform',
      } as never) as Iterable<[string, { kind: string }, { pos: number[] }]>) {
        if (a.kind !== 'car') continue;
        seen++;
        expect(Math.abs((t.pos[2] as number) - z0)).toBeGreaterThan(6);
      }
    }
    expect(seen).toBeGreaterThan(0);
    ambient.dispose();
  });
  it('spawns traffic on displayed tiles, drops it when the tile hides, and cleans up', () => {
    const parent = new THREE.Group();
    const layer = new THREE.Group();
    parent.add(layer);
    const ambient = new EarthAmbient({
      parent,
      settings: { density: 1, pedestrians: true, rail: false, aircraft: false },
    });
    ambient.setBudget(earthPerformanceTier(3).ambient);
    ambient.added(layer, tile(), context());
    const observer = {
      position: [ORIGIN[0] + SIZE / 2, 2, ORIGIN[1] + SIZE / 2] as [number, number, number],
      direction: [0, 0, 1] as [number, number, number],
    };
    let now = 0;
    for (let i = 0; i < 90; i++) {
      now += 1000 / 60;
      ambient.sync(now, observer);
      ambient.update(1 / 60);
    }
    ambient.render(observer.position, 1 / 60);
    const stats = ambient.stats();
    expect(stats.tiles).toBe(1);
    expect(stats.cars).toBeGreaterThan(0);
    expect(stats.pedestrians).toBeGreaterThan(0);
    // Agents sit on the rendered ground (0.5 × 10 m) plus the road surface lift.
    const [, , t] = [...ambient.world.query(AmbientAgent, { name: 'transform' } as never)][0] as [
      string,
      unknown,
      { pos: number[] },
    ];
    expect(t.pos[1]).toBeGreaterThan(5);
    expect(t.pos[1]).toBeLessThan(6);

    layer.visible = false;
    now += 1000;
    ambient.sync(now, observer);
    ambient.update(1 / 30);
    ambient.update(1 / 30);
    expect(agents(ambient.world)).toBe(0);
    expect(ambient.stats().tiles).toBe(0);

    // A tile object detached without a dispose stops counting and is eventually forgotten.
    layer.visible = true;
    layer.removeFromParent();
    now += 1000;
    ambient.sync(now, observer);
    ambient.update(1 / 30);
    expect(ambient.stats().tiles).toBe(0);

    ambient.dispose();
    expect(parent.children).toEqual([]);
  });

  it('spawns at the density it is given while running', () => {
    const parent = new THREE.Group();
    const layer = new THREE.Group();
    parent.add(layer);
    const ambient = new EarthAmbient({
      parent,
      settings: { density: 1, pedestrians: true, rail: false, aircraft: false },
    });
    ambient.setBudget(earthPerformanceTier(3).ambient);
    ambient.added(layer, tile(), context());
    const observer = {
      position: [ORIGIN[0] + SIZE / 2, 2, ORIGIN[1] + SIZE / 2] as [number, number, number],
      direction: [0, 0, 1] as [number, number, number],
    };
    let now = 0;
    const run = (frames: number) => {
      for (let i = 0; i < frames; i++) {
        now += 1000 / 60;
        ambient.sync(now, observer);
        ambient.update(1 / 60);
      }
    };
    // Empty streets stay empty at density 0.
    ambient.setDensity(0);
    run(90);
    expect(agents(ambient.world)).toBe(0);
    // Raised, traffic fills in.
    ambient.setDensity(1);
    run(90);
    expect(agents(ambient.world)).toBeGreaterThan(0);
    ambient.dispose();
  });

  it('never registers a tile and its parent together, and turns off cleanly', () => {
    const parent = new THREE.Group();
    const ambient = new EarthAmbient({ parent, settings: {} });
    const coarse = new THREE.Group();
    const fine = new THREE.Group();
    parent.add(coarse, fine);
    ambient.added(coarse, tile(), { ...context(14), tileSize: SIZE * 2 });
    ambient.added(fine, tile(), context(15));
    const at = {
      position: [ORIGIN[0] + SIZE / 2, 0, ORIGIN[1] + SIZE / 2] as [number, number, number],
      direction: [0, 0, 1] as [number, number, number],
    };
    // A tile wider than 500 m registers in parts, `<key>:<i>,<j>`, one a tick.
    const tiles = () => [...new Set(ambient.handle.network.tileKeys().map((k) => k.split(':')[0]))];
    ambient.sync(1000, at);
    ambient.sync(2000, at);
    ambient.update(0.1);
    expect(tiles()).toHaveLength(1);
    // The registered one hides (an LOD swap): the other registers on a later sync.
    const first = tiles()[0];
    (first === '15/1/2' ? fine : coarse).visible = false;
    ambient.sync(3000, at);
    ambient.update(0.1);
    expect(tiles()).toHaveLength(1);
    expect(tiles()[0]).not.toBe(first);
    ambient.setEnabled(false);
    expect(ambient.isEnabled).toBe(false);
    ambient.dispose();
  });

  it('registers a package’s finest tiles whatever their size, and no coarser large tile', () => {
    // A basemap ending at zoom 13 has nothing finer than 3–5 km tiles: they carry the traffic.
    const at = {
      position: [ORIGIN[0] + SIZE / 2, 0, ORIGIN[1] + SIZE / 2] as [number, number, number],
      direction: [0, 0, 1] as [number, number, number],
    };
    const registered = (level: number) => {
      const parent = new THREE.Group();
      const ambient = new EarthAmbient({ parent, settings: {} });
      const object = new THREE.Group();
      parent.add(object);
      ambient.added(object, tile(), { ...context(level), tileSize: SIZE * 10 });
      ambient.sync(1000, at);
      ambient.update(1 / 60);
      const keys = ambient.handle.network.tileKeys();
      ambient.dispose();
      return keys;
    };
    expect(registered(15).length).toBeGreaterThan(0);
    expect(registered(14)).toEqual([]);
  });

  it('joins only the parts of a 4 km tile within reach, and trades them as the observer crosses it', () => {
    const parent = new THREE.Group();
    const ambient = new EarthAmbient({ parent, settings: {} });
    const object = new THREE.Group();
    parent.add(object);
    // A zoom-13 tile of a basemap ending there: 32 × 32 parts of 125 m.
    ambient.added(object, tile(), { ...context(15), tileSize: SIZE * 10 });
    let now = 1000;
    const walk = (x: number, z: number, frames: number) => {
      for (let frame = 0; frame < frames; frame++) {
        now += 16;
        ambient.sync(now, { position: [ORIGIN[0] + x, 0, ORIGIN[1] + z], direction: [0, 0, 1] });
        ambient.update(1 / 60);
      }
    };
    const parts = () => ambient.handle.network.tileKeys().filter((k) => k.startsWith('15/1/2:'));
    walk(200, 200, 600);
    const near = parts();
    // Only the parts within reach (850 m by default) of the corner: a fraction of the 1,024.
    expect(near.length).toBeGreaterThan(20);
    expect(near.length).toBeLessThan(250);
    expect(near).toContain('15/1/2:1,1');
    expect(near).not.toContain('15/1/2:31,31');
    // Across the tile (staying slow enough to register), the far corner's parts join and the
    // first corner's leave.
    for (let step = 1; step <= 18; step++) walk(200 + step * 200, 200 + step * 200, 60);
    walk(3800, 3800, 600);
    const far = parts();
    expect(far).toContain('15/1/2:30,30');
    expect(far).not.toContain('15/1/2:1,1');
    expect(far.length).toBeLessThan(250);
    ambient.dispose();
  });

  it('registers a large tile in parts, nearest first, one a frame', () => {
    const parent = new THREE.Group();
    const ambient = new EarthAmbient({ parent, settings: {} });
    const coarse = new THREE.Group();
    parent.add(coarse);
    ambient.added(coarse, tile(), { ...context(14), tileSize: SIZE * 2 });
    // In the south-east quarter of the 800 m tile.
    const frame = (ticks = 1) => {
      ambient.sync(1000, {
        position: [ORIGIN[0] + SIZE * 1.5, 0, ORIGIN[1] + SIZE * 1.5],
        direction: [0, 0, 1],
      });
      ambient.update(ticks / 60);
    };
    // A late frame's three catch-up ticks still register one part.
    frame(3);
    // 6 x 6 parts of about 133 m; the observer stands in the fifth row and column.
    expect(ambient.handle.network.tileKeys()).toEqual(['14/1/2:4,4']);
    for (let tick = 1; tick < 36; tick++) frame();
    const parts = [0, 1, 2, 3, 4, 5].flatMap((i) =>
      [0, 1, 2, 3, 4, 5].map((j) => `14/1/2:${i},${j}`),
    );
    expect([...ambient.handle.network.tileKeys()].sort()).toEqual(parts.sort());
    ambient.removed(coarse);
    // The parts leave a few a tick.
    ambient.update(1 / 60);
    expect(ambient.handle.network.tileKeys()).toHaveLength(32);
    for (let tick = 1; tick < 9; tick++) ambient.update(1 / 60);
    expect(ambient.handle.network.tileKeys()).toHaveLength(0);
    ambient.dispose();
  });

  it('lets people who stepped out of a car walk on over a small pedestrian cap', () => {
    const parent = new THREE.Group();
    const ambient = new EarthAmbient({
      parent,
      settings: { density: 0, rail: false, aircraft: false, boats: false },
    });
    // The lowest tier allows one or two walkers: a carful would be trimmed at once.
    ambient.setBudget(earthPerformanceTier(0).ambient);
    ambient.handle.addDocument({
      format: 'molen/transport-network@1',
      sidewalks: true,
      ways: [
        {
          class: 'road',
          subclass: 'residential',
          points: [
            [-200, 0],
            [200, 0],
          ],
        },
      ],
    });
    const seats = [
      { id: 'driver', role: 'driver', position: [0.4, 1.1, 0] },
      { id: 'front', role: 'passenger', position: [-0.4, 1.1, 0] },
      { id: 'rear', role: 'passenger', position: [-0.4, 1.05, -0.8], row: 1 },
    ] as const;
    let seed = 0;
    for (let i = 1; carOccupants(seed, seats).length < 3; i++) seed = fmix32(i);
    const cap = (): number => ambient.handle.policy().pedestrian.max;
    const base = cap();
    expect(base).toBeLessThan(3);
    const ids = ambient.alight(
      carOccupants(seed, seats).map((occupant, i) => ({
        occupant,
        at: [i - 1, 0, i === 0 ? -1.6 : 1.6] as const,
      })),
    );
    expect(ids).toHaveLength(3);
    expect(cap()).toBe(base + 3);
    // Two on one side of the street do not share a spot, and walk opposite ways.
    const placed = ids.map((id) => ambient.world.get(id, AmbientAgent));
    expect(new Set(placed.map((agent) => `${agent?.lane}:${agent?.s}`)).size).toBe(3);
    // A footway out of reach, or far above the street, takes nobody.
    const [occupant] = carOccupants(seed, seats);
    if (occupant === undefined) throw new Error('No driver');
    expect(ambient.alight([{ occupant, at: [0, 0, 60] }])).toEqual([]);
    expect(ambient.alight([{ occupant, at: [0, 12, 1.6] }])).toEqual([]);
    expect(cap()).toBe(base + 3);
    // As they leave, the cap comes back down.
    for (const id of ids) ambient.world.destroy(id);
    ambient.sync(1000, { position: [0, 2, 0], direction: [0, 0, 1] });
    expect(cap()).toBe(base);
    // Turned off, nobody steps out of anything.
    ambient.setEnabled(false);
    expect(ambient.occupantsOf({ type: 'any', seed })).toEqual([]);
    expect(ambient.alight([{ occupant, at: [0, 0, 1.6] }])).toEqual([]);
    ambient.dispose();
  });
  it('reports ambient cars as obstacles to a driven car', () => {
    const world = new World({ tickRate: 60, seed: 'shared' });
    const layer = new THREE.Group();
    const root = new THREE.Group();
    root.add(layer);
    const ambient = new EarthAmbient({
      world,
      parent: root,
      settings: { pedestrians: false, aircraft: false, rail: false },
    });
    ambient.setBudget(earthPerformanceTier(3).ambient);
    ambient.added(layer, tile(), context());
    ambient.sync(1000, {
      position: [ORIGIN[0] + SIZE / 2, 2, ORIGIN[1] + SIZE / 2],
      direction: [0, 0, 1],
    });
    for (let i = 0; i < 120; i++) world.step();
    const [id, , t] = [...world.query(AmbientAgent, { name: 'transform' } as never)][0] as [
      string,
      unknown,
      { pos: [number, number, number] },
    ];
    const box = new OBB(
      new THREE.Vector3(t.pos[0], t.pos[1] + 0.7, t.pos[2]),
      new THREE.Vector3(0.9, 0.7, 2.3),
      new THREE.Matrix3(),
    );
    expect(ambient.blocks(box)).toBe(true);
    expect(ambient.blocks(box, id)).toBe(false);
    box.center.x += 500;
    expect(ambient.blocks(box)).toBe(false);
    ambient.dispose();
  });

  it("puts a player's car on an airfield's own road, which traffic keeps off", () => {
    const root = new THREE.Group();
    const layer = new THREE.Group();
    root.add(layer);
    const ambient = new EarthAmbient({ parent: root, settings: {} });
    const airfield = tile();
    const line = (subclass: string, x: number): (typeof airfield.transportation)[number] => ({
      class: subclass === 'taxiway' ? 'aeroway' : 'minor_road',
      subclass,
      lines: [
        [
          [x, 0],
          [x, 0.4],
        ],
      ],
    });
    airfield.transportation = [
      ...airfield.transportation.slice(0, 1),
      line('taxiway', 0.2),
      { ...line('service', 0.25), access: 'no' },
    ];
    ambient.added(layer, airfield, context());
    const at = (u: number, v: number): [number, number] => [
      ORIGIN[0] + u * SIZE,
      ORIGIN[1] + v * SIZE,
    ];
    const [ox, oz] = at(0.5, 0.5);
    ambient.sync(1000, { position: [ox, 2, oz], direction: [0, 0, 1] });
    for (let i = 0; i < 10; i++) ambient.world.step();
    const { network } = ambient.handle;
    expect(network.laneAt(ox, oz, { class: 'road', radius: 10 })).toBeDefined();
    const [x, z] = at(0.26, 0.1);
    expect(network.laneAt(x, z, { class: 'road', radius: 60 })).toBeUndefined();
    // The road four metres off, not the public one over the fence.
    const road = ambient.nearestRoad(x, z, 200);
    expect(road?.position[0]).toBeCloseTo(at(0.25, 0)[0], 3);
    expect(road?.position[2]).toBeCloseTo(z, 3);
    // Beside the public road, the public road.
    const [px, pz] = at(0.8, 0.48);
    expect(ambient.nearestRoad(px, pz, 200)?.position[2]).toBeGreaterThan(at(0, 0.48)[1]);
    ambient.dispose();
  });
});

describe('ambient rolling stock from an entity library', () => {
  it('resolves a locomotive consist to its cars and keeps light and heavy track apart', async () => {
    const { ambientContentFromTypes } = await import('../src/client/ambient');
    const vehicle = (length: number, width: number, height: number) => ({
      kind: 'x',
      color: '#334455',
      spec: { length, width, height },
      visual: { wheelNodes: [], frontWheelNodes: [], paintMaterial: 'p' },
    });
    const library: Record<string, Record<string, unknown>> = {
      loco: {
        vehicle: vehicle(21.4, 3.1, 4.7),
        ambientRole: {
          role: 'rail',
          track: 'heavy',
          consist: {
            units: [2, 3],
            length: [10, 20],
            cars: [{ type: 'hopper', weight: 2, colors: ['#aaaaaa'] }, { type: 'missing' }],
          },
        },
      },
      hopper: { vehicle: vehicle(16.9, 3.2, 4.6) },
      lrv: { vehicle: vehicle(27, 2.65, 3.6), ambientRole: { role: 'rail', track: 'light' } },
    };
    const types = {
      idsWith: (component: string) =>
        Object.keys(library).filter((id) => library[id]?.[component] !== undefined),
      component: <T>(id: string, component: string) => library[id]?.[component] as T,
    };
    const content = ambientContentFromTypes(types, async () => undefined);
    const trains = content.types.train ?? [];
    const loco = trains.find((t) => t.id === 'loco');
    expect(loco?.track).toBe('heavy');
    // The car without a type in the library is left out; the hopper takes its own size.
    expect(loco?.consist?.cars).toEqual([
      { id: 'hopper', length: 16.9, width: 3.2, height: 4.6, weight: 2, colors: ['#aaaaaa'] },
    ]);
    expect(loco?.consist?.units).toEqual([2, 3]);
    expect(content.heights.hopper).toBe(4.6);
    expect(trains.find((t) => t.id === 'lrv')?.track).toBe('light');
  });
});
