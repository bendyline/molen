/**
 * A mapped building keeps its height across levels of detail: the box a coarser worldgen tile
 * draws for it (a stand-in) and the plain extrusion the terrain draws past worldgen's reach
 * stand on the same base and reach the same top. Both read the map the same way, `height` from
 * the ground to the top and `minHeight` from the ground to a raised part's underside. When the
 * extrusion once stood a part's height on its base, One World Trade Center's crown (mapped 417
 * to 420 m) rose as a 36 m shaft to 841 m from every distance past worldgen's tiles, then shrank
 * to the tower as the viewer came near.
 */
import {
  createTerrainSemanticObject,
  type TerrainPyramidTileLayerContext,
} from '@bendyline/molen-terrain/client';
import {
  createEmptyTerrainSemanticTile,
  Heightfield,
  type TerrainBuildingFeature,
  type TerrainSemanticTile,
} from '@bendyline/molen-terrain/kernel';
import type * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { semanticTileToBatch, type TileGeometry } from '../src/kernel/semantic-adapter';
import { loadDefaultPack } from './helpers/pack';

const pack = await loadDefaultPack();
const SIZE = 2400;
const GROUND = 20;
const geom: TileGeometry = {
  level: 14,
  x: 0,
  z: 0,
  originX: 0,
  originZ: 0,
  size: SIZE,
  metersPerUnit: 1,
  levelBelowMax: 1,
};
const flat = {
  sampleHeight: () => GROUND,
  slopeAt: () => 0,
  normalAt: (): [number, number, number] => [0, 1, 0],
};

/** The terrain's tile context over the same square, on ground as flat as `flat`. */
function context(): TerrainPyramidTileLayerContext {
  const height = { min: 0, max: 2 * GROUND };
  return {
    address: { level: 14, x: 0, z: 0 },
    pyramid: {
      name: 'test',
      origin: [0, 0],
      rootSize: SIZE,
      minLevel: 0,
      maxLevel: 14,
      tileResolution: 2,
      height,
      layers: [],
      skirts: false,
    },
    descriptor: {
      format: 'molen/terrain@2',
      name: 'tile',
      origin: [0, 0],
      chunkSize: SIZE,
      tileResolution: 2,
      gridSize: [1, 1],
      height,
      tiles: { heightUrl: '' },
      layers: [],
      lod: { levels: 1, distanceBands: [], skirts: false },
      streaming: { loadRadius: 1, unloadRadius: 2, maxConcurrentLoads: 1, maxResidentTiles: 4 },
      collision: { enabled: false },
    },
    heightfield: new Heightfield(new Float32Array(4).fill(0.5), 2, 2, {
      origin: [0, 0],
      worldSize: [SIZE, SIZE],
      height,
    }),
    origin: [0, 0],
    tileSize: SIZE,
    signal: new AbortController().signal,
  } as TerrainPyramidTileLayerContext;
}

/** A square footprint `side` metres across with its corner at (`u`, 0.5) of the tile. */
function square(u: number, side: number): TerrainBuildingFeature['polygons'] {
  const w = side / SIZE;
  return [
    {
      outer: [
        [u, 0.5],
        [u + w, 0.5],
        [u + w, 0.5 + w],
        [u, 0.5 + w],
      ],
    },
  ];
}

/** Far apart, so no piece covers or abuts another. */
const FEATURES: { name: string; feature: TerrainBuildingFeature; base: number; top: number }[] = [
  {
    name: 'a tower',
    feature: { id: 1, class: 'building', height: 417, polygons: square(0.1, 60) },
    base: 0,
    top: 417,
  },
  {
    name: "a tower's crown",
    feature: {
      id: 2,
      class: 'building_part',
      minHeight: 417,
      height: 420,
      polygons: square(0.3, 36),
    },
    base: 417,
    top: 420,
  },
  {
    name: 'a skybridge',
    feature: { id: 3, class: 'building', minHeight: 6, height: 10, polygons: square(0.5, 20) },
    base: 6,
    top: 10,
  },
];

/** Lowest and highest Y of the extrusion's vertices over `feature`'s footprint. */
function extrusionSpan(mesh: THREE.Mesh, feature: TerrainBuildingFeature): [number, number] {
  const position = mesh.geometry.getAttribute('position');
  const ring = feature.polygons[0]?.outer ?? [];
  const us = ring.map((p) => p[0] * SIZE);
  const vs = ring.map((p) => p[1] * SIZE);
  const [u0, u1, v0, v1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)];
  let low = Number.POSITIVE_INFINITY;
  let high = Number.NEGATIVE_INFINITY;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const z = position.getZ(i);
    if (x < u0 - 0.01 || x > u1 + 0.01 || z < v0 - 0.01 || z > v1 + 0.01) continue;
    low = Math.min(low, position.getY(i));
    high = Math.max(high, position.getY(i));
  }
  return [low, high];
}

describe('a mapped building from near and far', () => {
  const tile: TerrainSemanticTile = createEmptyTerrainSemanticTile();
  tile.buildings = FEATURES.map((entry) => entry.feature);
  // No vertex budget on a tile behind the finest: every footprint is a stand-in.
  const batch = semanticTileToBatch(
    tile,
    geom,
    {
      pack,
      budgets: { maxBuildings: 100, maxBuildingVertices: 0, maxStandIns: 100 },
      features: { buildings: true, scatter: false },
    },
    flat,
  );
  const far = createTerrainSemanticObject(tile, context(), { buildingColors: undefined });
  const extrusion = far.getObjectByName('semantic:buildings') as THREE.Mesh;

  it.each(FEATURES)('stands $name on the same base, to the same top', ({ feature, base, top }) => {
    expect(batch.standIns).toHaveLength(FEATURES.length);
    const ring = feature.polygons[0]?.outer ?? [];
    const cx = (ring.reduce((sum, p) => sum + p[0], 0) / ring.length) * SIZE;
    const box = batch.standIns.find((b) => Math.abs(b.x - cx) < 1);
    expect(box).toBeDefined();
    if (box === undefined) return;
    const [farBase, farTop] = extrusionSpan(extrusion, feature);
    // The stand-in's top and the extrusion's agree with the map, and so with each other.
    expect(box.y + box.sy - GROUND).toBeCloseTo(top, 1);
    expect(farTop - GROUND).toBeCloseTo(top, 1);
    if (base > 0) {
      expect(box.y - GROUND).toBeCloseTo(base, 1);
      expect(farBase - GROUND).toBeCloseTo(base, 1);
    }
  });
});
