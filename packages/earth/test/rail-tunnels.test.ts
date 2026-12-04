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
import { EARTH_RAIL_TOP, EarthRailNetwork, isTunnelTrack } from '../src/client/rail';
import { EarthTrains } from '../src/client/trains';
import { EarthVehicles } from '../src/client/vehicles';

const TYPES = createTypeLibrary(
  ['rail.types.json', 'transit.types.json'].map((name) =>
    JSON.parse(
      readFileSync(new URL(`../../../content/entities/types/${name}`, import.meta.url), 'utf8'),
    ),
  ),
);

/** A 2 km tile centred on the origin: a main line up the Z axis, in a tunnel from z -100 to 300. */
const SIZE = 2000;
const at = (z: number): [number, number] => [0.5, (z + SIZE / 2) / SIZE];
const TILE: TerrainSemanticTile = {
  transportation: [
    { class: 'rail', subclass: 'rail', name: 'Main', lines: [[at(-900), at(-100)]] },
    { class: 'rail', subclass: 'rail', name: 'Main', tunnel: true, lines: [[at(-100), at(300)]] },
    { class: 'rail', subclass: 'rail', name: 'Main', lines: [[at(300), at(900)]] },
  ],
  landcover: [],
  water: [],
  buildings: [],
} as unknown as TerrainSemanticTile;
const CONTEXT = {
  address: { level: 15, x: 0, z: 0 },
  origin: [-SIZE / 2, -SIZE / 2],
  tileSize: SIZE,
} as unknown as TerrainPyramidTileLayerContext;

/** The bore's floor: down at 4% from each portal to 6 m under the ground, which is at 0. */
function boreFloor(x: number, z: number): number | undefined {
  if (Math.abs(x) > 4 || z < -100 || z > 300) return undefined;
  return -Math.min(6, 0.04 * Math.min(z + 100, 300 - z));
}

function setup(floorAt: (x: number, z: number) => number | undefined) {
  const root = new THREE.Group();
  const rail = new EarthRailNetwork();
  rail.bores(floorAt);
  rail.added(new THREE.Group(), TILE, CONTEXT);
  const vehicles = new EarthVehicles({
    root,
    sampleHeight: () => 0,
    loadModel: async () => new THREE.Group(),
    types: TYPES,
    track: rail.network,
  });
  vehicles.sync(0);
  const trains = new EarthTrains({ vehicles, rail, types: TYPES });
  return { rail, vehicles, trains };
}

describe('trains in tunnels', () => {
  it('runs tunnel track on the floor of the drawn bore, once the bore is there', () => {
    let drawn = false;
    const { rail, trains } = setup((x, z) => (drawn ? boreFloor(x, z) : undefined));
    // Its bore not built yet: the line waits, and the track ends at each portal.
    expect(rail.network.nearest(0, 100, 1)).toBeUndefined();
    expect(rail.network.nearest(0, -300, 1)).toBeDefined();
    drawn = true;
    trains.update(1);
    const near = rail.network.nearest(0, 100, 1);
    expect(near && isTunnelTrack(near.tags)).toBe(true);
    // Rail heads stand on the bore's floor in the tunnel, and on the ground outside it.
    expect(rail.network.elevation(0, 100)).toBeCloseTo(-6 + EARTH_RAIL_TOP);
    expect(rail.network.elevation(0, 0)).toBeCloseTo(-4 + EARTH_RAIL_TOP);
    expect(rail.network.elevation(0, -300)).toBeUndefined();
    // Where the bore is not showing (a level of detail between), the train holds its height.
    drawn = false;
    expect(Number.isNaN(rail.network.elevation(0, 100))).toBe(true);
    // A tile that goes takes its tunnel track with it.
    rail.clear();
    expect(rail.network.nearest(0, 100, 1)).toBeUndefined();
  });

  it("drives a driver's train through a tunnel on its bore's floor and out the far portal", () => {
    const { vehicles, trains } = setup(boreFloor);
    const train = trains.spawn('passenger', 0, -400, { yaw: 0 });
    expect(train).toBeDefined();
    if (!train) return;
    expect(trains.board(train, 'driver')).toBe(true);
    const lead = train.cars[0] as string;
    let deepest = 0;
    for (let i = 0; i < 150 * 30; i++) {
      trains.update(1 / 30);
      vehicles.update(1 / 30, { throttle: 1, steering: 0, brake: false });
      const pos = vehicles.world.get(lead, Transform)?.pos;
      if (pos && pos[2] > 0 && pos[2] < 200) deepest = Math.min(deepest, pos[1]);
      if ((pos?.[2] ?? 0) > 450) break;
    }
    const pos = vehicles.world.get(lead, Transform)?.pos ?? [0, 0, 0];
    // Through the tunnel and out the other side, on the ground again.
    expect(pos[2]).toBeGreaterThan(450);
    expect(pos[1]).toBeCloseTo(EARTH_RAIL_TOP, 1);
    // Down in the bore on the way, not over the hill above it.
    expect(deepest).toBeLessThan(-5);
    expect(vehicles.world.get(lead, VehicleState)?.speed ?? 0).toBeGreaterThan(5);
  }, 60_000);

  it('stops a train at the portal of a tunnel the terrain draws no bore for', () => {
    const { vehicles, trains } = setup(() => undefined);
    const train = trains.spawn('passenger', 0, -400, { yaw: 0 });
    if (!train) throw new Error('no train');
    trains.board(train, 'driver');
    const lead = train.cars[0] as string;
    for (let i = 0; i < 90 * 30; i++) {
      trains.update(1 / 30);
      vehicles.update(1 / 30, { throttle: 1, steering: 0, brake: false });
    }
    // It runs to the end of the line at the portal, and no farther.
    expect(vehicles.world.get(lead, Transform)?.pos[2] ?? 0).toBeLessThanOrEqual(-99.9);
    expect(vehicles.world.get(lead, Transform)?.pos[2] ?? 0).toBeGreaterThan(-140);
  }, 60_000);
});
