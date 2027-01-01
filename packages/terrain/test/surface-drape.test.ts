import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Heightfield } from '../src/heightfield';
import {
  appendTerrainLineBand,
  createTerrainLinearObject,
  TerrainSurfaceMeshBuilder,
  terrainLinePath,
} from '../src/linear-features';
import { buildChunkGeometry } from '../src/mesh';
import type { TerrainPyramidTileLayerContext } from '../src/pyramid-stream';
import { createTerrainSemanticObject, disposeTerrainSemanticObject } from '../src/semantic-client';
import { createEmptyTerrainSemanticTile, type TerrainSemanticPolygon } from '../src/semantic-types';
import { ROAD_SURFACE_LIFT, WATERWAY_SURFACE_LIFT } from '../src/transport-features';

function context(
  resolution: number,
  sample = (x: number, z: number): number =>
    ((x - 4) ** 2 + (z - 4) ** 2) / 40 + ((x + z) % 3) * 0.08,
): TerrainPyramidTileLayerContext {
  const origin: [number, number] = [1000, 2000];
  const grid = new Float32Array(81);
  for (let z = 0; z < 9; z++) for (let x = 0; x < 9; x++) grid[z * 9 + x] = sample(x, z);
  return {
    address: { level: 0, x: 0, z: 0 },
    origin,
    tileSize: 100,
    surfaceResolution: resolution,
    pyramid: {
      name: 'drape',
      origin,
      rootSize: 100,
      minLevel: 0,
      maxLevel: 0,
      tileResolution: 9,
      height: { min: 0, max: 20 },
      layers: [],
      skirts: false,
    },
    descriptor: {
      format: 'molen/terrain@2',
      name: 'drape',
      origin,
      chunkSize: 100,
      tileResolution: 9,
      gridSize: [1, 1],
      height: { min: 0, max: 20 },
      tiles: { heightUrl: '' },
      layers: [],
      lod: { levels: 1, distanceBands: [], skirts: false },
      streaming: { loadRadius: 1, unloadRadius: 2, maxConcurrentLoads: 1, maxResidentTiles: 1 },
      collision: { enabled: false },
    },
    heightfield: new Heightfield(grid, 9, 9, {
      origin,
      worldSize: [100, 100],
      height: { min: 0, max: 20 },
    }),
    signal: new AbortController().signal,
  };
}

function ground(context: TerrainPyramidTileLayerContext): THREE.Mesh {
  const data = buildChunkGeometry(context.heightfield, context.descriptor, 0, 0, {
    localCoordinates: true,
    skirt: false,
    step: 8 / ((context.surfaceResolution ?? 9) - 1),
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
  geometry.setIndex(new THREE.BufferAttribute(data.indices, 1));
  return new THREE.Mesh(geometry, new THREE.MeshBasicMaterial());
}

function height(mesh: THREE.Object3D, x: number, z: number): number {
  mesh.updateMatrixWorld(true);
  const hit = new THREE.Raycaster(
    new THREE.Vector3(x, 100, z),
    new THREE.Vector3(0, -1, 0),
  ).intersectObject(mesh, true)[0];
  expect(hit, `surface coverage at ${x},${z}`).toBeDefined();
  if (!hit) throw new Error('Missing surface');
  return hit.point.y;
}

const footprint: TerrainSemanticPolygon = {
  outer: [
    [-0.1, -0.1],
    [1.1, -0.1],
    [1.1, 1.1],
    [-0.1, 1.1],
  ],
};

describe('surface draping over hills and valleys', () => {
  it.each([
    3, 5, 9,
  ])('keeps land cover below parking and roads at grid resolution %i', (resolution) => {
    const ctx = context(resolution),
      terrain = ground(ctx);
    const tile = createEmptyTerrainSemanticTile();
    tile.landcover = [
      { class: 'urban_area', polygons: [footprint] },
      {
        class: 'parking',
        polygons: [
          {
            outer: [
              [0.1, 0.1],
              [0.9, 0.1],
              [0.9, 0.9],
              [0.1, 0.9],
            ],
          },
        ],
      },
    ];
    tile.transportation = [
      {
        class: 'residential',
        width: 12,
        lines: [
          [
            [0, 0.5],
            [1, 0.5],
          ],
        ],
      },
    ];
    const object = createTerrainSemanticObject(tile, ctx, {
      renderBuildings: false,
      maxTreesPerTile: 0,
      surfaces: { style: 'minimal', details: { inferParking: false } },
    });
    const land = object.getObjectByName('semantic:landcover') as THREE.Mesh;
    const road = object.getObjectByName('semantic:transportation') as THREE.Mesh;
    const parking = object.getObjectByName('surface:areas') as THREE.Mesh;
    for (let x = 12.3; x < 90; x += 6.7) {
      for (const z of [46.7, 50.3, 54.1]) {
        const y = height(terrain, x, z);
        expect(height(land, x, z) - y).toBeCloseTo(0.18, 4);
        expect(height(parking, x, z) - y).toBeCloseTo(0.3, 4);
        expect(height(road, x, z) - y).toBeCloseTo(0.32, 4);
      }
    }
    // Interior samples, not just vertices: no triangle can span the depression. Every class
    // sits at the one land-cover height, so neighbors meet without a step.
    for (let x = 2.3; x < 100; x += 7.1)
      for (let z = 3.7; z < 100; z += 8.3)
        expect(height(land, x, z) - height(terrain, x, z)).toBeCloseTo(0.18, 4);
    disposeTerrainSemanticObject(object);
    terrain.geometry.dispose();
  });

  it.each([
    3, 5, 9,
  ])('lays a creek in the grass and under the road across it on grid %i', (resolution) => {
    const ctx = context(resolution),
      terrain = ground(ctx);
    const tile = createEmptyTerrainSemanticTile();
    tile.landcover = [{ class: 'grassland', polygons: [footprint] }];
    // Straight across the hollow, then back on itself past a hairpin.
    tile.water = [
      {
        class: 'canal',
        width: 5,
        lines: [
          [
            [0, 0.3],
            [0.9, 0.3],
            [0.1, 0.36],
          ],
        ],
      },
    ];
    tile.transportation = [
      {
        class: 'residential',
        width: 12,
        lines: [
          [
            [0.5, 0],
            [0.5, 1],
          ],
        ],
      },
    ];
    const object = createTerrainSemanticObject(tile, ctx, {
      renderBuildings: false,
      maxTreesPerTile: 0,
      // An area's own lift, which stands on its level rather than the ground, moves no creek.
      waterOffset: 0.65,
      surfaces: { style: 'minimal', details: { inferParking: false } },
    });
    const creek = object.getObjectByName('semantic:waterways') as THREE.Mesh;
    const land = object.getObjectByName('semantic:landcover') as THREE.Mesh;
    const road = object.getObjectByName('semantic:transportation') as THREE.Mesh;
    // Between its corners too: a ribbon placed only at its samples hung over the hollow.
    for (let x = 1.3; x < 88; x += 3.1)
      for (const z of [28, 30.1, 32]) {
        const y = height(creek, x, z);
        expect(y - height(terrain, x, z)).toBeCloseTo(WATERWAY_SURFACE_LIFT, 4);
        expect(y).toBeGreaterThan(height(land, x, z) + 0.05);
      }
    for (const x of [46.3, 50.2, 53.7])
      expect(height(road, x, 30.1) - height(creek, x, 30.1)).toBeCloseTo(
        ROAD_SURFACE_LIFT - WATERWAY_SURFACE_LIFT,
        4,
      );
    disposeTerrainSemanticObject(object);
    terrain.geometry.dispose();
  });

  it.each([3, 5, 9])('keeps pedestrian fills and paths above parking on grid %i', (resolution) => {
    const ctx = context(resolution);
    const terrain = ground(ctx);
    for (const reverse of [false, true]) {
      const tile = createEmptyTerrainSemanticTile();
      tile.landcover = ['parking', 'plaza', 'footway'].map((className) => ({
        class: className,
        polygons: [footprint],
      }));
      if (reverse) tile.landcover.reverse();
      tile.transportation = [
        {
          class: 'path',
          subclass: 'footway',
          width: 4,
          lines: [
            [
              [0, 0.5],
              [1, 0.5],
            ],
          ],
        },
      ];
      const object = createTerrainSemanticObject(tile, ctx, {
        renderBuildings: false,
        maxTreesPerTile: 0,
        surfaces: { style: 'minimal', details: { inferParking: false } },
      });
      const areas = object.getObjectByName('surface:areas') as THREE.Mesh;
      const path = object.getObjectByName('semantic:transportation') as THREE.Mesh;
      const shoulders = object.getObjectByName('surface:edges') as THREE.Mesh;
      object.updateMatrixWorld(true);
      for (let x = 3.7; x < 98; x += 7.1) {
        for (const z of [48.3, 50.3, 51.7]) {
          const y = height(terrain, x, z);
          const hits = new THREE.Raycaster(
            new THREE.Vector3(x, 100, z),
            new THREE.Vector3(0, -1, 0),
          ).intersectObject(areas);
          const elevations = [...new Set(hits.map((hit) => (hit.point.y - y).toFixed(3)))].sort();
          expect(elevations).toEqual(['0.300', '0.380', '0.400']);
          expect(height(path, x, z) - height(areas, x, z)).toBeGreaterThan(0.025);
        }
        // The narrow path shoulders also stay above parking, rather than cutting into it.
        expect(height(shoulders, x, 52.15) - height(terrain, x, 52.15)).toBeGreaterThan(0.38);
      }
      disposeTerrainSemanticObject(object);
    }
    terrain.geometry.dispose();
  });

  it('preserves holes and tile bounds while removing hidden land-cover faces', () => {
    const ctx = context(9),
      tile = createEmptyTerrainSemanticTile();
    const polygon = {
      ...footprint,
      holes: [
        [
          [0.4, 0.4],
          [0.6, 0.4],
          [0.6, 0.6],
          [0.4, 0.6],
        ],
      ],
    } as TerrainSemanticPolygon;
    tile.landcover = Array.from({ length: 40 }, () => ({
      class: 'urban_area',
      polygons: [polygon],
    }));
    const object = createTerrainSemanticObject(tile, ctx, {
      renderTransportation: false,
      renderBuildings: false,
      maxTreesPerTile: 0,
    });
    const mesh = object.getObjectByName('semantic:landcover') as THREE.Mesh;
    const expanded = mesh.geometry.toNonIndexed();
    const p = expanded.getAttribute('position');
    let area = 0;
    for (let i = 0; i < p.count; i += 3) {
      area +=
        Math.abs(
          (p.getX(i + 1) - p.getX(i)) * (p.getZ(i + 2) - p.getZ(i)) -
            (p.getZ(i + 1) - p.getZ(i)) * (p.getX(i + 2) - p.getX(i)),
        ) / 2;
      for (let j = 0; j < 3; j++) {
        expect(p.getX(i + j)).toBeGreaterThanOrEqual(0);
        expect(p.getX(i + j)).toBeLessThanOrEqual(100);
        expect(p.getZ(i + j)).toBeGreaterThanOrEqual(0);
        expect(p.getZ(i + j)).toBeLessThanOrEqual(100);
      }
    }
    expect(area).toBeCloseTo(10000 - 400, 1);
    mesh.updateMatrixWorld(true);
    const rays = (x: number, z: number) =>
      new THREE.Raycaster(
        new THREE.Vector3(x, 100, z),
        new THREE.Vector3(0, -1, 0),
      ).intersectObject(mesh);
    expect(rays(50.3, 49.7)).toHaveLength(0);
    const layers = new Set(rays(20.3, 30.7).map((h) => h.point.y.toFixed(5)));
    expect(layers.size).toBe(1);
    expanded.dispose();
    disposeTerrainSemanticObject(object);
  });

  it('keeps absolute elevated line profiles independent of terrain', () => {
    const object = createTerrainLinearObject(
      [
        [
          [0, 0.5],
          [1, 0.5],
        ],
      ],
      context(3),
      {
        bands: [{ width: 3, color: '#888888', elevationMode: 'absolute', elevation: 40 }],
      },
    );
    for (const x of [1, 17, 39, 74, 99]) expect(height(object, x, 50)).toBeCloseTo(40, 5);
    disposeTerrainSemanticObject(object);
  });

  it('keeps a ground road on an approach profile above land cover draped beside it', () => {
    // A 1 m crest under the road's centerline, 12.5 m grid cells. The profile follows the
    // ground at a road's lift, as a graded motorway does away from its bridge.
    const ctx = context(9, (_x, z) => (z === 4 ? 1 : 0));
    const path = terrainLinePath(
      [
        [0, 0.5],
        [1, 0.5],
      ],
      ctx.tileSize,
    );
    const cover = new TerrainSurfaceMeshBuilder(ctx);
    cover.polygon(
      [
        [0, 0],
        [100, 0],
        [100, 100],
        [0, 100],
      ],
      new THREE.Color('#507040'),
      0.18,
    );
    const land = cover.mesh('cover') as THREE.Mesh;
    const lowest = (followGrid: boolean): number => {
      const builder = new TerrainSurfaceMeshBuilder(ctx);
      appendTerrainLineBand(
        builder,
        path,
        { width: 10, color: '#444444', elevation: 0 },
        { heightAt: (x, z) => builder.groundHeight(x, z) + 0.32, followGrid },
      );
      const road = builder.mesh('road') as THREE.Mesh;
      let gap = Infinity;
      for (let x = 1; x < 100; x += 2.3)
        for (let z = 46; z <= 54; z += 0.8)
          gap = Math.min(gap, height(road, x, z) - height(land, x, z));
      road.geometry.dispose();
      return gap;
    };
    // Flat quads between the profile's corner samples sagged 0.26 m under the crest.
    expect(lowest(false)).toBeLessThan(0);
    // Cut along the grid, the road keeps its whole 0.14 m lead over the land cover.
    expect(lowest(true)).toBeGreaterThan(0.14 - 1e-4);
    land.geometry.dispose();
  });
  it('cuts a shared edge at identical points from both sides, leaving no hairline gaps', () => {
    const ctx = context(17);
    let seed = 7;
    const random = (): number => {
      seed = (seed * 16807) % 2147483647;
      return (seed / 2147483647) * 100;
    };
    // Vertices of a draped polygon lying on the segment a-b.
    const cuts = (
      polygon: [number, number][],
      a: [number, number],
      b: [number, number],
    ): string[] => {
      const builder = new TerrainSurfaceMeshBuilder(ctx);
      builder.polygon(polygon, new THREE.Color('#808080'), 0.1);
      const mesh = builder.mesh('side');
      const position = mesh?.geometry.getAttribute('position');
      const result = new Set<string>();
      for (let i = 0; i < (position?.count ?? 0); i++) {
        const x = position?.getX(i) ?? 0,
          z = position?.getZ(i) ?? 0;
        if (Math.abs((x - a[0]) * (b[1] - a[1]) - (z - a[1]) * (b[0] - a[0])) < 1e-4)
          result.add(`${x},${z}`);
      }
      mesh?.geometry.dispose();
      return [...result].sort();
    };
    let points = 0;
    for (let i = 0; i < 20; i++) {
      // Two triangles sharing an oblique edge, each walking it the opposite way.
      const a: [number, number] = [random(), random()],
        b: [number, number] = [random(), random()];
      const c: [number, number] = [random(), random()];
      const d: [number, number] = [a[0] + b[0] - c[0], a[1] + b[1] - c[1]];
      const left = cuts([a, b, c], a, b);
      expect(cuts([b, a, d], a, b)).toEqual(left);
      points += left.length;
    }
    expect(points).toBeGreaterThan(100);
  });
});
