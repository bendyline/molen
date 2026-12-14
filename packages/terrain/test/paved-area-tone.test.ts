import type * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Heightfield } from '../src/heightfield';
import {
  TERRAIN_PAVED_AREA_TONE,
  terrainPavedAreaTone,
  terrainPavedShare,
} from '../src/paving-tone';
import type { TerrainPyramidTileLayerContext } from '../src/pyramid-stream';
import { createLandcoverMesh, createLandcoverRasterData } from '../src/semantic-client';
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

const colors = { industrial: '#8a8a88', grass: '#6f9a4a', sand: '#c8b080' };

/** The colors of the mesh's vertices well inside `x0`–`x1` (meters), away from any blend. */
function colorsWithin(mesh: THREE.Mesh, x0: number, x1: number): number[][] {
  const position = mesh.geometry.getAttribute('position');
  const color = mesh.geometry.getAttribute('color');
  const out: number[][] = [];
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    if (x > x0 && x < x1) out.push([color.getX(i), color.getY(i), color.getZ(i)]);
  }
  return out;
}

function paint(features: TerrainLandcoverFeature[]): THREE.Mesh {
  const mesh = createLandcoverMesh(tile(features), context(), { landcoverColors: colors });
  if (!mesh) throw new Error('expected a landcover mesh');
  return mesh;
}

describe('paved area tone', () => {
  it('gives each mapped area one tone, seeded by its id, within the spread', () => {
    const tones = Array.from({ length: 400 }, (_, i) => terrainPavedAreaTone(1000 + i));
    const stops = tones.map(Math.log2);
    expect(Math.min(...stops)).toBeGreaterThanOrEqual(-TERRAIN_PAVED_AREA_TONE);
    expect(Math.max(...stops)).toBeLessThanOrEqual(TERRAIN_PAVED_AREA_TONE);
    // Spread over the range, not stuck at one end; and stable for an id.
    expect(Math.max(...stops) - Math.min(...stops)).toBeGreaterThan(TERRAIN_PAVED_AREA_TONE);
    expect(terrainPavedAreaTone(1234)).toBe(terrainPavedAreaTone('1234'));
    // No id: unmapped ground, even.
    expect(terrainPavedAreaTone(undefined)).toBe(1);
  });

  it('tones near-neutral colors only', () => {
    expect(terrainPavedShare(0.25, 0.25, 0.24)).toBe(1);
    expect(terrainPavedShare(0.16, 0.32, 0.08)).toBe(0);
    expect(terrainPavedShare(0.58, 0.44, 0.22)).toBe(0);
  });

  it('paints a paved area one even tone, and two areas apart', () => {
    // Two industrial yards side by side, the second cut in two pieces (one id, as a tile edge or
    // a hole leaves it): each yard is one color across its whole ground.
    const ids = [41, 42];
    const mesh = paint([
      { id: ids[0], class: 'industrial', polygons: rect(0, 0.45) },
      { id: ids[1], class: 'industrial', polygons: [...rect(0.55, 0.75), ...rect(0.8, 1)] },
    ]);
    const first = colorsWithin(mesh, 5, 40);
    const second = colorsWithin(mesh, 60, 95);
    expect(first.length).toBeGreaterThan(3);
    expect(second.length).toBeGreaterThan(3);
    for (const c of first) expect(c[1]).toBeCloseTo(first[0]?.[1] ?? 0, 5);
    const toneA = terrainPavedAreaTone(ids[0]);
    const toneB = terrainPavedAreaTone(ids[1]);
    expect(toneA).not.toBeCloseTo(toneB, 3);
    // Their ratio is the ratio of their tones: the class color between them is untouched.
    const ratio = (first[0]?.[1] ?? 0) / (colorsWithin(mesh, 82, 95)[0]?.[1] ?? 1);
    expect(ratio).toBeCloseTo(toneA / toneB, 3);
    mesh.geometry.dispose();
  });

  it('leaves green and warm ground, and areas without an id, at their class color', () => {
    const toned = paint([
      { id: 7, class: 'grass', polygons: rect(0, 0.3) },
      { id: 8, class: 'sand', polygons: rect(0.35, 0.65) },
      { class: 'industrial', polygons: rect(0.7, 1) },
    ]);
    const plain = paint([
      { class: 'grass', polygons: rect(0, 0.3) },
      { class: 'sand', polygons: rect(0.35, 0.65) },
      { class: 'industrial', polygons: rect(0.7, 1) },
    ]);
    for (const [x0, x1] of [
      [5, 25],
      [40, 60],
      [75, 95],
    ] as const) {
      const a = colorsWithin(toned, x0, x1)[0];
      const b = colorsWithin(plain, x0, x1)[0];
      expect(a?.[0]).toBeCloseTo(b?.[0] ?? -1, 6);
      expect(a?.[1]).toBeCloseTo(b?.[1] ?? -1, 6);
    }
    toned.geometry.dispose();
    plain.geometry.dispose();
  });

  it("tones a mapped area's built-up paving with it, and leaves unmapped paving even", () => {
    // A fully built-up tile: urban classes are paved to the urban color.
    const urbanGround = {
      color: '#808080',
      coverage: { size: 2, cells: new Float32Array(4).fill(1) },
    };
    const green = (features: TerrainLandcoverFeature[]) => {
      const mesh = createLandcoverMesh(tile(features), context(), {
        landcoverColors: colors,
        urbanGround,
      });
      if (!mesh) throw new Error('expected a landcover mesh');
      const value = colorsWithin(mesh, 20, 80)[0]?.[1] ?? 0;
      mesh.geometry.dispose();
      return value;
    };
    const mapped = green([{ id: 41, class: 'industrial', polygons: rect(0, 1) }]);
    const unmapped = green([{ class: 'industrial', polygons: rect(0, 1) }]);
    expect(mapped / unmapped).toBeCloseTo(terrainPavedAreaTone(41), 3);
  });

  it('tones the distant raster as the mesh', () => {
    // The raster's sRGB bytes, linearised: one industrial yard against the same ground untoned.
    const linear = (byte: number) => {
      const c = byte / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    };
    const greenAt = (features: TerrainLandcoverFeature[]) => {
      const raster = createLandcoverRasterData(
        tile(features),
        context(),
        { landcoverColors: colors },
        8,
      );
      if (!raster) throw new Error('expected raster data');
      const middle = (4 * 8 + 4) * 4;
      return linear(raster.pixels[middle + 1] ?? 0);
    };
    const toned = greenAt([{ id: 41, class: 'industrial', polygons: rect(0, 1) }]);
    const plain = greenAt([{ class: 'industrial', polygons: rect(0, 1) }]);
    // Within a byte's rounding of the tone.
    expect(Math.abs(toned / plain - terrainPavedAreaTone(41))).toBeLessThan(0.02);
  });
});
