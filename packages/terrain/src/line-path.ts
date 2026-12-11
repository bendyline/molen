/**
 * Pure, three-free metric line paths: convert normalized tile lines to metres, join fragments,
 * and sample by arc length with mitred lateral offsets. Shared by the surface painter (client)
 * and kernel-side consumers such as transport graphs.
 *
 * A positive `offset` in {@link sampleTerrainLine} lies on the right-hand side of travel in the
 * +X east / +Z south frame (the offset normal is `[-dz, dx]`).
 */
import { hypot2 } from './hypot';
import type { TerrainSemanticLine, TerrainSemanticPoint } from './semantic-types';

export interface TerrainLinePath {
  points: TerrainSemanticPoint[];
  distances: number[];
  length: number;
  /**
   * Offset normals at the first and last vertex where the line continues into another one (a road
   * split into two features where its tags change, such as a bridge's ends): the miter a single
   * line would have there, so the two lines' bands meet on one seam instead of leaving a wedge on
   * the outside of the bend. Absent, an end is square. Set before the path is first sampled.
   */
  startJoin?: TerrainSemanticPoint;
  endJoin?: TerrainSemanticPoint;
}

/**
 * The offset normal `sampleTerrainLine` uses where a line arriving along `incoming` leaves along
 * `outgoing` (unit directions): the bisector, lengthened so offset edges stay parallel, with the
 * lengthening capped for sharp turns.
 */
export function terrainLineMiter(
  incoming: TerrainSemanticPoint,
  outgoing: TerrainSemanticPoint,
): TerrainSemanticPoint {
  const divisor = Math.max(0.5, 1 + incoming[0] * outgoing[0] + incoming[1] * outgoing[1]);
  return [(-incoming[1] - outgoing[1]) / divisor, (incoming[0] + outgoing[0]) / divisor];
}

export interface TerrainLineSample {
  x: number;
  z: number;
  dx: number;
  dz: number;
}

/** Convert normalized tile geometry once; collapse duplicate vertices. */
export function terrainLinePath(line: TerrainSemanticLine, tileSize: number): TerrainLinePath {
  const points: TerrainSemanticPoint[] = [];
  const distances: number[] = [];
  let length = 0;
  for (const point of line) {
    if (
      !Number.isFinite(point[0]) ||
      !Number.isFinite(point[1]) ||
      !Number.isFinite(tileSize) ||
      tileSize <= 0
    )
      throw new Error('Line coordinates and tile size must be finite; size positive');
    const p: TerrainSemanticPoint = [point[0] * tileSize, point[1] * tileSize];
    const previous = points.at(-1);
    const distance = previous ? hypot2(p[0] - previous[0], p[1] - previous[1]) : 0;
    if (previous && distance < 0.0001) continue;
    length += distance;
    points.push(p);
    distances.push(length);
  }
  return { points, distances, length };
}

/** Join degree-two fragments; `directed` preserves one-way travel instead of reversing neighbors. */
export function joinTerrainLines(
  lines: readonly TerrainSemanticLine[],
  directed = false,
): TerrainSemanticLine[] {
  const ends = new Map<string, number[]>();
  const key = (p: TerrainSemanticPoint): string =>
    `${Math.round(p[0] * 1e7)}/${Math.round(p[1] * 1e7)}`;
  lines.forEach((line, i) => {
    if (line.length < 2) return;
    for (const p of [line[0], line.at(-1)] as TerrainSemanticPoint[]) {
      const k = key(p),
        list = ends.get(k) ?? [];
      list.push(i);
      ends.set(k, list);
    }
  });
  const used = new Set<number>();
  const result: TerrainSemanticLine[] = [];
  lines.forEach((line, i) => {
    if (used.has(i) || line.length < 2) return;
    used.add(i);
    const points = [...line];
    for (const front of [false, true]) {
      for (;;) {
        const p = (front ? points[0] : points.at(-1)) as TerrainSemanticPoint;
        const adjacent = ends.get(key(p));
        if (adjacent?.length !== 2) break;
        const next = adjacent.find((j) => !used.has(j));
        if (next === undefined) break;
        const other = [...(lines[next] as TerrainSemanticLine)];
        if (directed && key((front ? other.at(-1) : other[0]) as TerrainSemanticPoint) !== key(p))
          break;
        used.add(next);
        if ((key(other[0] as TerrainSemanticPoint) === key(p)) === front) other.reverse();
        if (front) points.unshift(...other.slice(0, -1));
        else points.push(...other.slice(1));
      }
    }
    result.push(points);
  });
  return result;
}

const pathJoins = new WeakMap<TerrainLinePath, TerrainSemanticPoint[]>();
function lineJoins(path: TerrainLinePath): TerrainSemanticPoint[] {
  const cached = pathJoins.get(path);
  if (cached) return cached;
  const points = path.points;
  const last = points.length - 1;
  const closed =
    last > 1 &&
    hypot2(
      (points[0]?.[0] ?? 0) - (points[last]?.[0] ?? 0),
      (points[0]?.[1] ?? 0) - (points[last]?.[1] ?? 0),
    ) < 0.0001;
  const joins = points.map((p, i): TerrainSemanticPoint => {
    if (!closed && i === 0 && path.startJoin) return path.startJoin;
    if (!closed && i === last && path.endJoin) return path.endJoin;
    const previous = points[i - 1] ?? (closed ? points[last - 1] : undefined);
    const next = points[i + 1] ?? (closed ? points[1] : undefined);
    const direction = (a: TerrainSemanticPoint, b: TerrainSemanticPoint): TerrainSemanticPoint => {
      const length = hypot2(b[0] - a[0], b[1] - a[1]) || 1;
      return [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
    };
    const incoming = previous ? direction(previous, p) : direction(p, next ?? p);
    const outgoing = next ? direction(p, next) : incoming;
    return terrainLineMiter(incoming, outgoing);
  });
  pathJoins.set(path, joins);
  return joins;
}

/** The last sample `sampleInto` took: x, z, dx, dz (no object, no boxed numbers). */
const sampled = new Float64Array(4);

/** `sampleTerrainLine`'s arithmetic, into `sampled`. */
function sampleInto(path: TerrainLinePath, distance: number, offset: number): void {
  let low = 0;
  let high = path.distances.length - 1;
  while (low + 1 < high) {
    const middle = (low + high) >>> 1;
    if ((path.distances[middle] ?? 0) <= distance) low = middle;
    else high = middle;
  }
  const a = path.points[low] ?? [0, 0];
  const b = path.points[low + 1] ?? a;
  const length = hypot2(b[0] - a[0], b[1] - a[1]) || 1;
  const dx = (b[0] - a[0]) / length;
  const dz = (b[1] - a[1]) / length;
  const t = Math.max(0, Math.min(1, (distance - (path.distances[low] ?? 0)) / length));
  const joins = lineJoins(path);
  const start = joins[low] ?? [-dz, dx];
  const finish = joins[low + 1] ?? start;
  const nx = start[0] + (finish[0] - start[0]) * t;
  const nz = start[1] + (finish[1] - start[1]) * t;
  sampled[0] = a[0] + (b[0] - a[0]) * t + nx * offset;
  sampled[1] = a[1] + (b[1] - a[1]) * t + nz * offset;
  sampled[2] = dx;
  sampled[3] = dz;
}

/** Sample a path by arc length; offset edges interpolate shared, bounded miter joins.
 * Closed paths use the same join at both ends, avoiding a wedge at the closure. */
export function sampleTerrainLine(
  path: TerrainLinePath,
  distance: number,
  offset = 0,
): TerrainLineSample {
  sampleInto(path, distance, offset);
  return {
    x: sampled[0] as number,
    z: sampled[1] as number,
    dx: sampled[2] as number,
    dz: sampled[3] as number,
  };
}

/**
 * `sampleTerrainLine`'s point alone, as `[x, z]`: for a band's corners, which made a sample
 * object only to copy its point out (four for every quad of every band).
 */
export function sampleTerrainLinePoint(
  path: TerrainLinePath,
  distance: number,
  offset = 0,
): TerrainSemanticPoint {
  sampleInto(path, distance, offset);
  return [sampled[0] as number, sampled[1] as number];
}

/** Index of the segment `[i, i + 1]` containing `distance` (clamped to the path). */
export function lineSegmentIndex(path: TerrainLinePath, distance: number): number {
  let low = 0;
  let high = path.distances.length - 1;
  while (low + 1 < high) {
    const middle = (low + high) >>> 1;
    if ((path.distances[middle] ?? 0) <= distance) low = middle;
    else high = middle;
  }
  return low;
}

/** Axis-aligned bounds `[minX, minZ, maxX, maxZ]` of a path's vertices. */
export function pathBounds(path: TerrainLinePath): [number, number, number, number] {
  let minX = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxZ = -Infinity;
  for (const [x, z] of path.points) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return [minX, minZ, maxX, maxZ];
}
