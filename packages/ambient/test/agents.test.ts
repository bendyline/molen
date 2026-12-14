import { componentHandle, Transform, World } from '@bendyline/molen-kernel/world';
import { describe, expect, it } from 'vitest';
import { AmbientAgent, DEFAULT_TEMPLATES, installAmbient, occupantLooks } from '../src/kernel';
import { gridDocument, loopDocument } from './helpers';

function agents(world: World) {
  return [...world.query(AmbientAgent, Transform)].map(([id, a, t]) => ({ id, a, t }));
}

describe('cars', () => {
  it('follow each other around a loop without overlapping or reversing', () => {
    const world = new World({ tickRate: 60, seed: 'loop' });
    const ambient = installAmbient(world, {
      policy: {
        spawnBudget: 20,
        car: { near: 0, far: 500, keep: 1000, perLaneKm: 60, max: 18 },
      },
    });
    ambient.addDocument(loopDocument(75));
    ambient.setObserver({ pos: [0, 0, 0] });
    let maxCount = 0;
    for (let tick = 0; tick < 3000; tick++) {
      world.step();
      const byLane = new Map<string, { s: number; length: number }[]>();
      for (const { a } of agents(world)) {
        expect(a.speed).toBeGreaterThanOrEqual(0);
        const list = byLane.get(a.lane) ?? [];
        list.push({ s: a.s, length: a.length });
        byLane.set(a.lane, list);
      }
      for (const list of byLane.values()) {
        list.sort((x, y) => x.s - y.s);
        for (let i = 1; i < list.length; i++) {
          const gap =
            (list[i]?.s ?? 0) -
            (list[i - 1]?.s ?? 0) -
            ((list[i]?.length ?? 0) + (list[i - 1]?.length ?? 0)) / 2;
          expect(gap).toBeGreaterThan(-0.05);
        }
      }
      maxCount = Math.max(maxCount, agents(world).length);
    }
    expect(maxCount).toBeGreaterThanOrEqual(15);
    expect(maxCount).toBeLessThanOrEqual(18);
    // Traffic keeps moving.
    const moving = agents(world).filter(({ a }) => a.speed > 1).length;
    expect(moving).toBeGreaterThan(0);
  });

  it('never let two cars occupy the same spot on a street grid', () => {
    const world = new World({ tickRate: 30, seed: 'grid' });
    const ambient = installAmbient(world, {
      policy: { spawnBudget: 8, car: { near: 0, far: 400, keep: 800, perLaneKm: 30, max: 60 } },
    });
    ambient.addDocument(gridDocument(3, 90));
    ambient.setObserver({ pos: [0, 0, 0] });
    let passed = 0;
    for (let tick = 0; tick < 1800; tick++) {
      world.step();
      const list = agents(world);
      for (let i = 0; i < list.length; i++)
        for (let j = i + 1; j < list.length; j++) {
          const p = list[i]?.t.pos ?? [0, 0, 0];
          const q = list[j]?.t.pos ?? [0, 0, 0];
          const distance = Math.hypot(p[0] - q[0], p[2] - q[2]);
          if (distance < 1.2)
            throw new Error(
              `tick ${tick}: ${list[i]?.id} and ${list[j]?.id} overlap (${distance.toFixed(2)} m) on ${list[i]?.a.lane} / ${list[j]?.a.lane}`,
            );
        }
      passed += list.filter(({ a }) => a.hops > 0).length;
    }
    expect(agents(world).length).toBeGreaterThan(20);
    expect(passed).toBeGreaterThan(0);
  });
});

describe('spawning around the observer', () => {
  it('fills the ring, avoids the near zone and cleans up behind a moving observer', () => {
    const world = new World({ tickRate: 30, seed: 'ring' });
    const ambient = installAmbient(world, {
      policy: { car: { near: 80, far: 300, keep: 380, perLaneKm: 10, max: 500 } },
    });
    ambient.addDocument(gridDocument(12, 100));
    ambient.setObserver({ pos: [0, 0, 0], forward: [1, 0] });
    world.stepN(20);
    const early = agents(world);
    expect(early.length).toBeGreaterThan(0);
    for (const { t } of early) {
      const d = Math.hypot(t.pos[0], t.pos[2]);
      expect(d).toBeGreaterThan(79);
      expect(d).toBeLessThan(381);
      // Nothing pops in ahead of the viewer close by.
      if (d < 150) expect(t.pos[0] / d).toBeLessThan(0.83);
    }
    world.stepN(600);
    const settled = agents(world).length;
    const target = Math.round((ambient.network.grid.laneMeters(0, 0, 300, 'road') / 1000) * 10);
    expect(settled).toBeGreaterThan(target * 0.6);
    expect(settled).toBeLessThanOrEqual(target + 4);
    // Move the observer far away: everything near the old spot goes.
    ambient.setObserver({ pos: [520, 0, 520] });
    world.stepN(5);
    for (const { t } of agents(world))
      expect(Math.hypot(t.pos[0] - 520, t.pos[2] - 520)).toBeLessThanOrEqual(381);
  });

  it('prefers nearby approaches without increasing the cap or spawning in front', () => {
    const countNearby = (preferJunctions: boolean) => {
      const world = new World({ tickRate: 30, seed: 'approaches' });
      const ambient = installAmbient(world, {
        policy: {
          spawnBudget: 50,
          car: { near: 60, far: 350, keep: 450, perLaneKm: 30, max: 50, preferJunctions },
        },
      });
      ambient.addDocument(gridDocument(5, 70));
      ambient.setObserver({ pos: [0, 0, 0], forward: [1, 0] });
      world.stepN(6);
      const live = agents(world);
      expect(live).toHaveLength(50);
      return live.filter(({ t }) => {
        const d = Math.hypot(t.pos[0], t.pos[2]);
        if (d < 148) expect(t.pos[0] / d).toBeLessThan(0.84);
        return d <= 165;
      }).length;
    };
    expect(countNearby(true)).toBeGreaterThan(countNearby(false));
  });

  it('spends existing pedestrian slots on small groups without breaking the spawn ring', () => {
    const world = new World({ tickRate: 30, seed: 'walk-together' });
    const ambient = installAmbient(world, {
      classes: ['pedestrian'],
      policy: {
        spawnBudget: 30,
        pedestrian: {
          near: 30,
          far: 240,
          keep: 300,
          perLaneKm: 80,
          max: 30,
          preferJunctions: true,
        },
      },
    });
    ambient.addDocument({ ...gridDocument(5, 70), sidewalks: true });
    ambient.setObserver({ pos: [0, 0, 0], forward: [1, 0] });
    world.stepN(6);
    const live = agents(world);
    expect(live).toHaveLength(30);
    let pairs = 0;
    for (const { a, t } of live) {
      const d = Math.hypot(t.pos[0], t.pos[2]);
      expect(d).toBeGreaterThan(29);
      expect(d).toBeLessThan(241);
      if (d < 115) expect(t.pos[0] / d).toBeLessThan(0.85);
      if (live.some(({ a: b }) => a.lane === b.lane && Math.abs(a.s - b.s - 2.65) < 0.1)) pairs++;
    }
    expect(pairs).toBeGreaterThan(1);
  });

  it('takes its radius and density from the observer entity', () => {
    const world = new World({ tickRate: 30, seed: 'observer' });
    const ambient = installAmbient(world, { policy: { car: { perLaneKm: 10, max: 500 } } });
    ambient.addDocument(gridDocument(12, 100));
    world.spawnRaw(
      {
        transform: { pos: [0, 0, 0], rot: [0, 0, 0, 1] },
        ambientObserver: { radius: 150, despawnRadius: 200, density: 2 },
      },
      'watcher',
    );
    world.stepN(600);
    const cars = agents(world);
    for (const { t } of cars) expect(Math.hypot(t.pos[0], t.pos[2])).toBeLessThanOrEqual(201);
    const target = Math.round((ambient.network.grid.laneMeters(0, 0, 150, 'road') / 1000) * 20);
    expect(cars.length).toBeGreaterThan(target * 0.6);
    expect(cars.length).toBeLessThanOrEqual(target + 4);
  });

  it('trims to a lowered cap, farthest first', () => {
    const world = new World({ tickRate: 30, seed: 'trim' });
    const ambient = installAmbient(world, {
      policy: { spawnBudget: 20, car: { near: 0, far: 400, keep: 800, perLaneKm: 30, max: 80 } },
    });
    ambient.addDocument(gridDocument(6, 100));
    ambient.setObserver({ pos: [0, 0, 0] });
    world.stepN(300);
    expect(agents(world).length).toBeGreaterThan(40);
    ambient.setBudget({ cars: 10 });
    world.stepN(60);
    expect(agents(world).length).toBe(10);
    ambient.setBudget({ cars: 0 });
    world.stepN(10);
    expect(agents(world)).toHaveLength(0);
  });

  it('removes agents whose tile is unregistered', () => {
    const world = new World({ tickRate: 30, seed: 'tiles' });
    const ambient = installAmbient(world, {
      policy: { car: { near: 0, far: 400, keep: 800, perLaneKm: 20, max: 100 } },
    });
    ambient.registerTile({
      key: 'T',
      origin: [-200, -200],
      tileSize: 400,
      features: [
        {
          class: 'minor_road',
          subclass: 'residential',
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
    });
    ambient.setObserver({ pos: [0, 0, 0] });
    world.stepN(120);
    expect(agents(world).length).toBeGreaterThan(0);
    ambient.unregisterTile('T');
    world.stepN(2);
    expect(agents(world)).toHaveLength(0);
  });

  it('applies queued tile registrations at the paced rate, removals first', () => {
    const world = new World({ tickRate: 30, seed: 'paced' });
    const ambient = installAmbient(world, { registrationsPerTick: 1 });
    const tile = (key: string, x: number) => ({
      key,
      origin: [x, 0] as [number, number],
      tileSize: 100,
      features: [
        {
          class: 'minor_road',
          subclass: 'residential',
          lines: [
            [
              [0, 0.5],
              [1, 0.5],
            ],
          ],
        },
      ],
    });
    ambient.registerTile(tile('A', 0));
    ambient.registerTile(tile('B', 100));
    ambient.registerTile(tile('C', 200));
    world.step();
    expect(ambient.network.tileKeys()).toEqual(['A']);
    expect(ambient.stats().pendingTiles).toBe(2);
    // A leaves at once; C, still queued, never registers.
    ambient.unregisterTile('A');
    ambient.unregisterTile('C');
    world.step();
    expect(ambient.network.tileKeys()).toEqual(['B']);
    expect(ambient.stats().pendingTiles).toBe(0);
  });

  it('paces removals, and a returning tile waits behind its own removal', () => {
    const world = new World({ tickRate: 30, seed: 'paced-removals' });
    const ambient = installAmbient(world, { registrationsPerTick: 1, removalsPerTick: 1 });
    const tile = (key: string, x: number, y = 0.5) => ({
      key,
      origin: [x, 0] as [number, number],
      tileSize: 100,
      features: [
        {
          class: 'minor_road',
          subclass: 'residential',
          lines: [
            [
              [0, y],
              [1, y],
            ],
          ],
        },
      ],
    });
    ambient.registerTile(tile('A', 0));
    ambient.registerTile(tile('B', 100));
    ambient.flush();
    expect(ambient.network.tileKeys().sort()).toEqual(['A', 'B']);
    ambient.unregisterTile('A');
    ambient.unregisterTile('B');
    // A returns, with another road, before either removal has been applied.
    ambient.registerTile(tile('A', 0, 0.25));
    world.step();
    // One removal (A's), then A's registration after it; B's removal waits for the next tick.
    expect(ambient.network.tileKeys().sort()).toEqual(['A', 'B']);
    expect(ambient.stats().pendingTiles).toBe(1);
    world.step();
    expect(ambient.network.tileKeys()).toEqual(['A']);
    expect(ambient.stats().pendingTiles).toBe(0);
  });

  it('holds a registration behind its own removal left for a later tick', () => {
    const world = new World({ tickRate: 30, seed: 'held' });
    const ambient = installAmbient(world, { registrationsPerTick: 4, removalsPerTick: 1 });
    const tile = (key: string, x: number) => ({
      key,
      origin: [x, 0] as [number, number],
      tileSize: 100,
      features: [
        {
          class: 'minor_road',
          subclass: 'residential',
          lines: [
            [
              [0, 0.5],
              [1, 0.5],
            ],
          ],
        },
      ],
    });
    ambient.registerTile(tile('A', 0));
    ambient.registerTile(tile('B', 100));
    ambient.flush();
    const removedVersion = (): number => ambient.network.version;
    ambient.unregisterTile('A');
    ambient.unregisterTile('B');
    ambient.registerTile(tile('B', 100));
    const before = removedVersion();
    world.step();
    // A's removal spent the tick's one; B's removal and its registration both wait.
    expect(ambient.network.tileKeys()).toEqual(['B']);
    expect(ambient.stats().pendingTiles).toBe(2);
    expect(removedVersion()).toBeGreaterThan(before);
    world.step();
    // B's removal, then its registration: B stands again, rebuilt.
    expect(ambient.network.tileKeys()).toEqual(['B']);
    expect(ambient.stats().pendingTiles).toBe(0);
  });
});

describe('a pedestrian a host adds', () => {
  const Figure = componentHandle('figure');
  const Renderable = componentHandle('renderable');
  const street = () => {
    const world = new World({ tickRate: 30, seed: 'alight' });
    const ambient = installAmbient(world, {
      classes: ['car', 'pedestrian'],
      // No walkers of the street's own: only the ones added.
      policy: { pedestrian: { near: 30, far: 100, keep: 250, perLaneKm: 0, max: 1 } },
    });
    ambient.addDocument({ ...gridDocument(4, 90), sidewalks: true });
    return { world, ambient };
  };

  it('stands on the walk lane it was given, with the look it was given, and walks on', () => {
    const { world, ambient } = street();
    const hit = ambient.laneAt(8, 3, { class: 'walk', radius: 30 });
    expect(hit).toBeDefined();
    const look = occupantLooks('human.elder')[1];
    const before = ambient.stats().spawned;
    const id = ambient.addPedestrian({
      lane: hit?.lane ?? '',
      s: hit?.s ?? 0,
      type: 'human.elder',
      seed: 1234,
      ...(look !== undefined ? { figure: look } : {}),
    });
    expect(id).toBe('ambient:pedestrian:0');
    expect(ambient.stats().spawned).toBe(before + 1);
    const agent = world.get(id as string, AmbientAgent);
    expect(agent).toMatchObject({
      kind: 'pedestrian',
      type: 'human.elder',
      seed: 1234,
      lane: hit?.lane,
      state: 'move',
    });
    expect(world.get(id as string, Figure)).toEqual({
      ...look,
      facing: 'manual',
      speedSource: 'transform',
    });
    expect(world.get(id as string, Renderable)).toEqual({ kind: 'figure', ref: 'procedural' });
    const from = world.get(id as string, Transform)?.pos ?? [0, 0, 0];
    expect(Math.hypot(from[0] - 8, from[2] - 3)).toBeLessThan(30);
    world.stepN(300);
    const to = world.get(id as string, Transform)?.pos ?? [0, 0, 0];
    expect(Math.hypot(to[0] - from[0], to[2] - from[2])).toBeGreaterThan(3);
    // The next one takes the next id.
    expect(ambient.addPedestrian({ lane: hit?.lane ?? '', s: 0 })).toBe('ambient:pedestrian:1');
  });

  it('is dressed by its template when no look is given', () => {
    const { world, ambient } = street();
    const hit = ambient.laneAt(8, 3, { class: 'walk', radius: 30 });
    const id = ambient.addPedestrian({ lane: hit?.lane ?? '', s: hit?.s ?? 0, seed: 77 });
    expect(world.get(id as string, AmbientAgent)?.type).toBe('human.adult');
    expect(world.get(id as string, Figure)).toEqual(
      DEFAULT_TEMPLATES.pedestrian({
        id: id as string,
        kind: 'pedestrian',
        type: 'human.adult',
        seed: 77,
      }).figure,
    );
  });

  it('is refused off a walk lane, and where nobody walks', () => {
    const { ambient } = street();
    const road = ambient.laneAt(8, 3, { class: 'road', radius: 30 });
    expect(road).toBeDefined();
    expect(ambient.addPedestrian({ lane: road?.lane ?? '', s: 5 })).toBeUndefined();
    expect(ambient.addPedestrian({ lane: 'no-such-lane', s: 5 })).toBeUndefined();
    const walk = ambient.laneAt(8, 3, { class: 'walk', radius: 30 });
    ambient.setBudget({ pedestrians: 0 });
    expect(ambient.addPedestrian({ lane: walk?.lane ?? '', s: 5 })).toBeUndefined();
    const carsOnly = installAmbient(new World({ tickRate: 30, seed: 'cars' }), {});
    carsOnly.addDocument({ ...gridDocument(4, 90), sidewalks: true });
    expect(carsOnly.laneAt(8, 3, { class: 'walk', radius: 30 })).toBeUndefined();
  });

  it('stays while the observer is near, over the cap, and goes like any other after', () => {
    const { world, ambient } = street();
    ambient.setObserver({ pos: [0, 0, 0] });
    const ids: string[] = [];
    for (const [x, z] of [
      [6, 4],
      [-6, 4],
      [4, -8],
    ] as const) {
      const hit = ambient.laneAt(x, z, { class: 'walk', radius: 30 });
      const id = ambient.addPedestrian({ lane: hit?.lane ?? '', s: hit?.s ?? 0, seed: x * 31 + z });
      if (id !== undefined) ids.push(id);
    }
    expect(ids).toHaveLength(3);
    world.stepN(30);
    for (const id of ids) expect(world.exists(id)).toBe(true);
    // The observer moves off: beyond the near radius the cap of one applies.
    ambient.setObserver({ pos: [120, 0, 120] });
    world.stepN(5);
    expect(ids.filter((id) => world.exists(id))).toHaveLength(1);
  });
});
