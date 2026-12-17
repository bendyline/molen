import type * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Heightfield } from '../src/heightfield';
import type { TerrainPyramidTileLayerContext } from '../src/pyramid-stream';
import { createLandcoverMesh } from '../src/semantic-client';
import type { TerrainLandcoverFeature, TerrainSemanticTile } from '../src/semantic-types';

function context(): TerrainPyramidTileLayerContext {
  return {
    address: { level: 3, x: 2, z: 4 },
    pyramid: {
      name: 'test',
      origin: [0, 0],
      rootSize: 800,
      minLevel: 0,
      maxLevel: 3,
      tileResolution: 9,
      height: { min: 0, max: 20 },
      layers: [],
      skirts: false,
    },
    descriptor: {
      format: 'molen/terrain@2',
      name: 'tile',
      origin: [200, 400],
      chunkSize: 100,
      tileResolution: 9,
      gridSize: [1, 1],
      height: { min: 0, max: 20 },
      tiles: { heightUrl: '' },
      layers: [],
      lod: { levels: 1, distanceBands: [], skirts: false },
      streaming: { loadRadius: 1, unloadRadius: 2, maxConcurrentLoads: 1, maxResidentTiles: 4 },
      collision: { enabled: false },
    },
    heightfield: new Heightfield(new Float32Array(81).fill(0.5), 9, 9, {
      origin: [200, 400],
      worldSize: [100, 100],
      height: { min: 0, max: 20 },
    }),
    origin: [200, 400],
    tileSize: 100,
    signal: new AbortController().signal,
  };
}

const rect = (x0: number, x1: number): TerrainLandcoverFeature['polygons'] => [
  {
    outer: [
      [x0, 0],
      [x1, 0],
      [x1, 1],
      [x0, 1],
    ],
  },
];

function tile(features: TerrainLandcoverFeature[]): TerrainSemanticTile {
  return {
    format: 'molen/terrain-semantics@1',
    landcover: features,
    transportation: [],
    buildings: [],
    water: [],
  } as unknown as TerrainSemanticTile;
}

function vertices(mesh: THREE.Mesh): { x: number; z: number; color: number[]; blend: number[] }[] {
  const position = mesh.geometry.getAttribute('position');
  const color = mesh.geometry.getAttribute('color');
  const blend = mesh.geometry.getAttribute('landcoverBlend');
  return Array.from({ length: position.count }, (_, i) => ({
    x: position.getX(i),
    z: position.getZ(i),
    color: [color.getX(i), color.getY(i), color.getZ(i)],
    blend: [blend.getX(i), blend.getY(i), blend.getZ(i), blend.getW(i)],
  }));
}

describe('landcover class blending', () => {
  it('gives both sides of a class boundary the same pair, so the hard edge disappears', () => {
    const mesh = createLandcoverMesh(
      tile([
        { class: 'grass', polygons: rect(0, 0.5) },
        { class: 'forest', polygons: rect(0.5, 1) },
      ]),
      context(),
      { landcoverColors: { grass: '#80a060', forest: '#305030' } },
    );
    if (!mesh) throw new Error('expected a landcover mesh');
    const all = vertices(mesh);
    const edge = all.filter((v) => Math.abs(v.x - 50) < 1e-6);
    expect(edge.length).toBeGreaterThan(0);
    // Both polygons' copies of a boundary vertex carry one canonical pair and weight at one
    // height, so they weld into a single vertex: the color is continuous across the former
    // polygon edge and no sliver opens between the two classes.
    const byPoint = new Map<string, typeof edge>();
    for (const v of edge) {
      const key = `${v.x.toFixed(4)}/${v.z.toFixed(4)}`;
      byPoint.set(key, [...(byPoint.get(key) ?? []), v]);
    }
    for (const copies of byPoint.values()) expect(copies).toHaveLength(1);
    const rows = mesh.geometry.getAttribute('agricultureRows');
    for (const v of edge) {
      expect(rows.getW(all.indexOf(v))).toBeCloseTo(0.58 * (1 - (v.blend[0] as number)));
    }
    const index = mesh.geometry.getIndex();
    if (!index) throw new Error('expected welded, indexed land cover');
    const welded = new Set(edge.map((v) => all.indexOf(v)).filter((i) => i >= 0));
    // Triangles from both classes share those vertices.
    const sides = new Set<string>();
    const position = mesh.geometry.getAttribute('position');
    for (let t = 0; t < index.count; t += 3) {
      const corners = [index.getX(t), index.getX(t + 1), index.getX(t + 2)];
      if (!corners.some((i) => welded.has(i))) continue;
      const x = corners.reduce((sum, i) => sum + position.getX(i), 0) / 3;
      sides.add(x < 50 ? 'grass' : 'forest');
    }
    expect(sides).toEqual(new Set(['grass', 'forest']));
    const middle = edge.find((v) => Math.abs(v.z - 50) < 15) ?? edge[0];
    expect(middle?.blend[0]).toBeGreaterThan(0.2);
    expect(middle?.blend[0]).toBeLessThan(0.8);
    // Far from the boundary each class keeps its own color and no blend.
    for (const v of all.filter((v) => v.x < 30 || v.x > 70)) expect(v.blend[0]).toBe(0);
    mesh.geometry.dispose();
  });

  it('paves classified woodland over with building coverage, as it does unmapped ground', () => {
    // A built-up tile: every cell under footprints, so urban classes are fully paved.
    const urbanGround = {
      color: '#808080',
      coverage: { size: 2, cells: new Float32Array(4).fill(1) },
    };
    const colors = { forest: '#204020', scrub: '#606030', urban_ground: '#808080' };
    const paint = (feature: TerrainLandcoverFeature): number[] => {
      const mesh = createLandcoverMesh(tile([feature]), context(), {
        landcoverColors: colors,
        urbanGround,
      });
      if (!mesh) throw new Error('expected a landcover mesh');
      const middle = vertices(mesh).find((v) => Math.abs(v.x - 50) < 15 && Math.abs(v.z - 50) < 15);
      mesh.geometry.dispose();
      if (!middle) throw new Error('expected a vertex near the middle');
      return middle.color;
    };
    const grey = paint({ class: 'open_ground', polygons: rect(0, 1) } as TerrainLandcoverFeature);
    // The zoom-7 classification over a city in a wooded region says forest.
    const classified = paint({
      class: 'forest',
      polygons: rect(0, 1),
      evidence: 'classified',
    } as TerrainLandcoverFeature);
    expect(classified).toEqual(grey);
    // A mapped wood is a wood, however built up its surroundings.
    const mapped = paint({ class: 'forest', polygons: rect(0, 1) } as TerrainLandcoverFeature);
    expect(mapped).not.toEqual(grey);
    expect(mapped[1]).toBeGreaterThan(mapped[0] as number);
    // Classified scrub keeps its class: its shrub crowns are planted by class alone.
    const scrub = paint({
      class: 'scrub',
      polygons: rect(0, 1),
      evidence: 'classified',
    } as TerrainLandcoverFeature);
    expect(scrub).not.toEqual(grey);
  });

  it('paves residential land later than other urban ground, so detached houses keep yards', () => {
    // One color for both classes, so only the paving tells them apart.
    const colors = { open_ground: '#607850', residential: '#607850', urban_ground: '#808080' };
    const paint = (
      cls: string,
      built: number,
      ramps?: Record<string, { from: number; full: number }>,
    ): number[] => {
      const urbanGround = {
        color: '#808080',
        coverage: { size: 2, cells: new Float32Array(4).fill(built) },
        ...(ramps !== undefined ? { ramps } : {}),
      };
      const mesh = createLandcoverMesh(
        tile([{ class: cls, polygons: rect(0, 1) } as TerrainLandcoverFeature]),
        context(),
        { landcoverColors: colors, urbanGround },
      );
      if (!mesh) throw new Error('expected a landcover mesh');
      const middle = vertices(mesh).find((v) => Math.abs(v.x - 50) < 15 && Math.abs(v.z - 50) < 15);
      mesh.geometry.dispose();
      if (!middle) throw new Error('expected a vertex near the middle');
      return middle.color;
    };
    const lawn = paint('residential', 0);
    // A suburb's coverage: unmapped ground partly paved, a mapped residential estate untouched.
    expect(paint('residential', 0.25)).toEqual(lawn);
    expect(paint('open_ground', 0.25)).not.toEqual(lawn);
    // A dense block paves both over.
    expect(paint('residential', 0.8)).toEqual(paint('open_ground', 0.8));
    expect(paint('residential', 0.8)).not.toEqual(lawn);
    // A host can put residential land back on the shared ramp.
    expect(paint('residential', 0.25, {})).toEqual(paint('open_ground', 0.25));
  });

  it('paves unmapped ground over where built-up evidence says it is built, not mapped land use', () => {
    // A container yard: no footprints, no land use, and a settlement layer that sees it built.
    const colors = { open_ground: '#607850', park: '#507040', urban_ground: '#808080' };
    const paint = (feature: TerrainLandcoverFeature, built?: number): number[] => {
      const base = tile([feature]);
      const mesh = createLandcoverMesh(
        built === undefined
          ? base
          : {
              ...base,
              builtUp: {
                source: 'fixture',
                year: 2020,
                columns: 1,
                rows: 1,
                box: [0, 0, 1, 1],
                values: [built],
              },
            },
        context(),
        { landcoverColors: colors, urbanGround: { color: '#808080' } },
      );
      if (!mesh) throw new Error('expected a landcover mesh');
      const middle = vertices(mesh).find((v) => Math.abs(v.x - 50) < 15 && Math.abs(v.z - 50) < 15);
      mesh.geometry.dispose();
      if (!middle) throw new Error('expected a vertex near the middle');
      return middle.color;
    };
    const open = { class: 'open_ground', polygons: rect(0, 1) } as TerrainLandcoverFeature;
    const lawn = paint(open);
    const yard = paint(open, 0.6);
    expect(yard).not.toEqual(lawn);
    expect(yard[0]).toBeCloseTo(yard[1] as number, 2);
    // Little evidence, little paving: below the ramp's start the ground keeps its color.
    expect(paint(open, 0.1)).toEqual(lawn);
    // A mapped park keeps its grass whatever the evidence says.
    const park = { class: 'park', polygons: rect(0, 1) } as TerrainLandcoverFeature;
    expect(paint(park, 0.6)).toEqual(paint(park));
  });

  it('keeps cultivated fields crisp on both sides', () => {
    const field: TerrainLandcoverFeature = {
      class: 'farmland',
      polygons: rect(0.5, 1),
      cultivation: { color: '#b0a060' },
    } as TerrainLandcoverFeature;
    const mesh = createLandcoverMesh(
      tile([{ class: 'grass', polygons: rect(0, 0.5) }, field]),
      context(),
      { landcoverColors: { grass: '#80a060' } },
    );
    if (!mesh) throw new Error('expected a landcover mesh');
    for (const v of vertices(mesh)) expect(v.blend[0]).toBe(0);
    mesh.geometry.dispose();
  });
});
