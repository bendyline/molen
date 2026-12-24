import {
  createEmptyTerrainSemanticTile,
  pointInPolygon,
  polygonArea,
  type TerrainSemanticPolygon,
  type TerrainSemanticTile,
} from '@bendyline/molen-terrain/kernel';
import { describe, expect, it } from 'vitest';
import { corridorPieces, corridorShape } from '../src/kernel/map-override-corridor';
import { applyMapOverrides } from '../src/kernel/map-override-tile';
import {
  createMapOverrideSet,
  type MapOverride,
  type MapOverrideChange,
  mapOverrideContains,
  type ResolvedMapOverride,
  resolveMapOverride,
} from '../src/kernel/map-overrides';
import { projectWgs84, unprojectMercator } from '../src/kernel/projection';
import type { TileGeometry } from '../src/kernel/semantic-adapter';

// On the equator a frame meter is a projected meter: an 800 m tile centered on [10, 0], where the
// point x meters east and z south of it is [0.5 + x/800, 0.5 + z/800].
const SIZE = 800;
const [CX] = projectWgs84(10, 0);
const geometry = (x = 0, z = 0): TileGeometry => ({
  level: 15,
  x: 3 + x,
  z: 4 + z,
  originX: CX - SIZE / 2 + x * SIZE,
  originZ: -SIZE / 2 + z * SIZE,
  size: SIZE,
  metersPerUnit: 1,
  levelBelowMax: 0,
});
const lngLat = (x: number, z: number): [number, number] => {
  const [longitude, latitude] = unprojectMercator(CX + x, z);
  return [longitude, latitude];
};
/** An L: 200 m east, then 200 m south; 20 m wide. */
const BEND: [number, number][] = [
  [-100, -100],
  [100, -100],
  [100, 100],
];
const LOOP: [number, number][] = [
  [-100, -100],
  [100, -100],
  [100, 100],
  [-100, 100],
  [-100, -100],
];
const corridor = (
  line: readonly (readonly [number, number])[] = BEND,
  extra: Partial<MapOverride> = {},
  width = 20,
): MapOverride => ({
  id: 'course',
  area: { line: line.map(([x, z]) => lngLat(x, z)), width },
  ...extra,
});
const uv = (x: number, z: number): [number, number] => [0.5 + x / SIZE, 0.5 + z / SIZE];
const box = (x: number, z: number, side: number): TerrainSemanticPolygon => ({
  outer: [
    uv(x - side / 2, z - side / 2),
    uv(x + side / 2, z - side / 2),
    uv(x + side / 2, z + side / 2),
    uv(x - side / 2, z + side / 2),
  ],
});
const tile = (extra: Partial<TerrainSemanticTile> = {}): TerrainSemanticTile => ({
  ...createEmptyTerrainSemanticTile(),
  ...extra,
});
const squareMeters = (polygons: readonly TerrainSemanticPolygon[]): number =>
  polygons.reduce((sum, polygon) => sum + polygonArea(polygon), 0) * SIZE * SIZE;
const apply = (source: TerrainSemanticTile, ...overrides: ResolvedMapOverride[]) =>
  applyMapOverrides(source, geometry(), overrides);

describe('map override corridors', () => {
  it('replaces the ground along a line, not its bounds', () => {
    const resolved = resolveMapOverride(corridor());
    expect(resolved.parts).toHaveLength(2);
    const inside = (x: number, z: number, margin = 0): boolean =>
      mapOverrideContains(resolved, CX + x, z, margin);
    expect(inside(0, -100)).toBe(true);
    expect(inside(0, -91)).toBe(true);
    expect(inside(100, 60)).toBe(true);
    // The outer corner of the bend is covered; the ground the line goes round is not.
    expect(inside(104, -104)).toBe(true);
    expect(inside(0, -88)).toBe(false);
    expect(inside(0, 0)).toBe(false);
    expect(inside(0, -88, 3)).toBe(true);
    expect(resolved.heading).toBe(0);
    // The frame: north up, its origin in the middle of the line's bounds.
    expect(resolved.origin[0]).toBeCloseTo(CX, 3);
    expect(resolved.origin[1]).toBeCloseTo(0, 3);
    expect(resolved.half[0]).toBeCloseTo(110, 2);
  });

  it('keeps its width in true meters away from the equator, whichever way the line runs', () => {
    const at: [number, number] = [-122.03, 47.61];
    const [x, z] = projectWgs84(...at);
    const k = 1 / Math.cos((at[1] * Math.PI) / 180);
    const end = unprojectMercator(x + 300 * k, z - 170 * k);
    const resolved = resolveMapOverride({
      id: 'run',
      area: { line: [at, [end[0], end[1]]], width: 12 },
    });
    const length = Math.hypot(300, 170);
    const [ux, uz] = [300 / length, -170 / length];
    const beside = (along: number, right: number): boolean =>
      mapOverrideContains(
        resolved,
        x + (ux * along - uz * right) * k,
        z + (uz * along + ux * right) * k,
      );
    for (const along of [5, 150, 340]) {
      expect(beside(along, 5.8)).toBe(true);
      expect(beside(along, -5.8)).toBe(true);
      expect(beside(along, 6.3)).toBe(false);
      expect(beside(along, -6.3)).toBe(false);
    }
  });

  it('clears buildings, trees and cover along it and leaves the inside of a loop alone', () => {
    const forest: TerrainSemanticPolygon = box(0, 0, 400);
    const source = tile({
      buildings: [
        { id: 'on', class: 'building', polygons: [box(0, -98, 12)] },
        { id: 'beside', class: 'building', polygons: [box(0, -84, 12)] },
        { id: 'inside', class: 'building', polygons: [box(0, 0, 40)] },
      ],
      landcover: [{ id: 'wood', class: 'forest', polygons: [forest] }],
      pois: [
        { id: 'oak', class: 'tree', point: uv(50, -104) },
        { id: 'elm', class: 'tree', point: uv(50, -60) },
        { id: 'corner', class: 'tree', point: uv(100, 100) },
      ],
    });
    const edited = apply(source, resolveMapOverride(corridor(LOOP, { surface: 'grass' })));
    expect(edited.buildings.map(({ id }) => id)).toEqual(['beside', 'inside']);
    expect(edited.pois?.map(({ id }) => id)).toEqual(['elm']);
    const wood = edited.landcover.filter(({ id }) => id === 'wood').flatMap((f) => f.polygons);
    const laid = edited.landcover.filter(({ subclass }) => subclass === 'grass');
    // One cover for the whole band, with the inside of the loop as its hole.
    expect(laid).toHaveLength(1);
    expect(laid[0]?.polygons).toHaveLength(1);
    expect(laid[0]?.polygons[0]?.holes).toHaveLength(1);
    // 220 x 220 less 180 x 180, less the four cut corners.
    const band = squareMeters(laid[0]?.polygons ?? []);
    expect(band).toBeGreaterThan(15_800);
    expect(band).toBeLessThan(16_000);
    expect(squareMeters(wood) + band).toBeCloseTo(160_000, 0);
    expect(wood.some((polygon) => pointInPolygon(uv(0, 0), polygon))).toBe(true);
    expect(wood.some((polygon) => pointInPolygon(uv(0, -100), polygon))).toBe(false);
  });

  it('cuts roads along it when asked', () => {
    const source = tile({
      transportation: [
        { id: 'across', class: 'minor_road', lines: [[uv(0, -200), uv(0, 200)]] },
        { id: 'away', class: 'minor_road', lines: [[uv(-50, 0), uv(50, 0)]] },
      ],
    });
    expect(apply(source, resolveMapOverride(corridor()))).toHaveProperty(
      'transportation',
      source.transportation,
    );
    const cut = apply(source, resolveMapOverride(corridor(BEND, { clear: { roads: true } })));
    const across = cut.transportation.find(({ id }) => id === 'across');
    expect(across?.lines).toHaveLength(2);
    expect(across?.lines[0]?.at(-1)?.[1]).toBeCloseTo(uv(0, -110)[1], 5);
    expect(across?.lines[1]?.[0]?.[1]).toBeCloseTo(uv(0, -90)[1], 5);
    expect(cut.transportation.find(({ id }) => id === 'away')).toBe(source.transportation[1]);
  });

  it('cuts ground patches at its edge', () => {
    const edited = apply(
      tile(),
      resolveMapOverride(
        corridor(BEND, {
          surface: 'paved',
          // In the frame: 60 m of the first leg, reaching well past both of its edges.
          ground: [{ id: 'sand', surface: 'sand', rect: { center: [0, -100], size: [60, 90] } }],
        }),
      ),
    );
    const of = (cover: string): number =>
      squareMeters(
        edited.landcover.filter(({ subclass }) => subclass === cover).flatMap((f) => f.polygons),
      );
    expect(of('sand')).toBeCloseTo(60 * 20, 0);
    expect(of('sand') + of('pavement')).toBeGreaterThan(8_300);
    expect(of('sand') + of('pavement')).toBeLessThan(8_420);
  });

  it('reaches only the tiles along it, and what it stands beside itself', () => {
    const wide = [
      [-1500, -1500],
      [1500, -1500],
      [1500, 1500],
    ] as [number, number][];
    const set = createMapOverrideSet([corridor(wide)]);
    expect(set.forTile(geometry(0, -2))).toHaveLength(1);
    expect(set.forTile(geometry(2, 0))).toHaveLength(1);
    // Inside the line's bounds, far from the line.
    expect(set.forTile(geometry(0, 0))).toHaveLength(0);
    expect(set.forTile(geometry(-1, 1))).toHaveLength(0);
    set.set(
      corridor(wide, {
        props: [{ id: 'lamp', kind: 'street_lamp', position: [0, 0] }],
      }),
    );
    expect(set.forTile(geometry(0, 0))).toHaveLength(1);
    expect(set.forTile(geometry(-1, 1))).toHaveLength(0);
  });

  it('names a few boxes along itself as the ground to build again', () => {
    const line = Array.from({ length: 200 }, (_, i): [number, number] => [
      1800 * Math.cos((i / 199) * 2 * Math.PI),
      1800 * Math.sin((i / 199) * 2 * Math.PI),
    ]);
    const set = createMapOverrideSet<MapOverride>();
    const changes: MapOverrideChange[] = [];
    set.subscribe((change) => changes.push(change));
    set.set(corridor(line));
    const bounds = changes[0]?.bounds ?? [];
    expect(bounds.length).toBeGreaterThan(8);
    expect(bounds.length).toBeLessThanOrEqual(24);
    const area = bounds.reduce((sum, [w, s, e, n]) => sum + (e - w) * (n - s), 0);
    const [west, south, east, north] = set.resolved('course')?.geoBounds ?? [0, 0, 0, 0];
    expect(area).toBeLessThan(((east - west) * (north - south)) / 4);
  });

  it('joins the segments of long, winding and doubled-back lines into one shape', () => {
    const shapes: [string, [number, number][], number][] = [
      [
        'a gentle curve traced finely',
        Array.from({ length: 250 }, (_, i) => [i * 6, 60 * Math.sin(i / 25)]),
        24,
      ],
      ['hairpins', Array.from({ length: 40 }, (_, i) => [i % 2 === 0 ? 0 : 120, i * 14]), 10],
      [
        'out and back',
        [
          [0, 0],
          [300, 4],
          [0, 0],
        ],
        16,
      ],
      [
        'a figure of eight',
        Array.from({ length: 120 }, (_, i) => [
          400 * Math.sin((i / 119) * 2 * Math.PI),
          250 * Math.sin((i / 119) * 4 * Math.PI),
        ]),
        14,
      ],
    ];
    for (const [name, line, width] of shapes) {
      const pieces = corridorPieces(line, width);
      const shape = corridorShape(pieces);
      expect(shape.length, name).toBe(1);
      const polygon = {
        outer: (shape[0]?.[0] ?? []).slice(0, -1),
        holes: (shape[0] ?? []).slice(1).map((ring) => ring.slice(0, -1)),
      };
      // Every point of the line is on it, and so is ground just inside its edge.
      for (let i = 1; i < line.length; i++) {
        const [ax, az] = line[i - 1] as [number, number];
        const [bx, bz] = line[i] as [number, number];
        const length = Math.hypot(bx - ax, bz - az);
        const side = width / 2 - 0.2;
        const [mx, mz] = [(ax + bx) / 2, (az + bz) / 2];
        for (const s of [0, side, -side])
          expect(
            pointInPolygon([mx - ((bz - az) / length) * s, mz + ((bx - ax) / length) * s], polygon),
            `${name} at ${i}`,
          ).toBe(true);
      }
    }
  });

  it('rejects a line it cannot lay', () => {
    const refused = (area: unknown): string => {
      try {
        resolveMapOverride({ id: 'course', area } as MapOverride);
        return '';
      } catch (error) {
        return (error as Error).message;
      }
    };
    expect(refused({ line: [[10, 0]], width: 10 })).toMatch(/2 to 256 points/);
    expect(
      refused({
        line: [
          [10, 0],
          [10, 0],
        ],
        width: 10,
      }),
    ).toMatch(/no length/);
    expect(
      refused({
        line: [
          [10, 0],
          [11, 0],
        ],
        width: 10,
      }),
    ).toMatch(/at most 5000 m across/);
    expect(
      refused({
        line: [
          [10, 0],
          [10.001, 0],
        ],
        width: 0,
      }),
    ).toMatch(/1 to 200 m/);
    expect(
      refused({
        line: [
          [10, 0],
          [10.001, 0],
        ],
      }),
    ).toMatch(/1 to 200 m/);
    expect(
      refused({
        line: [
          [10, 0],
          [10.001, 0],
        ],
        width: 10,
      }),
    ).toBe('');
  });
});
