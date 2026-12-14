/**
 * Three-free road earthworks: the ground a road is built on, as a heightfield transform.
 *
 * A digital elevation model is sampled every ten meters or so and knows nothing of roads, so a
 * street draped on it tilts with every hillside it runs along and rides over every bump in the
 * samples. Real roads are graded: level from curb to curb, on a profile that changes slowly, the
 * ground beside them cut or filled to meet them. This grades a tile's heightfield the same way,
 * so the terrain mesh, everything draped on it and everything that drives on it agree.
 *
 * Each way's profile is read along its own line (`roadProfileHeight`), and the ways of a pass are
 * read together where one alone cannot tell (`roadProfiles`): a way that stops reads nothing past
 * its end, and the carriageways of a divided road share one bench.
 */
import { bridgeDeckHeightFn } from './bridge-profile';
import { cappedReferenceGround, type TerrainGroundCaps } from './ground-caps';
import { Heightfield } from './heightfield';
import { terrainLinePath } from './line-path';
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
import {
  isAeroway,
  transportKind,
  transportSurfaceLift,
  transportWidth,
} from './transport-features';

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
 * Meters past a leveled carriageway's graded edge within which another way's profile moves with
 * it (see `roadProfiles`): by all the carriageway moved at its edge, by none of it here.
 */
const CARRIAGEWAY_SPREAD = 30;
/**
 * Meters from a point of a way within which divided roads can move its profile, for whoever
 * reads the ground or gathers the ways (`roadProfiles`): a carriageway within
 * `CARRIAGEWAY_SPREAD` of the point, and the other carriageway beside that one. A profile reads
 * `ROAD_PROFILE_WINDOW` either way from there.
 */
export const ROAD_CARRIAGEWAY_REACH = 150;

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
   * way: carriageways of one road are leveled with each other (`roadProfiles`).
   */
  carriageway?: string;
  /** Allow absolute ground alignments to cap the inferred bench without adding fill. */
  heightCeilings?: Float32Array;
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
    'points' | 'halfWidth' | 'bounds' | 'depths' | 'carriageway' | 'heightCeilings'
  >[];
  /** The tile's mapped water, tile-normalized: left as it is, except under a road. */
  water: readonly TerrainSemanticPolygon[];
  /** The elevation level the reference ground is read at, and how far past the tile, meters. */
  referenceLevel: number;
  reach: number;
  /** The ends of the ways that carry the lines on without being graded (`roadOpenEnds`). */
  open?: Float64Array;
  /** What the reference ground is held down to, where it is corrected (ground-caps.ts). */
  caps?: TerrainGroundCaps;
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
  /**
   * How the ways to be added read their profiles together (`roadProfiles` of the same reference
   * ground): where they end, and the divided roads among them. Default: each by itself,
   * `roadProfileHeight` along its line.
   */
  profiles?: RoadProfiles;
}

/**
 * Height of a road's graded profile at a point on its centerline: the reference ground averaged
 * along the road's own direction (`dx`, `dz`, a unit vector), weighted toward the point. It
 * depends on nothing but the point, the direction and the reference ground, so every tile and
 * every level of detail that grades the same road agrees, wherever the road was cut by a tile.
 *
 * `ahead` and `behind` are the meters of road left along the direction and against it, where the
 * road stops within the window (see `roadProfiles`): past its end the profile reads the ground at
 * the end, not what lies beyond.
 */
export function roadProfileHeight(
  reference: (x: number, z: number) => number,
  x: number,
  z: number,
  dx: number,
  dz: number,
  window: number = ROAD_PROFILE_WINDOW,
  ahead: number = Number.POSITIVE_INFINITY,
  behind: number = Number.POSITIVE_INFINITY,
): number {
  const step = window / 4;
  let total = 5 * reference(x, z);
  if (ahead >= window && behind >= window) {
    for (let k = 1; k <= 4; k++) {
      const reach = k * step;
      total +=
        (5 - k) *
        (reference(x + dx * reach, z + dz * reach) + reference(x - dx * reach, z - dz * reach));
    }
    return total / 25;
  }
  for (let k = 1; k <= 4; k++) {
    const reach = k * step;
    const on = Math.min(reach, ahead),
      back = Math.min(reach, behind);
    total +=
      (5 - k) * (reference(x + dx * on, z + dz * on) + reference(x - dx * back, z - dz * back));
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
    const profile = feature.cutGroundToGrade ? feature.bridgeApproachProfile : undefined;
    const profilePath = profile
      ? terrainLinePath(
          profile.map((v) => v.point),
          tileSize,
        )
      : undefined;
    const ceiling =
      profilePath && profile && profilePath.points.length >= 2
        ? bridgeDeckHeightFn(profilePath, () => 0, {
            clearance: 0,
            approachLift: 0,
            connects: [false, false],
            approachProfile: profile.map(({ point, elevation }) => ({
              point: [point[0] * tileSize, point[1] * tileSize],
              elevation: elevation - transportSurfaceLift(transportKind(feature)),
              flatness: 1,
            })),
          })
        : undefined;
    for (const line of feature.lines)
      for (const piece of clipRoadLine(line, clip)) {
        const stations: number[] = [];
        const ceilings: number[] = [];
        const bounds: [number, number, number, number] = [
          Number.POSITIVE_INFINITY,
          Number.POSITIVE_INFINITY,
          Number.NEGATIVE_INFINITY,
          Number.NEGATIVE_INFINITY,
        ];
        const add = (x: number, z: number): void => {
          stations.push(x, z);
          if (ceiling) ceilings.push(ceiling(x - origin[0], z - origin[1]));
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
          ...(ceiling ? { heightCeilings: Float32Array.from(ceilings) } : {}),
        });
      }
  }
  return lines;
}

/**
 * How the ways of one pass read their profiles, where a way alone cannot tell: where it ends,
 * and where it is part of a divided road or runs into one (`roadProfiles`).
 */
export interface RoadProfiles {
  /** The profile station `i` of a line is graded to. */
  station(line: Pick<RoadEarthworkLine, 'points' | 'halfWidth' | 'carriageway'>, i: number): number;
  /**
   * The profile a way is graded to at a point of its centerline, where it runs along `dx`, `dz`
   * (a unit vector): for whoever follows a way without its line (a tunnel's portal, which asks
   * along its approach). `road` is its `roadCarriagewayKey`, `halfWidth` half the width graded
   * for it (`roadGradedHalfWidth`), and `behind` the meters of it back from the point, against
   * the direction, to where it stops, if it ends there (default: it carries on).
   */
  at(
    road: string | undefined,
    halfWidth: number,
    x: number,
    z: number,
    dx: number,
    dz: number,
    behind?: number,
  ): number;
}

/** 0 up to 0, 1 from 1, eased between. */
function ease(t: number): number {
  return t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
}

const NO_KEYS = new Float64Array(0);
const NO_STARTS = new Uint32Array(1);

/**
 * Lists of numbers by cell (`roadProfiles`' `cellKey`), filed in one pass and then only read.
 * Filed as a Map, each cell was an array and a boxed key: tens of thousands of small objects a
 * profile, kept as long as the profile is (a cached tunnel cutting keeps its neighborhood's, a
 * hundred thousand objects each) and marked by every major collection. Frozen, a table is three
 * typed arrays: the keys in order, where each cell's numbers start, and the numbers as filed.
 */
class CellLists {
  private filing: Map<number, number[]> | undefined = new Map();
  private keys: Float64Array = NO_KEYS;
  private starts: Uint32Array = NO_STARTS;
  /** Where a NaN key's numbers are, as a Map keeps them: -1 without one. */
  private nan = -1;
  /** The numbers of every cell, each cell's in the order they were filed. */
  values: Float64Array = NO_KEYS;

  /** File `value` under `key` (before `freeze`). */
  add(key: number, value: number): void {
    const filing = this.filing;
    if (filing === undefined) throw new Error('CellLists: frozen');
    const known = filing.get(key);
    if (known) known.push(value);
    else filing.set(key, [value]);
  }

  /** Cells that have numbers. */
  get size(): number {
    return this.filing !== undefined
      ? this.filing.size
      : this.keys.length + (this.nan >= 0 ? 1 : 0);
  }

  /** Done filing: from now on only read. */
  freeze(): void {
    const filing = this.filing;
    if (filing === undefined) return;
    this.filing = undefined;
    const keys: number[] = [];
    let total = 0;
    for (const [key, list] of filing) {
      if (!Number.isNaN(key)) keys.push(key);
      total += list.length;
    }
    this.keys = Float64Array.from(keys).sort();
    const count = this.keys.length;
    this.starts = new Uint32Array(count + 2);
    this.values = new Float64Array(total);
    let at = 0;
    for (let i = 0; i < count; i++) {
      this.starts[i] = at;
      const list = filing.get(this.keys[i] as number) as number[];
      this.values.set(list, at);
      at += list.length;
    }
    this.starts[count] = at;
    const nanList = filing.get(Number.NaN);
    if (nanList !== undefined) {
      this.nan = count;
      this.values.set(nanList, at);
      at += nanList.length;
    }
    this.starts[count + 1] = at;
  }

  /** The cell `key` (frozen), as an index for `start`/`end`; -1 when it has no numbers. */
  find(key: number): number {
    if (this.filing !== undefined) throw new Error('CellLists: not frozen');
    if (Number.isNaN(key)) return this.nan;
    const keys = this.keys;
    let lo = 0,
      hi = keys.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const at = keys[mid] as number;
      if (at < key) lo = mid + 1;
      else if (at > key) hi = mid - 1;
      else return mid;
    }
    return -1;
  }

  /** The first of a found cell's numbers in `values`. */
  start(cell: number): number {
    return this.starts[cell] as number;
  }

  /** Just past the last of a found cell's numbers in `values`. */
  end(cell: number): number {
    return this.starts[cell + 1] as number;
  }
}

/** One carriageway of the divided roads among a pass's lines. */
interface Carriageway {
  points: Float64Array;
  halfWidth: number;
  road: string;
  /**
   * Whether a carriageway of the same road runs beside each station (1) or not (0), found by
   * geometry on first use (-1 until then).
   */
  beside: Int8Array;
  /** The profile of each station by itself, read on first use (NaN until then). */
  alone: Float32Array;
  /** Meters each station moves toward the other carriageway, read on first use (NaN until then). */
  shifts: Float32Array;
}

/** Meters across a cell of the grids carriageways' stretches are found in. */
const CARRIAGEWAY_CELL = 64;
/** Meters across a cell of the grid ways' ends are found in. */
const END_CELL = 4;
/** Meters within which two ends are one place: a shared map node, or a tile edge's cut. */
const END_JOIN = 1.5;

/**
 * The ends of the ways no ground is graded for but which carry a graded way on where it stops:
 * bridges. World `x`, `z` of each end and the unit direction the bridge leaves it by, four numbers
 * an end, for `roadProfiles`: the road at an abutment reads its profile on under the deck as it
 * always has, since the deck's own grading reads the ground there the same way.
 */
export function roadOpenEnds(
  features: readonly TerrainTransportationFeature[],
  origin: readonly [number, number],
  tileSize: number,
): Float64Array {
  const ends: number[] = [];
  for (const feature of features) {
    if (!feature.bridge || feature.tunnel || transportKind(feature) === 'path') continue;
    for (const line of feature.lines) {
      if (line.length < 2) continue;
      for (const [at, next] of [
        [0, 1],
        [line.length - 1, line.length - 2],
      ] as const) {
        const a = line[at] as TerrainSemanticPoint,
          b = line[next] as TerrainSemanticPoint;
        const dx = (b[0] - a[0]) * tileSize,
          dz = (b[1] - a[1]) * tileSize;
        const length = Math.hypot(dx, dz);
        if (length < 1e-6) continue;
        ends.push(
          origin[0] + a[0] * tileSize,
          origin[1] + a[1] * tileSize,
          dx / length,
          dz / length,
        );
      }
    }
  }
  return Float64Array.from(ends);
}

/**
 * The profiles of `lines`, read together from `reference`: the natural ground as a function of
 * world X/Z alone, as for `gradeRoadEarthworks`. `open` lists the ends of the ways that carry a
 * line on without being one (`roadOpenEnds`).
 *
 * **Ends.** A profile is the ground averaged along the way, and past the end of the way there is
 * no way to average along: a street that stops at a road cut into a hillside read the cutting's
 * face beyond that road, a road that stops at a tunnel's portal the hill over the bore, and each
 * arrived meters above the ground it ends on, a hump in the road it joins. So where a way stops
 * (no other way carries on from its end, within 60 degrees of straight on) its profile reads
 * nothing past the end, and the way comes to the ground at its end over the last of its length
 * (`endRise`), by as much as leaving out what lies beyond took from it there. On a plain slope
 * that is exactly what it read before.
 *
 * **Divided roads.** Where two carriageways of one road run side by side, each takes the mean of
 * its own profile and the other's across from it: one bench for the road, as it is built. The
 * other carriageway is any way of the same road running the same line or the opposite one a few
 * meters to the side, so a road mapped as one way out and back (joined end to end where it stops
 * being divided), its pieces from neighboring tiles and a third carriageway between two are all
 * found alike. The pull fades as the carriageways part (`CARRIAGEWAY_GAP`), past the other's end
 * (`CARRIAGEWAY_RUNOUT`) and where the two turn across each other, so a profile has no step in
 * it, and it moves a carriageway no more than `CARRIAGEWAY_SHIFT`.
 *
 * A way that meets a leveled carriageway meets it where it now is. Every other way's profile
 * moves by what the carriageways near it moved (`CARRIAGEWAY_SPREAD`), weighted by nearness, so
 * a street comes to a junction with one over its last stretch; where a way lies on a carriageway
 * (it joins it, crosses it, merges into it) it takes the carriageway's height there outright,
 * whatever its own profile read across the two; and a way that runs along a carriageway's edge is
 * brought level with it, as the lane beside a road is. A carriageway of another divided road
 * meets it halfway. Left where they were, each junction along the road stood as a hump of the
 * difference, and each lane beside it tilted the road's edge.
 *
 * Every answer is a function of the place, the ways near it and the reference ground alone, so
 * the tiles that grade a way read it alike, whichever of them gathered the lines.
 */
export function roadProfiles(
  reference: (x: number, z: number) => number,
  lines: readonly Pick<RoadEarthworkLine, 'points' | 'halfWidth' | 'bounds' | 'carriageway'>[],
  open?: Float64Array,
): RoadProfiles {
  // --- Ends: which of them stop.
  const cellKey = (cx: number, cz: number): number => (cx + 0x2000000) * 0x4000000 + cz + 0x2000000;
  /** The ends of every way and of what carries ways on: x, z and the direction left by. */
  const ends: number[] = [];
  const endCells = new CellLists();
  const addEnd = (x: number, z: number, dx: number, dz: number): void => {
    endCells.add(cellKey(Math.floor(x / END_CELL), Math.floor(z / END_CELL)), ends.length);
    ends.push(x, z, dx, dz);
  };
  /** The unit direction a line runs from station `from` to station `to`. */
  const run = (points: Float64Array, from: number, to: number): [number, number] => {
    const dx = (points[to * 2] as number) - (points[from * 2] as number),
      dz = (points[to * 2 + 1] as number) - (points[from * 2 + 1] as number);
    const length = Math.hypot(dx, dz) || 1;
    return [dx / length, dz / length];
  };
  for (const { points } of lines) {
    const last = (points.length >> 1) - 1;
    if (last < 1) continue;
    const [sx, sz] = run(points, 0, 1),
      [ex, ez] = run(points, last, last - 1);
    addEnd(points[0] as number, points[1] as number, sx, sz);
    addEnd(points[last * 2] as number, points[last * 2 + 1] as number, ex, ez);
  }
  if (open)
    for (let i = 0; i + 3 < open.length; i += 4)
      addEnd(
        open[i] as number,
        open[i + 1] as number,
        open[i + 2] as number,
        open[i + 3] as number,
      );
  endCells.freeze();
  /** Whether a way that arrives at a place along `dx`, `dz` stops there: nothing carries it on. */
  const stops = (x: number, z: number, dx: number, dz: number, self: number): boolean => {
    const cx = Math.floor(x / END_CELL),
      cz = Math.floor(z / END_CELL);
    for (let j = cz - 1; j <= cz + 1; j++)
      for (let i = cx - 1; i <= cx + 1; i++) {
        const cell = endCells.find(cellKey(i, j));
        if (cell < 0) continue;
        for (let k = endCells.start(cell), cellLimit = endCells.end(cell); k < cellLimit; k++) {
          const end = endCells.values[k] as number;
          if (end === self) continue;
          if (Math.hypot((ends[end] as number) - x, (ends[end + 1] as number) - z) > END_JOIN)
            continue;
          // It leaves the place the way we arrive: on, within 60 degrees.
          if ((ends[end + 2] as number) * dx + (ends[end + 3] as number) * dz >= 0.5) return false;
        }
      }
    return true;
  };
  /** Which ends of each line stop (1: its first station, 2: its last), by its stations. */
  const stopped = new Map<Float64Array, number>();
  /** The ends that stop, by cell, for a point asked about without its line. */
  const stopCells = new CellLists();
  let lineEnd = 0;
  for (const { points } of lines) {
    const last = (points.length >> 1) - 1;
    if (last < 1) continue;
    let which = 0;
    for (const bit of [1, 2]) {
      const end = lineEnd + (bit - 1) * 4;
      const x = ends[end] as number,
        z = ends[end + 1] as number;
      // Arriving is the reverse of the direction the line leaves its end by.
      if (!stops(x, z, -(ends[end + 2] as number), -(ends[end + 3] as number), end)) continue;
      which |= bit;
      const key = cellKey(Math.floor(x / END_CELL), Math.floor(z / END_CELL));
      stopCells.add(key, x);
      stopCells.add(key, z);
    }
    if (which) stopped.set(points, which);
    lineEnd += 8;
  }
  stopCells.freeze();
  /** Whether some way stops at a place. */
  const stopsAt = (x: number, z: number): boolean => {
    const cx = Math.floor(x / END_CELL),
      cz = Math.floor(z / END_CELL);
    for (let j = cz - 1; j <= cz + 1; j++)
      for (let i = cx - 1; i <= cx + 1; i++) {
        const cell = stopCells.find(cellKey(i, j));
        if (cell < 0) continue;
        const near = stopCells.values;
        for (let k = stopCells.start(cell), cellLimit = stopCells.end(cell); k < cellLimit; k += 2)
          if (Math.hypot((near[k] as number) - x, (near[k + 1] as number) - z) <= END_JOIN)
            return true;
      }
    return false;
  };
  /** Meters along a line from a station to its end that way, where that is within a window. */
  const left = (points: Float64Array, i: number, step: 1 | -1): number => {
    const last = (points.length >> 1) - 1;
    let length = 0;
    for (let k = i; k !== (step > 0 ? last : 0); k += step) {
      length += Math.hypot(
        (points[(k + step) * 2] as number) - (points[k * 2] as number),
        (points[(k + step) * 2 + 1] as number) - (points[k * 2 + 1] as number),
      );
      if (length >= ROAD_PROFILE_WINDOW) return Number.POSITIVE_INFINITY;
    }
    return length;
  };
  /**
   * How much of what its end lacks a way makes up `along` meters short of it: all of it at the
   * end, none a window away, and in between as much as leaving out the ground past the end took
   * from the profile there on a plain slope.
   */
  const endRise = (along: number): number => {
    const step = ROAD_PROFILE_WINDOW / 4;
    let lost = 0;
    for (let k = 1; k <= 4; k++) if (k * step > along) lost += (5 - k) * (k * step - along);
    return lost / (20 * step);
  };
  /** What a line's end lacks: the ground there less its profile, read up to the end and no further. */
  const lacks = new Map<Float64Array, [number, number]>();
  const lacking = (points: Float64Array, which: number): [number, number] => {
    let known = lacks.get(points);
    if (!known) {
      known = [0, 0];
      const last = (points.length >> 1) - 1;
      for (const [bit, end, next] of [
        [1, 0, 1],
        [2, last, last - 1],
      ] as const) {
        if (!(which & bit)) continue;
        const x = points[end * 2] as number,
          z = points[end * 2 + 1] as number;
        const [dx, dz] = run(points, next, end);
        known[bit - 1] =
          reference(x, z) - roadProfileHeight(reference, x, z, dx, dz, ROAD_PROFILE_WINDOW, 0);
      }
      lacks.set(points, known);
    }
    return known;
  };
  /** A station's profile, the line by itself: along the chord through the stations either side. */
  const alone = (points: Float64Array, i: number): number => {
    const last = (points.length >> 1) - 1;
    const [dx, dz] = run(points, Math.max(0, i - 1), Math.min(last, i + 1));
    const which = stopped.get(points) ?? 0;
    if (!which)
      return roadProfileHeight(
        reference,
        points[i * 2] as number,
        points[i * 2 + 1] as number,
        dx,
        dz,
      );
    const ahead = which & 2 ? left(points, i, 1) : Number.POSITIVE_INFINITY,
      behind = which & 1 ? left(points, i, -1) : Number.POSITIVE_INFINITY;
    let height = roadProfileHeight(
      reference,
      points[i * 2] as number,
      points[i * 2 + 1] as number,
      dx,
      dz,
      ROAD_PROFILE_WINDOW,
      ahead,
      behind,
    );
    if (ahead < ROAD_PROFILE_WINDOW || behind < ROAD_PROFILE_WINDOW) {
      const [start, end] = lacking(points, which);
      if (behind < ROAD_PROFILE_WINDOW) height += start * endRise(behind);
      if (ahead < ROAD_PROFILE_WINDOW) height += end * endRise(ahead);
    }
    return height;
  };

  // --- Divided roads: carriageways with another of their road beside them.
  const ways: Carriageway[] = [];
  const wayOf = new Map<Float64Array, Carriageway>();
  /** Each road's stretches (way, then station) by the cell their middle lies in. */
  const roads = new Map<string, CellLists>();
  let widest = 0;
  const cellOf = (value: number): number => Math.floor(value / CARRIAGEWAY_CELL);
  const file = (cells: CellLists, way: number, points: Float64Array, i: number) => {
    const key = cellKey(
      cellOf(((points[i * 2] as number) + (points[i * 2 + 2] as number)) / 2),
      cellOf(((points[i * 2 + 1] as number) + (points[i * 2 + 3] as number)) / 2),
    );
    cells.add(key, way);
    cells.add(key, i);
  };
  for (const line of lines) {
    if (line.carriageway === undefined || line.points.length < 4) continue;
    const stations = line.points.length >> 1;
    let cells = roads.get(line.carriageway);
    if (!cells) {
      cells = new CellLists();
      roads.set(line.carriageway, cells);
    }
    for (let i = 0; i + 1 < stations; i++) file(cells, ways.length, line.points, i);
    const way: Carriageway = {
      points: line.points,
      halfWidth: line.halfWidth,
      road: line.carriageway,
      beside: new Int8Array(stations).fill(-1),
      alone: new Float32Array(stations).fill(Number.NaN),
      shifts: new Float32Array(stations).fill(Number.NaN),
    };
    ways.push(way);
    wayOf.set(line.points, way);
    widest = Math.max(widest, line.halfWidth);
  }
  for (const cells of roads.values()) cells.freeze();
  /** A carriageway's station by itself, kept: the other carriageway asks for it too. */
  const aloneAt = (way: Carriageway, i: number): number => {
    let height = way.alone[i] as number;
    if (Number.isNaN(height)) {
      height = alone(way.points, i);
      way.alone[i] = height;
    }
    return height;
  };
  /**
   * How far a carriageway of `road` moves toward the other at a point of its centerline, where
   * its own profile is `own`: 0 with none beside it. Without `read`, only whether there is one
   * (1) or not (0), by the lines alone.
   */
  const toward = (
    read: boolean,
    road: string,
    halfWidth: number,
    x: number,
    z: number,
    dx: number,
    dz: number,
    own: number,
  ): number => {
    const cells = roads.get(road);
    if (!cells) return 0;
    const reach = halfWidth + widest + CARRIAGEWAY_GAP_END + STATION;
    let strongest = 0,
      total = 0,
      weighted = 0;
    for (let cz = cellOf(z - reach); cz <= cellOf(z + reach); cz++)
      for (let cx = cellOf(x - reach); cx <= cellOf(x + reach); cx++) {
        const cell = cells.find(cellKey(cx, cz));
        if (cell < 0) continue;
        const stretches = cells.values;
        for (let s = cells.start(cell), cellLimit = cells.end(cell); s < cellLimit; s += 2) {
          const other = ways[stretches[s] as number] as Carriageway;
          const station = stretches[s + 1] as number;
          const { points } = other;
          const ax = points[station * 2] as number,
            az = points[station * 2 + 1] as number;
          const sx = (points[station * 2 + 2] as number) - ax,
            sz = (points[station * 2 + 3] as number) - az;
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
          const gap =
            Math.hypot(ax + ux * reached - x, az + uz * reached - z) - halfWidth - other.halfWidth;
          if (gap >= CARRIAGEWAY_GAP_END) continue;
          const weight =
            (1 - ease((gap - CARRIAGEWAY_GAP) / (CARRIAGEWAY_GAP_END - CARRIAGEWAY_GAP))) *
            (1 - ease(over / CARRIAGEWAY_RUNOUT)) *
            ease((facing - 0.7) / 0.2);
          if (weight <= 0) continue;
          if (!read) return 1;
          const from = aloneAt(other, station),
            to = aloneAt(other, station + 1);
          weighted += weight * (from + ((to - from) * reached) / span);
          total += weight;
          if (weight > strongest) strongest = weight;
        }
      }
    if (total === 0) return 0;
    const half = (weighted / total - own) / 2;
    return strongest * Math.max(-CARRIAGEWAY_SHIFT, Math.min(CARRIAGEWAY_SHIFT, half));
  };
  /** Whether another carriageway of its road runs beside a carriageway's station (`toward`). */
  const besideAt = (way: Carriageway, i: number): boolean => {
    let known = way.beside[i] as number;
    if (known < 0) {
      const { points } = way;
      const [dx, dz] = run(points, Math.max(0, i - 1), Math.min((points.length >> 1) - 1, i + 1));
      known = toward(
        false,
        way.road,
        way.halfWidth,
        points[i * 2] as number,
        points[i * 2 + 1] as number,
        dx,
        dz,
        0,
      );
      way.beside[i] = known;
    }
    return known === 1;
  };
  // Every stretch of the carriageways: those with another carriageway beside them move, and so
  // move what is near. Which do is found as a profile near them is read: worked out for every
  // station of nine tiles' carriageways up front, it was most of the reading of a few tunnel
  // approaches' profiles (`toward`, 18 ms of each second of a flight over Amsterdam).
  const stretchCells = new CellLists();
  for (let w = 0; w < ways.length; w++) {
    const { points } = ways[w] as Carriageway;
    for (let i = 0; i + 1 < points.length >> 1; i++) file(stretchCells, w, points, i);
  }
  stretchCells.freeze();
  /** Whether any carriageway moves at all, found on first use. */
  let moves: boolean | undefined;
  const anyMoves = (): boolean => {
    if (moves === undefined) {
      moves = false;
      for (const way of ways) {
        for (let i = 0; i < way.points.length >> 1 && !moves; i++) moves = besideAt(way, i);
        if (moves) break;
      }
    }
    return moves;
  };
  /** How far a carriageway's station moves toward the other one (see `toward`). */
  const shiftAt = (way: Carriageway, i: number): number => {
    let shift = way.shifts[i] as number;
    if (Number.isNaN(shift)) {
      shift = 0;
      if (besideAt(way, i)) {
        const { points } = way;
        const [dx, dz] = run(points, Math.max(0, i - 1), Math.min((points.length >> 1) - 1, i + 1));
        shift = toward(
          true,
          way.road,
          way.halfWidth,
          points[i * 2] as number,
          points[i * 2 + 1] as number,
          dx,
          dz,
          aloneAt(way, i),
        );
      }
      way.shifts[i] = shift;
    }
    return shift;
  };
  /**
   * A way's profile (`own`, where it is graded `halfWidth` either side and runs along `dx`, `dz`)
   * with the leveled carriageways near it, but for those of `road` itself:
   *
   * - moved by what they moved, by nearness: all of it at a carriageway's graded edge, none
   *   `CARRIAGEWAY_SPREAD` beyond, so a street comes to its junction over its last stretch;
   * - brought to a carriageway's height where it lies on it (it joins, crosses, merges), and
   *   toward it where it runs along it with their graded edges within `CARRIAGEWAY_GAP`, which
   *   moves it no more than `CARRIAGEWAY_SHIFT`.
   *
   * A way that is itself a leveled carriageway (`leveled`) comes halfway to the other road's
   * instead, as that one does to it: two divided roads that cross or run together meet between.
   */
  const settled = (
    road: string | undefined,
    halfWidth: number,
    x: number,
    z: number,
    dx: number,
    dz: number,
    own: number,
    leveled: boolean,
  ): number => {
    // With no stretch that moves near, `own` stands as it is.
    if (ways.length === 0) return own;
    const reach = widest + Math.max(CARRIAGEWAY_SPREAD, halfWidth + CARRIAGEWAY_GAP) + STATION;
    let total = 0,
      shifted = 0,
      nearest = Number.POSITIVE_INFINITY,
      // Of the carriageways it lies on or runs along: their heights by nearness, and how much.
      heights = 0,
      heightsTotal = 0,
      on = 0,
      along = 0;
    for (let cz = cellOf(z - reach); cz <= cellOf(z + reach); cz++)
      for (let cx = cellOf(x - reach); cx <= cellOf(x + reach); cx++) {
        const cell = stretchCells.find(cellKey(cx, cz));
        if (cell < 0) continue;
        const filed = stretchCells.values;
        for (
          let s = stretchCells.start(cell), cellLimit = stretchCells.end(cell);
          s < cellLimit;
          s += 2
        ) {
          const way = ways[filed[s] as number] as Carriageway;
          if (way.road === road) continue;
          const station = filed[s + 1] as number;
          if (!besideAt(way, station) && !besideAt(way, station + 1)) continue;
          const { points } = way;
          const ax = points[station * 2] as number,
            az = points[station * 2 + 1] as number;
          const sx = (points[station * 2 + 2] as number) - ax,
            sz = (points[station * 2 + 3] as number) - az;
          const span2 = sx * sx + sz * sz;
          if (span2 < 1e-12) continue;
          const t = Math.max(0, Math.min(1, ((x - ax) * sx + (z - az) * sz) / span2));
          const away = Math.hypot(x - ax - sx * t, z - az - sz * t);
          const beyond = away - way.halfWidth,
            gap = beyond - halfWidth;
          if (beyond >= CARRIAGEWAY_SPREAD && gap >= CARRIAGEWAY_GAP) continue;
          const from = shiftAt(way, station),
            to = shiftAt(way, station + 1);
          // By nearness: between two carriageways, what one is passes into what the other is.
          const weight = 1 / (away * away + 1);
          if (beyond < CARRIAGEWAY_SPREAD) {
            shifted += weight * (from + (to - from) * t);
            total += weight;
            if (beyond < nearest) nearest = beyond;
          }
          if (gap >= CARRIAGEWAY_GAP) continue;
          const alone0 = aloneAt(way, station),
            alone1 = aloneAt(way, station + 1);
          heights += weight * (alone0 + from + (alone1 + to - alone0 - from) * t);
          heightsTotal += weight;
          if (beyond < 0) on = Math.max(on, 1 - ease(away / way.halfWidth));
          const facing = Math.abs(sx * dx + sz * dz) / Math.sqrt(span2);
          along = Math.max(
            along,
            ease((facing - 0.5) / 0.3) * (1 - ease(Math.max(0, gap) / CARRIAGEWAY_GAP)),
          );
        }
      }
    let height = own;
    if (!leveled && total > 0)
      height += (shifted / total) * (1 - ease(nearest / CARRIAGEWAY_SPREAD));
    if (heightsTotal === 0 || (on === 0 && along === 0)) return height;
    const to = (heights / heightsTotal - height) * (leveled ? 0.5 : 1);
    return (
      height +
      on * to +
      Math.max(0, along - on) * Math.max(-CARRIAGEWAY_SHIFT, Math.min(CARRIAGEWAY_SHIFT, to))
    );
  };
  return {
    station(line, i) {
      const { points } = line;
      const way = wayOf.get(points);
      const x = points[i * 2] as number,
        z = points[i * 2 + 1] as number;
      if (!anyMoves()) return way ? aloneAt(way, i) : alone(points, i);
      const [dx, dz] = run(points, Math.max(0, i - 1), Math.min((points.length >> 1) - 1, i + 1));
      if (!way) return settled(undefined, line.halfWidth, x, z, dx, dz, alone(points, i), false);
      return settled(
        way.road,
        way.halfWidth,
        x,
        z,
        dx,
        dz,
        aloneAt(way, i) + shiftAt(way, i),
        besideAt(way, i),
      );
    },
    at(road, halfWidth, x, z, dx, dz, behind = Number.POSITIVE_INFINITY) {
      // Where the way stops behind the point, it reads no further, and comes to the ground there.
      const ex = x - dx * behind,
        ez = z - dz * behind;
      const stop = behind < ROAD_PROFILE_WINDOW && stopsAt(ex, ez);
      let own = roadProfileHeight(
        reference,
        x,
        z,
        dx,
        dz,
        ROAD_PROFILE_WINDOW,
        Number.POSITIVE_INFINITY,
        stop ? behind : Number.POSITIVE_INFINITY,
      );
      if (stop)
        own +=
          (reference(ex, ez) -
            roadProfileHeight(reference, ex, ez, dx, dz, ROAD_PROFILE_WINDOW, undefined, 0)) *
          endRise(behind);
      const shift = road !== undefined ? toward(true, road, halfWidth, x, z, dx, dz, own) : 0;
      return settled(road, halfWidth, x, z, dx, dz, own + shift, shift !== 0);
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
    if (!current || from > 0) {
      current = [clippedPoint(a, b, from)];
      pieces.push(current);
    }
    current.push(clippedPoint(a, b, to));
    if (to < 1) current = undefined;
  };
  // The four edges written out rather than as a list of [p, q] pairs: the main thread clips every
  // road of nine tiles per graded tile, and those pairs were a twentieth of all it allocated.
  for (let i = 0; i + 1 < line.length; i++) {
    const a = line[i] as TerrainSemanticPoint,
      b = line[i + 1] as TerrainSemanticPoint;
    const dx = b[0] - a[0],
      dz = b[1] - a[1];
    let t0 = 0,
      t1 = 1,
      inside = true;
    let p = -dx,
      q = a[0] - box[0];
    if (p === 0) {
      if (q < 0) inside = false;
    } else if (p < 0) t0 = Math.max(t0, q / p);
    else t1 = Math.min(t1, q / p);
    p = dx;
    q = box[2] - a[0];
    if (p === 0) {
      if (q < 0) inside = false;
    } else if (p < 0) t0 = Math.max(t0, q / p);
    else t1 = Math.min(t1, q / p);
    p = -dz;
    q = a[1] - box[1];
    if (p === 0) {
      if (q < 0) inside = false;
    } else if (p < 0) t0 = Math.max(t0, q / p);
    else t1 = Math.min(t1, q / p);
    p = dz;
    q = box[3] - a[1];
    if (p === 0) {
      if (q < 0) inside = false;
    } else if (p < 0) t0 = Math.max(t0, q / p);
    else t1 = Math.min(t1, q / p);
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

/** The point `t` of the way from `a` to `b`: `a` or `b` themselves at the ends. */
function clippedPoint(
  a: TerrainSemanticPoint,
  b: TerrainSemanticPoint,
  t: number,
): TerrainSemanticPoint {
  return t === 0 ? a : t === 1 ? b : [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
}

/**
 * Grade a tile's ground for the roads on it. Each road's cross-section is leveled at the height
 * of its profile (`roadProfileHeight` of `reference`, read along its centerline, and with the
 * other lines as `roadProfiles` reads them), out to a grid cell past its edge; beyond that the
 * ground blends back to what it was. Where roads are close the nearest one decides, so two
 * streets at different heights each keep their own bench and the block between them takes up the
 * difference, as a graded city block does. On a fine enough grid a vertex between roads at very
 * different heights is not shared at all: the road whose centerline is nearer keeps it, and the
 * cell beyond it stands in for the retaining wall.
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
  const pass = beginRoadEarthworks(heightfield, reference, {
    ...options,
    profiles: options.profiles ?? roadProfiles(reference, lines),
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
 * would rather not hand it the rest (a neighborhood's ways, sent to a worker). Counted from a
 * little farther off than a way's own grading reaches, since the ways are read together
 * (`roadProfiles`): a way that only begins where one that does reach ends still tells that one it
 * does not stop there, and a divided road's carriageway moves the profiles of the ways near it.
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
    (line.carriageway !== undefined ? ROAD_CARRIAGEWAY_REACH : ROAD_PROFILE_WINDOW + 2 * STATION);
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
  const read = await roadReferenceGround(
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
  if (!read) return heightfield;
  const ground = cappedReferenceGround(read, request.caps);
  const water = roadEarthworkWater(request.water, origin, tileSize);
  const pass = beginRoadEarthworks(heightfield, ground, {
    surfaceResolution: request.surfaceResolution,
    maxSpacing: request.maxSpacing,
    ...(water ? { water } : {}),
    profiles: roadProfiles(ground, request.lines, request.open),
  });
  if (!pass) return heightfield;
  for (const line of request.lines)
    pass.add({
      points: line.points,
      halfWidth: line.halfWidth,
      bounds: line.bounds,
      ...(line.heightCeilings ? { heightCeilings: line.heightCeilings } : {}),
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
  const { profiles } = options;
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
    const { points, bounds, heights, depths } = line;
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
        if (profiles) height = profiles.station(line, i);
        else {
          // Along the chord through the stations either side: the line's direction here.
          const before = Math.max(0, i - 1),
            after = Math.min(stations - 1, i + 1);
          const dx = (points[after * 2] as number) - (points[before * 2] as number),
            dz = (points[after * 2 + 1] as number) - (points[before * 2 + 1] as number);
          const length = Math.hypot(dx, dz) || 1;
          height = roadProfileHeight(
            reference,
            points[i * 2] as number,
            points[i * 2 + 1] as number,
            dx / length,
            dz / length,
          );
        }
        // An authored ground alignment caps the bench; it never adds fill.
        height = Math.min(height, line.heightCeilings?.[i] ?? Number.POSITIVE_INFINITY);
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
