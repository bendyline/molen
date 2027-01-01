import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { createTypeLibrary } from '@bendyline/molen-kernel/content';
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { Heightfield } from '../src/heightfield';
import {
  createTerrainLinearObject,
  sampleTerrainLine,
  TERRAIN_PAVEMENT,
  terrainLinePath,
} from '../src/linear-features';
import { pointInPolygon } from '../src/polygon';
import type { TerrainPyramidTileLayerContext } from '../src/pyramid-stream';
import { createTerrainSemanticObject, disposeTerrainSemanticObject } from '../src/semantic-client';
import {
  assertTerrainSemanticTile,
  createEmptyTerrainSemanticTile,
  type TerrainSemanticPoint,
  type TerrainSemanticPolygon,
  type TerrainSemanticTile,
  type TerrainTransportationFeature,
} from '../src/semantic-types';
import {
  createTerrainSurfaceObject,
  createTerrainSurfaceRenderer,
  disposeTerrainSurfaceObject,
  type TerrainSurfaceStats,
} from '../src/surface-client';
import type { TerrainStreetLight } from '../src/surface-lights';
import { SurfaceNetwork } from '../src/surface-network';
import { inferTerrainParkingAreas } from '../src/surface-parking';
import type { TerrainParkedVehicle, TerrainSurfaceDetails } from '../src/surface-styles';
import { resolveTerrainSurfaceStyle } from '../src/surface-styles';
import { PARKED_VEHICLES } from './helpers/content';

function context(): TerrainPyramidTileLayerContext {
  return {
    address: { level: 3, x: 0, z: 0 },
    tileSize: 200,
    origin: [1000, 2000],
    pyramid: {
      name: 'surface-test',
      origin: [1000, 2000],
      rootSize: 1600,
      minLevel: 0,
      maxLevel: 3,
      tileResolution: 3,
      height: { min: 0, max: 20 },
      layers: [],
      skirts: false,
    },
    descriptor: {} as TerrainPyramidTileLayerContext['descriptor'],
    heightfield: new Heightfield(
      new Float32Array([0, 0.2, 0.1, 0.3, 0.8, 0.4, 0.1, 0.2, 0]),
      3,
      3,
      { origin: [1000, 2000], worldSize: [200, 200], height: { min: 0, max: 20 } },
    ),
    signal: new AbortController().signal,
  };
}

function fixture() {
  const tile = createEmptyTerrainSemanticTile();
  tile.transportation.push(
    {
      class: 'major_road',
      subclass: 'primary',
      width: 12,
      lanes: 4,
      lines: [
        [
          [-0.1, 0.3],
          [1.1, 0.3],
        ],
      ],
    },
    {
      class: 'minor_road',
      subclass: 'residential',
      width: 8,
      lines: [
        [
          [0.3, -0.1],
          [0.3, 1.1],
        ],
      ],
    },
  );
  tile.landcover.push({
    class: 'parking',
    polygons: [
      {
        outer: [
          [0.45, 0.45],
          [1.1, 0.45],
          [1.1, 1.1],
          [0.45, 1.1],
        ],
        holes: [
          [
            [0.6, 0.6],
            [0.6, 0.73],
            [0.73, 0.73],
            [0.73, 0.6],
          ],
        ],
      },
    ],
  });
  return tile;
}

/** Mark the whole tile as residential land: without footprints, that reads as built up. */
function builtUp(tile: TerrainSemanticTile): TerrainSemanticTile {
  tile.landcover.push({
    class: 'residential',
    polygons: [
      {
        outer: [
          [-0.1, -0.1],
          [1.1, -0.1],
          [1.1, 1.1],
          [-0.1, 1.1],
        ],
      },
    ],
  });
  return tile;
}

function stats(object: THREE.Object3D): TerrainSurfaceStats {
  return object.userData.surfaceStats as TerrainSurfaceStats;
}
/** A mesh's triangles as a flat list of corners, whether or not they share vertices. */
function positions(object: THREE.Object3D, name: string) {
  const geometry = (object.getObjectByName(name) as THREE.Mesh).geometry;
  return (geometry.index ? geometry.toNonIndexed() : geometry).getAttribute('position');
}

/** Pairs of a mesh's triangles that overlap in plan at one height: one plane, so they z-fight. */
function coplanarOverlaps(object: THREE.Object3D, name: string): number {
  const p = positions(object, name);
  const triangles: number[][][] = [];
  for (let i = 0; i + 2 < p.count; i += 3) {
    const t = [0, 1, 2].map((k) => [p.getX(i + k), p.getY(i + k), p.getZ(i + k)]);
    const [a, b, c] = t as [number[], number[], number[]];
    // Curb faces and other risers have no area in plan.
    const area =
      ((b[0] as number) - (a[0] as number)) * ((c[2] as number) - (a[2] as number)) -
      ((b[2] as number) - (a[2] as number)) * ((c[0] as number) - (a[0] as number));
    if (Math.abs(area) > 1e-6) triangles.push(t);
  }
  const cells = new Map<string, number[]>();
  triangles.forEach((t, n) => {
    const xs = t.map((v) => v[0] as number),
      zs = t.map((v) => v[2] as number);
    for (let x = Math.floor(Math.min(...xs)); x <= Math.floor(Math.max(...xs)); x++)
      for (let z = Math.floor(Math.min(...zs)); z <= Math.floor(Math.max(...zs)); z++) {
        const cell = cells.get(`${x}/${z}`) ?? [];
        cell.push(n);
        cells.set(`${x}/${z}`, cell);
      }
  });
  // A point's height on a triangle, if the point lies strictly inside it in plan.
  const heightIn = (t: number[][], x: number, z: number): number | undefined => {
    const [a, b, c] = t as [number[], number[], number[]];
    const [ax, ay, az] = a as [number, number, number],
      [bx, by, bz] = b as [number, number, number],
      [cx, cy, cz] = c as [number, number, number];
    const d = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz);
    const u = ((bz - cz) * (x - cx) + (cx - bx) * (z - cz)) / d;
    const v = ((cz - az) * (x - cx) + (ax - cx) * (z - cz)) / d;
    if (u < 1e-4 || v < 1e-4 || 1 - u - v < 1e-4) return undefined;
    return u * ay + v * by + (1 - u - v) * cy;
  };
  const weights = [
    [1 / 3, 1 / 3],
    [0.6, 0.2],
    [0.2, 0.6],
    [0.2, 0.2],
  ];
  const pairs = new Set<string>();
  for (const cell of cells.values())
    for (let i = 0; i < cell.length; i++)
      for (let j = i + 1; j < cell.length; j++) {
        const [m, n] = [cell[i] as number, cell[j] as number].sort((a, b) => a - b) as [
          number,
          number,
        ];
        const key = `${m}/${n}`;
        if (pairs.has(key)) continue;
        const [a, b, c] = triangles[m] as [number[], number[], number[]];
        for (const [u, v] of weights as [number, number][]) {
          const at = [0, 1, 2].map(
            (k) => u * (a[k] as number) + v * (b[k] as number) + (1 - u - v) * (c[k] as number),
          ) as [number, number, number];
          const y = heightIn(triangles[n] as number[][], at[0], at[2]);
          if (y !== undefined && Math.abs(y - at[1]) < 0.0005) {
            pairs.add(key);
            break;
          }
        }
      }
  return pairs.size;
}

describe('parameterized line features', () => {
  it('samples by arc length, removes duplicates, and joins both edges at a right-angle bend', () => {
    const path = terrainLinePath(
      [
        [0, 0],
        [0.5, 0],
        [0.5, 0],
        [0.5, 0.5],
      ],
      100,
    );
    expect(path.length).toBe(100);
    expect(sampleTerrainLine(path, 25, 2)).toMatchObject({ x: 24, z: 2 });
    expect(sampleTerrainLine(path, 50, 2)).toMatchObject({ x: 48, z: 2 });
    expect(sampleTerrainLine(path, 75, 2)).toMatchObject({ x: 48, z: 26 });
  });

  it('uses the same profile engine for rail bands, sleepers, and elevated utilities', () => {
    const ctx = context();
    const tracks = createTerrainLinearObject(
      [
        [
          [0, 0.5],
          [1, 0.5],
        ],
      ],
      ctx,
      {
        bands: [
          { width: 0.1, offset: -0.72, color: '#aaaaaa' },
          { width: 0.1, offset: 0.72, color: '#aaaaaa' },
        ],
        repeaters: [{ spacing: 4, size: [2.5, 0.2, 0.25], color: '#776655' }],
      },
    );
    expect((tracks.getObjectByName('linear:repeaters') as THREE.InstancedMesh).count).toBe(50);
    const wires = createTerrainLinearObject(
      [
        [
          [0, 0.5],
          [1, 0.5],
        ],
      ],
      ctx,
      {
        bands: [{ width: 0.05, color: '#333333', elevationMode: 'absolute', elevation: 30 }],
      },
    );
    const p = positions(wires, 'linear:bands');
    for (let i = 0; i < p.count; i++) expect(p.getY(i)).toBe(30);
    disposeTerrainSurfaceObject(tracks);
    disposeTerrainSurfaceObject(wires);
  });

  it('clips buffered ribbons to the tile and limits pathological repeaters', () => {
    const object = createTerrainLinearObject(
      [
        [
          [-1, 0.5],
          [2, 0.5],
        ],
      ],
      context(),
      {
        bands: [{ width: 6, color: '#aaaaaa', dash: [3, 2] }],
        maxElements: 8,
        repeaters: [{ spacing: 0.0001, size: [1, 1, 1], color: '#ffffff' }],
      },
    );
    expect(object.children.length).toBeLessThanOrEqual(2);
    object.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh || (child as THREE.InstancedMesh).isInstancedMesh) return;
      const p = (child as THREE.Mesh).geometry.getAttribute('position');
      for (let i = 0; i < p.count; i++) {
        expect(p.getX(i)).toBeGreaterThanOrEqual(0);
        expect(p.getX(i)).toBeLessThanOrEqual(200);
      }
    });
    expect(() =>
      createTerrainLinearObject(
        [
          [
            [0, 0],
            [1, 1],
          ],
        ],
        context(),
        {
          bands: [{ width: 1, color: '#ffffff', dash: [0, 0] }],
        },
      ),
    ).toThrow(/dash/);
  });
});

describe('surface styles', () => {
  it('infers parking only between commercial service aisles and cuts around buildings', () => {
    const tile = createEmptyTerrainSemanticTile();
    tile.landcover.push({
      class: 'commercial',
      polygons: [
        {
          outer: [
            [0, 0],
            [1, 0],
            [1, 1],
            [0, 1],
          ],
        },
      ],
    });
    tile.transportation.push({
      class: 'minor_road',
      subclass: 'service',
      lines: [
        [
          [0.1, 0.3],
          [0.9, 0.3],
        ],
        [
          [0.1, 0.4],
          [0.9, 0.4],
        ],
      ],
    });
    tile.buildings.push({
      polygons: [
        {
          outer: [
            [0.45, 0.25],
            [0.55, 0.25],
            [0.55, 0.5],
            [0.45, 0.5],
          ],
        },
      ],
    });
    const network = new SurfaceNetwork(tile, 200, resolveTerrainSurfaceStyle());
    const inferred = inferTerrainParkingAreas(tile, network, 200);
    expect(inferred.length).toBeGreaterThan(0);
    expect(inferred.some((f) => f.polygons.some((p) => pointInPolygon([0.2, 0.35], p)))).toBe(true);
    expect(inferred.some((f) => f.polygons.some((p) => pointInPolygon([0.5, 0.35], p)))).toBe(
      false,
    );
    expect(
      stats(createTerrainSurfaceObject(tile, context(), { details: { inferParking: false } }))
        .parkingAreas,
    ).toBe(0);
    tile.landcover[0] = {
      ...(tile.landcover[0] as (typeof tile.landcover)[number]),
      class: 'residential',
    };
    expect(inferTerrainParkingAreas(tile, network, 200)).toEqual([]);
    (tile.transportation[0] as TerrainTransportationFeature).lines.push([
      [0.1, 0.5],
      [0.9, 0.5],
    ]);
    const cluster = new SurfaceNetwork(tile, 200, resolveTerrainSurfaceStyle());
    expect(inferTerrainParkingAreas(tile, cluster, 200).length).toBeGreaterThan(0);
  });
  it('builds fully paved parking with holes, clipped markings, corner/block lights and bounded parked cars', () => {
    const tile = builtUp(fixture());
    const ctx = context();
    const object = createTerrainSurfaceObject(tile, ctx, {
      details: { maxFixturesPerTile: 30, parkedVehicles: PARKED_VEHICLES },
    });
    expect(stats(object)).toMatchObject({
      roads: 2,
      parkingAreas: 1,
      junctions: 1,
      streetlights: 17,
      trafficSignals: 0,
      roadSigns: 2,
    });
    expect(stats(object).parkingBays).toBeGreaterThan(30);
    expect(stats(object).parkedCars).toBeGreaterThan(0);
    // Lot cars and the curbside cars on the residential street each have a budget of their own.
    expect(stats(object).parkedCars - stats(object).curbCars).toBeLessThanOrEqual(120);
    expect(stats(object).curbCars).toBeLessThanOrEqual(60);
    const polygon = tile.landcover[0]?.polygons[0] as TerrainSemanticPolygon;
    const p = positions(object, 'surface:areas');
    let area = 0;
    for (let i = 0; i < p.count; i += 3) {
      const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 600;
      const z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 600;
      expect(pointInPolygon([x, z], polygon)).toBe(true);
      area +=
        Math.abs(
          (p.getX(i + 1) - p.getX(i)) * (p.getZ(i + 2) - p.getZ(i)) -
            (p.getZ(i + 1) - p.getZ(i)) * (p.getX(i + 2) - p.getX(i)),
        ) / 2;
    }
    expect(area).toBeCloseTo(110 * 110 - 26 * 26, 1);
    // A narrow fringe of the lot's surface frays into the ground around its edges.
    const edges = object.getObjectByName('surface:edges') as THREE.Mesh;
    const detail = edges.geometry.getAttribute('surfaceDetail');
    let fringe = 0;
    for (let i = 0; i < detail.count; i++)
      if (Math.floor(detail.getZ(i) / 128 + 0.001) === 5) {
        fringe++;
        expect([1, 2]).toContain(detail.getW(i));
      }
    expect(fringe).toBeGreaterThan(0);
    for (let i = 0; i < p.count; i++) {
      expect(p.getX(i)).toBeGreaterThanOrEqual(0);
      expect(p.getX(i)).toBeLessThanOrEqual(200);
      // Exact rendered-triangle heights (including interiors) are covered by surface-drape.test.ts.
      expect(p.getY(i)).toBeGreaterThanOrEqual(0.3);
      expect(p.getY(i)).toBeLessThanOrEqual(20.3);
    }
    const cars = object.userData.vehicles as import('@bendyline/molen-schema').VehiclePlacement[];
    expect(new Set(cars.map((car) => car.id)).size).toBe(cars.length);
    expect(new Set(cars.map((car) => car.kind)).size).toBeGreaterThan(1);
    expect(
      cars.some((car) => Math.abs(car.pitch ?? 0) > 0.001 || Math.abs(car.roll ?? 0) > 0.001),
    ).toBe(true);
    for (const car of cars) {
      expect(
        pointInPolygon(
          [(car.position[0] - ctx.origin[0]) / 200, (car.position[2] - ctx.origin[1]) / 200],
          polygon,
        ),
      ).toBe(true);
    }
  });

  it('parks cars on the visible paving triangles at reduced terrain resolution', () => {
    const ctx = { ...context(), surfaceResolution: 2 };
    const object = createTerrainSurfaceObject(fixture(), ctx, {
      details: { maxFixturesPerTile: 30, parkedVehicles: PARKED_VEHICLES, roadSigns: false },
    });
    const paving = object.getObjectByName('surface:areas') as THREE.Mesh;
    object.updateMatrixWorld(true);
    const ray = new THREE.Raycaster();
    const cars = object.userData.vehicles as import('@bendyline/molen-schema').VehiclePlacement[];
    expect(cars.length).toBeGreaterThan(0);
    for (const car of cars) {
      const heights: number[] = [];
      for (const z of [car.spec.wheelbase / 2, -car.spec.wheelbase / 2])
        for (const x of [-car.spec.wheelTrack / 2, car.spec.wheelTrack / 2]) {
          ray.set(
            new THREE.Vector3(
              car.position[0] - ctx.origin[0] + Math.cos(car.yaw) * x + Math.sin(car.yaw) * z,
              100,
              car.position[2] - ctx.origin[1] - Math.sin(car.yaw) * x + Math.cos(car.yaw) * z,
            ),
            new THREE.Vector3(0, -1, 0),
          );
          const hit = ray.intersectObject(paving)[0];
          expect(hit).toBeDefined();
          heights.push(hit?.point.y ?? NaN);
        }
      expect(car.position[1]).toBeCloseTo(heights.reduce((a, b) => a + b) / 4, 4);
    }
    disposeTerrainSurfaceObject(object);
  });

  it('pins parked-car placements, which the vehicle type specs drive', () => {
    // Pins complete placements, including body style, labels and breakable-part metadata.
    const object = createTerrainSurfaceObject(fixture(), context(), {
      details: { maxFixturesPerTile: 30, parkedVehicles: PARKED_VEHICLES, roadSigns: false },
    });
    const cars = object.userData.vehicles as unknown[];
    const digest = createHash('sha256').update(JSON.stringify(cars)).digest('hex').slice(0, 16);
    expect({ count: cars.length, digest }).toEqual({ count: 30, digest: '81c7dbd8dbcbf298' });
  });

  it('draws parked cars from an injected vehicle list', () => {
    const fromLibrary = PARKED_VEHICLES;
    const place = (parkedVehicles: TerrainSurfaceDetails['parkedVehicles']) => {
      const object = createTerrainSurfaceObject(fixture(), context(), {
        details: { maxFixturesPerTile: 30, parkedVehicles, roadSigns: false },
      });
      return { cars: object.userData.vehicles as { kind: string }[], stats: stats(object) };
    };
    const same = place(fromLibrary).cars;
    const digest = createHash('sha256').update(JSON.stringify(same)).digest('hex').slice(0, 16);
    expect(digest).toBe('81c7dbd8dbcbf298');
    const van = fromLibrary.find((vehicle) => vehicle.id === 'molen.entities.vehicle.van');
    expect(van).toBeDefined();
    const vans = place([van as TerrainParkedVehicle]).cars;
    expect(new Set(vans.map((car) => car.kind))).toEqual(new Set(['molen.entities.vehicle.van']));
    const none = place([]);
    expect(none.cars).toEqual([]);
    expect(none.stats.parkedCars).toBe(0);
  });

  it("thins every lot alike to the tile's budget, whatever signals and signs take", () => {
    const tile = fixture();
    // The lot again beside itself: filled in order, the second stood empty.
    const lot = tile.landcover[0] as (typeof tile.landcover)[number];
    const split = (from: number, to: number): TerrainSemanticPolygon => ({
      outer: [
        [from, 0.55],
        [to, 0.55],
        [to, 0.95],
        [from, 0.95],
      ],
    });
    tile.landcover = [{ ...lot, polygons: [split(0.4, 0.66), split(0.7, 0.96)] }];
    const place = (details: TerrainSurfaceDetails) => {
      const object = createTerrainSurfaceObject(tile, context(), {
        details: { parkedVehicles: PARKED_VEHICLES, curbParking: false, ...details },
      });
      const { vehicles, curbVehicles } = object.userData as Record<
        'vehicles' | 'curbVehicles',
        import('@bendyline/molen-schema').VehiclePlacement[]
      >;
      return { vehicles, near: curbVehicles, all: [...vehicles, ...curbVehicles] };
    };
    const full = place({ maxFixturesPerTile: 0, maxLotCarsPerTile: 1000 });
    expect(full.all.length).toBeGreaterThan(60);
    // No fixtures to spare, so none is an entity beyond the player's surroundings.
    expect(full.vehicles).toEqual([]);
    const half = place({ maxFixturesPerTile: 10, maxLotCarsPerTile: full.all.length >> 1 });
    expect(half.vehicles).toHaveLength(10);
    expect(half.all).toHaveLength(full.all.length >> 1);
    const ids = new Set(full.all.map((car) => car.id));
    expect(half.all.every((car) => ids.has(car.id))).toBe(true);
    const [west, east] = [0, 1].map(
      (side) => half.all.filter((car) => car.position[0] - 1000 > 136 === (side === 1)).length,
    ) as [number, number];
    expect(Math.min(west, east) / Math.max(west, east)).toBeGreaterThan(0.6);
  });

  it('parks two-wheelers two or three to a bay, upright, and auto-rickshaws one to a bay', () => {
    const cycles = createTypeLibrary([
      JSON.parse(
        readFileSync(
          new URL('../../../content/entities/types/cycle.types.json', import.meta.url),
          'utf8',
        ),
      ),
      JSON.parse(
        readFileSync(
          new URL('../../../content/entities/types/vehicle.types.json', import.meta.url),
          'utf8',
        ),
      ),
    ]);
    const kind = (id: string): TerrainParkedVehicle => ({
      id,
      spec: cycles.component<import('@bendyline/molen-schema').VehicleData>(id, 'vehicle').spec,
    });
    const place = (vehicles: TerrainParkedVehicle[]) =>
      createTerrainSurfaceObject(fixture(), context(), {
        details: { maxFixturesPerTile: 600, parkedVehicles: vehicles, roadSigns: false },
      }).userData.vehicles as import('@bendyline/molen-schema').VehiclePlacement[];
    const sedans = place([kind('molen.entities.vehicle.sedan')]);
    const bikes = place([
      kind('molen.entities.cycle.underbone_moped'),
      kind('molen.entities.cycle.motor_scooter'),
    ]);
    // The same occupied bays, each holding a row of two or three.
    expect(bikes.length).toBeGreaterThanOrEqual(sedans.length * 2);
    expect(bikes.length).toBeLessThanOrEqual(sedans.length * 3);
    expect(new Set(bikes.map((bike) => bike.kind)).size).toBe(2);
    expect(new Set(bikes.map((bike) => bike.id)).size).toBe(bikes.length);
    for (const bike of bikes) {
      expect(bike.roll).toBe(0);
      // Within its bay: every bike has a sedan's bay centre within half a bay's diagonal.
      expect(
        Math.min(
          ...sedans.map((car) =>
            Math.hypot(car.position[0] - bike.position[0], car.position[2] - bike.position[2]),
          ),
        ),
      ).toBeLessThan(1.5);
    }
    const autos = place([kind('molen.entities.vehicle.auto_rickshaw')]);
    const plan = (cars: typeof sedans) => cars.map((car) => [car.position[0], car.position[2]]);
    expect(plan(autos)).toEqual(plan(sedans));
  });

  it('keeps lane dividers out of intersections and does not detect bridges or grade-separated crossings', () => {
    const tile = fixture();
    const object = createTerrainSurfaceObject(tile, context());
    const p = positions(object, 'surface:markings');
    for (let i = 0; i < p.count; i += 3) {
      const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3;
      const z = (p.getZ(i) + p.getZ(i + 1) + p.getZ(i + 2)) / 3;
      expect(Math.hypot(x - 60, z - 60)).toBeGreaterThan(6);
    }
    (tile.transportation[1] as TerrainTransportationFeature).bridge = true;
    expect(stats(createTerrainSurfaceObject(tile, context())).junctions).toBe(0);
    (tile.transportation[1] as TerrainTransportationFeature).bridge = false;
    (tile.transportation[1] as TerrainTransportationFeature).layer = 1;
    expect(stats(createTerrainSurfaceObject(tile, context())).junctions).toBe(0);
    (tile.transportation[1] as TerrainTransportationFeature).tunnel = true;
    expect(stats(createTerrainSurfaceObject(tile, context())).roads).toBe(1);
  });

  it('treats a T-junction as three arms, and a bend as no junction', () => {
    const tile = builtUp(fixture());
    (tile.transportation[1] as TerrainTransportationFeature).lines = [
      [
        [0.3, 0.3],
        [0.3, 1],
      ],
    ];
    const object = createTerrainSurfaceObject(tile, context());
    expect(stats(object)).toMatchObject({ junctions: 1, streetlights: 14, trafficSignals: 0 });
    tile.transportation = [
      {
        class: 'residential',
        lines: [
          [
            [0, 0.5],
            [0.5, 0.5],
            [0.5, 1],
          ],
        ],
      },
    ];
    expect(stats(createTerrainSurfaceObject(tile, context())).junctions).toBe(0);
  });

  it('stands no lamps or masts on the ground under a junction of roads raised to a deck', () => {
    const near = (object: THREE.Object3D) =>
      (object.userData.streetLights as TerrainStreetLight[]).filter(
        (light) => Math.hypot(light.x - 60, light.z - 60) < 14,
      );
    const level = createTerrainSurfaceObject(builtUp(fixture()), context());
    expect(stats(level).junctions).toBe(1);
    expect(near(level).length).toBeGreaterThan(0);
    // Both roads climbing to an overpass beyond the tile: 6 m up where they meet.
    const tile = builtUp(fixture());
    const { heightfield, origin, tileSize } = context();
    for (const road of tile.transportation) {
      const [a, b] = (road.lines[0] ?? []) as [TerrainSemanticPoint, TerrainSemanticPoint];
      road.bridgeApproachProfile = Array.from({ length: 25 }, (_, i) => {
        const t = i / 24;
        const point: TerrainSemanticPoint = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
        return {
          point,
          elevation:
            heightfield.sampleHeight(
              origin[0] + point[0] * tileSize,
              origin[1] + point[1] * tileSize,
            ) + 6.32,
          flatness: 1,
        };
      });
    }
    const raised = createTerrainSurfaceObject(tile, context());
    expect(stats(raised).junctions).toBe(0);
    expect(near(raised)).toEqual([]);
  });

  it('paves the crossing of two lifted roads once, with no shoulder or curb across it', () => {
    /** Upward faces of the roads and their edges over a point: how high each is. */
    const over = (object: THREE.Object3D, x: number, z: number): number[] => {
      const ray = new THREE.Raycaster(new THREE.Vector3(x, 500, z), new THREE.Vector3(0, -1, 0));
      object.updateMatrixWorld(true);
      return ray
        .intersectObject(object, true)
        .filter((hit) => (hit.face?.normal.y ?? 0) > 0.9)
        .map((hit) => hit.point.y);
    };
    const lifted = (heights: readonly [number, number]): THREE.Object3D => {
      const tile = fixture();
      tile.transportation = [0, 1].map((i) => {
        const ends: [TerrainSemanticPoint, TerrainSemanticPoint] =
          i === 0
            ? [
                [0.1, 0.3],
                [0.6, 0.3],
              ]
            : [
                [0.3, 0.1],
                [0.3, 0.6],
              ];
        return {
          class: i === 0 ? 'major_road' : 'minor_road',
          subclass: i === 0 ? 'primary' : 'residential',
          width: 10,
          lines: [ends],
          bridgeApproachProfile: ends.map((point) => ({
            point,
            elevation: heights[i] as number,
            flatness: 1,
          })),
        };
      });
      return createTerrainSurfaceObject(tile, context());
    };
    const spots = [
      [57.31, 56.83],
      [58.12, 63.44],
      [63.23, 57.71],
      [61.74, 62.62],
    ] as const;
    // On one level: one surface, whichever quarter of the crossing is looked at.
    const level = lifted([40, 40.02]);
    for (const [x, z] of spots)
      expect(
        over(level, x, z).filter((y) => y > 39),
        `${x}, ${z}`,
      ).toHaveLength(1);
    // The side street runs on a little way under the avenue's edge, so no crack opens there.
    expect(over(level, 61.74, 55.17).filter((y) => y > 39)).toHaveLength(2);
    // A road passing over another is not cut out of it.
    const stacked = lifted([40, 46]);
    for (const [x, z] of spots) {
      const heights = over(stacked, x, z);
      expect(heights.some((y) => Math.abs(y - 46) < 0.2)).toBe(true);
      expect(heights.some((y) => Math.abs(y - 40) < 0.2)).toBe(true);
    }
    for (const object of [level, stacked]) disposeTerrainSurfaceObject(object);
  });

  it('stands no lamp up through a deck passing low over its street', () => {
    // An overpass crossing the fixture's lit primary (along z = 60) at x = 140.
    const { heightfield, origin } = context();
    const ground = heightfield.sampleHeight(origin[0] + 140, origin[1] + 60);
    const crossed = (deckElevation: number) => {
      const tile = builtUp(fixture());
      tile.transportation.push({
        class: 'minor_road',
        subclass: 'residential',
        width: 8,
        bridge: true,
        deckElevation,
        lines: [
          [
            [0.7, -0.1],
            [0.7, 1.1],
          ],
        ],
      });
      return createTerrainSurfaceObject(tile, context());
    };
    // Lamps whose pole or lens lies under the deck (8 m wide, its shoulders and barriers).
    const under = (object: THREE.Object3D) =>
      (object.userData.streetLights as TerrainStreetLight[]).filter(
        (light) => Math.abs(light.x - 140) < 5 && Math.abs(light.z - 60) < 10,
      );
    // Twenty meters up, the street's lamps stand under the deck as before.
    const high = crossed(ground + 20);
    expect(under(high).length).toBeGreaterThan(0);
    // Six and a half meters up, its slab runs through a mast-arm lamp's 7.4 m pole.
    const low = crossed(ground + 6.5);
    expect(under(low)).toEqual([]);
    expect(stats(low).streetlights).toBe(stats(high).streetlights - under(high).length);
    for (const object of [high, low]) disposeTerrainSurfaceObject(object);
  });

  it('gives arterials mast arms over the road and other streets post-top lamps', () => {
    // The fixture's four-lane primary runs along z = 60, its residential street along x = 60.
    const object = createTerrainSurfaceObject(builtUp(fixture()), context());
    const lights = object.userData.streetLights as TerrainStreetLight[];
    // Mid-block lamps, clear of the corner lamps at the junction.
    const midBlock = lights.filter((l) => Math.hypot(l.x - 60, l.z - 60) > 20);
    const primary = midBlock.filter((l) => Math.abs(l.z - 60) < 8);
    const residential = midBlock.filter((l) => Math.abs(l.x - 60) < 8);
    expect(primary.length).toBeGreaterThan(0);
    expect(residential.length).toBeGreaterThan(0);
    expect(primary.every((l) => l.post === undefined)).toBe(true);
    // Each arm's lens hangs over the carriageway (6 m half-width), its pole 0.7 m outside it.
    for (const l of primary) expect(Math.abs(l.z - 60)).toBeLessThan(6);
    expect(residential.every((l) => l.post === true)).toBe(true);
    // A post's lantern stands on its pole at the sidewalk, 0.7 m outside the 4 m half-width.
    for (const l of residential) expect(Math.abs(l.x - 60)).toBeCloseTo(4.7, 1);
    disposeTerrainSurfaceObject(object);
  });

  it('keeps unlit roads and disabled styles dark and bounds lamps without reducing parking', () => {
    const tile = fixture();
    for (const road of tile.transportation) road.tags = { lit: 'no' };
    const unlit = createTerrainSurfaceObject(tile, context());
    expect(stats(unlit).streetlights).toBe(0);
    expect(unlit.getObjectByName('surface:night-pools')).toBeUndefined();
    const disabled = createTerrainSurfaceObject(fixture(), context(), {
      details: { streetlights: false },
    });
    expect(stats(disabled).streetlights).toBe(0);
    const capped = createTerrainSurfaceObject(fixture(), context(), {
      details: { maxStreetlightsPerTile: 3 },
    });
    expect(stats(capped).streetlights).toBeLessThanOrEqual(3);
    for (const object of [unlit, disabled, capped]) disposeTerrainSurfaceObject(object);
  });

  it('stacks crossing roads, shared stall lines and all, so no two pieces of paving share a plane', () => {
    const object = createTerrainSurfaceObject(fixture(), context());
    expect(stats(object).parkingBays).toBeGreaterThan(30);
    for (const name of ['semantic:transportation', 'surface:edges', 'surface:markings'])
      expect(coplanarOverlaps(object, name), name).toBe(0);
  });

  it('lays a main road over the side streets and slip roads that meet it, however wide they are', () => {
    const tile = createEmptyTerrainSemanticTile();
    const road = (
      subclass: string,
      width: number,
      line: [number, number][],
    ): TerrainSemanticTile['transportation'][number] => ({
      class: 'major_road',
      subclass,
      name: subclass,
      width,
      lines: [line],
    });
    tile.transportation = [
      road('tertiary', 12, [
        [0.5, 0.5],
        [0.95, 0.5],
      ]),
      road('secondary_link', 9, [
        [0.1, 0.6],
        [0.5, 0.7],
      ]),
      road('secondary', 9, [
        [0.5, 0.05],
        [0.5, 0.5],
        [0.5, 0.95],
      ]),
    ];
    const network = new SurfaceNetwork(tile, 400, resolveTerrainSurfaceStyle());
    network.stackRoads(() => 2);
    const stack = (name: string): number | undefined =>
      network.roads.find((each) => each.feature.name === name)?.stack;
    expect(stack('secondary')).toBeCloseTo(0, 6);
    expect(stack('tertiary')).toBeLessThan(0);
    expect(stack('secondary_link')).toBeLessThan(0);
    // Beside the lower of two carriageways only: under it too, not on the free level above.
    tile.transportation = [
      road('secondary', 9, [
        [0.5, 0.05],
        [0.5, 0.95],
      ]),
      road('secondary', 8, [
        [0.475, 0.95],
        [0.475, 0.05],
      ]),
      road('secondary_link', 4.5, [
        [0.1, 0.6],
        [0.47, 0.7],
      ]),
    ];
    const pair = new SurfaceNetwork(tile, 400, resolveTerrainSurfaceStyle());
    pair.stackRoads(() => 1);
    // It is cut away beneath it as well: a coarser mesh's heights stray farther than the steps.
    const meets = pair.roads.find((each) => each.width === 4.5)?.beneath;
    expect(meets?.map((each) => each.width)).toContain(8);
    const [main, other, slip] = [9, 8, 4.5].map(
      (width) => pair.roads.find((each) => each.width === width)?.stack as number,
    );
    expect(main).toBeCloseTo(0, 6);
    expect(other).toBeLessThan(main as number);
    expect(slip).toBeLessThan(other as number);
  });

  it('cuts a side street away where it runs in under the main road, leaving one sheet of asphalt', () => {
    const tile = createEmptyTerrainSemanticTile();
    tile.transportation = [
      {
        class: 'major_road',
        subclass: 'secondary',
        width: 9,
        lines: [
          [
            [0.5, 0.05],
            [0.5, 0.95],
          ],
        ],
      },
      {
        class: 'major_road',
        subclass: 'tertiary',
        width: 12,
        lines: [
          [
            [0.5, 0.5],
            [0.95, 0.5],
          ],
        ],
      },
    ];
    const object = createTerrainSurfaceObject(tile, context());
    const p = positions(object, 'semantic:transportation');
    const sheets = (x: number, z: number): number => {
      let count = 0;
      for (let i = 0; i + 2 < p.count; i += 3) {
        const side = (a: number, b: number): number =>
          (p.getX(b) - p.getX(a)) * (z - p.getZ(a)) - (p.getZ(b) - p.getZ(a)) * (x - p.getX(a));
        const [u, v, w] = [side(i, i + 1), side(i + 1, i + 2), side(i + 2, i)];
        if ((u > 0 && v > 0 && w > 0) || (u < 0 && v < 0 && w < 0)) count++;
      }
      return count;
    };
    // The main road's middle is at 100, its edge at 104.5; the side street runs in from the east.
    for (const x of [100.7, 102.3, 103.9])
      for (const z of [95.3, 98.1, 101.7, 104.9]) expect(sheets(x, z), `${x}, ${z}`).toBe(1);
    expect(sheets(107.3, 98.1)).toBe(1);
  });

  it('keeps a busway down an avenue median lane off the avenue level, however crowded its crossings', () => {
    // Belém's Avenida Almirante Barroso: a 12 m carriageway with the BRT mapped down its median
    // lane, 5 m off its centerline, and side streets across both. Here four streets cross at one
    // point, so they hold levels 1-4 by the time the narrower busway is placed: each level then
    // has one neighbor, and counting neighbors tied the busway onto the avenue's level 0, where
    // the shared lane fought the whole way along.
    const tile = createEmptyTerrainSemanticTile();
    const across = (degrees: number): [number, number][] => {
      const angle = (degrees * Math.PI) / 180;
      return [
        [0.5 - Math.cos(angle) * 0.1, 0.5 - Math.sin(angle) * 0.1],
        [0.5 + Math.cos(angle) * 0.1, 0.5 + Math.sin(angle) * 0.1],
      ];
    };
    tile.transportation = [
      {
        class: 'major_road',
        subclass: 'trunk',
        name: 'Avenida',
        oneway: true,
        width: 12,
        lines: [
          [
            [0.05, 0.5],
            [0.95, 0.5],
          ],
        ],
      },
      {
        class: 'other',
        subclass: 'busway',
        name: 'BRT',
        oneway: true,
        width: 6,
        lines: [
          [
            [0.05, 0.5125],
            [0.95, 0.5125],
          ],
        ],
      },
      ...[50, 75, 100, 125].map((degrees) => ({
        class: 'major_road',
        subclass: 'secondary',
        name: `Travessa ${degrees}`,
        width: 8,
        lines: [across(degrees)],
      })),
    ];
    const network = new SurfaceNetwork(tile, 400, resolveTerrainSurfaceStyle());
    network.stackRoads(() => 2);
    const avenue = network.roads.find((road) => road.feature.name === 'Avenida');
    const busway = network.roads.find((road) => road.feature.name === 'BRT');
    const crossings = network.roads.filter((road) => road.feature.name?.startsWith('Travessa'));
    expect(avenue?.stack).toBeCloseTo(0, 6);
    expect(new Set(crossings.map((road) => road.stack)).size).toBe(4);
    expect(crossings.every((road) => road.stack !== 0)).toBe(true);
    // Every level is held, so the busway shares one with a side street, at a crossing only, and
    // is cut away beneath that street there rather than lying in its plane.
    expect(busway?.stack).not.toBe(avenue?.stack);
    expect(busway?.under).toHaveLength(1);
    expect(busway?.under?.[0]?.stack).toBe(busway?.stack);
    expect(busway?.under?.[0]?.feature.name).toMatch(/^Travessa/);
    const object = createTerrainSurfaceObject(tile, context());
    expect(coplanarOverlaps(object, 'semantic:transportation')).toBe(0);
    disposeTerrainSurfaceObject(object);
  });

  it('splits roads that would lie on themselves: hairpin carriageways and a looped cul-de-sac', () => {
    const tile = createEmptyTerrainSemanticTile();
    // Round the loop from the stem's end and back to it.
    const loop = Array.from({ length: 17 }, (_, i): [number, number] => {
      const angle = Math.PI / 2 + (i * Math.PI) / 8;
      return i % 16 === 0
        ? [0.8, 0.55]
        : [0.8 + Math.cos(angle) * 0.05, 0.5 + Math.sin(angle) * 0.05];
    });
    tile.transportation = [
      {
        // Two one-way carriageways 11 m apart that join end to end where the road narrows.
        class: 'major_road',
        subclass: 'secondary',
        oneway: true,
        width: 8,
        lines: [
          [
            [0.05, 0.7],
            [0.6, 0.7],
          ],
          [
            [0.6, 0.7],
            [0.05, 0.755],
          ],
        ],
      },
      {
        class: 'minor_road',
        subclass: 'residential',
        name: 'Loop Court',
        lines: [[[0.8, 0.95], ...loop]],
      },
    ];
    const network = new SurfaceNetwork(tile, 200, resolveTerrainSurfaceStyle());
    expect(network.roads).toHaveLength(4);
    const ring = network.roads.find((road) => road.path.points.length === 17);
    expect(ring?.path.points[0]).toEqual(ring?.path.points.at(-1));
    const object = createTerrainSurfaceObject(tile, context());
    for (const name of ['semantic:transportation', 'surface:edges', 'surface:markings'])
      expect(coplanarOverlaps(object, name), name).toBe(0);
  });

  it('lines a residential block with utility poles and hydrants beside the road, not on it', () => {
    const tile = fixture();
    tile.landcover = [];
    tile.buildings = [];
    tile.transportation = [
      {
        class: 'residential',
        lines: [
          [
            [0, 0.5],
            [1, 0.5],
          ],
        ],
      },
    ];
    const object = createTerrainSurfaceObject(tile, context());
    expect(stats(object).streetFurniture).toBeGreaterThan(4);
    const boxes = object.getObjectByName('surface:street-fixtures') as THREE.InstancedMesh;
    const matrix = new THREE.Matrix4();
    const position = new THREE.Vector3();
    const quaternion = new THREE.Quaternion();
    const scale = new THREE.Vector3();
    let poles = 0;
    for (let i = 0; i < boxes.count; i++) {
      boxes.getMatrixAt(i, matrix);
      matrix.decompose(position, quaternion, scale);
      if (scale.y < 8) continue;
      poles++;
      // Behind the sidewalk, clear of the carriageway.
      expect(Math.abs(position.z - 100)).toBeGreaterThan(4);
    }
    expect(poles).toBeGreaterThan(2);
    const plain = createTerrainSurfaceObject(tile, context(), {
      details: { streetlights: false },
    });
    expect(stats(plain).streetFurniture).toBe(0);
  });

  it('joins both wires to each crossarm around a bend on sloping ground', () => {
    const tile = createEmptyTerrainSemanticTile();
    tile.transportation.push({
      class: 'major_road',
      subclass: 'tertiary',
      lines: [
        [
          [0.05, 0.25],
          [0.5, 0.25],
          [0.85, 0.75],
        ],
      ],
    });
    const object = createTerrainSurfaceObject(tile, context());
    const boxes = object.getObjectByName('surface:street-fixtures') as THREE.InstancedMesh;
    const matrix = new THREE.Matrix4();
    const arms: THREE.Matrix4[] = [];
    const ends: THREE.Vector3[] = [];
    for (let i = 0; i < boxes.count; i++) {
      boxes.getMatrixAt(i, matrix);
      const size = new THREE.Vector3().setFromMatrixScale(matrix);
      if (Math.abs(size.z - 1.7) < 0.001 && Math.abs(size.y - 0.1) < 0.001)
        arms.push(matrix.clone());
      if (Math.abs(size.x - 0.03) < 0.001 && Math.abs(size.y - 0.03) < 0.001)
        for (const z of [-0.5, 0.5]) ends.push(new THREE.Vector3(0, 0, z).applyMatrix4(matrix));
    }
    expect(arms.length).toBeGreaterThan(3);
    arms.forEach((arm, i) => {
      for (const side of [-1, 1]) {
        const pin = new THREE.Vector3(0, 0, (side * 0.65) / 1.7).applyMatrix4(arm);
        const attached = ends.filter((end) => end.distanceTo(pin) < 0.001);
        expect(attached).toHaveLength(i === 0 || i === arms.length - 1 ? 1 : 2);
        const next = arms[i + 1];
        if (next) {
          // Only the middle dips, and the two halves meet there.
          const other = new THREE.Vector3(0, 0, (side * 0.65) / 1.7).applyMatrix4(next);
          const middle = pin.lerp(other, 0.5);
          middle.y -= 0.3;
          expect(ends.filter((end) => end.distanceTo(middle) < 0.001)).toHaveLength(2);
        }
      }
    });
    disposeTerrainSurfaceObject(object);
  });

  it('infers no sidewalk on the side of a street where one is mapped across a planting strip', () => {
    // An 8 m street along z = 100, and a 2.4 m way beside it to the south, `strip` meters behind
    // the curb, over the given stretches of x.
    const walks = (
      subclass: string,
      strip: number,
      ...stretches: [number, number][]
    ): { north: number[]; south: number[] } => {
      const tile = createEmptyTerrainSemanticTile();
      const z = (100 + 4 + strip + 1.2) / 200;
      tile.transportation = [
        {
          class: 'minor_road',
          subclass: 'residential',
          width: 8,
          lines: [
            [
              [-0.1, 0.5],
              [1.1, 0.5],
            ],
          ],
        },
        {
          class: 'path',
          subclass,
          lines: stretches.map(([from, to]): TerrainSemanticPoint[] => [
            [from / 200, z],
            [to / 200, z],
          ]),
        },
      ];
      const object = createTerrainSurfaceObject(tile, context());
      const mesh = (object.getObjectByName('surface:edges') as THREE.Mesh).geometry;
      const geometry = mesh.index ? mesh.toNonIndexed() : mesh;
      const p = geometry.getAttribute('position'),
        detail = geometry.getAttribute('surfaceDetail');
      const found = { north: [] as number[], south: [] as number[] };
      // Inferred sidewalk (surface kind 2) by the x it covers, each side of the street.
      for (let i = 0; i < p.count; i++)
        if (Math.floor(detail.getZ(i) / 128 + 0.001) === 2)
          found[p.getZ(i) < 100 ? 'north' : 'south'].push(p.getX(i));
      disposeTerrainSurfaceObject(object);
      return found;
    };
    const all: [number, number] = [-20, 220];
    for (const strip of [0, 2, 4, 6]) {
      const { north, south } = walks('sidewalk', strip, all);
      expect(south, `${strip} m strip`).toHaveLength(0);
      expect(Math.min(...north)).toBeLessThan(1);
      expect(Math.max(...north)).toBeGreaterThan(199);
    }
    // Another street's sidewalk, and a park's path, are not this street's.
    expect(walks('sidewalk', 9, all).south.length).toBeGreaterThan(0);
    expect(walks('footway', 5, all).south.length).toBeGreaterThan(0);
    expect(walks('footway', 2, all).south).toHaveLength(0);
    // A break at a driveway or a corner gets no stub; past the end of the mapped way the street
    // has its own again.
    expect(walks('sidewalk', 4, [-20, 90], [110, 220]).south).toHaveLength(0);
    const { south } = walks('sidewalk', 4, [-20, 90]);
    expect(Math.min(...south)).toBeGreaterThan(90);
    expect(Math.min(...south)).toBeLessThan(110);
    expect(Math.max(...south)).toBeGreaterThan(199);
  });

  it('puts mailboxes and bins behind the sidewalks of residential streets in residential land', () => {
    const tile = fixture();
    tile.buildings = [];
    tile.transportation = [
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
    ];
    const posts = (object: THREE.Object3D): number[] => {
      const boxes = object.getObjectByName('surface:street-fixtures') as
        | THREE.InstancedMesh
        | undefined;
      const matrix = new THREE.Matrix4();
      const position = new THREE.Vector3();
      const quaternion = new THREE.Quaternion();
      const scale = new THREE.Vector3();
      const found: number[] = [];
      for (let i = 0; i < (boxes?.count ?? 0); i++) {
        boxes?.getMatrixAt(i, matrix);
        matrix.decompose(position, quaternion, scale);
        // A mailbox post: about a meter tall and a few centimeters across.
        if (Math.abs(scale.y - 1.04) < 0.01 && scale.x < 0.1) found.push(position.z);
      }
      return found;
    };
    tile.landcover = [];
    expect(posts(createTerrainSurfaceObject(tile, context()))).toHaveLength(0);
    tile.landcover = [
      {
        class: 'residential',
        polygons: [
          {
            outer: [
              [0, 0],
              [1, 0],
              [1, 1],
              [0, 1],
            ],
          },
        ],
      },
    ];
    const found = posts(createTerrainSurfaceObject(tile, context()));
    expect(found.length).toBeGreaterThan(4);
    // On both sides, behind the sidewalk and clear of the carriageway.
    expect(found.some((z) => z < 100)).toBe(true);
    expect(found.some((z) => z > 100)).toBe(true);
    for (const z of found) expect(Math.abs(z - 100)).toBeGreaterThan(4);
  });

  it('suppresses modern details in 1910, honors explicit widths, and supports custom treatments', () => {
    const tile = fixture();
    const old = createTerrainSurfaceObject(tile, context(), { style: '1910' });
    expect(stats(old)).toMatchObject({
      parkingAreas: 1,
      parkingBays: 0,
      parkedCars: 0,
      streetlights: 0,
      trafficSignals: 0,
    });
    expect(old.getObjectByName('surface:street-fixtures')).toBeUndefined();
    expect(old.getObjectByName('surface:parked-cars')).toBeUndefined();
    expect(old.getObjectByName('surface:areas')).toBeDefined();
    const custom = resolveTerrainSurfaceStyle({
      ...resolveTerrainSurfaceStyle('1910'),
      id: 'gaslight',
      streetlights: true,
    });
    expect(custom.markings).toBe(false);
    expect(custom.streetlights).toBe(true);
    const ctx = context();
    ctx.address.level = 2;
    const coarse = createTerrainSurfaceObject(tile, ctx);
    expect(coarse.getObjectByName('surface:markings')).toBeUndefined();
    expect(coarse.getObjectByName('surface:areas')).toBeDefined();
  });

  it('measures street detail where a tile stands, and again once it is placed in a scene', () => {
    const renderer = createTerrainSurfaceRenderer({
      details: { maxFixturesPerTile: 30, parkedVehicles: PARKED_VEHICLES },
    });
    const root = renderer.createTile(builtUp(fixture()), context());
    const markings = root.getObjectByName('surface:markings') as THREE.Object3D;
    const cars = root.getObjectByName('surface:parked-cars') as THREE.Object3D;
    const camera = new THREE.Vector3(100, 50, 100);
    // Built and not yet published: it has no place but its own.
    renderer.updateDetail(camera);
    expect(markings.visible).toBe(true);
    expect(cars.visible).toBe(true);
    // Published 5 km off: chosen again at once, though the camera has not moved.
    const scene = new THREE.Scene();
    const world = new THREE.Group();
    world.position.set(0, 0, 5_000);
    scene.add(world);
    world.add(root);
    renderer.updateDetail(camera);
    expect(markings.visible).toBe(false);
    expect(cars.visible).toBe(false);
    // The world moves under a tile nothing walks (a floating-origin rebase, with the tile out of
    // the scene's matrix walks): the next pass measures it where it now is.
    world.position.set(0, 0, 0);
    renderer.updateDetail(camera.set(100, 50, 140));
    expect(markings.visible).toBe(true);
    expect(cars.visible).toBe(true);
    renderer.dispose();
  });

  it('measures parked cars to the coarser tile that draws them too', () => {
    const renderer = createTerrainSurfaceRenderer({
      details: { maxFixturesPerTile: 30, parkedVehicles: PARKED_VEHICLES },
    });
    // The far child of its parent, whose footprint reaches 200 m nearer the camera on each axis.
    const ctx = context();
    ctx.address = { level: 3, x: 1, z: 1 };
    const root = renderer.createTile(builtUp(fixture()), ctx);
    const markings = root.getObjectByName('surface:markings') as THREE.Object3D;
    const cars = root.getObjectByName('surface:parked-cars') as THREE.Object3D;
    expect(cars.userData.detailDistance).toBe(1500);
    expect(markings.userData.detailDistance).toBe(1500);
    // 1,650 m from the tile and 1,450 m from its parent: the parent would draw its yard cars, so
    // the tile that replaces it draws its cars; paint, which only the finest tiles have, waits.
    renderer.updateDetail(new THREE.Vector3(-1_650, 50, 100));
    expect(cars.visible).toBe(true);
    expect(markings.visible).toBe(false);
    renderer.updateDetail(new THREE.Vector3(-1_750, 50, 100));
    expect(cars.visible).toBe(false);
    renderer.updateDetail(new THREE.Vector3(-1_450, 50, 100));
    expect(cars.visible).toBe(true);
    expect(markings.visible).toBe(true);
    renderer.dispose();
  });

  it('keeps the newest live style, releases old GPU buffers, and unregisters disposed tiles', async () => {
    const controller = createTerrainSurfaceRenderer();
    const object = createTerrainSemanticObject(fixture(), context(), {
      surfaceRenderer: controller,
      renderBuildings: false,
      renderLandcover: false,
      renderWater: false,
    });
    const geometry = (object.getObjectByName('surface:areas') as THREE.Mesh).geometry;
    const dispose = vi.spyOn(geometry, 'dispose');
    const a = controller.setOptions({ style: '1910' });
    const b = controller.setOptions({ style: 'minimal' });
    await Promise.all([a, b]);
    expect(dispose).toHaveBeenCalledTimes(1);
    expect(controller.stats()).toMatchObject({ style: 'minimal', tiles: 1, parkedCars: 0 });
    await controller.setOptions({ style: 'modern', details: { parkedVehicles: PARKED_VEHICLES } });
    expect(controller.stats().parkedCars).toBeGreaterThan(0);
    disposeTerrainSemanticObject(object);
    expect(controller.stats().tiles).toBe(0);
    await controller.setOptions({ style: '1910' });
    controller.dispose();
  });

  it('dresses pavement in a host material on resident and later tiles, and restores it', async () => {
    const controller = createTerrainSurfaceRenderer();
    const options = {
      surfaceRenderer: controller,
      renderBuildings: false,
      renderLandcover: false,
      renderWater: false,
    };
    const first = createTerrainSemanticObject(fixture(), context(), options);
    const pavement = new THREE.MeshStandardMaterial({ name: 'pavement' });
    const meshes = (object: THREE.Object3D): THREE.Mesh[] => {
      const found: THREE.Mesh[] = [];
      object.traverse((o) => {
        if ((o as THREE.Mesh).isMesh && o.userData[TERRAIN_PAVEMENT] === true)
          found.push(o as THREE.Mesh);
      });
      return found;
    };
    const plain = meshes(first)[0]?.material;
    expect(meshes(first).length).toBeGreaterThan(0);
    // Every pavement mesh carries the band coordinates the material reads.
    for (const mesh of meshes(first))
      expect(mesh.geometry.getAttribute('surfaceDetail')?.itemSize).toBe(4);
    controller.setMaterial(pavement);
    for (const mesh of meshes(first)) expect(mesh.material).toBe(pavement);
    const second = createTerrainSemanticObject(fixture(), context(), options);
    for (const mesh of meshes(second)) expect(mesh.material).toBe(pavement);
    // Fixtures and parked cars keep their own materials.
    expect(
      (second.getObjectByName('surface:street-fixtures') as THREE.Mesh | undefined)?.material,
    ).not.toBe(pavement);
    controller.setMaterial(undefined);
    for (const mesh of meshes(first)) expect(mesh.material).toBe(plain);
    disposeTerrainSemanticObject(first);
    disposeTerrainSemanticObject(second);
    controller.dispose();
    pavement.dispose();
  });

  it('draws lamps as points of light far past their heads, in the host material, on and off', () => {
    const controller = createTerrainSurfaceRenderer();
    const options = {
      surfaceRenderer: controller,
      renderBuildings: false,
      renderLandcover: false,
      renderWater: false,
    };
    const first = createTerrainSemanticObject(builtUp(fixture()), context(), options);
    expect(first.getObjectByName('surface:night-glow')).toBeUndefined();
    const material = new THREE.MeshBasicMaterial({ name: 'glow' });
    controller.setNightGlow(material, 5000);
    const glow = first.getObjectByName('surface:night-glow') as THREE.Mesh;
    const lights = glow.parent?.userData.streetLights as TerrainStreetLight[];
    expect(glow.material).toBe(material);
    expect((glow.geometry as THREE.InstancedBufferGeometry).instanceCount).toBe(lights.length);
    // Lamp heads stop at 900 m; their glow goes on to the host's reach.
    expect(glow.userData.detailDistance).toBe(5000);
    // A tile built later takes it too, and the night factor lights it with the other layers.
    const second = createTerrainSemanticObject(builtUp(fixture()), context(), options);
    expect(second.getObjectByName('surface:night-glow')).toBeDefined();
    // The lamps of the tiles in the scene, and the tiles, lit or not: how lit the ground is.
    const scene = new THREE.Scene();
    scene.add(first, second);
    expect(controller.streetLightCount()).toEqual({ lamps: lights.length * 2, tiles: 2 });
    second.visible = false;
    expect(controller.streetLightCount()).toEqual({ lamps: lights.length, tiles: 1 });
    controller.setNightFactor(1);
    expect(material.visible).toBe(true);
    expect(material.opacity).toBe(1);
    controller.setNightGlow(undefined);
    expect(first.getObjectByName('surface:night-glow')).toBeUndefined();
    expect(() => controller.setNightGlow(material, 0)).toThrow();
    disposeTerrainSemanticObject(first);
    disposeTerrainSemanticObject(second);
    controller.dispose();
    material.dispose();
  });

  it('validates budgets and road metadata at the public boundary', () => {
    expect(() => resolveTerrainSurfaceStyle('modern', { maxFixturesPerTile: Infinity })).toThrow();
    expect(() => resolveTerrainSurfaceStyle('modern', { parkingOccupancy: -1 })).toThrow();
    const tile = fixture();
    (tile.transportation[0] as TerrainTransportationFeature).lanes = 0;
    expect(() => assertTerrainSemanticTile(tile)).toThrow(/lanes/);
    const zero = createTerrainSurfaceObject(fixture(), context(), {
      details: { maxDetailElements: 0, maxFixturesPerTile: 0 },
    });
    expect(stats(zero)).toMatchObject({
      parkedCars: 0,
      streetlights: 0,
      parkingBays: 0,
      detailLimited: true,
    });
  });
});
