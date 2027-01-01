import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { Heightfield } from '../src/heightfield';
import {
  appendTerrainLineBand,
  TERRAIN_PAINT_ON_PARKING,
  TERRAIN_SURFACE_KIND,
  type TerrainPaintBeneath,
  TerrainSurfaceMeshBuilder,
  terrainLinePath,
  terrainPaintBeneath,
  weldTerrainSurfaceMesh,
} from '../src/linear-features';
import type { TerrainPyramidTileLayerContext } from '../src/pyramid-stream';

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

describe('pavement surface detail', () => {
  it('writes band coordinates, kind, width and lane width for the pavement material', () => {
    const builder = new TerrainSurfaceMeshBuilder(context());
    builder.ensureAttribute('surfaceDetail', 4);
    const path = terrainLinePath(
      [
        [0.1, 0.5],
        [0.9, 0.5],
      ],
      100,
    );
    appendTerrainLineBand(builder, path, {
      width: 7,
      color: '#404040',
      surface: TERRAIN_SURFACE_KIND.road,
      lanes: 2,
    });
    const mesh = builder.mesh('road');
    if (!mesh) throw new Error('expected a road mesh');
    const detail = mesh.geometry.getAttribute('surfaceDetail');
    expect(detail.count).toBe(mesh.geometry.getAttribute('position').count);
    for (let i = 0; i < detail.count; i++) {
      expect(detail.getX(i)).toBeGreaterThanOrEqual(-1e-4);
      expect(detail.getX(i)).toBeLessThanOrEqual(80 + 1e-4);
      expect(detail.getY(i)).toBeGreaterThanOrEqual(-1e-4);
      expect(detail.getY(i)).toBeLessThanOrEqual(7 + 1e-4);
      expect(detail.getZ(i)).toBe(TERRAIN_SURFACE_KIND.road * 128 + 7);
      expect(detail.getW(i)).toBeCloseTo(3.5, 6);
    }
    // Along runs the full band; across spans both edges.
    const along = Array.from({ length: detail.count }, (_, i) => detail.getX(i));
    const across = Array.from({ length: detail.count }, (_, i) => detail.getY(i));
    expect(Math.max(...along)).toBeCloseTo(80, 3);
    expect(Math.min(...across)).toBeCloseTo(0, 3);
    expect(Math.max(...across)).toBeCloseTo(7, 3);
    mesh.geometry.dispose();
  });

  it('marks the stretches of a road without curbs beside its lanes and wear', () => {
    const builder = new TerrainSurfaceMeshBuilder(context());
    builder.ensureAttribute('surfaceDetail', 4);
    const line = [
      [0.1, 0.5],
      [0.9, 0.5],
    ] as [number, number][];
    appendTerrainLineBand(
      builder,
      terrainLinePath(line, 100),
      {
        width: 7,
        color: '#404040',
        surface: TERRAIN_SURFACE_KIND.road,
        lanes: 2,
        wear: 3,
        uncurbed: (distance) => distance > 40,
      },
      { spacing: 10 },
    );
    const mesh = builder.mesh('road');
    if (!mesh) throw new Error('expected a road mesh');
    const detail = mesh.geometry.getAttribute('surfaceDetail');
    const index = mesh.geometry.index;
    const count = index ? index.count : detail.count;
    // Every triangle is one or the other whole, so the packed number is never between two.
    for (let i = 0; i < count; i += 3) {
      const corners = [0, 1, 2].map((k) => (index ? index.getX(i + k) : i + k));
      const along = corners.reduce((sum, v) => sum + detail.getX(v), 0) / 3;
      for (const v of corners)
        expect(detail.getW(v)).toBeCloseTo(3.5 + 3 * 16 + (along > 40 ? 64 : 0), 6);
    }
    mesh.geometry.dispose();
  });

  it('packs the surface beneath paint, which a line fades into once it is under a pixel', () => {
    const path = terrainLinePath(
      [
        [0.1, 0.5],
        [0.9, 0.5],
      ],
      100,
    );
    const packed = (beneath?: TerrainPaintBeneath): number => {
      const builder = new TerrainSurfaceMeshBuilder(context());
      appendTerrainLineBand(builder, path, {
        width: 0.1,
        color: '#cdcbbf',
        surface: TERRAIN_SURFACE_KIND.paint,
        ...(beneath ? { beneath } : {}),
      });
      const mesh = builder.mesh('paint');
      const detail = mesh?.geometry.getAttribute('surfaceDetail');
      if (!mesh || !detail) throw new Error('expected a paint mesh');
      const w = detail.getW(0);
      for (let i = 0; i < detail.count; i++) expect(detail.getW(i)).toBe(w);
      mesh.geometry.dispose();
      return w;
    };
    // Read back as the pavement shaders do: the parking flag, then 6-bit sRGB channels.
    const decode = (code: number): { parking: boolean; srgb: number[] } => {
      const parking = code >= TERRAIN_PAINT_ON_PARKING;
      const rgb = code - (parking ? TERRAIN_PAINT_ON_PARKING : 0);
      return {
        parking,
        srgb: [Math.floor(rgb / 4096), Math.floor(rgb / 64) % 64, rgb % 64].map(
          (c) => (c * 255) / 63,
        ),
      };
    };
    const near = (decoded: { srgb: number[] }, hex: number): void => {
      const expected = [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
      // Half of a 6-bit step: about 2 of 255 in sRGB.
      for (const [i, c] of decoded.srgb.entries())
        expect(Math.abs(c - (expected[i] as number))).toBeLessThan(2.1);
    };
    const lot = decode(packed({ color: '#6e7170', surface: TERRAIN_SURFACE_KIND.parking }));
    expect(lot.parking).toBe(true);
    near(lot, 0x6e7170);
    // Unsaid, it is the modern road; a regional road keeps its warmer tint.
    const road = decode(packed());
    expect(road.parking).toBe(false);
    near(road, 0x7b7c7b);
    near(decode(packed({ color: '#625a4e' })), 0x625a4e);
    // Whole numbers under 2^19, which an interpolated varying still rounds back to exactly.
    for (const color of ['#ffffff', '#000001', '#aaa79e'])
      for (const surface of [TERRAIN_SURFACE_KIND.road, TERRAIN_SURFACE_KIND.parking]) {
        const code = packed({ color, surface });
        expect(Number.isInteger(code)).toBe(true);
        expect(code).toBeLessThan(2 ** 19);
      }
    // A mark drawn without a band, its surface unsaid, lies on the modern road too.
    const builder = new TerrainSurfaceMeshBuilder(context());
    builder.polygon(
      [
        [10, 10],
        [11, 10],
        [11, 11],
      ],
      new THREE.Color('#ffffff'),
      0.3,
    );
    builder.surfaceSince(0, TERRAIN_SURFACE_KIND.paint, undefined, 0.5);
    const mark = builder.mesh('mark');
    expect(mark?.geometry.getAttribute('surfaceDetail').getW(0)).toBe(terrainPaintBeneath());
    mark?.geometry.dispose();
  });

  it('marks the edges that fray into the ground, outer or inner by the band offset', () => {
    const path = terrainLinePath(
      [
        [0.1, 0.5],
        [0.9, 0.5],
      ],
      100,
    );
    const fray = (offset: number, edge: 'outer' | 'inner' | 'both'): number => {
      const builder = new TerrainSurfaceMeshBuilder(context());
      appendTerrainLineBand(builder, path, {
        width: 2,
        offset,
        color: '#c0c0c0',
        surface: TERRAIN_SURFACE_KIND.sidewalk,
        fray: edge,
      });
      const mesh = builder.mesh('sidewalk');
      const detail = mesh?.geometry.getAttribute('surfaceDetail');
      if (!mesh || !detail) throw new Error('expected a sidewalk mesh');
      const w = detail.getW(0);
      for (let i = 0; i < detail.count; i++) expect(detail.getW(i)).toBe(w);
      mesh.geometry.dispose();
      return w;
    };
    // Across runs from the band's edge on the line's negative side to its positive side.
    expect(fray(5, 'outer')).toBe(2);
    expect(fray(-5, 'outer')).toBe(1);
    expect(fray(5, 'inner')).toBe(1);
    expect(fray(-5, 'both')).toBe(3);
    expect(fray(0, 'outer')).toBe(3);
    // Roads keep w for their lane width.
    const builder = new TerrainSurfaceMeshBuilder(context());
    appendTerrainLineBand(builder, path, {
      width: 6,
      color: '#404040',
      surface: TERRAIN_SURFACE_KIND.road,
      lanes: 2,
      fray: 'both',
    });
    const road = builder.mesh('road');
    expect(road?.geometry.getAttribute('surfaceDetail').getW(0)).toBeCloseTo(3, 6);
    road?.geometry.dispose();
  });

  it('stops fraying where a band edge lies over other paving', () => {
    const path = terrainLinePath(
      [
        [0.1, 0.5],
        [0.9, 0.5],
      ],
      100,
    );
    const builder = new TerrainSurfaceMeshBuilder(context());
    appendTerrainLineBand(builder, path, {
      width: 2,
      offset: -5,
      color: '#c0c0c0',
      surface: TERRAIN_SURFACE_KIND.sidewalk,
      fray: 'outer',
    });
    // A driveway crosses the band's middle third.
    builder.unfraySince(0, (x) => x < 35 || x > 65);
    // One mesh a builder: finishing it gives the builder's storage back.
    const geometry = builder.mesh('sidewalk')?.geometry;
    const detail = geometry?.getAttribute('surfaceDetail');
    const position = geometry?.getAttribute('position');
    if (!detail || !position) throw new Error('expected a sidewalk mesh');
    let kept = 0,
      cleared = 0;
    for (let t = 0; t < detail.count; t += 3) {
      const flags = [t, t + 1, t + 2].map((i) => detail.getW(i));
      const xs = [t, t + 1, t + 2].map((i) => position.getX(i));
      // Each triangle keeps one flag, so interpolation never blends two.
      expect(new Set(flags).size).toBe(1);
      if (xs.some((x) => x >= 35 && x <= 65)) {
        expect(flags[0]).toBe(0);
        cleared++;
      } else {
        expect(flags[0]).toBe(1);
        kept++;
      }
    }
    expect(kept).toBeGreaterThan(0);
    expect(cleared).toBeGreaterThan(0);
  });

  it('drops a curb face from the inner band edge to the road, facing the line', () => {
    const path = terrainLinePath(
      [
        [0.1, 0.5],
        [0.9, 0.5],
      ],
      100,
    );
    for (const offset of [4, -4]) {
      const builder = new TerrainSurfaceMeshBuilder(context());
      appendTerrainLineBand(builder, path, {
        width: 0.22,
        offset,
        color: '#ddd8cc',
        elevation: 0.3,
        surface: TERRAIN_SURFACE_KIND.curb,
        riser: 0.15,
      });
      const mesh = builder.mesh('curb');
      if (!mesh) throw new Error('expected a curb mesh');
      const position = mesh.geometry.getAttribute('position');
      const normal = mesh.geometry.getAttribute('normal');
      const ground = builder.groundHeight(50, 50);
      let faces = 0;
      for (let i = 0; i < position.count; i++) {
        if (Math.abs(normal.getY(i)) > 0.5) {
          expect(position.getY(i)).toBeCloseTo(ground + 0.3, 4);
          continue;
        }
        faces++;
        // On the inner edge, between the road surface and the curb top, facing the line.
        expect(Math.abs(Math.abs(position.getZ(i) - 50) - (Math.abs(offset) - 0.11))).toBeLessThan(
          1e-3,
        );
        expect(position.getY(i)).toBeGreaterThanOrEqual(ground + 0.15 - 1e-4);
        expect(position.getY(i)).toBeLessThanOrEqual(ground + 0.3 + 1e-4);
        expect(normal.getZ(i) * Math.sign(50 - position.getZ(i))).toBeGreaterThan(0.99);
      }
      expect(faces).toBeGreaterThan(0);
      mesh.geometry.dispose();
    }
  });

  it('carries band coordinates continuously through a bend', () => {
    // A curving sidewalk: every point two quads share gets one along and one across.
    const arc: [number, number][] = Array.from({ length: 13 }, (_, i) => {
      const angle = (i / 12) * Math.PI * 0.6;
      return [0.5 + Math.cos(angle) * 0.35, 0.15 + Math.sin(angle) * 0.35];
    });
    const builder = new TerrainSurfaceMeshBuilder(context());
    appendTerrainLineBand(builder, terrainLinePath(arc, 100), {
      width: 2,
      offset: 4,
      color: '#c6c4b9',
      surface: TERRAIN_SURFACE_KIND.sidewalk,
      fray: 'outer',
    });
    const mesh = builder.mesh('sidewalk');
    if (!mesh) throw new Error('expected a sidewalk mesh');
    const position = mesh.geometry.getAttribute('position');
    const detail = mesh.geometry.getAttribute('surfaceDetail');
    const seen = new Map<string, [number, number]>();
    let shared = 0;
    for (let i = 0; i < position.count; i++) {
      const key = `${position.getX(i).toFixed(3)},${position.getZ(i).toFixed(3)}`;
      const value: [number, number] = [detail.getX(i), detail.getY(i)];
      const first = seen.get(key);
      if (first === undefined) seen.set(key, value);
      else {
        shared++;
        expect(value[0]).toBeCloseTo(first[0], 3);
        expect(value[1]).toBeCloseTo(first[1], 3);
      }
      expect(value[1]).toBeGreaterThanOrEqual(-1e-3);
      expect(value[1]).toBeLessThanOrEqual(2 + 1e-3);
    }
    expect(shared).toBeGreaterThan(10);
    mesh.geometry.dispose();
  });

  it('keeps band coordinates on the band where a bend is tighter than the band is wide', () => {
    // Corners half a meter apart under a band of 2 or 4 m: such a piece folds over itself, and
    // where the ground's grid cut the fold the coordinates ran off the band, by 10 to 22 m here
    // and by up to a million kilometers on mapped streets.
    const bends: { path: [number, number][]; width: number; offset: number }[] = [
      {
        path: [
          [0.13438, 0.12454],
          [0.13499, 0.12044],
          [0.13145, 0.11587],
        ],
        width: 4,
        offset: 0,
      },
      {
        path: [
          [0.1161, 0.13428],
          [0.11482, 0.13432],
          [0.11216, 0.13341],
          [0.119, 0.11953],
          [0.12039, 0.11963],
        ],
        width: 2,
        offset: 0.5,
      },
      {
        path: [
          [0.12437, 0.13409],
          [0.12827, 0.11448],
          [0.1333, 0.11655],
          [0.13002, 0.12102],
          [0.1266, 0.12771],
        ],
        width: 4,
        offset: 1,
      },
    ];
    for (const { path: points, width, offset } of bends) {
      const path = terrainLinePath(points, 100);
      const builder = new TerrainSurfaceMeshBuilder(context());
      appendTerrainLineBand(builder, path, {
        width,
        offset,
        color: '#c6c4b9',
        surface: TERRAIN_SURFACE_KIND.sidewalk,
      });
      const detail = builder.mesh('sidewalk')?.geometry.getAttribute('surfaceDetail');
      if (!detail) throw new Error('expected a sidewalk mesh');
      const along = Array.from({ length: detail.count }, (_, i) => detail.getX(i));
      const across = Array.from({ length: detail.count }, (_, i) => detail.getY(i));
      expect(Math.min(...along)).toBeGreaterThanOrEqual(-1e-3);
      expect(Math.max(...along)).toBeLessThanOrEqual((path.distances.at(-1) as number) + 1e-3);
      expect(Math.min(...across)).toBeGreaterThanOrEqual(-1e-3);
      expect(Math.max(...across)).toBeLessThanOrEqual(width + 1e-3);
    }
  });

  it('pads untagged geometry with plain zeros', () => {
    const builder = new TerrainSurfaceMeshBuilder(context());
    builder.ensureAttribute('surfaceDetail', 4);
    appendTerrainLineBand(
      builder,
      terrainLinePath(
        [
          [0.2, 0.2],
          [0.2, 0.8],
        ],
        100,
      ),
      { width: 2, color: '#ffffff' },
    );
    const mesh = builder.mesh('plain');
    const detail = mesh?.geometry.getAttribute('surfaceDetail');
    expect(detail).toBeDefined();
    expect([...(detail?.array ?? [])].every((v) => v === 0)).toBe(true);
    mesh?.geometry.dispose();
  });

  it('welds a draped band to shared vertices that draw exactly the same triangles', () => {
    const path = terrainLinePath(
      [
        [0.1, 0.2],
        [0.5, 0.7],
        [0.9, 0.4],
      ],
      100,
    );
    const builder = new TerrainSurfaceMeshBuilder(context());
    appendTerrainLineBand(builder, path, {
      width: 6,
      color: '#606060',
      surface: TERRAIN_SURFACE_KIND.road,
      lanes: 2,
      fray: 'both',
    });
    const soup = builder.mesh('road');
    if (!soup) throw new Error('expected a road mesh');
    const before = Object.fromEntries(
      Object.entries(soup.geometry.attributes).map(([name, attribute]) => [
        name,
        Array.from(attribute.array as Float32Array),
      ]),
    );
    const mesh = weldTerrainSurfaceMesh(soup) as typeof soup;
    const geometry = mesh.geometry;
    expect(geometry.index).not.toBeNull();
    // Fewer vertices than corners: neighboring triangles share theirs.
    expect(geometry.getAttribute('position').count).toBeLessThan((geometry.index?.count ?? 0) / 2);
    const expanded = geometry.toNonIndexed();
    for (const [name, values] of Object.entries(before)) {
      const after = Array.from(expanded.getAttribute(name).array as Float32Array);
      expect(after.length, name).toBe(values.length);
      for (let i = 0; i < values.length; i++)
        expect(Math.abs((after[i] as number) - (values[i] as number)), name).toBeLessThan(1e-3);
    }
    geometry.dispose();
  });
});
