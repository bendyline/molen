import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { terrainAirfieldPaving, terrainRunwayStripHalfWidth } from '../src/airfield-ground';
import {
  sampleTerrainBuildingCoverage,
  type TerrainBuildingCoverage,
} from '../src/building-coverage';
import { Heightfield } from '../src/heightfield';
import type { TerrainPyramidTileLayerContext } from '../src/pyramid-stream';
import { createLandcoverMesh } from '../src/semantic-client';
import type {
  TerrainBuildingFeature,
  TerrainLandcoverFeature,
  TerrainSemanticTile,
  TerrainTransportationFeature,
} from '../src/semantic-types';

/** A 1 km tile, wholly an airport's outline. */
const SIZE = 1000;
const square = (u0: number, v0: number, u1: number, v1: number) => ({
  outer: [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ] as [number, number][],
});
const aerodrome: TerrainLandcoverFeature = { class: 'aerodrome', polygons: [square(0, 0, 1, 1)] };
const runway = (v: number, width?: number): TerrainTransportationFeature =>
  ({
    class: 'aeroway',
    subclass: 'runway',
    lines: [
      [
        [0, v],
        [1, v],
      ],
    ],
    ...(width !== undefined ? { width } : {}),
  }) as TerrainTransportationFeature;
const taxiway = (points: [number, number][]): TerrainTransportationFeature =>
  ({ class: 'aeroway', subclass: 'taxiway', lines: [points] }) as TerrainTransportationFeature;
const building = (u0: number, v0: number, u1: number, v1: number): TerrainBuildingFeature =>
  ({ polygons: [square(u0, v0, u1, v1)] }) as TerrainBuildingFeature;

function tile(parts: {
  landcover?: TerrainLandcoverFeature[];
  transportation?: TerrainTransportationFeature[];
  buildings?: TerrainBuildingFeature[];
}): TerrainSemanticTile {
  return {
    format: 'molen/terrain-semantics@1',
    landcover: parts.landcover ?? [aerodrome],
    transportation: parts.transportation ?? [],
    buildings: parts.buildings ?? [],
    water: [],
  } as unknown as TerrainSemanticTile;
}

const at = (grid: TerrainBuildingCoverage | undefined, u: number, v: number): number => {
  if (grid === undefined) throw new Error('expected airfield paving');
  return sampleTerrainBuildingCoverage(grid, u, v);
};

describe('terrainRunwayStripHalfWidth', () => {
  it('widens a strip with its runway, within the strips airports keep', () => {
    expect(terrainRunwayStripHalfWidth(61)).toBeCloseTo(136.5);
    expect(terrainRunwayStripHalfWidth(30)).toBe(90);
    expect(terrainRunwayStripHalfWidth(undefined)).toBe(90);
    expect(terrainRunwayStripHalfWidth(10)).toBe(60);
    expect(terrainRunwayStripHalfWidth(200)).toBe(150);
  });
});

describe('terrainAirfieldPaving', () => {
  it('is undefined for a tile without airfield ground', () => {
    const grid = terrainAirfieldPaving(
      tile({ landcover: [{ class: 'industrial', polygons: [square(0, 0, 1, 1)] }] }),
      SIZE,
    );
    expect(grid).toBeUndefined();
  });

  it('keeps open ground grass and paves round a hangar', () => {
    // An 80 m hangar 300 m off a runway; nothing else built.
    const grid = terrainAirfieldPaving(
      tile({ transportation: [runway(0.5, 45)], buildings: [building(0.46, 0.76, 0.54, 0.84)] }),
      SIZE,
    );
    expect(at(grid, 0.5, 0.8)).toBeGreaterThan(0.95);
    expect(at(grid, 0.1, 0.1)).toBe(0);
    expect(at(grid, 0.9, 0.95)).toBeLessThan(0.05);
  });

  it('keeps a runway strip grass even where the ground beside it is built', () => {
    // Buildings all along the north side of the runway, close in: a dense flight line.
    const shed = [0.1, 0.3, 0.5, 0.7].map((u) => building(u, 0.38, u + 0.08, 0.44));
    const grid = terrainAirfieldPaving(
      tile({ transportation: [runway(0.5, 45)], buildings: shed }),
      SIZE,
    );
    // 30 m and 80 m off the centre line: inside the 112 m strip.
    expect(at(grid, 0.34, 0.47)).toBe(0);
    expect(at(grid, 0.34, 0.42)).toBeLessThan(0.05);
    // Out of the strip, among the sheds: paved.
    expect(at(grid, 0.34, 0.36)).toBeGreaterThan(0.9);
  });

  it('ends the strip at a parallel taxiway, but not at a connector or an exit', () => {
    // A 70 m runway (150 m strip), its parallel taxiway 100 m north, sheds beyond it.
    const sheds = [0.1, 0.3, 0.5, 0.7].map((u) => building(u, 0.31, u + 0.08, 0.37));
    const parallel = taxiway([
      [0, 0.4],
      [1, 0.4],
    ]);
    const connector = taxiway([
      [0.2, 0.5],
      [0.2, 0.4],
    ]);
    const exit = taxiway([
      [0.6, 0.5],
      [0.7, 0.4],
    ]);
    const withTaxiway = terrainAirfieldPaving(
      tile({ transportation: [runway(0.5, 70), parallel, connector, exit], buildings: sheds }),
      SIZE,
    );
    const withoutTaxiway = terrainAirfieldPaving(
      tile({ transportation: [runway(0.5, 70), connector, exit], buildings: sheds }),
      SIZE,
    );
    // 130 m north, beyond the parallel taxiway, among the sheds.
    expect(at(withTaxiway, 0.34, 0.37)).toBeGreaterThan(0.9);
    expect(at(withoutTaxiway, 0.34, 0.37)).toBeLessThan(0.05);
    // Between the runway and the parallel taxiway, beside the connector and past the exit.
    expect(at(withTaxiway, 0.22, 0.45)).toBe(0);
    expect(at(withTaxiway, 0.72, 0.45)).toBe(0);
  });

  it('paves round a taxiway beyond the infield, and not within it', () => {
    // A 45 m runway (112 m strip) with its parallel taxiway 200 m north, and a second taxiway
    // 280 m north beyond it (a taxilane to stands no map outlines).
    const parallel = taxiway([
      [0, 0.3],
      [1, 0.3],
    ]);
    const lane = taxiway([
      [0, 0.22],
      [1, 0.22],
    ]);
    const grid = terrainAirfieldPaving(
      tile({ transportation: [runway(0.5, 45), parallel, lane] }),
      SIZE,
    );
    // 160 m north, on the runway's side of the parallel taxiway, 40 m from it: infield, grass.
    expect(at(grid, 0.5, 0.34)).toBe(0);
    // Beyond the parallel taxiway, and round the lane: paved; between them, 40 m from each, a
    // grass median, as dual parallel taxiways keep.
    expect(at(grid, 0.5, 0.285)).toBeGreaterThan(0.6);
    expect(at(grid, 0.5, 0.2)).toBeGreaterThan(0.9);
    expect(at(grid, 0.5, 0.26)).toBeLessThan(0.1);
    // Far beyond the lane: grass again.
    expect(at(grid, 0.5, 0.05)).toBe(0);
    // A field's corner no runway reaches is not infield either: its taxiway paves round it.
    const corner = terrainAirfieldPaving(
      tile({
        transportation: [
          taxiway([
            [0, 0.5],
            [1, 0.5],
          ]),
        ],
      }),
      SIZE,
    );
    expect(at(corner, 0.5, 0.505)).toBeGreaterThan(0.9);
  });

  it('paves a mapped apron and its margin, fading out within the reach', () => {
    const apron: TerrainLandcoverFeature = {
      class: 'apron',
      polygons: [square(0.4, 0.1, 0.6, 0.2)],
    };
    const grid = terrainAirfieldPaving(
      tile({ landcover: [aerodrome, apron], transportation: [runway(0.8, 45)] }),
      SIZE,
    );
    expect(at(grid, 0.5, 0.15)).toBeGreaterThan(0.99);
    // 25 m off its edge: mostly paved; 150 m off: grass.
    expect(at(grid, 0.5, 0.225)).toBeGreaterThan(0.6);
    expect(at(grid, 0.5, 0.35)).toBe(0);
  });
});

function context(): TerrainPyramidTileLayerContext {
  return {
    address: { level: 3, x: 0, z: 0 },
    pyramid: {
      name: 'test',
      origin: [0, 0],
      rootSize: 8000,
      minLevel: 0,
      maxLevel: 3,
      tileResolution: 33,
      height: { min: 0, max: 20 },
      layers: [],
      skirts: false,
    },
    descriptor: {
      format: 'molen/terrain@2',
      name: 'tile',
      origin: [0, 0],
      chunkSize: SIZE,
      tileResolution: 33,
      gridSize: [1, 1],
      height: { min: 0, max: 20 },
      tiles: { heightUrl: '' },
      layers: [],
      lod: { levels: 1, distanceBands: [], skirts: false },
      streaming: { loadRadius: 1, unloadRadius: 2, maxConcurrentLoads: 1, maxResidentTiles: 4 },
      collision: { enabled: false },
    },
    heightfield: new Heightfield(new Float32Array(33 * 33).fill(0.5), 33, 33, {
      origin: [0, 0],
      worldSize: [SIZE, SIZE],
      height: { min: 0, max: 20 },
    }),
    origin: [0, 0],
    tileSize: SIZE,
    signal: new AbortController().signal,
  };
}

describe('airfield ground in the land cover painter', () => {
  const colors = { aerodrome: '#808080', grass: '#40a040' };
  const linear = (hex: string) => new THREE.Color(hex);
  const nearest = (mesh: THREE.Mesh, x: number, z: number): THREE.Color => {
    const position = mesh.geometry.getAttribute('position');
    const color = mesh.geometry.getAttribute('color');
    let best = 0;
    let distance = Number.POSITIVE_INFINITY;
    for (let i = 0; i < position.count; i++) {
      const d = Math.hypot(position.getX(i) - x, position.getZ(i) - z);
      if (d < distance) {
        distance = d;
        best = i;
      }
    }
    return new THREE.Color(color.getX(best), color.getY(best), color.getZ(best));
  };
  const airport = tile({
    transportation: [runway(0.5, 45)],
    buildings: [building(0.46, 0.76, 0.54, 0.84)],
  });

  it('paints the strip as grass and the hangar apron in the class color', () => {
    const mesh = createLandcoverMesh(airport, context(), {
      landcoverColors: colors,
      airfieldGround: {},
    });
    if (!mesh) throw new Error('expected a landcover mesh');
    const strip = nearest(mesh, 500, 480);
    const apron = nearest(mesh, 500, 800);
    mesh.geometry.dispose();
    const grass = linear(colors.grass);
    const paved = linear(colors.aerodrome);
    expect(strip.g).toBeCloseTo(grass.g, 2);
    expect(strip.r).toBeCloseTo(grass.r, 2);
    expect(apron.r).toBeCloseTo(paved.r, 2);
    expect(apron.g).toBeCloseTo(paved.g, 2);
  });

  it('paints an airfield in one color without the option', () => {
    const mesh = createLandcoverMesh(airport, context(), { landcoverColors: colors });
    if (!mesh) throw new Error('expected a landcover mesh');
    const strip = nearest(mesh, 500, 480);
    mesh.geometry.dispose();
    expect(strip.r).toBeCloseTo(linear(colors.aerodrome).r, 2);
  });

  it('paves with the palette pavement where the palette does not name the class', () => {
    const mesh = createLandcoverMesh(airport, context(), {
      landcoverColors: { grass: '#40a040', pavement: '#a0a0a0' },
      airfieldGround: {},
    });
    if (!mesh) throw new Error('expected a landcover mesh');
    const apron = nearest(mesh, 500, 800);
    mesh.geometry.dispose();
    expect(apron.r).toBeCloseTo(linear('#a0a0a0').r, 2);
  });

  it('takes a precomputed paving grid, for a worker without the ways and buildings', () => {
    const paving = terrainAirfieldPaving(airport, SIZE);
    const mesh = createLandcoverMesh({ ...airport, buildings: [], transportation: [] }, context(), {
      landcoverColors: colors,
      airfieldGround: { ...(paving ? { paving } : {}) },
    });
    if (!mesh) throw new Error('expected a landcover mesh');
    const apron = nearest(mesh, 500, 800);
    mesh.geometry.dispose();
    expect(apron.r).toBeCloseTo(linear(colors.aerodrome).r, 2);
  });
});
