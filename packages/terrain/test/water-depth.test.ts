import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Heightfield } from '../src/heightfield';
import type { TerrainPyramidTileLayerContext } from '../src/pyramid-stream';
import { createTerrainSemanticObject, disposeTerrainSemanticObject } from '../src/semantic-client';
import type {
  TerrainLandcoverFeature,
  TerrainSemanticPolygon,
  TerrainSemanticTile,
} from '../src/semantic-types';
import { taggedTerrainObjects } from '../src/tagged-objects';
import {
  nearestTerrainWaterShore,
  TERRAIN_WATER_BED_LIP,
  TERRAIN_WATER_SHORE_REACH,
  type TerrainWaterShoreHit,
  terrainWaterBed,
  terrainWaterDepth,
  terrainWaterShoreDepth,
  terrainWaterShores,
} from '../src/water-depth';
import { WaterShore, type WaterShoreBody, waterBeachRun } from '../src/water-shore';

// A 400 m tile of level ground on a 25 m grid, at `ground` metres.
const tile = (ground: number): TerrainPyramidTileLayerContext =>
  ({
    origin: [1000, 2000],
    tileSize: 400,
    heightfield: new Heightfield(new Float32Array(17 * 17).fill((ground + 10) / 20), 17, 17, {
      origin: [1000, 2000],
      worldSize: [400, 400],
      height: { min: -10, max: 10 },
    }),
  }) as TerrainPyramidTileLayerContext;

/** A strip of water `width` metres wide across the 400 m tile along z = 200, past both sides. */
const strip = (width: number): TerrainSemanticPolygon => {
  const north = (200 - width / 2) / 400,
    south = (200 + width / 2) / 400;
  return {
    outer: [
      [-1 / 32, north],
      [1 + 1 / 32, north],
      [1 + 1 / 32, south],
      [-1 / 32, south],
    ],
  };
};

// The sea over the tile's south half; its one shore is z = 200 m.
const SEA: TerrainSemanticPolygon = {
  outer: [
    [-1 / 32, 0.5],
    [1 + 1 / 32, 0.5],
    [1 + 1 / 32, 1 + 1 / 32],
    [-1 / 32, 1 + 1 / 32],
  ],
};
const BEACH: TerrainLandcoverFeature = {
  class: 'beach',
  polygons: [
    {
      outer: [
        [0, 0.4],
        [1, 0.4],
        [1, 0.5],
        [0, 0.5],
      ],
    },
  ],
};

const shoresOf = (
  ground: number,
  bodies: WaterShoreBody[],
  landcover: TerrainLandcoverFeature[] = [],
) => new WaterShore(bodies, tile(ground), 0.18, landcover).shores();

/** Depth across a strip of water's middle, at x = 200. */
const deepestAcross = (width: number, body: Partial<WaterShoreBody> = {}): number => {
  const shores = shoresOf(5, [{ polygon: strip(width), height: 2, ...body }]);
  return terrainWaterShoreDepth(shores, 200, 200);
};

/** What a 1.25 m swim depth needs, with the walker's 8 cm of hysteresis. */
const SWIMMABLE = 1.25 + 0.08;

describe('the depth a walker finds in terrain water', () => {
  it('shelves from the waterline by kind of water', () => {
    expect(terrainWaterDepth(0, false)).toBeCloseTo(TERRAIN_WATER_BED_LIP);
    expect(terrainWaterDepth(10, true)).toBeCloseTo(TERRAIN_WATER_BED_LIP + 1);
    expect(terrainWaterDepth(10, false)).toBeCloseTo(TERRAIN_WATER_BED_LIP + 1.7);
    expect(terrainWaterDepth(Number.POSITIVE_INFINITY, false)).toBe(Number.POSITIVE_INFINITY);
    // Never deep: stood in.
    for (const kind of ['fountain', 'reflecting_pool', 'basin', 'ditch'])
      expect(terrainWaterDepth(1000, false, { class: kind })).toBeLessThan(0.65);
    // Deep from the wall: swum.
    expect(terrainWaterDepth(0, false, { class: 'swimming_pool' })).toBeGreaterThan(SWIMMABLE);
    // A quay: deep a stride out.
    expect(terrainWaterDepth(1.5, false, { subclass: 'canal' })).toBeGreaterThan(SWIMMABLE);
    // The finer class comes first: Protomaps maps a basin as kind water, kind_detail basin.
    expect(terrainWaterBed({ class: 'water', subclass: 'basin' }).cap).toBe(0.6);
    expect(terrainWaterBed({ class: 'water', subclass: 'lake' }).cap).toBeUndefined();
  });

  it('keeps narrow water wadeable and swims in wide water', () => {
    expect(deepestAcross(12)).toBeLessThan(SWIMMABLE);
    expect(deepestAcross(14)).toBeLessThan(SWIMMABLE);
    expect(deepestAcross(20)).toBeGreaterThan(SWIMMABLE);
    expect(deepestAcross(200)).toBeGreaterThan(SWIMMABLE);
    // A wide fountain is still a fountain; a narrow pool is still a pool.
    expect(deepestAcross(80, { class: 'fountain' })).toBeLessThan(0.4);
    expect(deepestAcross(6, { class: 'swimming_pool' })).toBeGreaterThan(SWIMMABLE);
  });

  it('starts a beach bed at the foot of its face, under the surface', () => {
    // Bondi: sand 3.5 m (3.68 with the land cover's lift) over a sea drawn at 2.15 m.
    const shores = shoresOf(3.5, [{ polygon: SEA, height: 2.15, sea: true }], [BEACH]);
    const run = waterBeachRun(3.68 - 2.15, true);
    expect(run).toBeGreaterThan(5);
    const hit: TerrainWaterShoreHit = { distance: 0, beach: false, body: -1 };
    expect(nearestTerrainWaterShore(shores, 200, 200 + run, hit)).toBe(true);
    expect(hit.beach).toBe(true);
    expect(hit.distance).toBeCloseTo(0, 3);
    expect(terrainWaterShoreDepth(shores, 200, 200 + run)).toBeCloseTo(TERRAIN_WATER_BED_LIP, 3);
    // On the face itself (above its foot) the bed is the face: as shallow as it starts.
    expect(terrainWaterShoreDepth(shores, 200, 200 + run / 2)).toBeCloseTo(TERRAIN_WATER_BED_LIP);
    // A beach shelves gently: still wading 10 m past the foot.
    expect(terrainWaterShoreDepth(shores, 200, 210 + run)).toBeLessThan(SWIMMABLE);
    expect(terrainWaterShoreDepth(shores, 200, 215 + run)).toBeGreaterThan(SWIMMABLE);
  });

  it('measures to shores across the tile edge, and none past the reach', () => {
    const shores = shoresOf(5, [{ polygon: SEA, height: 2.15, sea: true }]);
    const hit: TerrainWaterShoreHit = { distance: 0, beach: false, body: -1 };
    // 30 m west of the tile: the shore runs on into the buffer to x = -12.5.
    expect(nearestTerrainWaterShore(shores, -30, 205, hit)).toBe(true);
    expect(hit.distance).toBeCloseTo(Math.hypot(17.5, 5), 3);
    // Open water: no shore within reach, and the sea has no limit.
    expect(nearestTerrainWaterShore(shores, 200, 200 + TERRAIN_WATER_SHORE_REACH + 5, hit)).toBe(
      false,
    );
    expect(terrainWaterShoreDepth(shores, 200, 300)).toBe(Number.POSITIVE_INFINITY);
  });

  it('is shallow far from any shore only in water shallow by kind', () => {
    // A 300 m basin: its middle is past the reach of every shore, and still knee deep.
    const basin: TerrainSemanticPolygon = {
      outer: [
        [0.1, 0.1],
        [0.9, 0.1],
        [0.9, 0.9],
        [0.1, 0.9],
      ],
    };
    const shores = shoresOf(5, [{ polygon: basin, height: 2, class: 'water', subclass: 'basin' }]);
    expect(terrainWaterShoreDepth(shores, 200, 200)).toBe(0.6);
    // Past the basin, another tile's water answers for itself.
    expect(terrainWaterShoreDepth(shores, -40, -40)).toBe(Number.POSITIVE_INFINITY);
  });

  it('ignores the edge of one water lying inside another', () => {
    // A river mouth drawn over the sea: its seaward end is no shore.
    const river: TerrainSemanticPolygon = {
      outer: [
        [0.45, 0.2],
        [0.55, 0.2],
        [0.55, 0.8],
        [0.45, 0.8],
      ],
    };
    const shores = shoresOf(5, [
      { polygon: SEA, height: 2.15, sea: true },
      { polygon: river, height: 2.15, class: 'water', subclass: 'river' },
    ]);
    const hit: TerrainWaterShoreHit = { distance: 0, beach: false, body: -1 };
    // At the river's mapped south end, 120 m out to sea: the sea's own shore is 120 m off.
    expect(nearestTerrainWaterShore(shores, 200, 320, hit)).toBe(false);
    expect(terrainWaterShoreDepth(shores, 200, 320)).toBe(Number.POSITIVE_INFINITY);
    // Up the river its banks are shores.
    expect(nearestTerrainWaterShore(shores, 200, 120, hit)).toBe(true);
    expect(hit.body).toBe(1);
    expect(hit.distance).toBeCloseTo(20, 3);
  });

  it('keeps the shores with the tile water mesh, and tags ribbons apart', () => {
    const context: TerrainPyramidTileLayerContext = {
      ...tile(5),
      address: { level: 3, x: 2, z: 4 },
      pyramid: {
        name: 'test',
        origin: [0, 0],
        rootSize: 3200,
        minLevel: 0,
        maxLevel: 3,
        tileResolution: 17,
        height: { min: -10, max: 10 },
        layers: [],
        skirts: false,
      },
      descriptor: {
        format: 'molen/terrain@2',
        name: 'tile',
        origin: [1000, 2000],
        chunkSize: 400,
        tileResolution: 17,
        gridSize: [1, 1],
        height: { min: -10, max: 10 },
        tiles: { heightUrl: '' },
        layers: [],
        lod: { levels: 1, distanceBands: [], skirts: false },
        streaming: { loadRadius: 1, unloadRadius: 2, maxConcurrentLoads: 1, maxResidentTiles: 4 },
        collision: { enabled: false },
      },
      signal: new AbortController().signal,
    };
    const semantic: TerrainSemanticTile = {
      format: 'molen/terrain-semantics@1',
      landcover: [],
      water: [
        { id: 1, class: 'water', subclass: 'lake', polygons: [strip(60)] },
        {
          id: 2,
          class: 'stream',
          width: 2,
          lines: [
            [
              [0, 0.1],
              [1, 0.1],
            ],
          ],
        },
      ],
      transportation: [],
      buildings: [],
    };
    const object = createTerrainSemanticObject(semantic, context, {
      renderLandcover: false,
      renderTransportation: false,
      renderBuildings: false,
    });
    const water = object.getObjectByName('semantic:water') as THREE.Mesh;
    const ribbon = object.getObjectByName('semantic:waterways') as THREE.Mesh;
    const shores = terrainWaterShores(water);
    expect(shores?.bodies).toEqual([
      expect.objectContaining({ class: 'water', subclass: 'lake', sea: false }),
    ]);
    expect(shores?.segments.length).toBe(2 * 4);
    expect(terrainWaterShores(ribbon)).toBeUndefined();
    const tagged = (tag: string) => [...taggedTerrainObjects(tag)];
    expect(tagged('water')).toContain(water);
    expect(tagged('water')).not.toContain(ribbon);
    expect(tagged('waterway')).toContain(ribbon);
    // Model water and anything else keep no shores.
    expect(terrainWaterShores(new THREE.Mesh())).toBeUndefined();
    disposeTerrainSemanticObject(object);
  });
});
