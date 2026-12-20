import { describe, expect, it } from 'vitest';
import { polygonBounds } from '../src/polygon';
import {
  clipTerrainSemanticLine,
  clipTerrainSemanticRing,
  overzoomTerrainSemanticTile,
} from '../src/semantic-overzoom';
import {
  createEmptyTerrainSemanticTile,
  type TerrainSemanticLine,
  type TerrainSemanticPoint,
  type TerrainSemanticPolygon,
  type TerrainSemanticRing,
  type TerrainSemanticTile,
} from '../src/semantic-types';

/**
 * The overzoom as it was first written: every point rescaled into a new array, then clipped. The
 * rewrite allocates only what a descendant keeps, and must give the same tile, number for number.
 * Areas cut by the descendant's edge are the exception: they are joined along it in another order
 * (polygon-box-clip.ts), so those must cover the same ground.
 */
type Box = [number, number, number, number];
const point = (p: TerrainSemanticPoint, scale: number, ox: number, oy: number) =>
  [p[0] * scale - ox, p[1] * scale - oy] as TerrainSemanticPoint;

function referenceLine(line: TerrainSemanticLine, box: Box): TerrainSemanticLine[] {
  const out: TerrainSemanticLine[] = [];
  let current: TerrainSemanticLine | undefined;
  for (let index = 0; index + 1 < line.length; index++) {
    const [ax, ay] = line[index] as TerrainSemanticPoint;
    const [bx, by] = line[index + 1] as TerrainSemanticPoint;
    const dx = bx - ax;
    const dy = by - ay;
    let t0 = 0;
    let t1 = 1;
    let inside = true;
    for (const [p, q] of [
      [-dx, ax - box[0]],
      [dx, box[2] - ax],
      [-dy, ay - box[1]],
      [dy, box[3] - ay],
    ] as const) {
      if (p === 0) {
        if (q < 0) inside = false;
      } else {
        const t = q / p;
        if (p < 0) t0 = Math.max(t0, t);
        else t1 = Math.min(t1, t);
      }
    }
    if (!inside || t0 > t1) {
      current = undefined;
      continue;
    }
    const start: TerrainSemanticPoint = [ax + dx * t0, ay + dy * t0];
    const end: TerrainSemanticPoint = [ax + dx * t1, ay + dy * t1];
    if (current === undefined || t0 > 0) {
      current = [start];
      out.push(current);
    }
    current.push(end);
    if (t1 < 1) current = undefined;
  }
  return out.filter((piece) => piece.length >= 2);
}

function ringArea(ring: TerrainSemanticRing): number {
  let area = 0;
  for (let index = 0; index < ring.length; index++) {
    const a = ring[index] as TerrainSemanticPoint;
    const b = ring[(index + 1) % ring.length] as TerrainSemanticPoint;
    area += a[0] * b[1] - b[0] * a[1];
  }
  return Math.abs(area) / 2;
}

function referencePolygon(
  polygon: TerrainSemanticPolygon,
  box: Box,
): TerrainSemanticPolygon | undefined {
  const outer = clipTerrainSemanticRing(polygon.outer, box);
  if (outer.length < 3 || ringArea(outer) < 1e-9) return undefined;
  const holes = (polygon.holes ?? [])
    .map((hole) => clipTerrainSemanticRing(hole, box))
    .filter((hole) => hole.length >= 3 && ringArea(hole) >= 1e-9);
  return holes.length > 0 ? { outer, holes } : { outer };
}

function referenceOverzoom(
  tile: TerrainSemanticTile,
  depth: number,
  ox: number,
  oy: number,
  buffer: number,
): TerrainSemanticTile {
  const scale = 2 ** depth;
  const box: Box = [-buffer, -buffer, 1 + buffer, 1 + buffer];
  const rescale = (polygon: TerrainSemanticPolygon): TerrainSemanticPolygon => {
    const map = (ring: TerrainSemanticRing) => ring.map((p) => point(p, scale, ox, oy));
    return polygon.holes !== undefined
      ? { outer: map(polygon.outer), holes: polygon.holes.map(map) }
      : { outer: map(polygon.outer) };
  };
  const holds = (p: TerrainSemanticPoint) => p[0] >= 0 && p[0] < 1 && p[1] >= 0 && p[1] < 1;
  const areas = (polygons: readonly TerrainSemanticPolygon[]) =>
    polygons
      .map((polygon) => referencePolygon(rescale(polygon), box))
      .filter((polygon): polygon is TerrainSemanticPolygon => polygon !== undefined);
  const lines = (list: readonly TerrainSemanticLine[]) =>
    list.flatMap((line) =>
      referenceLine(
        line.map((p) => point(p, scale, ox, oy)),
        box,
      ),
    );
  return {
    format: tile.format,
    landcover: tile.landcover.flatMap((feature) => {
      const polygons = areas(feature.polygons);
      return polygons.length > 0 ? [{ ...feature, polygons }] : [];
    }),
    water: tile.water.flatMap((feature) => {
      const polygons = feature.polygons !== undefined ? areas(feature.polygons) : undefined;
      const waterLines = feature.lines !== undefined ? lines(feature.lines) : undefined;
      if ((polygons?.length ?? 0) === 0 && (waterLines?.length ?? 0) === 0) return [];
      const { polygons: _polygons, lines: _lines, ...rest } = feature;
      return [
        {
          ...rest,
          ...(polygons !== undefined && polygons.length > 0 ? { polygons } : {}),
          ...(waterLines !== undefined && waterLines.length > 0 ? { lines: waterLines } : {}),
        },
      ];
    }),
    transportation: tile.transportation.flatMap((feature) => {
      const clipped = lines(feature.lines);
      return clipped.length > 0 ? [{ ...feature, lines: clipped }] : [];
    }),
    buildings: tile.buildings.flatMap((feature) => {
      const polygons = feature.polygons.map(rescale);
      const first = polygons[0];
      if (first === undefined) return [];
      const [minU, minV, maxU, maxV] = polygonBounds(first);
      return holds([(minU + maxU) / 2, (minV + maxV) / 2]) ? [{ ...feature, polygons }] : [];
    }),
    pois: tile.pois?.flatMap((feature) => {
      const p = point(feature.point, scale, ox, oy);
      return holds(p) ? [{ ...feature, point: p }] : [];
    }),
  } as TerrainSemanticTile;
}

/** Deterministic pseudo-random numbers (mulberry32). */
function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A tile of wandering lines, rings of every size and small footprints, some on tile corners. */
function busyTile(seed: number): TerrainSemanticTile {
  const next = random(seed);
  // Snapped to 1/4096 half the time, as decoded vector tiles are: points land on edges exactly.
  const coordinate = () => {
    const value = next() * 1.2 - 0.1;
    return next() < 0.5 ? Math.round(value * 4096) / 4096 : value;
  };
  const line = (): TerrainSemanticLine => {
    const points: TerrainSemanticPoint[] = [[coordinate(), coordinate()]];
    const count = 2 + Math.floor(next() * 12);
    for (let i = 1; i < count; i++) {
      const last = points[points.length - 1] as TerrainSemanticPoint;
      // Now and then a segment along an axis, or of no length.
      const kind = next();
      const step = (next() - 0.5) * 0.3;
      points.push(
        kind < 0.1
          ? [last[0], last[1]]
          : kind < 0.25
            ? [last[0] + step, last[1]]
            : kind < 0.4
              ? [last[0], last[1] + step]
              : [last[0] + step, last[1] + (next() - 0.5) * 0.3],
      );
    }
    return points;
  };
  const ring = (cu: number, cv: number, radius: number): TerrainSemanticRing => {
    const count = 3 + Math.floor(next() * 8);
    return Array.from({ length: count }, (_, i): TerrainSemanticPoint => {
      const angle = (i / count) * Math.PI * 2;
      const r = radius * (0.6 + next() * 0.4);
      return [cu + Math.cos(angle) * r, cv + Math.sin(angle) * r];
    });
  };
  const polygon = (radius: number): TerrainSemanticPolygon => {
    const cu = coordinate();
    const cv = coordinate();
    const outer = ring(cu, cv, radius);
    return next() < 0.3 ? { outer, holes: [ring(cu, cv, radius * 0.3)] } : { outer };
  };
  const tile = createEmptyTerrainSemanticTile();
  for (let i = 0; i < 12; i++)
    tile.landcover.push({ class: 'park', polygons: [polygon(0.05 + next() * 0.5)] });
  for (let i = 0; i < 6; i++)
    tile.water.push(
      next() < 0.5
        ? { class: 'river', lines: [line(), line()], width: 8 }
        : { class: 'lake', polygons: [polygon(0.02 + next() * 0.3)] },
    );
  for (let i = 0; i < 40; i++)
    tile.transportation.push({ class: 'minor_road', lines: [line()], width: 6 });
  for (let i = 0; i < 60; i++) tile.buildings.push({ polygons: [polygon(0.01)], height: 9 });
  tile.pois = Array.from({ length: 20 }, () => ({
    class: 'cafe',
    point: [coordinate(), coordinate()] as TerrainSemanticPoint,
    name: 'A',
  }));
  return tile;
}

/** The same features; the same polygons number for number where the edge cuts none of them. */
function expectSameAreas(
  got: readonly { polygons?: TerrainSemanticPolygon[] }[],
  expected: readonly { polygons?: TerrainSemanticPolygon[] }[],
  box: Box,
): void {
  const net = (polygons: TerrainSemanticPolygon[] = []) =>
    polygons.reduce(
      (sum, { outer, holes = [] }) =>
        sum + ringArea(outer) - holes.reduce((inner, hole) => inner + ringArea(hole), 0),
      0,
    );
  const uncut = (polygons: TerrainSemanticPolygon[] = []) =>
    polygons.every(({ outer }) =>
      outer.every(([u, v]) => u > box[0] && u < box[2] && v > box[1] && v < box[3]),
    );
  expect(got).toHaveLength(expected.length);
  for (const [index, feature] of expected.entries()) {
    const mine = got[index] as { polygons?: TerrainSemanticPolygon[] };
    if (uncut(feature.polygons)) expect(mine).toEqual(feature);
    else {
      expect({ ...mine, polygons: 0 }).toEqual({ ...feature, polygons: 0 });
      expect(net(mine.polygons)).toBeCloseTo(net(feature.polygons), 4);
    }
  }
}

describe('semantic overzoom, against the first implementation', () => {
  it('clips a line to the same pieces', () => {
    const next = random(7);
    for (let n = 0; n < 400; n++) {
      const line = busyTile(n + 1).transportation[n % 40]?.lines[0] as TerrainSemanticLine;
      const low = next() * 0.5;
      const box: Box = [low, low * 0.5, low + 0.5, low * 0.5 + 0.5];
      expect(clipTerrainSemanticLine(line, box)).toEqual(referenceLine(line, box));
    }
  });

  it('gives every descendant the same tile, two levels down and with or without a margin', () => {
    const parent = { level: 13, x: 10, z: 20 };
    for (const seed of [1, 2, 3]) {
      const tile = busyTile(seed);
      for (const depth of [1, 2]) {
        const scale = 2 ** depth;
        for (const buffer of [0, 1 / 64]) {
          for (let ox = 0; ox < scale; ox++)
            for (let oy = 0; oy < scale; oy++) {
              const to = {
                level: parent.level + depth,
                x: parent.x * scale + ox,
                z: parent.z * scale + oy,
              };
              const got = overzoomTerrainSemanticTile(tile, parent, to, { buffer });
              const expected = referenceOverzoom(tile, depth, ox, oy, buffer);
              const box: Box = [-buffer, -buffer, 1 + buffer, 1 + buffer];
              expectSameAreas(got.landcover, expected.landcover, box);
              expectSameAreas(got.water, expected.water, box);
              expect(got.transportation).toEqual(expected.transportation);
              expect(got.buildings).toEqual(expected.buildings);
              expect(got.pois).toEqual(expected.pois);
            }
        }
      }
    }
  });

  it('gives each building to exactly one descendant', () => {
    const parent = { level: 13, x: 0, z: 0 };
    const tile = busyTile(9);
    // Footprints whose center the parent itself holds.
    const held = tile.buildings.filter((feature) => {
      const [minU, minV, maxU, maxV] = polygonBounds(feature.polygons[0] as TerrainSemanticPolygon);
      const u = (minU + maxU) / 2;
      const v = (minV + maxV) / 2;
      return u >= 0 && u < 1 && v >= 0 && v < 1;
    }).length;
    let kept = 0;
    for (let ox = 0; ox < 4; ox++)
      for (let oy = 0; oy < 4; oy++)
        kept += overzoomTerrainSemanticTile(tile, parent, { level: 15, x: ox, z: oy }).buildings
          .length;
    expect(kept).toBe(held);
  });
});
