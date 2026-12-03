/**
 * Three-free road earthworks: the ground a road is built on, as a heightfield transform.
 *
 * A digital elevation model is sampled every ten meters or so and knows nothing of roads, so a
 * street draped on it tilts with every hillside it runs along and rides over every bump in the
 * samples. Real roads are graded: level from curb to curb, on a profile that changes slowly, the
 * ground beside them cut or filled to meet them. This grades a tile's heightfield the same way,
 * so the terrain mesh, everything draped on it and everything that drives on it agree.
 */
import { Heightfield } from './heightfield';
import { pointInPolygon, polygonBounds } from './polygon';
import {
  type TerrainPyramidDescriptor,
  type TerrainPyramidTileAddress,
  terrainPyramidTileCount,
  terrainPyramidTileOrigin,
  terrainPyramidTileSize,
} from './pyramid-types';
import type {
  TerrainSemanticLine,
  TerrainSemanticPoint,
  TerrainSemanticPolygon,
  TerrainTransportationFeature,
} from './semantic-types';
import { isAeroway, transportKind, transportWidth } from './transport-features';

/** Meters either way along a road over which its profile is averaged. */
export const ROAD_PROFILE_WINDOW = 30;
/** Meters between the stations a graded line is read at. */
const STATION = 5;
/**
 * Finest rendered grid (meters between vertices) on which roads either side of a wall each keep
 * their own vertices (see `WALL_HEIGHT`). On a coarser grid one cell spans a street and the road
 * beside it whatever the vertex is given, and sharing it measured smoother over Seattle than
 * handing it to either road.
 */
const WALL_SPACING = 8;
/**
 * Meters between two roads' profiles past which a vertex they both reach is not shared between
 * them: it takes the profile of the road whose centerline is nearer, and the roads with profiles
 * within this of that one. A rail line at the foot of a bluff and the street a few meters away on
 * top of it otherwise pulled each other's edge vertices halfway, and both rode over the result.
 */
const WALL_HEIGHT = 3;
/** Numbers to a road's claim on a vertex (see `beginRoadEarthworks`). */
const CLAIM = 6;
/**
 * Meters between the graded edges of a divided road's two carriageways within which they are
 * leveled with each other, and past which each keeps a profile of its own (in between, less and
 * less of the other's). Each carriageway's profile is read along its own centerline, so on a
 * hillside the uphill one stood meters above the other, a lane's width away: closer than the
 * ground's grid can step, so both were drawn tilted across the slope between them. Two benches
 * need some two cells of ground between them to stand apart, and a cell is 13-16 m on a city tile.
 */
const CARRIAGEWAY_GAP = 12;
const CARRIAGEWAY_GAP_END = 30;
/** Meters past the other carriageway's end over which a carriageway returns to its own profile. */
const CARRIAGEWAY_RUNOUT = 15;
/**
 * Greatest meters a carriageway moves toward the other. Carriageways farther apart in height than
 * twice this are taken to be built apart (a split-level motorway), and keep what is left.
 */
const CARRIAGEWAY_SHIFT = 4;
/** Meters between the centerlines of ways that are one carriageway, mapped in pieces. */
const CARRIAGEWAY_SAME = 3;
/**
 * Meters past a carriageway's graded edge within which another way's profile moves with it
 * (see `roadCarriageways`): all of what the carriageway moved at its edge, none of it here.
 */
const CARRIAGEWAY_SPREAD = 30;
/**
 * Meters from a point of a way within which divided roads can move its profile, for whoever
 * reads the ground or gathers the ways: a carriageway within `CARRIAGEWAY_SPREAD` of the point,
 * and the other carriageway beside that one. A profile reads `ROAD_PROFILE_WINDOW` either way
 * from there.
 */
export const ROAD_CARRIAGEWAY_REACH = 120;

/** A way to grade, in world meters: stations along its centerline and the bench it wants. */
export interface RoadEarthworkLine {
  /** World X/Z of each station: x0, z0, x1, z1, and so on, a few meters apart. */
  points: Float64Array;
  /** Half the width leveled: the carriageway with its shoulders or sidewalks. */
  halfWidth: number;
  /** `[minX, minZ, maxX, maxZ]` of the stations. */
  bounds: [number, number, number, number];
  /**
   * Profile height at each station, read on first use and kept (NaN until then): the lines of
   * one tile are graded into that tile and each of its neighbors.
   */
  heights: Float32Array;
  /**
   * Meters each station is cut below its profile, where the way runs down a cutting to a tunnel
   * portal (see tunnel-portals.ts); absent where none of it is.
   */
  depths?: Float32Array;
  /**
   * The divided road this way is a carriageway of (`roadCarriagewayKey`), absent for any other
   * way: carriageways of one road are leveled with each other (`roadCarriageways`).
   */
  carriageway?: string;
}

/**
 * Grading one tile's ground for its roads, as a source that can do it off the main thread is
 * asked to (`TerrainPyramidHeightSource.gradeEarthworks`): everything `gradeRoadEarthworks`
 * needs but the reference ground, which is read from `referenceLevel` wherever the work is done.
 */
export interface RoadEarthworksRequest {
  address: TerrainPyramidTileAddress;
  /** The tile's ground as it was loaded. */
  heightfield: Heightfield;
  /** Vertices along a side of the rendered ground grid (see `RoadEarthworkOptions`). */
  surfaceResolution: number;
  maxSpacing: number;
  /** The ways that reach the tile (`roadEarthworkLineReaches`), its own and its neighbors'. */
  lines: readonly Pick<
    RoadEarthworkLine,
    'points' | 'halfWidth' | 'bounds' | 'depths' | 'carriageway'
  >[];
  /** The tile's mapped water, tile-normalized: left as it is, except under a road. */
  water: readonly TerrainSemanticPolygon[];
  /** The elevation level the reference ground is read at, and how far past the tile, meters. */
  referenceLevel: number;
  reach: number;
}

export interface RoadEarthworkOptions {
  /**
   * Vertices along a side of the rendered ground grid, which roads are draped on (the stream's
   * `surfaceResolution`). The bench reaches a grid cell past the road's edge, since a draped
   * road is only as level as the vertices of the cells it touches. Default: the field's columns.
   */
  surfaceResolution?: number;
  /**
   * Coarsest rendered grid (meters between vertices) still graded. A coarser grid cannot hold a
   * bench narrower than a city block, and is seen from too far to tell. Default 28.
   */
  maxSpacing?: number;
  /** Where the map has water: left as it is, except under a road's own footprint. */
  water?: (x: number, z: number) => boolean;
  /**
   * Greatest cut or fill beside a way, meters (default 40): as deep as a level cross-section
   * asks. A road along a slope steeper than one in two needs more than a dozen meters at the
   * edge of its bench, and held to less it was drawn tilted across the slope instead.
   */
  maxBenchChange?: number;
  /**
   * Greatest cut or fill past the end of a way, where nothing runs beside the ground moved,
   * meters (default 12): the hill a road ends at (over a tunnel's portal, under a bridge's
   * abutment) is not dug out to the road's level.
   */
  maxChange?: number;
  /** The divided roads among the ways to be added (`roadCarriageways`), leveled together. */
  carriageways?: RoadCarriageways;
}

/**
 * Height of a road's graded profile at a point on its centerline: the reference ground averaged
 * along the road's own direction (`dx`, `dz`, a unit vector), weighted toward the point. It
 * depends on nothing but the point, the direction and the reference ground, so every tile and
 * every level of detail that grades the same road agrees, wherever the road was cut by a tile.
 */
export function roadProfileHeight(
  reference: (x: number, z: number) => number,
  x: number,
  z: number,
  dx: number,
  dz: number,
  window: number = ROAD_PROFILE_WINDOW,
): number {
  const step = window / 4;
  let total = 5 * reference(x, z);
  for (let k = 1; k <= 4; k++) {
    const reach = k * step;
    total +=
      (5 - k) *
      (reference(x + dx * reach, z + dz * reach) + reference(x - dx * reach, z - dz * reach));
  }
  return total / 25;
}

/** Whether a way is one the ground is graded for: roads and railways on the ground. */
export function isRoadEarthworkGraded(feature: TerrainTransportationFeature): boolean {
  if (feature.bridge || feature.tunnel || isAeroway(feature)) return false;
  if (feature.class === 'ferry' || feature.subclass === 'ferry') return false;
  // Footpaths take the ground as they find it: steps and trails climb where streets cannot.
  return transportKind(feature) !== 'path';
}

/**
 * The divided road a way is one carriageway of, or undefined for any other way: a one-way road
 * that is no ramp and has a name or a route number, which the other carriageway shares with it.
 * Unnamed one-way ways (aisles, ramps, service loops) are not told apart, so they pair with none.
 */
export function roadCarriagewayKey(feature: TerrainTransportationFeature): string | undefined {
  if (feature.oneway !== true || feature.link === true) return undefined;
  if (!feature.name && !feature.ref) return undefined;
  const kind = transportKind(feature);
  if (kind === 'path' || kind === 'rail') return undefined;
  return `${feature.class}/${feature.subclass ?? ''}/${feature.name ?? ''}/${feature.ref ?? ''}`;
}

/** Half the width graded for a way: its carriageway and what lines it. */
export function roadGradedHalfWidth(feature: TerrainTransportationFeature): number {
  const kind = transportKind(feature);
  const half = transportWidth(feature, kind) / 2;
  // A street's curbs and sidewalks, a freeway's shoulders, a track's ballast.
  return half + (kind === 'service' ? 0.6 : kind === 'rail' ? 1.2 : 2.6);
}

/**
 * The ways of one tile to grade, as world-space lines. `clip` (tile-normalized, default the tile
 * itself) drops the tile's buffer, so lines gathered from neighboring tiles do not overlap: the
 * same world geometry then reaches every tile that grades it, whichever tile it came from.
 */
export function roadEarthworkLines(
  features: readonly TerrainTransportationFeature[],
  origin: readonly [number, number],
  tileSize: number,
  clip: readonly [number, number, number, number] = [0, 0, 1, 1],
): RoadEarthworkLine[] {
  const lines: RoadEarthworkLine[] = [];
  for (const feature of features) {
    if (!isRoadEarthworkGraded(feature)) continue;
    const halfWidth = roadGradedHalfWidth(feature);
    const carriageway = roadCarriagewayKey(feature);
    for (const line of feature.lines)
      for (const piece of clipRoadLine(line, clip)) {
        const stations: number[] = [];
        const bounds: [number, number, number, number] = [
          Number.POSITIVE_INFINITY,
          Number.POSITIVE_INFINITY,
          Number.NEGATIVE_INFINITY,
          Number.NEGATIVE_INFINITY,
        ];
        const add = (x: number, z: number): void => {
          stations.push(x, z);
          bounds[0] = Math.min(bounds[0], x);
          bounds[1] = Math.min(bounds[1], z);
          bounds[2] = Math.max(bounds[2], x);
          bounds[3] = Math.max(bounds[3], z);
        };
        for (let i = 0; i + 1 < piece.length; i++) {
          const a = piece[i] as TerrainSemanticPoint,
            b = piece[i + 1] as TerrainSemanticPoint;
          const ax = origin[0] + a[0] * tileSize,
            az = origin[1] + a[1] * tileSize,
            bx = origin[0] + b[0] * tileSize,
            bz = origin[1] + b[1] * tileSize;
          const length = Math.hypot(bx - ax, bz - az);
          if (length < 1e-4) continue;
          const steps = Math.max(1, Math.ceil(length / STATION));
          for (let j = stations.length === 0 ? 0 : 1; j <= steps; j++)
            add(ax + ((bx - ax) * j) / steps, az + ((bz - az) * j) / steps);
        }
        if (stations.length < 4) continue;
        lines.push({
          points: Float64Array.from(stations),
          halfWidth,
          bounds,
          heights: new Float32Array(stations.length / 2).fill(Number.NaN),
          ...(carriageway !== undefined ? { carriageway } : {}),
        });
      }
  }
  return lines;
}

/**
 * The graded profiles of the ways around divided roads: each carriageway leveled with the other
 * one of its road, and whatever joins, crosses or runs right beside them moved as they were.
 */
export interface RoadCarriageways {
  /**
   * The profile a way is graded to at a point of its centerline, where it runs along `dx`, `dz`
   * (a unit vector, either way): `roadProfileHeight` there, moved toward the other carriageway's
   * where the way is a carriageway of `road` (a `roadCarriagewayKey`, graded `halfWidth` either
   * side) with one beside it, and moved with any other divided road's carriageway it lies near.
   * Like `roadProfileHeight`, a function of the place, the ways near it and the reference ground
   * alone, so every tile that grades the way reads the same.
   */
  profile(
    reference: (x: number, z: number) => number,
    road: string | undefined,
    halfWidth: number,
    x: number,
    z: number,
    dx: number,
    dz: number,
  ): number;
}

/** 0 up to 0, 1 from 1, eased between. */
function ease(t: number): number {
  return t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
}

/** One carriageway of the divided roads among a pass's lines. */
interface Carriageway {
  points: Float64Array;
  halfWidth: number;
  road: string;
  /** Whether a carriageway of the same road runs beside each station (found once, by geometry). */
  beside: Uint8Array;
  /** Meters each station moves toward the other carriageway, read on first use (NaN until then). */
  shifts: Float32Array;
}

/** Meters across a cell of the grids carriageways' stretches are found in. */
const CARRIAGEWAY_CELL = 64;

/**
 * The divided roads among `lines` (those with a `carriageway`), or undefined when none of them
 * has two carriageways side by side.
 *
 * Where two carriageways of one road run side by side, each takes the mean of its own profile and
 * the other's across from it: one bench for the road, as it is built. The other carriageway is
 * any way of the same road running the same line or the opposite one a few meters to the side,
 * so a road mapped as one way out and back (joined end to end where it stops being divided), its
 * pieces from neighboring tiles and a third carriageway between two are all found alike. The
 * pull fades as the carriageways part (`CARRIAGEWAY_GAP`), past the other's end
 * (`CARRIAGEWAY_RUNOUT`) and where the two turn across each other, so a profile has no step in
 * it, and it moves a carriageway no more than `CARRIAGEWAY_SHIFT`.
 *
 * A way that meets a carriageway meets it where it now is: every other way's profile moves by
 * what the carriageways near it moved (`CARRIAGEWAY_SPREAD`), weighted by nearness, so a street
 * that joins one arrives at its height, one that crosses both crosses a level road, and a way of
 * another divided road does the same on top of its own leveling. Left where they were, each
 * junction along the road stood as a hump of the difference.
 */
export function roadCarriageways(
  lines: readonly Pick<RoadEarthworkLine, 'points' | 'halfWidth' | 'bounds' | 'carriageway'>[],
): RoadCarriageways | undefined {
  const ways: Carriageway[] = [];
  /** Each road's stretches (way, then station) by the cell their middle lies in. */
  const roads = new Map<string, Map<number, number[]>>();
  let widest = 0;
  const cellKey = (cx: number, cz: number): number => (cx + 0x100000) * 0x200000 + cz + 0x100000;
  const cellOf = (value: number): number => Math.floor(value / CARRIAGEWAY_CELL);
  const file = (cells: Map<number, number[]>, way: number, points: Float64Array, i: number) => {
    const key = cellKey(
      cellOf(((points[i * 2] as number) + (points[i * 2 + 2] as number)) / 2),
      cellOf(((points[i * 2 + 1] as number) + (points[i * 2 + 3] as number)) / 2),
    );
    const known = cells.get(key);
    if (known) known.push(way, i);
    else cells.set(key, [way, i]);
  };
  for (const line of lines) {
    if (line.carriageway === undefined || line.points.length < 4) continue;
    const stations = line.points.length >> 1;
    let cells = roads.get(line.carriageway);
    if (!cells) {
      cells = new Map();
      roads.set(line.carriageway, cells);
    }
    for (let i = 0; i + 1 < stations; i++) file(cells, ways.length, line.points, i);
    ways.push({
      points: line.points,
      halfWidth: line.halfWidth,
      road: line.carriageway,
      beside: new Uint8Array(stations),
      shifts: new Float32Array(stations).fill(Number.NaN),
    });
    widest = Math.max(widest, line.halfWidth);
  }
  if (ways.length === 0) return undefined;
  /**
   * How far a carriageway of `road` moves toward the other at a point of its centerline, given
   * its own profile there by `own` (asked for only when there is another carriageway): 0 with
   * none beside it. Without `reference`, only whether there is one (1) or not (0).
   */
  const toward = (
    reference: ((x: number, z: number) => number) | undefined,
    road: string,
    halfWidth: number,
    x: number,
    z: number,
    dx: number,
    dz: number,
    own: () => number,
  ): number => {
    const cells = roads.get(road);
    if (!cells) return 0;
    const reach = halfWidth + widest + CARRIAGEWAY_GAP_END + STATION;
    let strongest = 0,
      total = 0,
      weighted = 0;
    for (let cz = cellOf(z - reach); cz <= cellOf(z + reach); cz++)
      for (let cx = cellOf(x - reach); cx <= cellOf(x + reach); cx++) {
        const stretches = cells.get(cellKey(cx, cz));
        if (!stretches) continue;
        for (let s = 0; s < stretches.length; s += 2) {
          const other = ways[stretches[s] as number] as Carriageway;
          const i = (stretches[s + 1] as number) * 2;
          const { points } = other;
          const ax = points[i] as number,
            az = points[i + 1] as number;
          const sx = (points[i + 2] as number) - ax,
            sz = (points[i + 3] as number) - az;
          const span = Math.hypot(sx, sz);
          if (span < 1e-6) continue;
          const ux = sx / span,
            uz = sz / span;
          const along = (x - ax) * ux + (z - az) * uz;
          const over = along < 0 ? -along : along > span ? along - span : 0;
          if (over >= CARRIAGEWAY_RUNOUT) continue;
          // Beside it, not on it: the same carriageway carries on in a line of its own.
          const across = Math.abs((x - ax) * uz - (z - az) * ux);
          if (across < CARRIAGEWAY_SAME) continue;
          const facing = Math.abs(ux * dx + uz * dz);
          if (facing <= 0.7) continue;
          const reached = Math.max(0, Math.min(span, along));
          const qx = ax + ux * reached,
            qz = az + uz * reached;
          const gap = Math.hypot(qx - x, qz - z) - halfWidth - other.halfWidth;
          if (gap >= CARRIAGEWAY_GAP_END) continue;
          const weight =
            (1 - ease((gap - CARRIAGEWAY_GAP) / (CARRIAGEWAY_GAP_END - CARRIAGEWAY_GAP))) *
            (1 - ease(over / CARRIAGEWAY_RUNOUT)) *
            ease((facing - 0.7) / 0.2);
          if (weight <= 0) continue;
          if (!reference) return 1;
          weighted += weight * roadProfileHeight(reference, qx, qz, ux, uz);
          total += weight;
          if (weight > strongest) strongest = weight;
        }
      }
    if (total === 0) return 0;
    const half = (weighted / total - own()) / 2;
    return strongest * Math.max(-CARRIAGEWAY_SHIFT, Math.min(CARRIAGEWAY_SHIFT, half));
  };
  /** The direction a carriageway runs at a station: the chord through the stations either side. */
  const heading = (way: Carriageway, i: number): [number, number] => {
    const { points } = way;
    const before = Math.max(0, i - 1),
      after = Math.min((points.length >> 1) - 1, i + 1);
    const dx = (points[after * 2] as number) - (points[before * 2] as number),
      dz = (points[after * 2 + 1] as number) - (points[before * 2 + 1] as number);
    const length = Math.hypot(dx, dz) || 1;
    return [dx / length, dz / length];
  };
  // The stretches with another carriageway beside them: what moves, and so moves what is near.
  const moved = new Map<number, number[]>();
  for (let w = 0; w < ways.length; w++) {
    const way = ways[w] as Carriageway;
    const { points, beside } = way;
    const stations = points.length >> 1;
    for (let i = 0; i < stations; i++) {
      const [dx, dz] = heading(way, i);
      beside[i] = toward(
        undefined,
        way.road,
        way.halfWidth,
        points[i * 2] as number,
        points[i * 2 + 1] as number,
        dx,
        dz,
        () => 0,
      );
    }
    for (let i = 0; i + 1 < stations; i++)
      if (beside[i] || beside[i + 1]) file(moved, w, points, i);
  }
  if (moved.size === 0) return undefined;
  /** How far a carriageway's station moves toward the other one (see `toward`). */
  const shiftAt = (
    reference: (x: number, z: number) => number,
    way: Carriageway,
    i: number,
  ): number => {
    let shift = way.shifts[i] as number;
    if (Number.isNaN(shift)) {
      shift = 0;
      if (way.beside[i]) {
        const x = way.points[i * 2] as number,
          z = way.points[i * 2 + 1] as number;
        const [dx, dz] = heading(way, i);
        shift = toward(reference, way.road, way.halfWidth, x, z, dx, dz, () =>
          roadProfileHeight(reference, x, z, dx, dz),
        );
      }
      way.shifts[i] = shift;
    }
    return shift;
  };
  /** How far the carriageways near a point moved, but for those of `road` itself. */
  const carried = (
    reference: (x: number, z: number) => number,
    road: string | undefined,
    x: number,
    z: number,
  ): number => {
    const reach = widest + CARRIAGEWAY_SPREAD + STATION;
    let total = 0,
      weighted = 0,
      nearest = Number.POSITIVE_INFINITY;
    for (let cz = cellOf(z - reach); cz <= cellOf(z + reach); cz++)
      for (let cx = cellOf(x - reach); cx <= cellOf(x + reach); cx++) {
        const stretches = moved.get(cellKey(cx, cz));
        if (!stretches) continue;
        for (let s = 0; s < stretches.length; s += 2) {
          const way = ways[stretches[s] as number] as Carriageway;
          if (way.road === road) continue;
          const station = stretches[s + 1] as number;
          const { points } = way;
          const ax = points[station * 2] as number,
            az = points[station * 2 + 1] as number;
          const sx = (points[station * 2 + 2] as number) - ax,
            sz = (points[station * 2 + 3] as number) - az;
          const span2 = sx * sx + sz * sz;
          if (span2 < 1e-12) continue;
          const t = Math.max(0, Math.min(1, ((x - ax) * sx + (z - az) * sz) / span2));
          const away = Math.hypot(x - ax - sx * t, z - az - sz * t);
          const beyond = away - way.halfWidth;
          if (beyond >= CARRIAGEWAY_SPREAD) continue;
          const from = shiftAt(reference, way, station),
            to = shiftAt(reference, way, station + 1);
          // By nearness: between two carriageways, what one moved passes into what the other did.
          const weight = 1 / (away * away + 1);
          weighted += weight * (from + (to - from) * t);
          total += weight;
          if (beyond < nearest) nearest = beyond;
        }
      }
    if (total === 0) return 0;
    return (weighted / total) * (1 - ease(nearest / CARRIAGEWAY_SPREAD));
  };
  return {
    profile(reference, road, halfWidth, x, z, dx, dz) {
      const own = roadProfileHeight(reference, x, z, dx, dz);
      return (
        own +
        (road !== undefined
          ? toward(reference, road, halfWidth, x, z, dx, dz, () => own)
          : 0) +
        carried(reference, road, x, z)
      );
    },
  };
}

/**
 * The parts of a line inside a box, or with `outside` the parts beyond it (Liang-Barsky per
 * segment, rejoined where they continue). Splitting lines by the same box from either side
 * leaves no overlap: what one tile keeps, its neighbor drops.
 */
export function clipRoadLine(
  line: TerrainSemanticLine,
  box: readonly [number, number, number, number],
  outside = false,
): TerrainSemanticLine[] {
  const pieces: TerrainSemanticLine[] = [];
  let current: TerrainSemanticLine | undefined;
  const keep = (a: TerrainSemanticPoint, b: TerrainSemanticPoint, from: number, to: number) => {
    if (to - from <= 1e-12) return;
    const at = (t: number): TerrainSemanticPoint =>
      t === 0 ? a : t === 1 ? b : [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    if (!current || from > 0) {
      current = [at(from)];
      pieces.push(current);
    }
    current.push(at(to));
    if (to < 1) current = undefined;
  };
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i] as TerrainSemanticPoint,
      b = line[i + 1] as TerrainSemanticPoint;
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    let t0 = 0,
      t1 = 1,
      inside = true;
    for (const [p, q] of [
      [-dx, a[0] - box[0]],
      [dx, box[2] - a[0]],
      [-dz, a[1] - box[1]],
      [dz, box[3] - a[1]],
    ] as const) {
      if (p === 0) {
        if (q < 0) inside = false;
      } else if (p < 0) t0 = Math.max(t0, q / p);
      else t1 = Math.min(t1, q / p);
    }
    if (!inside || t0 > t1) {
      if (outside) keep(a, b, 0, 1);
      else current = undefined;
      continue;
    }
    if (!outside) {
      keep(a, b, t0, t1);
      continue;
    }
    // Beyond the box: up to where the segment enters it, and on from where it leaves.
    keep(a, b, 0, t0);
    current = undefined;
    keep(a, b, t1, 1);
  }
  return pieces;
}

/**
 * Grade a tile's ground for the roads on it. Each road's cross-section is leveled at the height
 * of its profile (`roadProfileHeight` of `reference`, read along its centerline), out to a grid
 * cell past its edge; beyond that the ground blends back to what it was. Where roads are close
 * the nearest one decides, so two streets at different heights each keep their own bench and the
 * block between them takes up the difference, as a graded city block does. On a fine enough grid
 * a vertex between roads at very different heights is not shared at all: the road whose
 * centerline is nearer keeps it, and the cell beyond it stands in for the retaining wall.
 *
 * `reference` is the natural ground as a function of world X/Z alone (the same elevation level
 * for every tile, reaching past this tile's edges), so adjacent tiles grade their shared edge
 * alike; lines keep the profile read from it. Returns the field itself when nothing changes.
 */
export function gradeRoadEarthworks(
  heightfield: Heightfield,
  lines: readonly RoadEarthworkLine[],
  reference: (x: number, z: number) => number,
  options: RoadEarthworkOptions = {},
): Heightfield {
  const carriageways = options.carriageways ?? roadCarriageways(lines);
  const pass = beginRoadEarthworks(heightfield, reference, {
    ...options,
    ...(carriageways ? { carriageways } : {}),
  });
  if (!pass) return heightfield;
  for (const line of lines) pass.add(line);
  return pass.finish();
}

/** One tile's grading in steps, so a host can let a frame through between them. */
export interface RoadEarthworkPass {
  /** Weigh one way into the ground around it. */
  add(line: RoadEarthworkLine): void;
  /** The graded field, or the field given when nothing moved. */
  finish(): Heightfield;
}

/** How far beyond a way's half width its grading reaches on a grid of `spacing` meters. */
function gradingReach(spacing: number): { margin: number; blend: number } {
  // A vertex belongs to the bench if a cell it corners can reach under the road.
  return { margin: spacing * 1.25, blend: Math.max(8, spacing * 1.6) };
}

/**
 * Whether a way can move any vertex of ground at `origin`, `size` across, rendered `spacing`
 * meters between vertices: the test a pass makes of each line it is given, for a caller that
 * would rather not hand it the rest (a neighborhood's ways, sent to a worker). A divided road's
 * carriageway counts from farther off: the one beside it, which does reach, is leveled with it.
 */
export function roadEarthworkLineReaches(
  line: Pick<RoadEarthworkLine, 'halfWidth' | 'bounds' | 'carriageway'>,
  origin: readonly [number, number],
  size: readonly [number, number],
  spacing: number,
): boolean {
  const { margin, blend } = gradingReach(spacing);
  const reach =
    line.halfWidth +
    margin +
    blend +
    (line.carriageway !== undefined ? ROAD_CARRIAGEWAY_REACH : 0);
  const { bounds } = line;
  return !(
    bounds[2] < origin[0] - reach ||
    bounds[0] > origin[0] + size[0] + reach ||
    bounds[3] < origin[1] - reach ||
    bounds[1] > origin[1] + size[1] + reach
  );
}

/**
 * The natural ground over a world rectangle, as a function of position alone: one elevation
 * level (`level`), whichever tile asks, read through `load`. Undefined when that level has
 * nothing there.
 */
export async function roadReferenceGround(
  pyramid: TerrainPyramidDescriptor,
  load: (address: TerrainPyramidTileAddress) => Promise<Heightfield | undefined>,
  bounds: readonly [number, number, number, number],
  level: number,
): Promise<((x: number, z: number) => number) | undefined> {
  const size = terrainPyramidTileSize(pyramid, level);
  const count = terrainPyramidTileCount(level);
  const column = (x: number): number =>
    Math.max(0, Math.min(count - 1, Math.floor((x - pyramid.origin[0]) / size)));
  const row = (z: number): number =>
    Math.max(0, Math.min(count - 1, Math.floor((z - pyramid.origin[1]) / size)));
  const tiles = new Map<string, Heightfield>();
  const wanted: Promise<void>[] = [];
  for (let z = row(bounds[1]); z <= row(bounds[3]); z++)
    for (let x = column(bounds[0]); x <= column(bounds[2]); x++)
      wanted.push(
        load({ level, x, z }).then((field) => {
          if (field) tiles.set(`${x}/${z}`, field);
        }),
      );
  await Promise.all(wanted);
  if (tiles.size === 0) return undefined;
  let last: Heightfield | undefined,
    lastX = -1,
    lastZ = -1;
  const fallback = tiles.values().next().value as Heightfield;
  return (x, z) => {
    const cx = column(x),
      cz = row(z);
    if (cx !== lastX || cz !== lastZ || !last) {
      lastX = cx;
      lastZ = cz;
      last = tiles.get(`${cx}/${cz}`) ?? fallback;
    }
    return last.sampleHeight(x, z);
  };
}

/** `RoadEarthworkOptions.water` for a tile's mapped water (tile-normalized polygons). */
export function roadEarthworkWater(
  polygons: readonly TerrainSemanticPolygon[],
  origin: readonly [number, number],
  tileSize: number,
): ((x: number, z: number) => boolean) | undefined {
  if (polygons.length === 0) return undefined;
  const lakes = polygons.map(
    (polygon): [TerrainSemanticPolygon, ReturnType<typeof polygonBounds>] => [
      polygon,
      polygonBounds(polygon),
    ],
  );
  return (x, z) => {
    const u = (x - origin[0]) / tileSize,
      v = (z - origin[1]) / tileSize;
    return lakes.some(
      ([polygon, bounds]) =>
        u >= bounds[0] &&
        u <= bounds[2] &&
        v >= bounds[1] &&
        v <= bounds[3] &&
        pointInPolygon([u, v], polygon),
    );
  };
}

/**
 * Grade a tile as a `RoadEarthworksRequest` asks, in one go: for whoever does it where a tile's
 * tens of milliseconds hold nothing up (a worker). `load` reads an elevation tile. Returns the
 * request's own field when nothing moves.
 */
export async function gradeRoadEarthworksRequest(
  pyramid: TerrainPyramidDescriptor,
  load: (address: TerrainPyramidTileAddress) => Promise<Heightfield | undefined>,
  request: RoadEarthworksRequest,
): Promise<Heightfield> {
  const { heightfield, address } = request;
  const origin = terrainPyramidTileOrigin(pyramid, address);
  const tileSize = terrainPyramidTileSize(pyramid, address.level);
  const { reach } = request;
  const ground = await roadReferenceGround(
    pyramid,
    load,
    [
      origin[0] - reach,
      origin[1] - reach,
      origin[0] + tileSize + reach,
      origin[1] + tileSize + reach,
    ],
    request.referenceLevel,
  );
  if (!ground) return heightfield;
  const water = roadEarthworkWater(request.water, origin, tileSize);
  const carriageways = roadCarriageways(request.lines);
  const pass = beginRoadEarthworks(heightfield, ground, {
    surfaceResolution: request.surfaceResolution,
    maxSpacing: request.maxSpacing,
    ...(water ? { water } : {}),
    ...(carriageways ? { carriageways } : {}),
  });
  if (!pass) return heightfield;
  for (const line of request.lines)
    pass.add({
      points: line.points,
      halfWidth: line.halfWidth,
      bounds: line.bounds,
      // Profiles are a function of the ways and the reference ground alone: read again here,
      // the same.
      heights: new Float32Array(line.points.length >> 1).fill(Number.NaN),
      ...(line.depths ? { depths: line.depths } : {}),
      ...(line.carriageway !== undefined ? { carriageway: line.carriageway } : {}),
    });
  return pass.finish();
}

/**
 * `gradeRoadEarthworks` a line at a time. Undefined when the tile's rendered grid is too coarse
 * to grade (`maxSpacing`).
 */
export function beginRoadEarthworks(
  heightfield: Heightfield,
  reference: (x: number, z: number) => number,
  options: RoadEarthworkOptions = {},
): RoadEarthworkPass | undefined {
  const side = Math.max(2, Math.floor(options.surfaceResolution ?? heightfield.cols));
  const [originX, originZ] = heightfield.origin;
  const [sizeX, sizeZ] = heightfield.worldSize;
  const spacingX = sizeX / (side - 1),
    spacingZ = sizeZ / (side - 1);
  const spacing = Math.max(spacingX, spacingZ);
  if (spacing > (options.maxSpacing ?? 28)) return undefined;
  const { margin, blend } = gradingReach(spacing);
  const maxChange = options.maxChange ?? 12;
  const maxBenchChange = Math.max(maxChange, options.maxBenchChange ?? 40);
  const { carriageways } = options;
  const walls = spacing <= WALL_SPACING;
  const count = side * side;
  // Each road's claim on each vertex it reaches, weighed against the others once all are in:
  // vertex, the road's profile there, meters beyond its edge and from its centerline, its share,
  // and whether the vertex lies past the road's end (1) or beside it (0).
  const claims: number[] = [];
  // Vertices a cutting to a tunnel portal holds, and its floor there (see `finish`).
  const cuts: number[] = [];
  // One road's nearest point to each vertex, gathered before the road is weighed in.
  const stamp = new Int32Array(count).fill(-1);
  const distance = new Float32Array(count),
    profile = new Float32Array(count),
    sunk = new Float32Array(count),
    ended = new Uint8Array(count);
  let id = -1;
  const add = (line: RoadEarthworkLine): void => {
    id++;
    const reach = line.halfWidth + margin + blend;
    const { points, bounds, heights, depths, carriageway } = line;
    if (
      bounds[2] < originX - reach ||
      bounds[0] > originX + sizeX + reach ||
      bounds[3] < originZ - reach ||
      bounds[1] > originZ + sizeZ + reach
    )
      return;
    const stations = points.length >> 1;
    const near = (i: number): boolean => {
      const x = points[i * 2] as number,
        z = points[i * 2 + 1] as number;
      return (
        x >= originX - reach - STATION &&
        x <= originX + sizeX + reach + STATION &&
        z >= originZ - reach - STATION &&
        z <= originZ + sizeZ + reach + STATION
      );
    };
    const heightAt = (i: number): number => {
      let height = heights[i] as number;
      if (Number.isNaN(height)) {
        // Along the chord through the stations either side: the line's direction here.
        const before = Math.max(0, i - 1),
          after = Math.min(stations - 1, i + 1);
        const dx = (points[after * 2] as number) - (points[before * 2] as number),
          dz = (points[after * 2 + 1] as number) - (points[before * 2 + 1] as number);
        const length = Math.hypot(dx, dz) || 1;
        const x = points[i * 2] as number,
          z = points[i * 2 + 1] as number;
        height = carriageways
          ? carriageways.profile(
              reference,
              carriageway,
              line.halfWidth,
              x,
              z,
              dx / length,
              dz / length,
            )
          : roadProfileHeight(reference, x, z, dx / length, dz / length);
        heights[i] = height;
      }
      return height;
    };
    const own: number[] = [];
    for (let i = 0; i + 1 < stations; i++) {
      if (!near(i) || !near(i + 1)) continue;
      const ax = points[i * 2] as number,
        az = points[i * 2 + 1] as number,
        bx = points[i * 2 + 2] as number,
        bz = points[i * 2 + 3] as number;
      // Vertices of the rendered grid within reach of this stretch.
      const lowX = Math.max(0, Math.ceil((Math.min(ax, bx) - reach - originX) / spacingX)),
        highX = Math.min(side - 1, Math.floor((Math.max(ax, bx) + reach - originX) / spacingX)),
        lowZ = Math.max(0, Math.ceil((Math.min(az, bz) - reach - originZ) / spacingZ)),
        highZ = Math.min(side - 1, Math.floor((Math.max(az, bz) + reach - originZ) / spacingZ));
      if (lowX > highX || lowZ > highZ) continue;
      // Down its cutting where it runs to a tunnel portal.
      const sinkFrom = depths?.[i] ?? 0,
        sinkTo = depths?.[i + 1] ?? 0;
      const from = heightAt(i) - sinkFrom,
        to = heightAt(i + 1) - sinkTo;
      const sx = bx - ax,
        sz = bz - az;
      const span2 = sx * sx + sz * sz || 1;
      for (let row = lowZ; row <= highZ; row++) {
        const vz = originZ + row * spacingZ;
        for (let column = lowX; column <= highX; column++) {
          const vx = originX + column * spacingX;
          const past = ((vx - ax) * sx + (vz - az) * sz) / span2;
          // A cutting stops at its portal: the ground past a sunk end is the hill over the
          // bore, not a pit around the end of the road (and a tile's edge mid-cutting is met
          // by the piece beyond it).
          if (
            depths &&
            ((i === 0 && past < 0 && sinkFrom > 0.05) ||
              (i + 2 === stations && past > 1 && sinkTo > 0.05))
          )
            continue;
          const along = Math.max(0, Math.min(1, past));
          const away = Math.hypot(vx - ax - sx * along, vz - az - sz * along);
          if (away >= reach) continue;
          const vertex = row * side + column;
          if (stamp[vertex] !== id) {
            stamp[vertex] = id;
            own.push(vertex);
          } else if (away >= (distance[vertex] as number)) continue;
          distance[vertex] = away;
          profile[vertex] = from + (to - from) * along;
          sunk[vertex] = sinkFrom + (sinkTo - sinkFrom) * along;
          ended[vertex] = (i === 0 && past < 0) || (i + 2 === stations && past > 1) ? 1 : 0;
        }
      }
    }
    // A cutting holds its own footprint, and at least the cell its centerline runs through.
    const holds = Math.max(line.halfWidth, spacing * 0.75);
    for (const vertex of own) {
      const away = distance[vertex] as number;
      const beyond = Math.max(0, away - line.halfWidth);
      const fade = Math.max(0, Math.min(1, (beyond - margin) / blend));
      const share = 1 - fade * fade * (3 - 2 * fade);
      if (share <= 0) continue;
      claims.push(vertex, profile[vertex] as number, beyond, away, share, ended[vertex] as number);
      if (depths && (sunk[vertex] as number) > 0.05 && away <= holds)
        cuts.push(vertex, profile[vertex] as number);
    }
  };
  const finish = (): Heightfield => {
    if (claims.length === 0) return heightfield;
    // Across a wall, the road whose centerline is nearest each vertex, and its profile there.
    let owner: Float32Array | undefined, ownerHeight: Float32Array | undefined;
    if (walls) {
      owner = new Float32Array(count).fill(Number.POSITIVE_INFINITY);
      ownerHeight = new Float32Array(count);
      for (let c = 0; c < claims.length; c += CLAIM) {
        const vertex = claims[c] as number,
          height = claims[c + 1] as number,
          away = claims[c + 3] as number;
        const best = owner[vertex] as number;
        // Ties go to the lower road, so the answer does not depend on which road came first.
        if (away < best || (away === best && height < (ownerHeight[vertex] as number))) {
          owner[vertex] = away;
          ownerHeight[vertex] = height;
        }
      }
    }
    const weighted = new Float64Array(count),
      weights = new Float64Array(count),
      influence = new Float32Array(count),
      nearest = new Float32Array(count).fill(Number.POSITIVE_INFINITY);
    // How much of a road's bench each vertex is, of a road that runs beside it: such a vertex
    // moves as far as the road's level cross-section asks.
    const beside = new Float32Array(count);
    const touched: number[] = [];
    for (let c = 0; c < claims.length; c += CLAIM) {
      const vertex = claims[c] as number,
        height = claims[c + 1] as number,
        beyond = claims[c + 2] as number,
        share = claims[c + 4] as number;
      nearest[vertex] = Math.min(nearest[vertex] as number, beyond);
      if (claims[c + 5] === 0) beside[vertex] = Math.max(beside[vertex] as number, share);
      if (ownerHeight && Math.abs(height - (ownerHeight[vertex] as number)) > WALL_HEIGHT) continue;
      // The nearest road decides: a road's own footprint is all but its own.
      const weight = share / ((beyond + 0.75) * (beyond + 0.75));
      if ((weights[vertex] as number) === 0) touched.push(vertex);
      weighted[vertex] = (weighted[vertex] as number) + weight * height;
      weights[vertex] = (weights[vertex] as number) + weight;
      influence[vertex] = Math.max(influence[vertex] as number, share);
    }
    // A cutting down to a tunnel portal is not a profile to weigh against the roads beside it:
    // the bore begins at its floor. Within its footprint it is the ground (the lowest, where two
    // cut the same vertex), and a road beside it keeps the ground beyond its edge. Weighed, a
    // carriageway at grade 9 m from one going down to the Eastern Distributor's portal held the
    // cutting at half its depth, and the bore stood 3.5 m below the road at its mouth.
    let cutHeight: Float32Array | undefined;
    const cutVertices: number[] = [];
    if (cuts.length > 0) {
      cutHeight = new Float32Array(count).fill(Number.NaN);
      for (let c = 0; c < cuts.length; c += 2) {
        const vertex = cuts[c] as number,
          height = cuts[c + 1] as number;
        const known = cutHeight[vertex] as number;
        if (Number.isNaN(known)) cutVertices.push(vertex);
        cutHeight[vertex] = Number.isNaN(known) ? height : Math.min(known, height);
      }
    }
    // How far each rendered vertex moves.
    const change = new Float32Array(count);
    let any = false;
    for (const vertex of touched) {
      if (cutHeight && !Number.isNaN(cutHeight[vertex] as number)) continue;
      const vx = originX + (vertex % side) * spacingX,
        vz = originZ + Math.floor(vertex / side) * spacingZ;
      if ((nearest[vertex] as number) > 1 && options.water?.(vx, vz)) continue;
      const target = (weighted[vertex] as number) / (weights[vertex] as number);
      const delta = (influence[vertex] as number) * (target - heightfield.sampleHeight(vx, vz));
      if (Math.abs(delta) < 0.01) continue;
      const most = maxChange + (maxBenchChange - maxChange) * (beside[vertex] as number);
      change[vertex] = Math.max(-most, Math.min(most, delta));
      any = true;
    }
    for (const vertex of cutVertices) {
      const vx = originX + (vertex % side) * spacingX,
        vz = originZ + Math.floor(vertex / side) * spacingZ;
      const delta = (cutHeight?.[vertex] as number) - heightfield.sampleHeight(vx, vz);
      if (Math.abs(delta) < 0.01) continue;
      const most = maxChange + (maxBenchChange - maxChange) * (beside[vertex] as number);
      change[vertex] = Math.max(-most, Math.min(most, delta));
      any = true;
    }
    if (!any) return heightfield;
    // Every sample of the field takes the change of the rendered grid around it, so the field
    // read at full resolution and the ground drawn from it stay one surface.
    const { cols, rows } = heightfield;
    const grid = heightfield.copySamples();
    const { min, max } = heightfield.heightRange;
    const range = max - min;
    const scaleX = (side - 1) / (cols - 1),
      scaleZ = (side - 1) / (rows - 1);
    for (let row = 0; row < rows; row++) {
      const gz = row * scaleZ;
      const z0 = Math.min(side - 2, Math.floor(gz));
      const fz = gz - z0;
      for (let column = 0; column < cols; column++) {
        const gx = column * scaleX;
        const x0 = Math.min(side - 2, Math.floor(gx));
        const fx = gx - x0;
        const base = z0 * side + x0;
        const a = change[base] as number,
          b = change[base + 1] as number,
          c = change[base + side] as number,
          d = change[base + side + 1] as number;
        if (a === 0 && b === 0 && c === 0 && d === 0) continue;
        const delta = (a + (b - a) * fx) * (1 - fz) + (c + (d - c) * fx) * fz;
        const index = row * cols + column;
        grid[index] = (grid[index] as number) + delta / range;
      }
    }
    return new Heightfield(grid, cols, rows, {
      origin: heightfield.origin,
      worldSize: heightfield.worldSize,
      height: heightfield.heightRange,
      validated: true,
    });
  };
  return { add, finish };
}
