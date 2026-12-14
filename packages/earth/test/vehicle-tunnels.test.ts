/**
 * Cars in mapped road tunnels: a car driven into a portal follows the bore's floor through the
 * hill and out the far portal, and one driven over the hill stays on the hill.
 *
 * The ground a car's wheels are given (`sampleHeight`) is the elevation the map has, which over a
 * bore is the hill. Read alone, it stood the ground metres over the wheels at a portal: the car
 * struck that as a wall and bounced back, or rode up onto ground the portal had cut away and
 * hung in the air over the road (CA 1's Tom Lantos Tunnels at Devil's Slide, Pacifica).
 */

import { VehicleState } from '@bendyline/molen-kernel/vehicles';
import { Transform } from '@bendyline/molen-kernel/world';
import {
  createEmptyTerrainSemanticTile,
  createTerrainTunnelObject,
  markTerrainGroundSurface,
  sampleTerrainTunnel,
  TerrainGroundCutoutController,
  type TerrainPyramidTileLayerContext,
} from '@bendyline/molen-terrain/client';
import { Heightfield } from '@bendyline/molen-terrain/kernel';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { EarthVehicles } from '../src/client/vehicles';
import { ENTITY_TYPES } from './entity-types';

const SEDAN = 'molen.entities.vehicle.sedan';
/** The tile: 200 m square, a road tunnel down its middle (x = 100) from z = 10 to z = 190. */
const SIZE = 200;
const ROAD_X = 100;
/** Level ground at 10 m, and a hill 70 m higher between the portals, rising over `ramp` meters. */
function hill(ramp: number): (z: number) => number {
  return (z) => 10 + 70 * Math.max(0, Math.min(1, Math.min(z - 10, 190 - z) / ramp));
}
function context(ground: (z: number) => number): TerrainPyramidTileLayerContext {
  const side = 41;
  const samples = new Float32Array(side * side);
  for (let row = 0; row < side; row++)
    for (let column = 0; column < side; column++)
      samples[row * side + column] = ground(row * 5) / 100;
  const origin: [number, number] = [0, 0];
  const layers = [{ name: 'ground', color: '#778855', tiling: 1 }];
  return {
    address: { level: 2, x: 0, z: 0 },
    pyramid: {
      name: 'tunnels',
      origin: [0, 0],
      rootSize: 800,
      minLevel: 0,
      maxLevel: 2,
      tileResolution: 5,
      height: { min: 0, max: 100 },
      layers,
      skirts: false,
    },
    descriptor: {
      format: 'molen/terrain@2',
      name: 'tunnels',
      origin,
      chunkSize: SIZE,
      gridSize: [1, 1],
      tileResolution: 5,
      height: { min: 0, max: 100 },
      layers,
    },
    origin,
    tileSize: SIZE,
    signal: new AbortController().signal,
    heightfield: new Heightfield(samples, side, side, {
      origin,
      worldSize: [SIZE, SIZE],
      height: { min: 0, max: 100 },
    }),
  } as TerrainPyramidTileLayerContext;
}
function scene(ramp: number, surfaceAt?: (x: number, z: number) => string | undefined) {
  const shape = hill(ramp);
  const root = new THREE.Group();
  const geometry = new THREE.PlaneGeometry(SIZE, SIZE, 40, 40)
    .rotateX(-Math.PI / 2)
    .translate(SIZE / 2, 0, SIZE / 2);
  const p = geometry.getAttribute('position');
  for (let i = 0; i < p.count; i++) p.setY(i, shape(p.getZ(i)));
  geometry.computeVertexNormals();
  const ground = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  markTerrainGroundSurface(ground);
  const tile = createEmptyTerrainSemanticTile();
  tile.transportation.push({
    class: 'highway',
    tunnel: true,
    width: 12,
    lines: [
      [
        [ROAD_X / SIZE, 0.05],
        [ROAD_X / SIZE, 0.95],
      ],
    ],
  });
  root.add(ground, createTerrainTunnelObject(tile, context(shape)));
  // The road on the ground before and after the tunnel, at the bore's pavement lift.
  for (const [from, to] of [
    [-80, 10],
    [190, 280],
  ] as const) {
    const road = new THREE.Mesh(new THREE.PlaneGeometry(12, to - from).rotateX(-Math.PI / 2));
    road.position.set(ROAD_X, 10.32, (from + to) / 2);
    root.add(road);
  }
  const cuts = new TerrainGroundCutoutController();
  cuts.update(root);
  root.updateMatrixWorld(true);
  const vehicles = new EarthVehicles({
    root,
    // The elevation the map has: over the bore, the hill.
    sampleHeight: (_x, z) => shape(z),
    loadModel: async () => new THREE.Group(),
    types: ENTITY_TYPES,
    ...(surfaceAt !== undefined ? { surfaceAt } : {}),
  });
  return {
    root,
    vehicles,
    dispose(): void {
      vehicles.dispose();
      cuts.dispose();
    },
  };
}

describe('cars in road tunnels', () => {
  it.each([
    ['a cliff', 5],
    ['a hillside', 40],
  ])(
    'drives into %s, along the bore floor and out the far portal',
    (_name, ramp) => {
      const { root, vehicles, dispose } = scene(ramp);
      try {
        // The bore is there, and its floor is the road's.
        expect(sampleTerrainTunnel(root, ROAD_X, 11, 100)?.floor).toBeCloseTo(10.32);
        const id = vehicles.spawn(SEDAN, [ROAD_X, 10.32, -50], 0);
        expect(id).toBeDefined();
        if (id === undefined) return;
        expect(vehicles.board(id)).toBe(true);
        let highest = -Infinity,
          lowest = Infinity,
          slowest = Infinity;
        for (let frame = 0; frame < 60 * 30; frame++) {
          vehicles.update(1 / 60, { throttle: 1, steering: 0, brake: false });
          const pos = vehicles.world.get(id, Transform)?.pos;
          if (!pos) throw new Error('car lost');
          if (pos[2] > 0 && pos[2] < 200) {
            highest = Math.max(highest, pos[1]);
            lowest = Math.min(lowest, pos[1]);
            slowest = Math.min(slowest, vehicles.world.get(id, VehicleState)?.speed ?? 0);
          }
          if (pos[2] > 240) break;
        }
        const pos = vehicles.world.get(id, Transform)?.pos ?? [0, 0, 0];
        // Out the far portal, on its road, still going straight: the portals did not turn it.
        expect(pos[2]).toBeGreaterThan(240);
        expect(pos[1]).toBeCloseTo(10.32, 1);
        expect(Math.abs(pos[0] - ROAD_X)).toBeLessThan(0.25);
        // Through the bore on its floor: never lifted toward the hill over it, nor stopped.
        expect(highest).toBeLessThan(10.4);
        expect(lowest).toBeGreaterThan(10.1);
        expect(slowest).toBeGreaterThan(5);
      } finally {
        dispose();
      }
    },
    60_000,
  );

  it('keeps a car driven over the hill on the hill, not in the bore under it', () => {
    const { vehicles, dispose } = scene(5);
    try {
      const id = vehicles.spawn(SEDAN, [ROAD_X, 80, 40], 0);
      expect(id).toBeDefined();
      if (id === undefined) return;
      expect(vehicles.board(id)).toBe(true);
      for (let frame = 0; frame < 60 * 4; frame++) {
        vehicles.update(1 / 60, { throttle: 0.6, steering: 0, brake: false });
        expect(vehicles.world.get(id, Transform)?.pos[1]).toBeCloseTo(80, 0);
      }
      expect(vehicles.world.get(id, Transform)?.pos[2] ?? 0).toBeGreaterThan(50);
    } finally {
      dispose();
    }
  }, 60_000);

  it('rolls on the road in the bore, not on the field over the hill above it', () => {
    // The map's ground is a ploughed field everywhere, the hill over the tunnel included.
    const { vehicles, dispose } = scene(5, () => 'field');
    try {
      const inside = vehicles.spawn(SEDAN, [ROAD_X, 10.32, 60], 0);
      const above = vehicles.spawn(SEDAN, [ROAD_X + 30, 80, 60], 0);
      if (inside === undefined || above === undefined) throw new Error('cars not placed');
      expect(vehicles.board(inside)).toBe(true);
      for (let frame = 0; frame < 60 * 2; frame++)
        vehicles.update(1 / 60, { throttle: 0.5, steering: 0, brake: false });
      expect(vehicles.world.get(inside, Transform)?.pos[1]).toBeCloseTo(10.32, 1);
      // Pavement: no surface reported, full grip.
      expect(vehicles.world.get(inside, VehicleState)?.surfaceGrip).toBeUndefined();
      expect(vehicles.release()).toBeDefined();
      expect(vehicles.board(above)).toBe(true);
      for (let frame = 0; frame < 60 * 2; frame++)
        vehicles.update(1 / 60, { throttle: 0.5, steering: 0, brake: false });
      expect(vehicles.world.get(above, VehicleState)?.surfaceGrip).toBeCloseTo(0.5, 6);
    } finally {
      dispose();
    }
  }, 60_000);
});
