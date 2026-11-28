/**
 * Residential back alleys among a tile's service roads, recognized from where they run. Map tiles
 * rarely say which service road is an alley: Protomaps keeps OpenStreetMap's `service` subtype
 * only on railways and carries no `surface`, so an alley, a driveway and a parking aisle all arrive
 * as an unnamed `minor_road` / `service` line. An alley runs mid-block: a street roughly parallel
 * on each side about a lot's depth away, among homes rather than shops, schools or parking lots,
 * and not one of a comb of aisles a few meters apart.
 *
 * Each stretch of a lane is judged from what lies near it, not the lane as a whole, because a tile
 * holds only its own piece of a lane that crosses its edge: the neighbor judging its piece from the
 * same surroundings reaches the same verdict where the two meet.
 */
import type { TerrainLinePath } from './line-path';
import { pointInPolygon, polygonBounds, ringArea, type TerrainSemanticBounds } from './polygon';
import type {
  TerrainSemanticPoint,
  TerrainSemanticPolygon,
  TerrainSemanticTile,
} from './semantic-types';
import type { SurfaceRoad } from './surface-network';

/** Meters of lane each judged station stands for. */
const STATION = 8;
/** Shorter service roads ending within the tile are driveways, stubs and the pieces of a lot. */
const MIN_LENGTH = 40;
/** Alley stretches shorter than this stay paved; paved gaps shorter than this between two
 * alley stretches become alley. */
const MIN_RUN = 24;
/** A street nearer than this is the one the lane leaves from, not one across a lot. */
const STREET_NEAR = 10;
/** Farthest a parallel street stands from an alley: a deep lot and the street's half-width. */
const STREET_FAR = 90;
/** Widest block an alley splits, street to street. */
const BLOCK_DEPTH = 170;
/** |cos| between two directions above which they run alongside (within about 37°). */
const PARALLEL = 0.8;
/** A parallel service lane nearer than this makes a comb of parking aisles. */
const COMB = 25;
/** Footprints up to this (m²) are homes and their garages. */
const HOME_AREA = 600;
/** Footprints over this (m²) beside the lane mean a shop, school or apartment lot. */
const LARGE_AREA = 800;
/** Footprints over this (m²) within a block of the lane mean a commercial or civic site. */
const HUGE_AREA = 1500;
/** Paved apron past a street's edge where an alley leaves it, meters. */
const APRON = 3;
/** Grid cell for the segment and building lookups, meters. */
const CELL = 64;

const HOME_LAND = /^residential$/;
const WORK_LAND =
  /^(commercial|retail|industrial|school|university|college|hospital|parking|religious|military|railway|construction|garages)$/;
/** Service subtypes that are never alleys. */
const NOT_ALLEY = /driveway|parking|drive.?through|emergency/;
/** An explicit hard surface keeps a lane paved wherever it runs. */
const PAVED = /asphalt|concrete|paved|paving|sett|cobble|brick|metal|wood/;

/** Distances along a road's path, from and to, of one alley stretch. */
export type SurfaceAlleyRun = readonly [from: number, to: number];

interface Segment {
  road: SurfaceRoad;
  ax: number;
  az: number;
  /** Unit direction. */
  ux: number;
  uz: number;
  length: number;
  /** Query stamp, so a segment in several cells is visited once per query. */
  seen: number;
}

interface Footprint {
  x: number;
  z: number;
  area: number;
}

interface Zone {
  polygon: TerrainSemanticPolygon;
  bounds: TerrainSemanticBounds;
}

class Grid<T> {
  private readonly cells = new Map<number, T[]>();
  add(minX: number, minZ: number, maxX: number, maxZ: number, item: T): void {
    for (let i = Math.floor(minX / CELL); i <= Math.floor(maxX / CELL); i++)
      for (let j = Math.floor(minZ / CELL); j <= Math.floor(maxZ / CELL); j++) {
        const key = i * 65_536 + j;
        const cell = this.cells.get(key);
        if (cell) cell.push(item);
        else this.cells.set(key, [item]);
      }
  }
  visit(x: number, z: number, radius: number, each: (item: T) => void): void {
    for (let i = Math.floor((x - radius) / CELL); i <= Math.floor((x + radius) / CELL); i++)
      for (let j = Math.floor((z - radius) / CELL); j <= Math.floor((z + radius) / CELL); j++)
        for (const item of this.cells.get(i * 65_536 + j) ?? []) each(item);
  }
}

function alleyCandidate(road: SurfaceRoad): boolean {
  const feature = road.feature;
  return (
    road.kind === 'service' &&
    !feature.bridge &&
    !feature.tunnel &&
    feature.name === undefined &&
    !NOT_ALLEY.test(feature.service ?? '') &&
    !PAVED.test(feature.surface ?? '') &&
    road.path.length >= 1
  );
}

/**
 * Where the service roads among `roads` are residential back alleys: for each road with any, its
 * alley stretches in order along its path. `tile` supplies the footprints and land use around
 * them; coordinates are tile-local meters, as the roads' paths. A side of a lane whose data ends
 * before a street could be found (near the edge of the tile's buffered geometry) counts as unknown
 * rather than open, so neighboring tiles agree on a lane that runs along their seam.
 */
export function findSurfaceAlleys(
  roads: readonly SurfaceRoad[],
  tile: TerrainSemanticTile,
  tileSize: number,
): Map<SurfaceRoad, SurfaceAlleyRun[]> {
  const alleys = new Map<SurfaceRoad, SurfaceAlleyRun[]>();
  const candidates = roads.filter(alleyCandidate);
  if (candidates.length === 0) return alleys;

  // Where the tile's data ends: buffered geometry reaches a little past the tile on each side.
  let minX = 0,
    minZ = 0,
    maxX = tileSize,
    maxZ = tileSize;
  const streets = new Grid<Segment>();
  const lanes = new Grid<Segment>();
  for (const road of roads) {
    for (const [x, z] of road.path.points) {
      minX = Math.min(minX, x);
      minZ = Math.min(minZ, z);
      maxX = Math.max(maxX, x);
      maxZ = Math.max(maxZ, z);
    }
    const grid = road.kind === 'street' ? streets : road.kind === 'service' ? lanes : undefined;
    if (!grid || road.feature.bridge) continue;
    const points = road.path.points;
    for (let i = 1; i < points.length; i++) {
      const [ax, az] = points[i - 1] as TerrainSemanticPoint,
        [bx, bz] = points[i] as TerrainSemanticPoint;
      const length = Math.hypot(bx - ax, bz - az);
      if (length < 0.5) continue;
      grid.add(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz), {
        road,
        ax,
        az,
        ux: (bx - ax) / length,
        uz: (bz - az) / length,
        length,
        seen: 0,
      });
    }
  }
  const footprints = new Grid<Footprint>();
  for (const building of tile.buildings)
    for (const polygon of building.polygons) {
      const outer = polygon.outer;
      if (outer.length < 3) continue;
      let x = 0,
        z = 0;
      for (const [u, v] of outer) {
        x += u;
        z += v;
      }
      x = (x / outer.length) * tileSize;
      z = (z / outer.length) * tileSize;
      footprints.add(x, z, x, z, { x, z, area: ringArea(outer) * tileSize * tileSize });
    }
  const zones = (pattern: RegExp): Zone[] =>
    tile.landcover
      .filter((feature) => pattern.test(feature.subclass ?? feature.class))
      .flatMap((feature) => feature.polygons)
      .map((polygon) => ({ polygon, bounds: polygonBounds(polygon) }));
  const homeLand = zones(HOME_LAND),
    workLand = zones(WORK_LAND);
  const within = (list: readonly Zone[], x: number, z: number): boolean => {
    const u = x / tileSize,
      v = z / tileSize;
    return list.some(
      ({ polygon, bounds }) =>
        u >= bounds[0] &&
        u <= bounds[2] &&
        v >= bounds[1] &&
        v <= bounds[3] &&
        pointInPolygon([u, v], polygon),
    );
  };
  /** Meters from (x, z) along (dx, dz) to the end of the tile's data. */
  const dataLeft = (x: number, z: number, dx: number, dz: number): number => {
    let d = Number.POSITIVE_INFINITY;
    if (dx > 1e-9) d = Math.min(d, (maxX - x) / dx);
    else if (dx < -1e-9) d = Math.min(d, (minX - x) / dx);
    if (dz > 1e-9) d = Math.min(d, (maxZ - z) / dz);
    else if (dz < -1e-9) d = Math.min(d, (minZ - z) / dz);
    return d;
  };
  let stamp = 0;
  const distanceTo = (x: number, z: number, s: Segment): number => {
    const along = Math.max(0, Math.min(s.length, (x - s.ax) * s.ux + (z - s.az) * s.uz));
    return Math.hypot(x - s.ax - s.ux * along, z - s.az - s.uz * along);
  };
  /**
   * How a lane's end meets the world: the half-width of a street it leaves from (its apron is
   * paved), `open` where it runs on past the tile's data or into another lane, which may carry
   * the alley on, or undefined at a dead end.
   */
  const endAt = (road: SurfaceRoad, [x, z]: TerrainSemanticPoint): number | 'open' | undefined => {
    if (x < minX + 1 || z < minZ + 1 || x > maxX - 1 || z > maxZ - 1) return 'open';
    let half: number | undefined;
    stamp++;
    // As far as the widest carriageway's edge (80 m) and a little more.
    streets.visit(x, z, 43, (s) => {
      if (s.seen === stamp) return;
      s.seen = stamp;
      if (distanceTo(x, z, s) < s.road.width / 2 + 3) half = Math.max(half ?? 0, s.road.width / 2);
    });
    if (half !== undefined) return half;
    let lane = false;
    stamp++;
    lanes.visit(x, z, 1, (s) => {
      if (lane || s.seen === stamp || s.road === road) return;
      s.seen = stamp;
      lane = distanceTo(x, z, s) < 1;
    });
    return lane ? 'open' : undefined;
  };

  for (const road of candidates) {
    const { points, distances, length } = road.path;
    const tagged = /alley/.test(road.feature.service ?? '');
    const start = endAt(road, points[0] as TerrainSemanticPoint),
      end = endAt(road, points.at(-1) as TerrainSemanticPoint);
    // A short lane with a dead end is a driveway; one from street to street, a short link. One
    // that runs on, past the data or between two other lanes, is judged by its stretches.
    const dead = start === undefined || end === undefined,
      link = typeof start === 'number' && typeof end === 'number';
    if (length < MIN_LENGTH && (dead || link)) continue;
    const count = Math.max(1, Math.round(length / STATION));
    const step = length / count;
    const good: boolean[] = [];
    let index = 1;
    for (let i = 0; i < count; i++) {
      const d = (i + 0.5) * step;
      while (index < points.length - 1 && (distances[index] ?? 0) < d) index++;
      const [ax, az] = points[index - 1] as TerrainSemanticPoint,
        [bx, bz] = points[index] as TerrainSemanticPoint;
      const span = Math.hypot(bx - ax, bz - az) || 1;
      const t = Math.max(0, Math.min(1, (d - (distances[index - 1] ?? 0)) / span));
      const x = ax + (bx - ax) * t,
        z = az + (bz - az) * t;
      const tx = (bx - ax) / span,
        tz = (bz - az) / span;
      const nx = -tz,
        nz = tx;
      good.push(false);

      if (within(workLand, x, z)) continue;
      let large = false,
        homePlus = false,
        homeMinus = false;
      footprints.visit(x, z, 60, (f) => {
        if (large) return;
        const rx = f.x - x,
          rz = f.z - z;
        const along = Math.abs(rx * tx + rz * tz),
          offset = rx * nx + rz * nz,
          off = Math.abs(offset);
        if (f.area > HUGE_AREA && along < 60 && off < 60) large = true;
        else if (along <= 20 && off <= 40) {
          if (f.area > LARGE_AREA && off < 30) large = true;
          else if (f.area <= HOME_AREA && off >= 3) {
            if (offset > 0) homePlus = true;
            else homeMinus = true;
          }
        }
      });
      if (large) continue;
      if (tagged) {
        good[i] = true;
        continue;
      }
      let comb = false;
      stamp++;
      lanes.visit(x, z, COMB, (s) => {
        if (comb || s.seen === stamp || s.road === road) return;
        s.seen = stamp;
        if (Math.abs(s.ux * tx + s.uz * tz) < PARALLEL) return;
        const gap = distanceTo(x, z, s);
        comb = gap > 3 && gap < COMB;
      });
      if (comb) continue;
      // The nearest parallel street each side: where the normal through the station (x, z) +
      // offset * n crosses it, a + u * s on the street's segment.
      let plus = Number.POSITIVE_INFINITY,
        minus = Number.POSITIVE_INFINITY;
      stamp++;
      streets.visit(x, z, STREET_FAR, (s) => {
        if (s.seen === stamp) return;
        s.seen = stamp;
        if (Math.abs(s.ux * tx + s.uz * tz) < PARALLEL) return;
        const den = s.ux * nz - s.uz * nx;
        if (Math.abs(den) < 1e-6) return;
        const rx = x - s.ax,
          rz = z - s.az;
        const u = (rx * nz - rz * nx) / den;
        if (u < -2 || u > s.length + 2) return;
        const offset = (s.uz * rx - s.ux * rz) / den;
        const gap = Math.abs(offset);
        if (gap < STREET_NEAR || gap > STREET_FAR) return;
        if (offset > 0) plus = Math.min(plus, gap);
        else minus = Math.min(minus, gap);
      });
      const foundPlus = plus < Number.POSITIVE_INFINITY,
        foundMinus = minus < Number.POSITIVE_INFINITY;
      // Between two streets, or past the street on one side between two rows of homes: where an
      // alley turns, or runs its last stretch past the side of a corner lot to a cross street.
      const midBlock =
        foundPlus && foundMinus
          ? plus + minus <= BLOCK_DEPTH
          : (foundPlus || foundMinus) &&
            ((homePlus && homeMinus) ||
              ((foundPlus || dataLeft(x, z, nx, nz) < STREET_FAR) &&
                (foundMinus || dataLeft(x, z, -nx, -nz) < STREET_FAR)));
      // Homes beside it or residential land around it. A lane among unmapped surroundings stays
      // paved: allowing one that runs street to street there made neighboring tiles disagree,
      // each seeing only its own end of the lane.
      if (midBlock && (homePlus || homeMinus || within(homeLand, x, z))) good[i] = true;
    }
    // The apron where the alley leaves a street is paved, to a little past the street's edge.
    const runs = alleyRuns(
      good,
      step,
      typeof start === 'number' ? start + APRON : 0,
      length - (typeof end === 'number' ? end + APRON : 0),
      start === 'open',
      end === 'open',
    );
    if (runs.length > 0) alleys.set(road, runs);
  }
  return alleys;
}

/**
 * Smooth station verdicts into alley stretches between `from` and `to`: fill short paved gaps,
 * drop short stretches unless they run on at an open end (`openStart`, `openEnd`): past the
 * tile's data, where the neighbor holds the rest, or into another lane.
 */
function alleyRuns(
  good: readonly boolean[],
  step: number,
  from: number,
  to: number,
  openStart: boolean,
  openEnd: boolean,
): SurfaceAlleyRun[] {
  const runs: [number, number][] = [];
  for (let i = 0; i < good.length; i++) {
    if (!good[i]) continue;
    const last = runs.at(-1);
    if (last && i * step - last[1] < MIN_RUN) last[1] = (i + 1) * step;
    else runs.push([i * step, (i + 1) * step]);
  }
  const end = good.length * step;
  return runs
    .filter(
      ([a, b]) =>
        Math.min(b, to) - Math.max(a, from) >= MIN_RUN ||
        (openStart && a <= 0) ||
        (openEnd && b >= end - 1e-6),
    )
    .map(([a, b]): SurfaceAlleyRun => [Math.max(a, from), Math.min(b, to, end)])
    .filter(([a, b]) => b - a > 1);
}

/** The part of `path` from distance `from` to `to` along it. */
export function sliceSurfacePath(path: TerrainLinePath, from: number, to: number): TerrainLinePath {
  const point = (d: number): TerrainSemanticPoint => {
    let i = 1;
    while (i < path.points.length - 1 && (path.distances[i] ?? 0) < d) i++;
    const a = path.points[i - 1] as TerrainSemanticPoint,
      b = path.points[i] as TerrainSemanticPoint;
    const da = path.distances[i - 1] ?? 0,
      span = (path.distances[i] ?? da) - da;
    const t = span > 0 ? Math.max(0, Math.min(1, (d - da) / span)) : 0;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  };
  const points: TerrainSemanticPoint[] = [point(from)];
  const distances = [0];
  for (let i = 0; i < path.points.length; i++) {
    const d = path.distances[i] ?? 0;
    if (d <= from + 1e-6 || d >= to - 1e-6) continue;
    points.push(path.points[i] as TerrainSemanticPoint);
    distances.push(d - from);
  }
  points.push(point(to));
  distances.push(to - from);
  return { points, distances, length: to - from };
}
