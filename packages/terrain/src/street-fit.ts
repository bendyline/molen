/**
 * Streets fitted between the buildings that line them.
 *
 * A basemap rarely says how wide a street is. Protomaps keeps a road's class and drops its
 * `width` and `lanes`, so a street is drawn as wide as its class (`carriagewayWidth`): every
 * trunk road 12 m and four lanes, every residential street 6 m, each with a sidewalk inferred
 * along it where the frontage is built up. That is a fair guess for a North American arterial and
 * a poor one for much of the world. In Singaraja, Bali, Jalan Imam Bonjol is a trunk road (the
 * AH2) mapped with two lanes, and its walls stand a median 13.4 m apart: drawn at 12 m with its
 * sidewalks, a house front stood inside the asphalt at a quarter of the points along it, and the
 * kampung lanes (residential, a median 5-10 m wall to wall) ran through more houses. The
 * buildings were mapped where they stand; the street was guessed too wide. Over Qualla's zoom-13
 * tile of Singaraja, with every zoom-15 footprint composed in, a wall stood inside the drawn
 * carriageway at 12% of the points along its trunk roads and 23% along its residential streets;
 * fitted, at 0.1% and 1.6%.
 *
 * The footprints are the evidence the class lacks. Along every street drawn at its class width,
 * stations every few meters look sideways for the nearest wall on each side. Where a wall stands
 * inside the class width, the street is drawn narrower, its asphalt stopping a hand's width
 * (`TERRAIN_STREET_WALL_CLEARANCE`) short of the nearer wall. The street stays centered on its
 * mapped line, so the nearer wall decides. The width:
 * - comes in whole world units (meters), and never below a floor for the road's class
 *   (`terrainStreetWidthFloor`): two narrow lanes on a main road, a car's width and a little in a
 *   lane;
 * - is held for `NARROW_REACH` past each pinch, and a stretch shorter than `SHORTEST_STRETCH`
 *   takes its narrower neighbour's width, so a street does not wobble lot by lot;
 * - is written as the road's `width`, the measure every reader of the tile honours (the painter,
 *   its sidewalks and furniture, traffic lanes, scatter, turf, infill, the moving map), so they
 *   all agree. A road whose width changes part way is split there into features that meet end to
 *   end, as a basemap splits a road whose tags change; the painter miters such joins;
 * - is drawn as two lanes, not three round a turning lane, when a two-way street's width would
 *   be read as three lanes (8.25 to 11.5 m).
 *
 * The same walls say when a street is wider than its class. In Hollywood the residential streets
 * are 11 to 13 m from curb to curb and stand between walls 23 to 30 m apart; drawn at 6 m, each
 * was a lane through a field of bare ground, with nowhere to park. So each street is surveyed
 * first (`survey`): every `SURVEY_STATION` along it, the walls within `SURVEY_REACH` on each
 * side. Where at least `BUILT_SHARE` of its stations have one, the street's median room looks up
 * its width in a table of surveyed streets (street-widths.ts), by class, direction and part of
 * the world. A street is surveyed whole, by its name, so that it does not change width with every
 * gap in its frontage. It is drawn that wide except where a wall leaves no `WALK` for a sidewalk,
 * or where another way runs beside it: a sidewalk or a cycle track mapped as a way of its own, a
 * frontage road, the other carriageway. There it steps down to the next width in its table that
 * fits, and the narrowing above goes on from the class width.
 *
 * Out of town a main road is two lanes, whatever its class, and has no walls to say so. Where the
 * tile's evidence says little is built for a kilometer or so round it (road-setting.ts), a road is
 * drawn no wider than its table says for such country: a primary road between fields and through
 * the village on it 7 m, not 12 m and four lanes. It opens out to its town width a meter at a time
 * at the edge of the city. This part needs no footprints, so a tile whose footprints are missing
 * or generalized still draws its country roads as the finer tile does that takes its place. A
 * bridge, and a road graded up to one, is narrowed the same way at one width from end to end: what
 * crosses it is graded to clear its class width, and a narrower deck clears that too.
 *
 * A footprint the street still runs into, because the floor kept the street wider than the gap,
 * is cut back to the street's edge: the corners standing in the street are moved out to its edge
 * (the footprint keeps its outline otherwise). A footprint the mapped line runs through is cut
 * with polygon-clipping. One that would lose half its area or more is dropped. That is a slip in
 * the map, of the road's line or the building's, and drawing the building over the road is the
 * worse of the two outcomes.
 *
 * Left as mapped: a road with a mapped width or lane count, a tunnel, a road on another layer
 * that is no bridge, a ramp, a motorway, a service road, a path or a rail; a building raised off
 * the ground (a skybridge, an arcade's upper floors) or underground (a negative `layer`). Walls are
 * not looked for along a bridge or a road graded to one, nor in a tile whose footprints are
 * generalized (merged blocks, not walls).
 *
 * Where it runs: package-semantic-client.ts fits a feature tile after road grading, on its way
 * to the layer's renderer, so the grading keeps solving the plain road tiles it caches and
 * blends between neighbours, and everything that draws or drives the tile reads fitted streets.
 * Each tile fits its own roads against the footprints it holds, which include those in its clip
 * buffer, so a street crossing an edge mostly gets the same width on both sides; whole-unit
 * widths keep small differences in what each tile sees from showing. A coarse tile holding only
 * its largest footprints (`buildingCoverage`) fits its streets to those, the buildings it draws.
 *
 * Cost: a page's main thread does it once per pair of road and footprint lists, in 2 ms slices
 * (`withTerrainStreetsFittedSliced`). Measured warm over Singaraja: 23 ms for Qualla's zoom-13
 * tile (3,106 footprints, the largest of each zoom-15 tile), 21 ms for a zoom-15 tile (6,924),
 * 91 ms for the zoom-13 tile with every footprint (26,388). Walls are found by rays against a
 * grid of footprint edges, and a corner is moved rather than the footprint clipped, because
 * polygon-clipping took 0.2 ms a footprint and a dense tile cuts over a thousand.
 */
import polygonClipping, { type Polygon } from 'polygon-clipping';
import { CURB_PARKING_LANE } from './curb-parking';
import { pointInPolygon, polygonArea, ringSignedArea } from './polygon';
import { breathe } from './road-separation';
import {
  type RoadSpan,
  roadSettingRuns,
  type TerrainBuiltShare,
  taperedSpans,
  terrainBuiltShare,
} from './road-setting';
import { releaseScratch, takeScratch } from './scratch';
import {
  deriveTerrainSemanticTileContentHash,
  deriveTerrainSemanticTilePacket,
} from './semantic-packet';
import type {
  TerrainBuildingFeature,
  TerrainSemanticLine,
  TerrainSemanticPoint,
  TerrainSemanticPolygon,
  TerrainSemanticRing,
  TerrainSemanticTile,
  TerrainTransportationFeature,
} from './semantic-types';
import {
  TERRAIN_STREET_WIDTHS,
  type TerrainStreetWidthRow,
  type TerrainStreetWidths,
  terrainRoadSettingRows,
  terrainStreetWidthRows,
} from './street-widths';
import {
  inferLaneCount,
  isAeroway,
  isTransportLink,
  transportKind,
  transportWidth,
} from './transport-features';

/** World units (meters) left between a fitted street's asphalt and the nearer wall. */
export const TERRAIN_STREET_WALL_CLEARANCE = 0.6;
/** World units between the stations a street is measured at. */
const STATION = 3;
/** World units a narrowing is held on each side of the station that needed it. */
const NARROW_REACH = 12;
/** The shortest stretch of a street drawn at a width of its own, world units. */
const SHORTEST_STRETCH = 30;
/** A corner less than this far inside a fitted street is left; one further in is moved out. */
const CUT_FROM = 0.25;
/**
 * A wall seen this close outside a fitted street's edge may have a corner in the street between
 * two stations (a house turned to the street): its corners are checked too.
 */
const NEAR_CORNER = STATION / 2;
/** What a cut leaves between the street's edge and the cut wall, world units. */
const CUT_MARGIN = 0.15;
/** A footprint that would keep less than this share of its area is dropped instead of cut. */
const KEEP_SHARE = 0.5;
/** Pieces of a cut footprint smaller than this, square world units, are dropped. */
const SLIVER = 2;
/** A building whose base is raised more than this is not a wall at street level. */
const RAISED = 2;
/** World units between the stations a street's frontage is surveyed at. */
const SURVEY_STATION = 12;
/** How far to each side of its line a street's walls are looked for: a deep front yard. */
const SURVEY_REACH = 25;
/** Least share of a street's stations with a wall in reach for its frontage to set its width. */
const BUILT_SHARE = 0.35;
/** World units a widened street leaves between its asphalt and a wall: a sidewalk. */
const WALK = 2;
/** World units a widened street leaves between its asphalt and that of a way beside it. */
const BESIDE_GAP = 0.4;
/** World units two carriageways of a divided road leave between them as they widen: its median. */
const MEDIAN = 1.5;
/** How far to each side of its line a street looks for a way running beside it. */
const BESIDE_REACH = 14;
/** A way this near a street's line is the street itself, or crosses it there. */
const SAME_WAY = 1.5;
/** Edge of a cell of the wall grids, world units (doubled until a grid has few enough cells). */
const CELL = 8;
const MAX_CELLS = 1 << 21;

/**
 * The narrowest a fitted street of `category` (its `subclass ?? class`) is drawn, world units,
 * whatever its walls: two narrow lanes on a main road, less on a side street, a car's width and
 * a little in a residential lane or a living street (a Balinese gang is 2-3 m wall to wall).
 * `classWidth` is the width its class would draw it at.
 */
export function terrainStreetWidthFloor(category: string, classWidth: number): number {
  const value = category.toLowerCase();
  if (/motorway|trunk|primary/.test(value) || classWidth >= 12) return 6;
  if (/secondary/.test(value) || classWidth >= 8) return 5;
  if (/tertiary/.test(value)) return 4.5;
  return 3;
}

/** Lanes painted on a widened street of `category`, or undefined to read them from its width. */
function widenedLanes(category: string, oneway: boolean, width: number): number | undefined {
  // A through street between shops is two lanes with cars parked along both curbs, and its center
  // line says so; as wide a street with no lanes named would be painted three or four of them.
  if (category !== 'tertiary') return undefined;
  return oneway ? Math.max(1, Math.round((width - 2 * CURB_PARKING_LANE) / 3.3)) : 2;
}

/** Whether a road is a street above ground drawn at its class width. */
function unmeasured(feature: TerrainTransportationFeature): boolean {
  return (
    feature.width === undefined &&
    feature.lanes === undefined &&
    feature.tunnel !== true &&
    !isAeroway(feature) &&
    !isTransportLink(feature) &&
    transportKind(feature) === 'street'
  );
}

/** Whether a road is a bridge, or graded up to one. */
function raised(feature: TerrainTransportationFeature): boolean {
  return (
    feature.bridge === true ||
    feature.bridgeApproachProfile !== undefined ||
    feature.bridgeConnections !== undefined
  );
}

/** Whether a road is drawn at its class width and may be fitted to its walls. */
function fittable(feature: TerrainTransportationFeature): boolean {
  return unmeasured(feature) && !raised(feature) && (feature.layer ?? 0) === 0;
}

/**
 * Lanes painted on a street narrower than its class: two, not three round a turning lane, where
 * the width would be read as three. Only then: a lane count is also what gives a residential
 * street a center line.
 */
function narrowedLanes(feature: TerrainTransportationFeature, width: number): number | undefined {
  return feature.oneway !== true && inferLaneCount(feature, width) === 3 ? 2 : undefined;
}

/**
 * Whether a footprint is a wall at street level: not raised off the ground, and not underground
 * (a negative `layer`: a concourse or garage the streets run over, which is not drawn either).
 */
function standing(feature: TerrainBuildingFeature): boolean {
  return (
    !((feature.minHeight ?? 0) > RAISED) &&
    !((feature.layer ?? 0) < 0) &&
    feature.polygons.length > 0
  );
}

/** A uniform grid over boxes, as compressed rows: the items whose box touches each cell. */
class BoxGrid {
  readonly x0: number;
  readonly z0: number;
  readonly cell: number;
  readonly cols: number;
  readonly rows: number;
  readonly start: Int32Array;
  readonly items: Int32Array;

  /** `boxes`: minX, minZ, maxX, maxZ of each of `count` items. */
  constructor(boxes: Float64Array, count: number) {
    let minX = Number.POSITIVE_INFINITY,
      minZ = Number.POSITIVE_INFINITY,
      maxX = Number.NEGATIVE_INFINITY,
      maxZ = Number.NEGATIVE_INFINITY;
    for (let i = 0; i < count; i++) {
      minX = Math.min(minX, boxes[i * 4] as number);
      minZ = Math.min(minZ, boxes[i * 4 + 1] as number);
      maxX = Math.max(maxX, boxes[i * 4 + 2] as number);
      maxZ = Math.max(maxZ, boxes[i * 4 + 3] as number);
    }
    if (!(minX <= maxX)) {
      minX = minZ = maxX = maxZ = 0;
    }
    let cell = CELL;
    while (
      (Math.floor((maxX - minX) / cell) + 1) * (Math.floor((maxZ - minZ) / cell) + 1) >
      MAX_CELLS
    )
      cell *= 2;
    this.x0 = minX;
    this.z0 = minZ;
    this.cell = cell;
    this.cols = Math.floor((maxX - minX) / cell) + 1;
    this.rows = Math.floor((maxZ - minZ) / cell) + 1;
    const start = new Int32Array(this.cols * this.rows + 1);
    const { cols } = this;
    // Twice over the boxes: count each cell's items, then place them.
    let items = new Int32Array(0);
    // Working storage only (written whole before the second pass reads it): scratch, given back.
    const fill = takeScratch(Int32Array, cols * this.rows);
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < count; i++) {
        const c0 = Math.floor(((boxes[i * 4] as number) - minX) / cell);
        const r0 = Math.floor(((boxes[i * 4 + 1] as number) - minZ) / cell);
        const c1 = Math.floor(((boxes[i * 4 + 2] as number) - minX) / cell);
        const r1 = Math.floor(((boxes[i * 4 + 3] as number) - minZ) / cell);
        for (let r = r0; r <= r1; r++)
          for (let c = c0; c <= c1; c++) {
            const k = r * cols + c;
            if (pass === 0) start[k + 1] = (start[k + 1] as number) + 1;
            else {
              items[fill[k] as number] = i;
              fill[k] = (fill[k] as number) + 1;
            }
          }
      }
      if (pass === 0) {
        for (let k = 1; k < start.length; k++)
          start[k] = (start[k] as number) + (start[k - 1] as number);
        items = new Int32Array(start[start.length - 1] as number);
        fill.set(start.subarray(0, -1));
      }
    }
    releaseScratch(fill);
    this.start = start;
    this.items = items;
  }

  /** The cell holding (x, z), or -1 outside the grid. */
  cellAt(x: number, z: number): number {
    const c = Math.floor((x - this.x0) / this.cell);
    const r = Math.floor((z - this.z0) / this.cell);
    return c < 0 || r < 0 || c >= this.cols || r >= this.rows ? -1 : r * this.cols + c;
  }
}

/** A tile's walls: the edges of its ground-standing footprints, in world units, gridded. */
class Walls {
  /** x0, z0, x1, z1 per edge. */
  readonly edges: Float64Array;
  /** The building each edge belongs to. */
  readonly owners: Int32Array;
  readonly edgeGrid: BoxGrid;
  /** minX, minZ, maxX, maxZ per building (NaN for one that is not a wall). */
  readonly boxes: Float64Array;
  readonly buildingGrid: BoxGrid;
  private readonly seen: Uint32Array;
  private stamp = 0;
  /** Building of the last hit `cast` found. */
  owner = -1;

  constructor(
    readonly buildings: readonly TerrainBuildingFeature[],
    readonly tileSize: number,
  ) {
    let total = 0;
    for (const feature of buildings)
      if (standing(feature))
        for (const polygon of feature.polygons) {
          total += polygon.outer.length;
          for (const hole of polygon.holes ?? []) total += hole.length;
        }
    const edges = new Float64Array(total * 4);
    const edgeBoxes = new Float64Array(total * 4);
    const owners = new Int32Array(total);
    const boxes = new Float64Array(buildings.length * 4).fill(Number.NaN);
    let count = 0;
    const addRing = (ring: TerrainSemanticRing, index: number): void => {
      for (let i = 0; i < ring.length; i++) {
        const a = ring[i === 0 ? ring.length - 1 : i - 1] as TerrainSemanticPoint;
        const b = ring[i] as TerrainSemanticPoint;
        const x0 = a[0] * tileSize,
          z0 = a[1] * tileSize,
          x1 = b[0] * tileSize,
          z1 = b[1] * tileSize;
        if (!(Math.abs(x1 - x0) + Math.abs(z1 - z0) > 1e-6)) continue;
        const k = count * 4;
        edges[k] = x0;
        edges[k + 1] = z0;
        edges[k + 2] = x1;
        edges[k + 3] = z1;
        const minX = x0 < x1 ? x0 : x1,
          minZ = z0 < z1 ? z0 : z1,
          maxX = x0 < x1 ? x1 : x0,
          maxZ = z0 < z1 ? z1 : z0;
        edgeBoxes[k] = minX;
        edgeBoxes[k + 1] = minZ;
        edgeBoxes[k + 2] = maxX;
        edgeBoxes[k + 3] = maxZ;
        owners[count++] = index;
        // NaN until the building's first edge: every comparison with it fails.
        const box = index * 4;
        if (!((boxes[box] as number) <= minX)) boxes[box] = minX;
        if (!((boxes[box + 1] as number) <= minZ)) boxes[box + 1] = minZ;
        if (!((boxes[box + 2] as number) >= maxX)) boxes[box + 2] = maxX;
        if (!((boxes[box + 3] as number) >= maxZ)) boxes[box + 3] = maxZ;
      }
    };
    for (const [index, feature] of buildings.entries()) {
      if (!standing(feature)) continue;
      for (const polygon of feature.polygons) {
        addRing(polygon.outer, index);
        for (const hole of polygon.holes ?? []) addRing(hole, index);
      }
    }
    this.edges = edges.subarray(0, count * 4);
    this.owners = owners.subarray(0, count);
    this.edgeGrid = new BoxGrid(edgeBoxes, count);
    this.boxes = boxes;
    // Buildings that are not walls have NaN boxes: gridded as an empty box at the corner.
    const buildingBoxes = boxes.map((value) => (Number.isNaN(value) ? 0 : value));
    this.buildingGrid = new BoxGrid(buildingBoxes, buildings.length);
    this.seen = new Uint32Array(count);
  }

  get empty(): boolean {
    return this.owners.length === 0;
  }

  /**
   * Distance to the nearest wall a ray from (x, z) along unit (dx, dz) meets within `reach`
   * (`Infinity` for none); its building is left in `owner`.
   */
  cast(x: number, z: number, dx: number, dz: number, reach: number): number {
    this.stamp = (this.stamp + 1) >>> 0;
    if (this.stamp === 0) {
      this.seen.fill(0);
      this.stamp = 1;
    }
    const { edges, seen, stamp } = this;
    const grid = this.edgeGrid;
    const step = grid.cell / 4;
    let best = reach;
    let owner = -1;
    let last = -2;
    for (let t = 0; ; t += step) {
      const along = t < reach ? t : reach;
      const cell = grid.cellAt(x + dx * along, z + dz * along);
      if (cell !== last && cell >= 0) {
        last = cell;
        for (
          let k = grid.start[cell] as number, end = grid.start[cell + 1] as number;
          k < end;
          k++
        ) {
          const edge = grid.items[k] as number;
          if (seen[edge] === stamp) continue;
          seen[edge] = stamp;
          const ax = edges[edge * 4] as number;
          const az = edges[edge * 4 + 1] as number;
          const ex = (edges[edge * 4 + 2] as number) - ax;
          const ez = (edges[edge * 4 + 3] as number) - az;
          const denominator = dx * ez - dz * ex;
          if (denominator > -1e-12 && denominator < 1e-12) continue;
          const ox = ax - x;
          const oz = az - z;
          const distance = (ox * ez - oz * ex) / denominator;
          if (!(distance >= 0 && distance < best)) continue;
          const u = (ox * dz - oz * dx) / denominator;
          if (u >= 0 && u <= 1) {
            best = distance;
            owner = this.owners[edge] as number;
          }
        }
      }
      if (along >= reach) break;
    }
    this.owner = owner;
    return owner < 0 ? Number.POSITIVE_INFINITY : best;
  }

  /** The footprint (x, z) stands inside, or -1. */
  inside(x: number, z: number): number {
    const grid = this.buildingGrid;
    const cell = grid.cellAt(x, z);
    if (cell < 0) return -1;
    let point: TerrainSemanticPoint | undefined;
    for (let k = grid.start[cell] as number, end = grid.start[cell + 1] as number; k < end; k++) {
      const index = grid.items[k] as number;
      const box = this.boxes;
      if (
        !(
          x >= (box[index * 4] as number) &&
          x <= (box[index * 4 + 2] as number) &&
          z >= (box[index * 4 + 1] as number) &&
          z <= (box[index * 4 + 3] as number)
        )
      )
        continue;
      point ??= [x / this.tileSize, z / this.tileSize];
      const feature = this.buildings[index] as TerrainBuildingFeature;
      for (const polygon of feature.polygons) if (pointInPolygon(point, polygon)) return index;
    }
    return -1;
  }
}

/** The ways of a tile a street may run beside, in world units, gridded. */
class Beside {
  readonly edges: Float64Array;
  /** Each edge's half width: what a street beside it keeps clear of its line. */
  readonly halves: Float64Array;
  /** 1 where the edge's way is one-way: perhaps the other carriageway. */
  readonly oneWay: Uint8Array;
  readonly grid: BoxGrid;

  constructor(features: readonly TerrainTransportationFeature[], tileSize: number) {
    const edges: number[] = [];
    const halves: number[] = [];
    const oneWay: number[] = [];
    for (const feature of features) {
      const kind = transportKind(feature);
      // Rails run in the street (a tram's), and other layers over or under it.
      if (kind === 'rail' || isAeroway(feature) || (feature.layer ?? 0) !== 0) continue;
      if (feature.tunnel === true) continue;
      const half = transportWidth(feature, kind) / 2;
      for (const line of feature.lines)
        for (let i = 1; i < line.length; i++) {
          const a = line[i - 1] as TerrainSemanticPoint;
          const b = line[i] as TerrainSemanticPoint;
          edges.push(a[0] * tileSize, a[1] * tileSize, b[0] * tileSize, b[1] * tileSize);
          halves.push(half);
          oneWay.push(kind === 'street' && feature.oneway === true ? 1 : 0);
        }
    }
    this.edges = Float64Array.from(edges);
    this.halves = Float64Array.from(halves);
    this.oneWay = Uint8Array.from(oneWay);
    const boxes = new Float64Array(edges.length);
    for (let k = 0; k < edges.length; k += 4) {
      boxes[k] = Math.min(edges[k] as number, edges[k + 2] as number);
      boxes[k + 1] = Math.min(edges[k + 1] as number, edges[k + 3] as number);
      boxes[k + 2] = Math.max(edges[k] as number, edges[k + 2] as number);
      boxes[k + 3] = Math.max(edges[k + 1] as number, edges[k + 3] as number);
    }
    this.grid = new BoxGrid(boxes, halves.length);
  }

  /**
   * Half the width a street has from (x, z) along its unit normal (nx, nz) before it meets the
   * asphalt of a way running beside it, within `BESIDE_REACH` (`Infinity` for none). A way at
   * more than about 35 degrees to the street crosses it, and does not count. Beside a one-way
   * street (`oneWay`), another may be the other carriageway and widen as it does, so the two share
   * what lies between them, and a median stays: each measured against the other's class width, they
   * met in the middle.
   */
  room(x: number, z: number, nx: number, nz: number, oneWay: boolean): number {
    const { edges, grid, halves } = this;
    const step = grid.cell / 4;
    let best = Number.POSITIVE_INFINITY;
    let last = -2;
    for (let t = 0; t <= BESIDE_REACH; t += step) {
      const cell = grid.cellAt(x + nx * t, z + nz * t);
      if (cell === last || cell < 0) continue;
      last = cell;
      for (let k = grid.start[cell] as number; k < (grid.start[cell + 1] as number); k++) {
        const edge = grid.items[k] as number;
        const ax = edges[edge * 4] as number;
        const az = edges[edge * 4 + 1] as number;
        const ex = (edges[edge * 4 + 2] as number) - ax;
        const ez = (edges[edge * 4 + 3] as number) - az;
        const across = nx * ez - nz * ex;
        if (!(across * across > 0.67 * (ex * ex + ez * ez))) continue;
        const ox = ax - x;
        const oz = az - z;
        const distance = (ox * ez - oz * ex) / across;
        if (!(distance >= SAME_WAY && distance <= BESIDE_REACH)) continue;
        const u = (ox * nz - oz * nx) / across;
        if (!(u >= 0 && u <= 1)) continue;
        let room = distance - (halves[edge] as number) - BESIDE_GAP;
        if (oneWay && this.oneWay[edge] === 1) room = Math.min(room, (distance - MEDIAN) / 2);
        if (room < best) best = room;
      }
    }
    return best;
  }
}

/** A street as its frontage was surveyed: the width it is drawn at where nothing is in the way. */
interface Surveyed {
  width: number;
  /** Its class's rows, for the widths between the class's and this one. */
  rows: readonly TerrainStreetWidthRow[];
  oneWay: boolean;
}

/** The stations of one line: typed columns, one entry per station. */
interface Stations {
  count: number;
  /** Distance along the line, world units. */
  at: Float64Array;
  x: Float64Array;
  z: Float64Array;
  /**
   * The width each station's walls allow, whole units, between the floor and the class width; on
   * a street its frontage widens, one of its table's widths, up to the surveyed one.
   */
  allowed: Float64Array;
  /** Nearest wall left and right: building (-1 none) and distance from the line. */
  leftOwner: Int32Array;
  left: Float64Array;
  rightOwner: Int32Array;
  right: Float64Array;
  /** The building the line runs inside at each station, or -1. */
  inside: Int32Array;
}

/** A stretch of a line drawn at one width: stations `from` to `to` inclusive. */
interface Stretch {
  from: number;
  to: number;
  width: number;
}

/** Stretches of a line by width: narrowings held `NARROW_REACH` each way, short ones merged. */
function stretchesOf(stations: Stations): Stretch[] {
  const { count, allowed, at } = stations;
  const reach = Math.round(NARROW_REACH / STATION);
  const stretches: Stretch[] = [];
  for (let i = 0; i < count; i++) {
    let width = Number.POSITIVE_INFINITY;
    for (let j = Math.max(0, i - reach); j <= Math.min(count - 1, i + reach); j++)
      if ((allowed[j] as number) < width) width = allowed[j] as number;
    const last = stretches.at(-1);
    if (last !== undefined && last.width === width) last.to = i;
    else stretches.push({ from: i, to: i, width });
  }
  const span = (s: Stretch): number => (at[s.to] as number) - (at[s.from] as number) + STATION;
  // A short stretch takes the width of its wider narrower neighbour: never wider than it was,
  // so no wall a stretch cleared comes back inside it.
  for (let changed = true; changed && stretches.length > 1; ) {
    changed = false;
    for (let i = 0; i < stretches.length; i++) {
      const s = stretches[i] as Stretch;
      if (span(s) >= SHORTEST_STRETCH) continue;
      const before = stretches[i - 1];
      const after = stretches[i + 1];
      let into: Stretch | undefined;
      for (const n of [before, after])
        if (n !== undefined && n.width < s.width && (into === undefined || n.width > into.width))
          into = n;
      if (into === undefined) continue;
      into.from = Math.min(into.from, s.from);
      into.to = Math.max(into.to, s.to);
      stretches.splice(i, 1);
      // Neighbours of one width may meet now: join them.
      for (let j = stretches.length - 1; j > 0; j--) {
        const a = stretches[j - 1] as Stretch;
        const b = stretches[j] as Stretch;
        if (a.width === b.width) {
          a.to = b.to;
          stretches.splice(j, 1);
        }
      }
      changed = true;
      break;
    }
  }
  return stretches;
}

/** The weighted median of value, weight pairs, and their whole weight; undefined for none. */
function weightedMedian(pairs: readonly number[]): { median: number; weight: number } | undefined {
  const order: number[] = [];
  let weight = 0;
  for (let i = 0; i < pairs.length; i += 2) {
    order.push(i);
    weight += pairs[i + 1] as number;
  }
  order.sort((a, b) => (pairs[a] as number) - (pairs[b] as number) || a - b);
  let sum = 0;
  for (const i of order) {
    sum += pairs[i + 1] as number;
    if (sum >= weight / 2) return { median: pairs[i] as number, weight };
  }
  return undefined;
}

/** A line's vertices without repeats, and their distances along it in world units. */
function measureLine(
  line: TerrainSemanticLine,
  tileSize: number,
): { line: TerrainSemanticLine; distances: number[] } {
  const kept: TerrainSemanticLine = [];
  const distances: number[] = [];
  let length = 0;
  for (const point of line) {
    if (!Number.isFinite(point[0]) || !Number.isFinite(point[1])) continue;
    const previous = kept.at(-1);
    const step =
      previous === undefined
        ? 0
        : Math.hypot(point[0] - previous[0], point[1] - previous[1]) * tileSize;
    if (previous !== undefined && step < 1e-4) continue;
    length += step;
    kept.push(point);
    distances.push(length);
  }
  return { line: kept, distances };
}

/** The part of a line from `from` to `to` world units along it, in tile units. */
function sliceLine(
  line: TerrainSemanticLine,
  distances: readonly number[],
  from: number,
  to: number,
): TerrainSemanticLine {
  const at = (distance: number): TerrainSemanticPoint => {
    let i = 1;
    while (i < distances.length - 1 && (distances[i] as number) < distance) i++;
    const d0 = distances[i - 1] as number;
    const d1 = distances[i] as number;
    const t = d1 > d0 ? Math.max(0, Math.min(1, (distance - d0) / (d1 - d0))) : 0;
    const a = line[i - 1] as TerrainSemanticPoint;
    const b = line[i] as TerrainSemanticPoint;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  };
  const out: TerrainSemanticLine = [at(from)];
  for (let i = 0; i < line.length; i++) {
    const d = distances[i] as number;
    if (d > from && d < to) out.push(line[i] as TerrainSemanticPoint);
  }
  out.push(at(to));
  return out;
}

/**
 * What a street is surveyed as: all of its name, class and direction in the tile, or one line of
 * a street with no name.
 */
function streetKey(feature: TerrainTransportationFeature, index: number, line: number): string {
  const street = `${feature.subclass ?? feature.class}/${feature.oneway === true ? 1 : 0}`;
  return feature.name ? `${street}/${feature.name}` : `${street}//${index}/${line}`;
}

/** Measures a tile's walls once and fits its streets to them. */
class StreetFitter {
  /**
   * Strips of fitted carriageway each building is cut back from, by building index: ax, az,
   * bx, bz and half width per strip.
   */
  readonly strips = new Map<number, number[]>();
  /** Buildings a mapped line runs through. */
  readonly crossed = new Set<number>();
  /** The streets their frontages widen, by `streetKey`. */
  private readonly surveyed = new Map<string, Surveyed>();
  private beside: Beside | undefined;

  constructor(
    private readonly walls: Walls,
    private readonly widths: TerrainStreetWidths,
    private readonly share?: TerrainBuiltShare,
  ) {}

  /** The widest a measured line is drawn anywhere along it, up to its class width. */
  private widest(
    feature: TerrainTransportationFeature,
    line: TerrainSemanticLine,
    distances: readonly number[],
    classWidth: number,
  ): number {
    const runs = line.length < 2 ? undefined : this.setting(feature, line, distances);
    return runs === undefined
      ? classWidth
      : Math.min(classWidth, Math.max(...runs.map((run) => run.width)));
  }

  /**
   * The features to draw in place of a bridge or a road graded up to one, or undefined when all of
   * it keeps its class width. Each line keeps one width from end to end, since its deck or its
   * grade is made for the whole of it: a two-lane road does not open out over every stream.
   */
  carry(feature: TerrainTransportationFeature): TerrainTransportationFeature[] | undefined {
    const classWidth = transportWidth(feature, 'street');
    const pieces = feature.lines.map((original): RoadPiece => {
      const { line, distances } = measureLine(original, this.walls.tileSize);
      const width = this.widest(feature, line, distances, classWidth);
      return width === classWidth ? { line: original } : { line: original, width };
    });
    return pieces.some((piece) => piece.width !== undefined)
      ? piecesAtWidths(feature, classWidth, pieces)
      : undefined;
  }

  /**
   * The stretches of a measured line by the widest the country round them lets it be drawn, or
   * undefined when nothing holds it in.
   */
  setting(
    feature: TerrainTransportationFeature,
    line: TerrainSemanticLine,
    distances: readonly number[],
  ): RoadSpan[] | undefined {
    const category = feature.subclass ?? feature.class;
    const rows = terrainRoadSettingRows(this.widths, category, feature.oneway === true);
    if (this.share === undefined || rows === undefined) return undefined;
    const { tileSize } = this.walls;
    let i = 1;
    const at = (distance: number): readonly [number, number] => {
      // Asked in order along the line.
      while (i < distances.length - 1 && (distances[i] as number) < distance) i++;
      const a = line[i - 1] as TerrainSemanticPoint;
      const b = line[i] as TerrainSemanticPoint;
      const d0 = distances[i - 1] as number;
      const t = (distance - d0) / ((distances[i] as number) - d0 || 1);
      return [(a[0] + (b[0] - a[0]) * t) * tileSize, (a[1] + (b[1] - a[1]) * t) * tileSize];
    };
    const runs = roadSettingRuns(distances.at(-1) ?? 0, at, this.share, rows, tileSize);
    return runs.some((run) => run.width !== Number.POSITIVE_INFINITY) ? runs : undefined;
  }

  /**
   * Measure the frontage of every fittable street and find those it widens. Pauses (yields)
   * after each road. Call it once, before `fit`.
   */
  *survey(
    transportation: readonly TerrainTransportationFeature[],
  ): Generator<undefined, void, undefined> {
    const { tileSize } = this.walls;
    const streets = new Map<
      string,
      { stations: number; rooms: number[]; feature: TerrainTransportationFeature }
    >();
    for (const [index, feature] of transportation.entries()) {
      if (!fittable(feature)) continue;
      const category = feature.subclass ?? feature.class;
      if (terrainStreetWidthRows(this.widths, category, feature.oneway === true) === undefined)
        continue;
      for (const [lineIndex, line] of feature.lines.entries()) {
        const key = streetKey(feature, index, lineIndex);
        let street = streets.get(key);
        if (street === undefined) {
          street = { stations: 0, rooms: [], feature };
          streets.set(key, street);
        }
        for (let i = 1; i < line.length; i++) {
          const a = line[i - 1] as TerrainSemanticPoint;
          const b = line[i] as TerrainSemanticPoint;
          const dx = (b[0] - a[0]) * tileSize;
          const dz = (b[1] - a[1]) * tileSize;
          const length = Math.sqrt(dx * dx + dz * dz);
          if (!(length > 1)) continue;
          const count = Math.max(1, Math.round(length / SURVEY_STATION));
          const nx = -dz / length;
          const nz = dx / length;
          for (let k = 0; k < count; k++) {
            const t = (k + 0.5) / count;
            const x = a[0] * tileSize + dx * t;
            const z = a[1] * tileSize + dz * t;
            // Weighed by length: a curve's short segments hold a station each.
            const weight = length / count / SURVEY_STATION;
            street.stations += weight;
            const left = this.walls.cast(x, z, nx, nz, SURVEY_REACH);
            const right = this.walls.cast(x, z, -nx, -nz, SURVEY_REACH);
            if (left === Number.POSITIVE_INFINITY && right === Number.POSITIVE_INFINITY) continue;
            // Open on one side (a park, a yard's gap): as if the walls stood alike on both.
            const room =
              left === Number.POSITIVE_INFINITY
                ? right * 2
                : right === Number.POSITIVE_INFINITY
                  ? left * 2
                  : left + right;
            street.rooms.push(room, weight);
          }
        }
      }
      yield;
    }
    for (const [key, { stations, rooms, feature }] of streets) {
      const built = weightedMedian(rooms);
      if (built === undefined || !(built.weight >= stations * BUILT_SHARE)) continue;
      const category = feature.subclass ?? feature.class;
      const rows = terrainStreetWidthRows(this.widths, category, feature.oneway === true) ?? [];
      let width = 0;
      for (const [room, wide] of rows) if (built.median >= room) width = Math.max(width, wide);
      if (width > transportWidth(feature, 'street'))
        this.surveyed.set(key, { width, rows, oneWay: feature.oneway === true });
    }
    if (this.surveyed.size > 0) this.beside = new Beside(transportation, tileSize);
  }

  /** Stations every `STATION` units along a measured line, each with the width it allows. */
  private stations(
    line: TerrainSemanticLine,
    distances: readonly number[],
    classWidth: number,
    floor: number,
    surveyed: Surveyed | undefined,
  ): Stations {
    const { walls } = this;
    const beside = surveyed === undefined ? undefined : this.beside;
    const { tileSize } = walls;
    const length = distances.at(-1) ?? 0;
    const reach = Math.max(
      classWidth / 2 + TERRAIN_STREET_WALL_CLEARANCE,
      surveyed === undefined ? 0 : surveyed.width / 2 + WALK,
    );
    const count = Math.max(2, Math.ceil(length / STATION) + 1);
    const s: Stations = {
      count,
      at: new Float64Array(count),
      x: new Float64Array(count),
      z: new Float64Array(count),
      allowed: new Float64Array(count).fill(surveyed?.width ?? classWidth),
      leftOwner: new Int32Array(count).fill(-1),
      left: new Float64Array(count).fill(Number.POSITIVE_INFINITY),
      rightOwner: new Int32Array(count).fill(-1),
      right: new Float64Array(count).fill(Number.POSITIVE_INFINITY),
      inside: new Int32Array(count).fill(-1),
    };
    let segment = 1;
    for (let i = 0; i < count; i++) {
      const at = (length * i) / (count - 1);
      while (segment < distances.length - 1 && (distances[segment] as number) < at) segment++;
      const a = line[segment - 1] as TerrainSemanticPoint;
      const b = line[segment] as TerrainSemanticPoint;
      const d0 = distances[segment - 1] as number;
      const d1 = distances[segment] as number;
      const t = d1 > d0 ? (at - d0) / (d1 - d0) : 0;
      const x = (a[0] + (b[0] - a[0]) * t) * tileSize;
      const z = (a[1] + (b[1] - a[1]) * t) * tileSize;
      const run = d1 - d0 || 1;
      const nx = -((b[1] - a[1]) * tileSize) / run;
      const nz = ((b[0] - a[0]) * tileSize) / run;
      s.at[i] = at;
      s.x[i] = x;
      s.z[i] = z;
      const inside = walls.inside(x, z);
      if (inside >= 0) {
        // The line runs through a footprint, a slip in the map: the street keeps to its floor
        // here and the footprint is cut back (see the module comment).
        s.inside[i] = inside;
        s.allowed[i] = floor;
        continue;
      }
      const left = walls.cast(x, z, nx, nz, reach);
      s.leftOwner[i] = walls.owner;
      s.left[i] = left;
      const right = walls.cast(x, z, -nx, -nz, reach);
      s.rightOwner[i] = walls.owner;
      s.right[i] = right;
      const wall = Math.min(left, right);
      const room = 2 * (wall - TERRAIN_STREET_WALL_CLEARANCE);
      if (room < classWidth) s.allowed[i] = Math.max(floor, Math.floor(room));
      else if (surveyed !== undefined) {
        const free =
          2 *
          Math.min(
            wall - WALK,
            beside?.room(x, z, nx, nz, surveyed.oneWay) ?? Number.POSITIVE_INFINITY,
            beside?.room(x, z, -nx, -nz, surveyed.oneWay) ?? Number.POSITIVE_INFINITY,
          );
        if (free < surveyed.width) {
          let width = classWidth;
          for (const [, wide] of surveyed.rows) if (wide <= free && wide > width) width = wide;
          s.allowed[i] = width;
        }
      }
    }
    return s;
  }

  /** Note the buildings a fitted stretch still runs into, with the strips to cut them back to. */
  private noteCuts(s: Stations, stretches: readonly Stretch[]): void {
    const widths = new Float64Array(s.count);
    for (const stretch of stretches) widths.fill(stretch.width, stretch.from, stretch.to + 1);
    const note = (owner: number, i: number): void => {
      let list = this.strips.get(owner);
      if (list === undefined) {
        list = [];
        this.strips.set(owner, list);
      }
      for (const j of [i - 1, i + 1]) {
        if (j < 0 || j >= s.count) continue;
        // The street between two stations is as wide as the wider of their stretches.
        const half = Math.max(widths[i] as number, widths[j] as number) / 2 + CUT_MARGIN;
        list.push(s.x[i] as number, s.z[i] as number, s.x[j] as number, s.z[j] as number, half);
      }
    };
    for (let i = 0; i < s.count; i++) {
      const half = (widths[i] as number) / 2;
      const inside = s.inside[i] as number;
      if (inside >= 0) {
        this.crossed.add(inside);
        note(inside, i);
        continue;
      }
      const reach = half + NEAR_CORNER;
      if ((s.left[i] as number) < reach) note(s.leftOwner[i] as number, i);
      if ((s.right[i] as number) < reach && s.rightOwner[i] !== s.leftOwner[i])
        note(s.rightOwner[i] as number, i);
    }
  }

  /**
   * The features to draw in place of `feature` (the tile's `index`th), fitted to the walls along
   * it, or undefined when all of it keeps its class width.
   */
  fit(
    feature: TerrainTransportationFeature,
    index: number,
  ): TerrainTransportationFeature[] | undefined {
    const category = feature.subclass ?? feature.class;
    const classWidth = transportWidth(feature, 'street');
    const floor = terrainStreetWidthFloor(category, classWidth);
    if (!(classWidth > floor)) return undefined;
    const pieces: RoadPiece[] = [];
    let changed = false;
    for (const [lineIndex, original] of feature.lines.entries()) {
      const { line, distances } = measureLine(original, this.walls.tileSize);
      const length = distances.at(-1) ?? 0;
      if (line.length < 2 || length < STATION) {
        // A few meters between two pieces of one road, which are narrowed as it is.
        const width = this.widest(feature, line, distances, classWidth);
        if (width === classWidth) pieces.push({ line: original });
        else {
          changed = true;
          pieces.push({ line: original, width });
        }
        continue;
      }
      const surveyed = this.surveyed.get(streetKey(feature, index, lineIndex));
      const setting = this.setting(feature, line, distances);
      let spans: RoadSpan[];
      if (this.walls.empty) {
        if (setting === undefined) {
          pieces.push({ line: original });
          continue;
        }
        spans = joinedSpans(
          setting.map((run) => ({ ...run, width: Math.min(run.width, classWidth) })),
        );
      } else {
        const stations = this.stations(line, distances, classWidth, floor, surveyed);
        if (setting !== undefined) {
          let run = 0;
          for (let i = 0; i < stations.count; i++) {
            while (
              run < setting.length - 1 &&
              (stations.at[i] as number) >= (setting[run] as RoadSpan).to
            )
              run++;
            stations.allowed[i] = Math.min(
              stations.allowed[i] as number,
              (setting[run] as RoadSpan).width,
            );
          }
        }
        const stretches = stretchesOf(stations);
        // Stretches become pieces of the line, their ends halfway between stations.
        const bound = (index: number): number =>
          index <= 0
            ? 0
            : index >= stations.count
              ? length
              : ((stations.at[index - 1] as number) + (stations.at[index] as number)) / 2;
        spans = stretches.map(({ from, to, width }) => ({
          from: bound(from),
          to: bound(to + 1),
          width,
        }));
        if (spans.some((span) => span.width !== classWidth)) this.noteCuts(stations, stretches);
      }
      if (spans.every((span) => span.width === classWidth)) {
        pieces.push({ line: original });
        continue;
      }
      changed = true;
      // One width all along: the line as mapped, with nothing to split.
      if (spans.length === 1) {
        pieces.push({ line: original, width: (spans[0] as RoadSpan).width });
        continue;
      }
      // Where the road leaves the country it opens out by steps; a pinch between walls does not.
      const held = (span: RoadSpan): boolean =>
        setting?.some((run) => run.width === span.width) === true;
      for (const span of taperedSpans(spans, held)) {
        const piece = sliceLine(line, distances, span.from, span.to);
        pieces.push(
          span.width === classWidth ? { line: piece } : { line: piece, width: span.width },
        );
      }
    }
    return changed ? piecesAtWidths(feature, classWidth, pieces) : undefined;
  }
}

/** A piece of a road and the width it is drawn at; none: its class width. */
interface RoadPiece {
  line: TerrainSemanticLine;
  width?: number;
}

/** A road cut into pieces, one feature per width; class-width pieces carry no width, as before. */
function piecesAtWidths(
  feature: TerrainTransportationFeature,
  classWidth: number,
  pieces: readonly RoadPiece[],
): TerrainTransportationFeature[] {
  const byWidth = new Map<number | undefined, TerrainSemanticLine[]>();
  for (const { line, width } of pieces) {
    const list = byWidth.get(width);
    if (list === undefined) byWidth.set(width, [line]);
    else list.push(line);
  }
  return [...byWidth].map(([width, lines]) => {
    if (width === undefined) return { ...feature, lines };
    const lanes =
      width > classWidth
        ? widenedLanes(feature.subclass ?? feature.class, feature.oneway === true, width)
        : narrowedLanes(feature, width);
    return { ...feature, lines, width, ...(lanes !== undefined ? { lanes } : {}) };
  });
}

/** Spans that meet end to end, those of one width joined. */
function joinedSpans(spans: readonly RoadSpan[]): RoadSpan[] {
  const out: RoadSpan[] = [];
  for (const span of spans) {
    const last = out.at(-1);
    if (last !== undefined && last.width === span.width) last.to = span.to;
    else out.push({ ...span });
  }
  return out;
}

/**
 * A ring with each vertex standing more than `CUT_FROM` inside a strip's street moved straight
 * out to the strip's edge, in tile units: the ring itself when none is, undefined when one sits
 * on a strip's center line (no side to move it to).
 */
function pushedRing(
  ring: TerrainSemanticRing,
  strips: readonly number[],
  tileSize: number,
): TerrainSemanticRing | undefined {
  let out: TerrainSemanticRing | undefined;
  for (const [index, point] of ring.entries()) {
    let x = point[0] * tileSize;
    let z = point[1] * tileSize;
    let moved = false;
    // Twice over, for a corner pushed out of one strip into the next round a bend.
    for (let pass = 0; pass < 2; pass++)
      for (let k = 0; k < strips.length; k += 5) {
        const ax = strips[k] as number,
          az = strips[k + 1] as number;
        const ex = (strips[k + 2] as number) - ax,
          ez = (strips[k + 3] as number) - az;
        const half = strips[k + 4] as number;
        const l = ex * ex + ez * ez;
        const t = l > 0 ? Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / l)) : 0;
        const cx = ax + ex * t,
          cz = az + ez * t;
        const d = Math.hypot(x - cx, z - cz);
        // A strip's half is the street's and the cut's margin; a corner nearer the edge stays.
        if (d >= (moved ? half : half - CUT_MARGIN - CUT_FROM)) continue;
        if (d < 1e-6) return undefined;
        x = cx + ((x - cx) / d) * half;
        z = cz + ((z - cz) / d) * half;
        moved = true;
      }
    if (moved) {
      out ??= ring.slice(0, index);
      out.push([x / tileSize, z / tileSize]);
    } else out?.push(point);
  }
  return out ?? ring;
}

/**
 * Points per world unit of the grid the clipper's input is rounded to (a millimetre).
 * polygon-clipping 0.15.7 can loop forever on edges that nearly coincide: a strip is noted from
 * the stations at both of its ends, so each comes twice, its corners differing in the last bits,
 * and strips round a bend overlap. One footprint under 2 km of Lower Manhattan streets with 719
 * such strips never returned, and the page froze (2026-11-28). On a millimetre grid the
 * near-coincident corners coincide exactly, which the clipper handles: the same cut took 67 ms.
 */
const CLIP_GRID = 1000;

/** A world-unit coordinate on the clipper's grid. */
function onClipGrid(value: number): number {
  return Math.round(value * CLIP_GRID) / CLIP_GRID;
}

function closedRing(ring: TerrainSemanticRing, scale: number): [number, number][] {
  const out = ring.map((point): [number, number] => [
    onClipGrid(point[0] * scale),
    onClipGrid(point[1] * scale),
  ]);
  const first = out[0];
  const last = out.at(-1);
  if (first !== undefined && last !== undefined && (first[0] !== last[0] || first[1] !== last[1]))
    out.push([first[0], first[1]]);
  return out;
}

function openRing(ring: readonly [number, number][], scale: number): TerrainSemanticRing {
  const out = ring.map((point): TerrainSemanticPoint => [point[0] / scale, point[1] / scale]);
  const first = out[0];
  const last = out.at(-1);
  if (out.length > 1 && first !== undefined && last !== undefined)
    if (first[0] === last[0] && first[1] === last[1]) out.pop();
  return out;
}

/** A footprint minus its strips, by polygon-clipping (for one the mapped line runs through). */
function clippedPolygons(
  feature: TerrainBuildingFeature,
  strips: readonly number[],
  tileSize: number,
): TerrainSemanticPolygon[] | undefined {
  const clips: Polygon[] = [];
  for (let k = 0; k < strips.length; k += 5) {
    const ax = strips[k] as number,
      az = strips[k + 1] as number;
    const bx = strips[k + 2] as number,
      bz = strips[k + 3] as number;
    const half = strips[k + 4] as number;
    const length = Math.hypot(bx - ax, bz - az) || 1;
    const dx = (bx - ax) / length,
      dz = (bz - az) / length;
    // Lengthened a little past both stations, so strips round a bend overlap.
    const sx = ax - dx * half * 0.5,
      sz = az - dz * half * 0.5,
      tx = bx + dx * half * 0.5,
      tz = bz + dz * half * 0.5;
    const nx = -dz * half,
      nz = dx * half;
    const corners = [
      [sx + nx, sz + nz],
      [tx + nx, tz + nz],
      [tx - nx, tz - nz],
      [sx - nx, sz - nz],
    ].map(([x, z]): [number, number] => [onClipGrid(x as number), onClipGrid(z as number)]);
    clips.push([[...corners, corners[0] as [number, number]]]);
  }
  try {
    const subject = feature.polygons.map(
      (polygon): Polygon => [
        closedRing(polygon.outer, tileSize),
        ...(polygon.holes ?? []).map((hole) => closedRing(hole, tileSize)),
      ],
    );
    return polygonClipping.difference(subject, ...clips).map((polygon): TerrainSemanticPolygon => {
      const [outer, ...holes] = polygon.map((ring) => openRing(ring, tileSize));
      return holes.length > 0
        ? { outer: outer as TerrainSemanticRing, holes }
        : { outer: outer as TerrainSemanticRing };
    });
  } catch {
    // A footprint the clipper cannot read is left as it was.
    return undefined;
  }
}

/**
 * A footprint with its corners in the street moved out to the street's edge: null when none
 * is in the street, undefined when they cannot be moved (see `pushedRing`).
 */
function pushedPolygons(
  feature: TerrainBuildingFeature,
  strips: readonly number[],
  tileSize: number,
): TerrainSemanticPolygon[] | null | undefined {
  const out: TerrainSemanticPolygon[] = [];
  let changed = false;
  for (const polygon of feature.polygons) {
    const outer = pushedRing(polygon.outer, strips, tileSize);
    if (outer === undefined) return undefined;
    // A ring turned inside out by the move (a footprint wrapped round the street) is clipped.
    if (Math.sign(ringSignedArea(outer)) !== Math.sign(ringSignedArea(polygon.outer)))
      return undefined;
    const holes: TerrainSemanticRing[] = [];
    for (const hole of polygon.holes ?? []) {
      const moved = pushedRing(hole, strips, tileSize);
      if (moved === undefined) return undefined;
      holes.push(moved);
      if (moved !== hole) changed = true;
    }
    if (outer !== polygon.outer) changed = true;
    out.push(holes.length > 0 ? { outer, holes } : { outer });
  }
  return changed ? out : null;
}

/** Footprints cut between pauses of a sliced fit. */
const CUTS_PER_STEP = 32;

/**
 * Footprints cut back from the strips of fitted street they run into, or dropped when a cut
 * would leave less than `KEEP_SHARE` of them; undefined when none changed. Pauses (yields)
 * every `CUTS_PER_STEP` footprints.
 */
function* cutBuildings(
  buildings: readonly TerrainBuildingFeature[],
  fitter: StreetFitter,
  tileSize: number,
): Generator<undefined, TerrainBuildingFeature[] | undefined, undefined> {
  if (fitter.strips.size === 0) return undefined;
  const replaced = new Map<number, TerrainBuildingFeature | null>();
  let since = 0;
  for (const [index, strips] of fitter.strips) {
    if (++since >= CUTS_PER_STEP) {
      since = 0;
      yield;
    }
    const feature = buildings[index] as TerrainBuildingFeature;
    const pushed = fitter.crossed.has(index)
      ? undefined
      : pushedPolygons(feature, strips, tileSize);
    if (pushed === null) continue;
    const cut = pushed ?? clippedPolygons(feature, strips, tileSize);
    if (cut === undefined) continue;
    const polygons = cut.filter(
      (polygon) =>
        polygon.outer.length >= 3 && polygonArea(polygon) * tileSize * tileSize >= SLIVER,
    );
    const before = feature.polygons.reduce((sum, polygon) => sum + polygonArea(polygon), 0);
    const after = polygons.reduce((sum, polygon) => sum + polygonArea(polygon), 0);
    replaced.set(index, after < before * KEEP_SHARE ? null : { ...feature, polygons });
  }
  if (replaced.size === 0) return undefined;
  const out: TerrainBuildingFeature[] = [];
  for (const [index, feature] of buildings.entries()) {
    const swap = replaced.get(index);
    if (swap === undefined) out.push(feature);
    else if (swap !== null) out.push(swap);
  }
  return out;
}

/** What fitting changed in a tile: its new road list, and footprint list when any was cut. */
interface StreetFit {
  transportation: TerrainTransportationFeature[];
  buildings?: TerrainBuildingFeature[];
}

/**
 * What fitting changes in a tile's road and footprint lists (undefined: nothing), as steps: it
 * pauses (yields) after indexing the walls, after each road surveyed and fitted, and every few
 * cut footprints.
 */
function* fitSteps(
  tile: TerrainSemanticTile,
  tileSize: number,
  widths: TerrainStreetWidths,
): Generator<undefined, StreetFit | undefined, undefined> {
  const { transportation } = tile;
  // Merged blocks are not walls.
  const buildings = tile.buildingsGeneralized === true ? [] : tile.buildings;
  const share =
    widths.surroundings === undefined ? undefined : terrainBuiltShare(tile.builtUp, tileSize);
  if (!transportation.some(unmeasured)) return undefined;
  const walls = new Walls(buildings, tileSize);
  if (walls.empty && share === undefined) return undefined;
  yield;
  const fitter = new StreetFitter(walls, widths, share);
  if (!walls.empty) yield* fitter.survey(transportation);
  let roads: TerrainTransportationFeature[] | undefined;
  for (const [index, feature] of transportation.entries()) {
    const replacement = fittable(feature)
      ? fitter.fit(feature, index)
      : unmeasured(feature) && raised(feature)
        ? fitter.carry(feature)
        : undefined;
    if (replacement === undefined) {
      roads?.push(feature);
      continue;
    }
    roads ??= transportation.slice(0, index);
    roads.push(...replacement);
    yield;
  }
  if (roads === undefined) return undefined;
  const cut = yield* cutBuildings(buildings, fitter, tileSize);
  return { transportation: roads, ...(cut !== undefined ? { buildings: cut } : {}) };
}

/** A fit worked out, or being worked out by a sliced call. */
interface Known {
  tileSize: number;
  widths: TerrainStreetWidths;
  /** The built-up evidence it read: a tile may come again with some after a failed download. */
  builtUp: TerrainSemanticTile['builtUp'];
  fit?: StreetFit | undefined;
  done: boolean;
  pending?: Promise<StreetFit | undefined>;
  /** Sliced calls waiting on `pending` and not aborted: it stops when none is left. */
  waiting: number;
}

/**
 * Fits by a tile's road list, then its footprint list: a tile is drawn again and again, and
 * graded tiles of the same roads share their lists.
 */
const fits = new WeakMap<
  readonly TerrainTransportationFeature[],
  WeakMap<readonly TerrainBuildingFeature[], Known>
>();

function knownFor(
  tile: TerrainSemanticTile,
  tileSize: number,
  widths: TerrainStreetWidths,
): Known | undefined {
  const known = fits.get(tile.transportation)?.get(tile.buildings);
  return known?.tileSize === tileSize && known.widths === widths && known.builtUp === tile.builtUp
    ? known
    : undefined;
}

function remember(tile: TerrainSemanticTile, known: Known): void {
  let byBuildings = fits.get(tile.transportation);
  if (byBuildings === undefined) {
    byBuildings = new WeakMap();
    fits.set(tile.transportation, byBuildings);
  }
  byBuildings.set(tile.buildings, known);
}

/** The tile with a fit applied, keeping its packet and content hash with the edit. */
function applied(
  tile: TerrainSemanticTile,
  { tileSize, widths }: Known,
  fit: StreetFit | undefined,
): TerrainSemanticTile {
  if (fit === undefined) return tile;
  const derived: TerrainSemanticTile = {
    ...tile,
    transportation: fit.transportation,
    ...(fit.buildings !== undefined ? { buildings: fit.buildings } : {}),
  };
  deriveTerrainSemanticTileContentHash(tile, derived, `street-fit@3:${widths.id}:${tileSize}`);
  deriveTerrainSemanticTilePacket(tile, derived);
  return derived;
}

/** Whether a tile says nothing of its streets: no footprints, and no word of what is built. */
const skipped = (tile: TerrainSemanticTile): boolean =>
  (tile.buildings.length === 0 || tile.buildingsGeneralized === true) &&
  tile.builtUp?.surroundings === undefined;

/**
 * The tile with its streets fitted between the buildings that line them, and footprints the
 * streets still run into cut back (see the module comment). Returns the tile itself when nothing
 * changes. The result keeps the tile's packet and content hash, with the edit, when it has them.
 * `tileSize` is the tile's edge in world units; `widths` is the table that widens streets with the
 * room for it (street-widths.ts). Works in one go; see `withTerrainStreetsFittedSliced` for the
 * page's main thread.
 */
export function withTerrainStreetsFitted(
  tile: TerrainSemanticTile,
  tileSize: number,
  widths: TerrainStreetWidths = TERRAIN_STREET_WIDTHS,
): TerrainSemanticTile {
  if (skipped(tile)) return tile;
  let known = knownFor(tile, tileSize, widths);
  if (known === undefined || !known.done) {
    const steps = fitSteps(tile, tileSize, widths);
    let step = steps.next();
    while (!step.done) step = steps.next();
    const { builtUp } = tile;
    known = { tileSize, widths, builtUp, fit: step.value, done: true, waiting: 0 };
    remember(tile, known);
  }
  return applied(tile, known, known.fit);
}

const NO_BUILDINGS: readonly TerrainBuildingFeature[] = [];

/**
 * The tile with its country roads as wide as they are drawn (road-setting.ts), its streets between
 * walls left alone: for a layer that draws the land round the roads, not the roads, and wants to
 * know where a field or a verge begins. It costs next to nothing, where the fit reads every
 * footprint. Returns the tile itself when nothing changes.
 */
export function withTerrainRoadSettings(
  tile: TerrainSemanticTile,
  tileSize: number,
  widths: TerrainStreetWidths = TERRAIN_STREET_WIDTHS,
): TerrainSemanticTile {
  const bare = { ...tile, buildings: NO_BUILDINGS as TerrainBuildingFeature[] };
  const { transportation } = withTerrainStreetsFitted(bare, tileSize, widths);
  if (transportation === tile.transportation) return tile;
  const derived: TerrainSemanticTile = { ...tile, transportation };
  deriveTerrainSemanticTileContentHash(tile, derived, `road-settings@1:${widths.id}:${tileSize}`);
  deriveTerrainSemanticTilePacket(tile, derived);
  return derived;
}

/** How a sliced fit runs its slices: each one a task run whole. */
export interface TerrainStreetFitSlicing {
  /**
   * Run one slice (default: in a macrotask of its own, as road grading slices its work, so the
   * page draws frames between slices; not as admission jobs, which wait behind a frame's uploads).
   */
  run?: <T>(task: () => T) => Promise<T>;
  /** Milliseconds a slice works before it pauses (default 2, as road grading's). */
  sliceMs?: number;
  /** Stops the fit; the tile comes back unfitted and nothing is kept. */
  signal?: AbortSignal;
  /** The table that widens streets with the room for it (default `TERRAIN_STREET_WIDTHS`). */
  widths?: TerrainStreetWidths;
}

/**
 * `withTerrainStreetsFitted` in slices of about `sliceMs` each, run by `run`: a dense town's tile
 * took 37 ms in one go (Qualla's zoom-13 tile of Singaraja, warm), too long a task for a page's
 * frame. Calls for the same tile share one fit. Resolves to the tile unfitted when `signal`
 * aborts or a slice fails.
 */
export async function withTerrainStreetsFittedSliced(
  tile: TerrainSemanticTile,
  tileSize: number,
  slicing: TerrainStreetFitSlicing = {},
): Promise<TerrainSemanticTile> {
  if (skipped(tile)) return tile;
  const { signal, widths = TERRAIN_STREET_WIDTHS } = slicing;
  if (signal?.aborted) return tile;
  const known = knownFor(tile, tileSize, widths);
  if (known?.done) return applied(tile, known, known.fit);
  let entry: Known;
  if (known?.pending !== undefined) {
    entry = known;
    entry.waiting++;
  } else {
    const run = slicing.run ?? (<T>(task: () => T): Promise<T> => breathe().then(task));
    const sliceMs = slicing.sliceMs ?? 2;
    const steps = fitSteps(tile, tileSize, widths);
    // The caller starting the fit waits on it from the start.
    const { builtUp } = tile;
    const started: Known = { tileSize, widths, builtUp, done: false, waiting: 1 };
    // A cancelled or failed fit is forgotten before its promise settles, so a caller arriving
    // next starts a fit of its own rather than joining one that has stopped.
    const forget = (): void => {
      if (knownFor(tile, tileSize, widths) === started)
        fits.get(tile.transportation)?.delete(tile.buildings);
    };
    started.pending = (async (): Promise<StreetFit | undefined> => {
      try {
        for (;;) {
          // Every caller gone (each one's tile cancelled): stop, and start again when asked.
          if (started.waiting === 0) throw new DOMException('Street fit cancelled', 'AbortError');
          const step = await run(() => {
            const until = performance.now() + sliceMs;
            for (;;) {
              const next = steps.next();
              if (next.done || performance.now() >= until) return next;
            }
          });
          if (step.done) {
            started.fit = step.value;
            started.done = true;
            delete started.pending;
            return step.value;
          }
        }
      } catch (error) {
        forget();
        throw error;
      }
    })();
    started.pending.catch(() => {});
    remember(tile, started);
    entry = started;
  }
  const pending = entry.pending as Promise<StreetFit | undefined>;
  let release: (() => void) | undefined;
  try {
    // A caller whose tile is cancelled stops waiting at once; the fit goes on for the others.
    const cancelled =
      signal === undefined
        ? undefined
        : new Promise<never>((_, reject) => {
            release = () => reject(new DOMException('Street fit cancelled', 'AbortError'));
            signal.addEventListener('abort', release, { once: true });
          });
    cancelled?.catch(() => {});
    return applied(
      tile,
      entry,
      await (cancelled === undefined ? pending : Promise.race([pending, cancelled])),
    );
  } catch {
    return tile;
  } finally {
    entry.waiting--;
    if (release !== undefined) signal?.removeEventListener('abort', release);
  }
}
