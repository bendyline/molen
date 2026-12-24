import { readFileSync } from 'node:fs';
import { createTypeLibrary } from '@bendyline/molen-kernel/content';
import { VehicleState } from '@bendyline/molen-kernel/vehicles';
import { Transform } from '@bendyline/molen-kernel/world';
import type {
  TerrainPyramidTileLayerContext,
  TerrainSemanticTile,
} from '@bendyline/molen-terrain/client';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { EarthRailNetwork } from '../src/client/rail';
import { type EarthTrainStatus, EarthTrains } from '../src/client/trains';
import { EarthVehicles } from '../src/client/vehicles';

const TYPES = createTypeLibrary([
  JSON.parse(
    readFileSync(
      new URL('../../../content/entities/types/rail.types.json', import.meta.url),
      'utf8',
    ),
  ),
]);

const SIZE = 2000;
type Points = readonly (readonly [number, number])[];

/** A 2 km tile with its low corner at X/Z, of rail lines given in world meters. */
function addTile(
  rail: EarthRailNetwork,
  [x, z]: readonly [number, number],
  lines: readonly { points: Points; tags?: Record<string, unknown> }[],
  level = 15,
): THREE.Object3D {
  const object = new THREE.Group();
  const tile = {
    transportation: lines.map(({ points, tags }) => ({
      class: 'rail',
      subclass: 'rail',
      ...tags,
      lines: [points.map(([px, pz]) => [(px - x) / SIZE, (pz - z) / SIZE])],
    })),
    landcover: [],
    water: [],
    buildings: [],
  } as unknown as TerrainSemanticTile;
  rail.added(object, tile, {
    address: { level, x: 0, z: 0 },
    origin: [x, z],
    tileSize: SIZE,
  } as unknown as TerrainPyramidTileLayerContext);
  return object;
}

describe('where the mapped track ends', () => {
  const north = { x: 0, yaw: 0 };

  it('tells a line that ends from one cut at the edge of the streamed tiles', () => {
    const rail = new EarthRailNetwork();
    addTile(
      rail,
      [-1000, -1000],
      [
        {
          points: [
            [0, -500],
            [0, 400],
          ],
        },
      ],
    );
    expect(rail.network.endsAt({ ...north, z: 400 })).toBe(true);
    const cut = new EarthRailNetwork();
    addTile(
      cut,
      [-1000, -1000],
      [
        {
          points: [
            [0, -500],
            [0, 1000],
          ],
        },
      ],
    );
    expect(cut.network.endsAt({ ...north, z: 1000 })).toBe(false);
    // Tiles overlap a little: the line is cut past its tile's edge until the next one is there.
    const over = new EarthRailNetwork();
    addTile(
      over,
      [-1000, -1000],
      [
        {
          points: [
            [0, -500],
            [0, 1020],
          ],
        },
      ],
    );
    expect(over.network.endsAt({ ...north, z: 1020 })).toBe(false);
    addTile(
      over,
      [-1000, 1000],
      [
        {
          points: [
            [0, 990],
            [0, 1020],
          ],
        },
      ],
    );
    expect(over.network.endsAt({ ...north, z: 1020 })).toBe(true);
  });

  it('does not take a coarse copy, a gap or a tunnel with no bore for the end of the line', () => {
    const rail = new EarthRailNetwork();
    addTile(
      rail,
      [-1000, -1000],
      [
        {
          points: [
            [0, -500],
            [0, 400],
          ],
        },
      ],
      12,
    );
    addTile(rail, [5000, 5000], []);
    expect(rail.network.endsAt({ ...north, z: 400 })).toBe(false);
    const gap = new EarthRailNetwork();
    addTile(
      gap,
      [-1000, -1000],
      [
        {
          points: [
            [0, -500],
            [0, 400],
          ],
        },
        {
          points: [
            [0.3, 409],
            [0.3, 800],
          ],
        },
        // A track alongside does not carry it on.
        {
          points: [
            [60, -500],
            [60, 400],
          ],
        },
        {
          points: [
            [64.5, -500],
            [64.5, 800],
          ],
        },
      ],
    );
    expect(gap.network.endsAt({ ...north, z: 400 })).toBe(false);
    expect(gap.network.endsAt({ x: 60, z: 400, yaw: 0 })).toBe(true);
    const tunnel = new EarthRailNetwork();
    tunnel.bores(() => undefined);
    addTile(
      tunnel,
      [-1000, -1000],
      [
        {
          points: [
            [0, -500],
            [0, 100],
          ],
        },
        {
          points: [
            [0, 100],
            [0, 500],
          ],
          tags: { tunnel: true },
        },
      ],
    );
    expect(tunnel.network.endsAt({ ...north, z: 100 })).toBe(false);
  });

  it('holds monorail cars on their beam', () => {
    const rail = new EarthRailNetwork();
    addTile(
      rail,
      [-1000, -1000],
      [
        {
          points: [
            [0, -500],
            [0, 400],
          ],
        },
        {
          points: [
            [50, -500],
            [50, 400],
          ],
          tags: { subclass: 'monorail' },
        },
      ],
    );
    expect(rail.network.captive(0, 0)).toBe(false);
    expect(rail.network.captive(50, 0)).toBe(true);
  });
});

/** A line up the Z axis from -900, a half circle to the left at z = 0, and back to z = -700. */
const RADIUS = 100;
const LOOP: Points = [
  ...Array.from({ length: 90 }, (_, i): [number, number] => [0, -900 + i * 10]),
  ...Array.from({ length: 33 }, (_, i): [number, number] => {
    const a = (Math.PI * i) / 32;
    return [RADIUS - RADIUS * Math.cos(a), RADIUS * Math.sin(a)];
  }),
  ...Array.from({ length: 70 }, (_, i): [number, number] => [2 * RADIUS, -10 - i * 10]),
];

function setup() {
  const rail = new EarthRailNetwork();
  addTile(rail, [-1000, -1000], [{ points: LOOP }]);
  const vehicles = new EarthVehicles({
    root: new THREE.Group(),
    sampleHeight: () => 0,
    loadModel: async () => new THREE.Group(),
    types: TYPES,
    track: rail.network,
  });
  vehicles.sync(0);
  const trains = new EarthTrains({ vehicles, rail, types: TYPES });
  const off = (): number =>
    [...vehicles.world.query(VehicleState)].filter(([, state]) => state.derailed !== undefined)
      .length;
  return { vehicles, trains, off };
}

describe('trains taken too fast', () => {
  it('warns the driver of a curve in time, and throws the train off in it', () => {
    const { vehicles, trains, off } = setup();
    const train = trains.spawn('passenger', 0, -700, { yaw: 0 });
    if (!train) throw new Error(trains.message);
    expect(trains.board(train, 'driver')).toBe(true);
    let first: EarthTrainStatus | undefined;
    let away = 0;
    for (let i = 0; i < 120 * 30 && off() === 0; i++) {
      trains.update(1 / 30);
      vehicles.update(1 / 30, { throttle: 1, steering: 0, brake: false });
      const status = trains.status();
      if (first !== undefined || status?.hazard === undefined) continue;
      first = status;
      away = -(vehicles.world.get(train.cars[0] as string, Transform)?.pos[2] ?? 0);
    }
    expect(off()).toBe(1);
    expect(trains.status()?.event).toBe('derailed');
    expect(first?.hazard?.kind).toBe('curve');
    expect(first?.hazard?.speed).toBeLessThan(first?.speed ?? 0);
    // Told well before it, with the distance about right.
    expect(first?.hazard?.distance).toBeGreaterThan(60);
    expect(Math.abs((first?.hazard?.distance ?? 0) - away)).toBeLessThan(40);
  }, 30_000);

  it('rides behind an engineer who brings a long train round it, and back from the end', () => {
    const { vehicles, trains, off } = setup();
    const train = trains.spawn('freight', 0, -420, { yaw: 0, seed: 3 });
    if (!train) throw new Error(trains.message);
    expect(train.cars.length).toBeGreaterThan(14);
    expect(trains.board(train, 'passenger')).toBe(true);
    let fastest = 0;
    let furthest = 0;
    let ends = 0;
    for (let i = 0; i < 400 * 30; i++) {
      trains.update(1 / 30);
      vehicles.update(1 / 30, { throttle: 0, steering: 0, brake: false });
      const lead = train.cars[0] as string;
      const speed = vehicles.world.get(lead, VehicleState)?.speed ?? 0;
      fastest = Math.max(fastest, Math.abs(speed));
      const pos = vehicles.world.get(lead, Transform)?.pos ?? [0, 0, 0];
      if (pos[0] > 150) furthest = Math.min(furthest, pos[2]);
      if (speed < -1) ends++;
      if (ends > 30 * 20) break;
    }
    expect(off()).toBe(0);
    expect(fastest).toBeGreaterThan(7);
    // It went on to the end of the line, stood short of it and started back.
    expect(furthest).toBeLessThan(-640);
    expect(furthest).toBeGreaterThan(-700);
    expect(ends).toBeGreaterThan(0);
  }, 60_000);
});
