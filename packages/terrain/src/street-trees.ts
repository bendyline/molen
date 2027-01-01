/**
 * Street tree sites: where a town plants trees along its streets.
 *
 * `planStreetTrees` reads one semantic tile and answers the places a tree beside a street may
 * stand. Most streets are not planted as rows: their trees grow in the front yards, a few to a
 * block, wherever each owner put one. So a stretch of street (a world-anchored 480 m cell, per
 * street name) is either a planted row on both sides, with chance `rows` (a fifth of residential
 * streets, two fifths of arterials, a tenth of unclassified roads), or left to its yards:
 * - A row stands just behind the sidewalk, at a steady spacing by street class (about 9.5 m on
 *   arterials, 11 m on residential streets, 13 m on unclassified ones), or in the planting strip
 *   where the sidewalk is mapped as its own way.
 * - A yard tree is about one site in five (`yards`), strays up to 40% of the spacing along the
 *   street from its site and stands up to 6 m further back, behind the walk, so no two line up.
 * - In a town centre, where buildings stand at the back of the walk, there is no verge and no
 *   yard: a row tree, or a yard tree on a stretch whose verge is built over too, stands in a pit
 *   1 m behind the curb instead (`planting: 'pit'`), if the wall leaves it 2 m and no mapped
 *   footway runs at the curb. It keeps its stretch's share, so a centre keeps the trees its
 *   streets would have had: the yard share used to vanish there.
 * The shares are a prior, the same everywhere: the map says where a tree has room, not which
 * streets a town planted. Where a centre's streets are all planted (downtown Seattle) or bare
 * (Tokyo's side streets), only an observation of the canopy can tell, and a tile may carry one
 * (`tile.canopy`, canopy-grid.ts: the share of the ground under tree canopy seen from above, in
 * cells about 100 m across). Read at each grid site of a street:
 * - No canopy seen there (under `CANOPY_TRACE`: a whole-percent grid reads 0 with a tree or two
 *   in the cell) plants no street tree of either kind: a bare street stays bare.
 * - On a town centre's frontage, where a wall stands at the back of the walk (or of its verge)
 *   and no yard can hold the canopy seen, the canopy is the street's own: the stretch is a row
 *   with a chance rising from none at `CANOPY_TRACE` to certain at `CANOPY_ROW`, and otherwise
 *   bare (no yard share there). Elsewhere a yard may hold what was seen, so the prior stands.
 * A tile without canopy evidence keeps the prior alone.
 * Parks, gardens and cemeteries are planted along their ways too, which no frontage says: a share
 * of the drives, paths and streets through them (`avenues`, by world-anchored 160 m cells) is an
 * avenue, a row on each side. The trees a park's ecology scatters over it stand anywhere; from
 * the air what tells a real park from a meadow is that its trees line its walks.
 *
 * It answers where a tree may stand, not which tree: worldgen-earth's `streetTreeRequests` picks
 * the species from the region's ecology and keeps to its budgets, and the surface
 * (surface-client.ts) reads the same sites to keep its utility poles clear of them.
 *
 * Rules, in the order a site is tested:
 * - Only paved, built-up streets (street-frontage.ts, the same evidence as sidewalks); never a
 *   bridge, tunnel, ramp, living street or service way.
 * - Never near another road: clear of a cross street's corner (so no tree stands at an
 *   intersection or blocks its signals and sight lines), a driveway or alley, a footway or a rail.
 * - Never in or against a building (its crown narrows near one), on water, on paved land
 *   (parking, plazas, platforms), nor beside a mapped tree, street lamp, signal, crossing or stop.
 * - Rows are planted in patches: a world-anchored 80 m cell keeps its trees (on one side of the
 *   street) with probability `fill`, and one tree in twelve is missing, so rows read as planted
 *   over the years rather than stamped.
 *
 * Determinism and tile seams: a site lies where a street crosses a world-anchored grid along its
 * dominant axis (spaced so trees stand `spacing` apart along the street), offset to each side (a
 * yard tree then moved by hashes of that grid site), and belongs to the tile it falls in. Neighbor
 * tiles see the same street segments and the same grid, so a row runs across a tile edge without
 * a doubled or missing tree. The grid is in projected units (world / `metersPerUnit`), so
 * identities survive a change of the metric frame. No randomness beyond integer hashes of
 * positions and names.
 *
 * Pure (no three.js): exported from `@bendyline/molen-terrain/kernel`.
 *
 * Related: street-frontage.ts, surface-client.ts, worldgen-earth's street-trees.ts,
 * docs-src/guide/surface-rendering.md ("Street trees").
 */

import { sampleTerrainCanopy } from './canopy-grid';
import { joinTerrainLines, terrainLinePath } from './line-path';
import { pointInPolygon } from './polygon';
import type { TerrainSemanticPoint, TerrainSemanticTile } from './semantic-types';
import { waterwayWidth } from './semantic-widths';
import { createStreetFrontage, frontageThreshold, terrainWalkReach } from './street-frontage';
import {
  groupTransportationFeatures,
  isTransportLink,
  type TransportKind,
  transportKind,
  transportWidth,
} from './transport-features';

/** How a tile sits in the world: its size and origin in world units, and the metric frame. */
export interface StreetTreeFrame {
  /** World units across the tile (tile-unit coordinates are multiplied by it). */
  tileSize: number;
  /** World position of the tile's (0, 0) corner. */
  origin: readonly [number, number];
  /** World meters per projected unit (`descriptor.metersPerUnit`); default 1. */
  metersPerUnit?: number;
}

export interface StreetTreeOptions {
  /** The surface style's sidewalk width (meters); trees stand behind it. Default 1.8. */
  sidewalkWidth?: number;
  /** The surface style's road width scale, so trees clear the street as it is drawn. Default 1. */
  roadWidthScale?: number;
  /**
   * Share of residential streets planted as rows, 0..1, chosen per street and 480 m stretch;
   * arterials take twice it and unclassified roads half. The rest are left to their yards.
   * Default 0.2.
   */
  rows?: number;
  /** Share of a yard-planted stretch's sites with a tree in the front yard, 0..1. Default 0.2. */
  yards?: number;
  /** Share of a row's frontage planted, 0..1: the chance an 80 m cell keeps its row. Default 0.8. */
  fill?: number;
  /**
   * Share of the ways through parks, gardens and cemeteries planted as avenues, 0..1, chosen per
   * 160 m cell. Default 0.4.
   */
  avenues?: number;
  /** Scales every spacing (1 = 9.5 / 11 / 13 m). Default 1. */
  spacing?: number;
}

/**
 * The plan's shares where `StreetTreeOptions` names none. Lower `fill` and `yards` only drop
 * sites of the default plan (a caller that keeps furniture clear of it still clears them); a
 * different `rows` turns stretches from rows to yards or back, whose trees stand elsewhere.
 */
export const STREET_TREE_DEFAULTS: Readonly<
  Required<Pick<StreetTreeOptions, 'rows' | 'yards' | 'fill' | 'avenues'>>
> = { rows: 0.2, yards: 0.2, fill: 0.8, avenues: 0.4 };

/** A street's planting class: arterials take bigger trees, closer together. */
export type StreetTreeClass = 'local' | 'arterial';

export interface StreetTreeSite {
  /** Tile-local world position of the trunk. */
  x: number;
  z: number;
  /** Unit direction of the street beside it. */
  dx: number;
  dz: number;
  street: StreetTreeClass;
  /**
   * A planted row along the walk, a front-yard tree behind it, or a tree in a pit in the sidewalk
   * at the curb, where a building at the back of the walk leaves a row or a yard no room.
   */
  planting: 'row' | 'yard' | 'pit';
  /** Meters: the height to grow the tree to, and the widest crown the site has room for. */
  height: number;
  crown: number;
  /**
   * Stable across tiles, levels and frames: `street-tree:` (an avenue's, `park-tree:`) and the site's grid key (its index on
   * the street's grid, the band across it its street runs in, its side and its street's name;
   * see `STEP_FACTORS` and `CROSS_CELL`).
   */
  identity: string;
  /** 0..1, shared along a street's block: pick the species with it, so a block matches. */
  species: number;
  /** 0..1, the site's own: thin with it. */
  seed: number;
}

/** Meters between trees along a street, by class. */
const SPACING = { arterial: 9.5, local: 11, minor: 13 } as const;
/** Meters behind the sidewalk's outer edge: the trunk stands on the verge, clear of the walk. */
const VERGE = 1.35;
/** The curb band between the road's edge and the sidewalk (surface-client.ts draws 0.18 m). */
const CURB = 0.18;
/** Meters from the curb's back to a pit tree's trunk: a pit about 1.2 m across, 0.4 m in. */
const PIT = 1;
/** The nearest wall a tree may stand to (meters); a pit's leaves a clear walk beside it. */
const WALL_CLEARANCE = 2;
/** Projected meters of the patch cells, and of the blocks that share a species. */
const PATCH_CELL = 80;
const SPECIES_BLOCK = 240;
/** Projected meters of the stretches that share a street's choice of a row or its yards. */
const ROW_CELL = 480;
/** A class's chance of a row, as a multiple of `rows`. */
const ROW_CLASS = { arterial: 2, local: 1, minor: 0.5 } as const;
/** Projected meters of the cells an avenue is chosen by, and of the bands that key its trees. */
const AVENUE_CELL = 160;
const AVENUE_BAND = 12;
/** Meters from the edge of a park's way to its row of trees. */
const AVENUE_VERGE = 2.2;
/** A yard tree's stray along the street (share of the spacing, both ways together)... */
const YARD_STRAY = 0.8;
/** ...and how much further back than a row it may stand (meters). */
const YARD_DEPTH = 6;
/** One tree in this many is missing from a planted row. */
const MISSING = 12;
/**
 * Canopy evidence (canopy-grid.ts): a share of the ground under canopy below which no street tree
 * stands at a site, and the share at which a town centre's stretch is certainly a row. Low,
 * because canopy maps made by models from satellite imagery under-read city trees: Meta and WRI's
 * reads a quarter of the canopy NAIP's infrared shows in downtown Seattle, from leaf-on imagery.
 */
const CANOPY_TRACE = 0.005;
const CANOPY_ROW = 0.03;
/**
 * What a street's grid step is rounded to, as its dominant axis's share of its direction (the
 * cosine of its angle to the nearer axis, 1 down to 0.707). The grid is counted from the
 * projection's origin, tens of thousands of steps away, so a step that followed a segment's exact
 * angle put every site somewhere else when a coarser tile's simplified line turned that segment a
 * fraction of a degree: a zoom-15 tile kept 2-5% of the street trees of the zoom-14 tile it
 * replaced where they stood, and the rest seemed to move. Within 16 degrees of an axis the
 * step is the spacing itself.
 */
const STEP_FACTORS: readonly number[] = [1, 0.92, 0.84, 0.77, Math.SQRT1_2];
/**
 * Projected meters of the bands across a street's grid that key its sites (with the grid index,
 * the side and the street's name): a site keeps its seed, and with it its tree, wherever a coarser
 * tile's line puts it within the band. Keyed by its exact position, a few centimeters' difference
 * drew another tree.
 */
const CROSS_CELL = 48;
/** A fixed world axis: which side of a street a site is on, whichever way its line runs. */
const SIDE_AXIS: readonly [number, number] = [0.9396926, 0.3420201];

/** Clearances (meters past the other way's half width) a tree keeps from other transport. */
const CLEARANCE: Record<TransportKind, number> = {
  street: 7.5,
  motorway: 9,
  service: 3.5,
  path: 1.2,
  rail: 3,
};
/** Mapped points a tree keeps clear of, by POI class, in meters. */
const POI_CLEARANCE: Record<string, number> = {
  tree: 5,
  street_lamp: 2.5,
  traffic_signals: 10,
  crossing: 6,
  bus_stop: 7,
  bus_station: 12,
  tram_stop: 8,
  fire_hydrant: 1.5,
  bench: 1.5,
  post_box: 1.5,
  bicycle_parking: 2,
  charging_station: 3,
};
/** Land no tree is planted on along a street. */
const PAVED_LAND =
  /^(parking|pedestrian|platform|railway|construction|brownfield|quarry|sand|beach|bare_rock|apron|runway)$/;
/** Street categories planted, and those never planted. */
const ARTERIAL = /^(primary|secondary|tertiary)$/;
const LOCAL = /^(residential|street|minor|minor_road)$/;
const MINOR = /^(unclassified)$/;
/** Land whose ways are planted as avenues, and the ways besides its streets that may be. */
const PARKLAND = /^(park|garden|cemetery)$/;
const PARK_WAY = /^(path|footway|pedestrian|cycleway|service|driveway|track)$/;

interface Segment {
  ax: number;
  az: number;
  bx: number;
  bz: number;
  half: number;
  kind: TransportKind;
  path: number;
  /** A way's subclass: which footways are sidewalks. */
  subclass?: string;
}

/** A 32-bit integer hash of up to four numbers, as 0..1. */
/** The `STEP_FACTORS` value nearest a street's dominant-axis share of its direction. */
function stepFactor(share: number): number {
  let best = 1;
  for (const factor of STEP_FACTORS)
    if (Math.abs(factor - share) < Math.abs(best - share)) best = factor;
  return best;
}

function hash01(a: number, b: number, c = 0, d = 0): number {
  let h = 0x811c9dc5 ^ Math.imul(a | 0, 0x9e3779b1);
  h = Math.imul(h ^ (b | 0), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13) ^ (c | 0), 0xc2b2ae35);
  h = Math.imul(h ^ (h >>> 16) ^ (d | 0), 0x27d4eb2f);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

function hashText(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return h | 0;
}

function segmentDistance(x: number, z: number, s: Segment): number {
  const vx = s.bx - s.ax,
    vz = s.bz - s.az;
  const length2 = vx * vx + vz * vz;
  const t =
    length2 > 0 ? Math.max(0, Math.min(1, ((x - s.ax) * vx + (z - s.az) * vz) / length2)) : 0;
  const px = s.ax + vx * t - x,
    pz = s.az + vz * t - z;
  return Math.sqrt(px * px + pz * pz);
}

/** Segments and points binned in square cells, for "what is near here". */
class Bins<T> {
  private readonly cells = new Map<string, T[]>();
  constructor(private readonly size: number) {}
  add(minX: number, minZ: number, maxX: number, maxZ: number, item: T): void {
    for (let i = Math.floor(minX / this.size); i <= Math.floor(maxX / this.size); i++)
      for (let j = Math.floor(minZ / this.size); j <= Math.floor(maxZ / this.size); j++) {
        const key = `${i}/${j}`;
        const list = this.cells.get(key);
        if (list) list.push(item);
        else this.cells.set(key, [item]);
      }
  }
  near(x: number, z: number, reach: number, visit: (item: T) => boolean | undefined): boolean {
    const seen = new Set<T>();
    for (let i = Math.floor((x - reach) / this.size); i <= Math.floor((x + reach) / this.size); i++)
      for (
        let j = Math.floor((z - reach) / this.size);
        j <= Math.floor((z + reach) / this.size);
        j++
      )
        for (const item of this.cells.get(`${i}/${j}`) ?? []) {
          if (seen.has(item)) continue;
          seen.add(item);
          if (visit(item) === true) return true;
        }
    return false;
  }
}

/** The street trees one semantic tile plants, in tile-local world units, sorted by identity. */
export function planStreetTrees(
  tile: TerrainSemanticTile,
  frame: StreetTreeFrame,
  options: StreetTreeOptions = {},
): StreetTreeSite[] {
  const size = frame.tileSize;
  const [originX, originZ] = frame.origin;
  const perUnit = frame.metersPerUnit ?? 1;
  const sidewalk = options.sidewalkWidth ?? 1.8;
  const widthScale = options.roadWidthScale ?? 1;
  const fill = Math.max(0, Math.min(1, options.fill ?? STREET_TREE_DEFAULTS.fill));
  const rows = Math.max(0, Math.min(1, options.rows ?? STREET_TREE_DEFAULTS.rows));
  const yards = Math.max(0, Math.min(1, options.yards ?? STREET_TREE_DEFAULTS.yards));
  const spacingScale = Math.max(0.25, options.spacing ?? 1);
  const avenues = Math.max(0, Math.min(1, options.avenues ?? STREET_TREE_DEFAULTS.avenues));
  if (((fill === 0 || (rows === 0 && avenues === 0)) && yards === 0) || !(size > 0)) return [];
  const parkland =
    avenues > 0 && fill > 0
      ? tile.landcover
          .filter((feature) => PARKLAND.test(feature.subclass ?? feature.class))
          .flatMap((feature) => feature.polygons)
      : [];
  const frontage = createStreetFrontage(tile, size);

  // Every way, binned: the planted streets' own segments and everything a tree keeps clear of.
  const segments = new Bins<Segment>(32);
  const streets: {
    path: TerrainSemanticPoint[];
    id: number;
    width: number;
    category: string;
    name: string;
    /** A park's own way (a path, a drive): planted only as an avenue. */
    parkOnly: boolean;
  }[] = [];
  let pathId = 0;
  for (const feature of groupTransportationFeatures(tile.transportation)) {
    if (feature.tunnel === true) continue;
    const kind = transportKind(feature);
    const width =
      kind === 'path' ? 2.4 : kind === 'rail' ? 3.2 : transportWidth(feature, kind, widthScale);
    const category = feature.subclass ?? feature.class;
    const planted =
      kind === 'street' &&
      feature.bridge !== true &&
      !isTransportLink(feature) &&
      !/dirt|ground|gravel|sand|unpaved|earth|grass/.test(feature.surface ?? '') &&
      (ARTERIAL.test(category) || LOCAL.test(category) || MINOR.test(category));
    const parkOnly =
      !planted &&
      parkland.length > 0 &&
      (kind === 'path' || kind === 'service') &&
      feature.bridge !== true &&
      PARK_WAY.test(category);
    for (const line of joinTerrainLines(feature.lines, feature.oneway === true)) {
      const path = terrainLinePath(line, size);
      if (path.points.length < 2) continue;
      const id = pathId++;
      for (let i = 1; i < path.points.length; i++) {
        const a = path.points[i - 1] as TerrainSemanticPoint,
          b = path.points[i] as TerrainSemanticPoint;
        segments.add(
          Math.min(a[0], b[0]),
          Math.min(a[1], b[1]),
          Math.max(a[0], b[0]),
          Math.max(a[1], b[1]),
          {
            ax: a[0],
            az: a[1],
            bx: b[0],
            bz: b[1],
            half: width / 2,
            kind,
            path: id,
            subclass: feature.subclass,
          },
        );
      }
      if (planted || parkOnly)
        streets.push({
          path: path.points,
          id,
          width,
          category,
          name: feature.name ?? category,
          parkOnly,
        });
    }
  }
  if (streets.length === 0) return [];
  /**
   * The nearest footway running beside a street (within 30° of it) across from a point on its
   * centerline, along the normal (nx, nz) and at most `reach` out: its distance, half width and
   * subclass.
   */
  const parallelWalk = (
    cx: number,
    cz: number,
    ux: number,
    uz: number,
    nx: number,
    nz: number,
    reach: number,
  ): { distance: number; half: number; subclass?: string } | undefined => {
    const found: { distance: number; half: number; subclass?: string } = {
      distance: Number.POSITIVE_INFINITY,
      half: 0,
    };
    segments.near(cx + (nx * reach) / 2, cz + (nz * reach) / 2, reach / 2 + 2, (s) => {
      if (s.kind !== 'path') return false;
      const sx = s.bx - s.ax,
        sz = s.bz - s.az;
      const length = Math.sqrt(sx * sx + sz * sz);
      if (length < 0.5 || Math.abs((sx * ux + sz * uz) / length) < 0.86) return false;
      // The ray c + t n meets the segment a + r s where t = (q x s) / (n x s), r = (q x n) / (n x s).
      const denominator = nx * sz - nz * sx;
      if (Math.abs(denominator) < 1e-9) return false;
      const qx = s.ax - cx,
        qz = s.az - cz;
      const t = (qx * sz - qz * sx) / denominator;
      const r = (qx * nz - qz * nx) / denominator;
      if (t > 0 && t <= reach && r >= 0 && r <= 1 && t < found.distance) {
        found.distance = t;
        found.half = s.half;
        found.subclass = s.subclass;
      }
      return false;
    });
    return found.distance === Number.POSITIVE_INFINITY ? undefined : found;
  };

  const buildings = new Bins<Segment>(32);
  const footprints: { polygon: TerrainSemanticTile['buildings'][number]['polygons'][number] }[] =
    [];
  for (const building of tile.buildings)
    for (const polygon of building.polygons) {
      footprints.push({ polygon });
      for (const ring of [polygon.outer, ...(polygon.holes ?? [])])
        for (let i = 0; i < ring.length; i++) {
          const a = ring[i] as TerrainSemanticPoint,
            b = ring[(i + 1) % ring.length] as TerrainSemanticPoint;
          const ax = a[0] * size,
            az = a[1] * size,
            bx = b[0] * size,
            bz = b[1] * size;
          buildings.add(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz), {
            ax,
            az,
            bx,
            bz,
            half: 0,
            kind: 'street',
            path: footprints.length - 1,
          });
        }
    }
  const waterways = new Bins<Segment>(32);
  const waterAreas = tile.water.flatMap((feature) => feature.polygons ?? []);
  for (const feature of tile.water)
    for (const line of feature.lines ?? [])
      for (let i = 1; i < line.length; i++) {
        const a = line[i - 1] as TerrainSemanticPoint,
          b = line[i] as TerrainSemanticPoint;
        const ax = a[0] * size,
          az = a[1] * size,
          bx = b[0] * size,
          bz = b[1] * size;
        waterways.add(Math.min(ax, bx), Math.min(az, bz), Math.max(ax, bx), Math.max(az, bz), {
          ax,
          az,
          bx,
          bz,
          half: waterwayWidth(feature.class, feature.width) / 2,
          kind: 'path',
          path: -1,
        });
      }
  const paved = tile.landcover
    .filter((feature) => PAVED_LAND.test(feature.subclass ?? feature.class))
    .flatMap((feature) => feature.polygons);
  const points = new Bins<{ x: number; z: number; clear: number }>(32);
  for (const poi of tile.pois ?? []) {
    const clear =
      POI_CLEARANCE[poi.class] ??
      (poi.subclass !== undefined ? POI_CLEARANCE[poi.subclass] : undefined);
    if (clear === undefined) continue;
    const x = poi.point[0] * size,
      z = poi.point[1] * size;
    const reach = poi.class === 'tree' ? clear + (poi.crownDiameter ?? 0) / 2 : clear;
    points.add(x - reach, z - reach, x + reach, z + reach, { x, z, clear: reach });
  }

  const sites: StreetTreeSite[] = [];
  const seen = new Set<string>();
  for (const street of streets) {
    const arterial = ARTERIAL.test(street.category);
    const kind = arterial ? 'arterial' : MINOR.test(street.category) ? 'minor' : 'local';
    const spacing = SPACING[kind] * spacingScale;
    const rowChance = fill > 0 ? Math.min(1, rows * ROW_CLASS[kind]) : 0;
    const threshold = frontageThreshold(street.category);
    const back = street.width / 2 + CURB + sidewalk + VERGE;
    const nameHash = hashText(street.name);
    const phase = hash01(nameHash, 17);
    for (let i = 1; i < street.path.length; i++) {
      const a = street.path[i - 1] as TerrainSemanticPoint,
        b = street.path[i] as TerrainSemanticPoint;
      const vx = b[0] - a[0],
        vz = b[1] - a[1];
      const length = Math.sqrt(vx * vx + vz * vz);
      if (length < 0.01) continue;
      const ux = vx / length,
        uz = vz / length;
      // Trees cross the grid along the segment's dominant axis, spaced so they stand `spacing`
      // apart along it; the grid is the same in every tile (projected units).
      const alongX = Math.abs(ux) >= Math.abs(uz);
      const step = (spacing * stepFactor(Math.max(Math.abs(ux), Math.abs(uz)))) / perUnit;
      const startQ = (alongX ? a[0] + originX : a[1] + originZ) / perUnit / step - phase;
      const endQ = (alongX ? b[0] + originX : b[1] + originZ) / perUnit / step - phase;
      const low = Math.ceil(Math.min(startQ, endQ));
      const high = Math.floor(Math.max(startQ, endQ));
      for (let k = low; k <= high; k++) {
        const t = (k - startQ) / (endQ - startQ);
        if (!(t >= 0 && t < 1)) continue;
        const cx = a[0] + vx * t,
          cz = a[1] + vz * t;
        const avenue =
          parkland.length > 0 &&
          parkland.some((polygon) => pointInPolygon([cx / size, cz / size], polygon));
        if (avenue) {
          const cellX = Math.floor((cx + originX) / perUnit / AVENUE_CELL),
            cellZ = Math.floor((cz + originZ) / perUnit / AVENUE_CELL);
          if (hash01(cellX, cellZ, 31, nameHash) >= avenues) continue;
        } else if (street.parkOnly || !frontage.builtUp(cx, cz, threshold)) continue;
        // The band across the grid the centerline crosses in: with `k`, the site's key. A park's
        // paths run closer together than streets and are seldom named, so theirs is finer.
        const band = Math.floor(
          (alongX ? cz + originZ : cx + originX) / perUnit / (avenue ? AVENUE_BAND : CROSS_CELL),
        );
        // What canopy was seen along the street here, where the tile carries any (canopy-grid.ts).
        const seenCanopy =
          tile.canopy !== undefined
            ? sampleTerrainCanopy(tile.canopy, cx / size, cz / size)
            : undefined;
        if (seenCanopy !== undefined && seenCanopy < CANOPY_TRACE) continue;
        // The stretch is a planted row on both sides, or left to its front yards; on a town
        // centre's frontage, a row as its canopy says or bare.
        const stretch = hash01(
          nameHash,
          Math.floor((cx + originX) / perUnit / ROW_CELL),
          Math.floor((cz + originZ) / perUnit / ROW_CELL),
          29,
        );
        const priorRow = stretch < rowChance;
        const canopyRow =
          seenCanopy !== undefined &&
          fill > 0 &&
          stretch < Math.min(1, (seenCanopy - CANOPY_TRACE) / (CANOPY_ROW - CANOPY_TRACE));
        if (!avenue && !priorRow && !canopyRow && yards === 0) continue;
        for (const sign of [-1, 1]) {
          const nx = -uz * sign,
            nz = ux * sign;
          const side = nx * SIDE_AXIS[0] + nz * SIDE_AXIS[1] >= 0 ? 1 : 2;
          // The site's key, the same at every level that plants it: its index on the grid (and
          // which axis that grid runs along), the band across it, and its side.
          const gx = k * 2 + (alongX ? 1 : 0),
            gz = band * 4 + side;
          const identity = `${avenue ? 'park' : 'street'}-tree:${gx}:${gz}:${(nameHash >>> 0).toString(36)}`;
          const pitOffset = street.width / 2 + CURB + PIT;
          /**
           * The tree `along` the street and `out` from its centerline, if it may stand there; else
           * why not. `building` means a wall within reach or a footprint around it: the frontage
           * has no room there, which a pit at the curb may still have. A `probe` asks only what
           * stands there, inside the tile or not: each tile holding the street's crossing decides
           * the same for it, and the one its tree stands in plants it. A probe that met the tile's
           * edge as `outside` had the tile beside it plant a yard's tree where this one planted a
           * row's.
           */
          const standing = (
            out: number,
            along: number,
            inStrip: boolean,
            probe = false,
          ):
            | { x: number; z: number; wall: number; offset: number }
            | 'outside'
            | 'taken'
            | 'clear'
            | 'building' => {
            const x = cx + ux * along + nx * out,
              z = cz + uz * along + nz * out;
            if (!probe && !(x >= 0 && x < size && z >= 0 && z < size)) return 'outside';
            if (seen.has(identity)) return 'taken';
            // Room along the street itself, and from every other way.
            const blocked = segments.near(x, z, 24, (s) => {
              const distance = segmentDistance(x, z, s);
              if (s.path === street.id) return distance < out - 0.4;
              return distance < s.half + (inStrip && s.kind === 'path' ? 0.15 : CLEARANCE[s.kind]);
            });
            if (blocked) return 'clear';
            if (
              points.near(
                x,
                z,
                14,
                (p) => (p.x - x) * (p.x - x) + (p.z - z) * (p.z - z) < p.clear * p.clear,
              )
            )
              return 'clear';
            if (waterways.near(x, z, 12, (s) => segmentDistance(x, z, s) < s.half + 1.5))
              return 'clear';
            const u = x / size,
              v = z / size;
            if (waterAreas.some((polygon) => pointInPolygon([u, v], polygon))) return 'clear';
            if (paved.some((polygon) => pointInPolygon([u, v], polygon))) return 'clear';
            // The nearest wall, and whether the site is inside a footprint: the street lies
            // outside every building, so one around the site has a wall between them, within `out`.
            let wall = Number.POSITIVE_INFINITY;
            const nearby = new Set<number>();
            buildings.near(x, z, out + 2, (s) => {
              wall = Math.min(wall, segmentDistance(x, z, s));
              nearby.add(s.path);
              return false;
            });
            if (wall < WALL_CLEARANCE) return 'building';
            for (const index of nearby)
              if (
                pointInPolygon([u, v], (footprints[index] as (typeof footprints)[number]).polygon)
              )
                return 'building';
            return { x, z, wall, offset: out };
          };
          // Where a sidewalk is mapped as its own way beside the street, a row stands in the
          // planting strip between it and the curb (or, when the surface draws its own sidewalk
          // too, between the two), and a yard tree behind it; else behind the surface's sidewalk.
          const walk = avenue
            ? undefined
            : parallelWalk(cx, cz, ux, uz, nx, nz, street.width / 2 + 12);
          // A town centre's frontage: a wall at the back of the walk, or of its verge where the
          // walk is mapped, leaves no yard to hold the canopy seen, so the canopy is the street's.
          let row = avenue || priorRow;
          if (seenCanopy !== undefined && !avenue) {
            const yardFront =
              walk !== undefined ? Math.max(back, walk.distance + walk.half + VERGE) : back;
            if (standing(yardFront, 0, false, true) === 'building') {
              row = canopyRow;
              if (!row) continue;
            }
          }
          if (!row && yards === 0) continue;
          let offset = avenue ? street.width / 2 + AVENUE_VERGE : back;
          let strip = false;
          if (walk !== undefined && row) {
            const inner = walk.distance - walk.half;
            const replaced = inner - street.width / 2 < terrainWalkReach(walk.subclass, sidewalk);
            const from = street.width / 2 + CURB + (replaced ? 0.15 : sidewalk + 0.3);
            const to = inner - (replaced ? 0.15 : 0.3);
            if (to - from < 0.8) continue;
            offset = (from + to) / 2;
            strip = true;
          } else if (walk !== undefined) offset = Math.max(back, walk.distance + walk.half + VERGE);
          // The grid site, which a row plants and a yard tree strays from.
          const seed = hash01(gx, gz, 3, nameHash);
          if (seed * MISSING < 1) continue;
          let along = 0;
          /** Where the verge (a row's place, a yard's front edge) is, before a yard's depth. */
          const verge = offset;
          if (row) {
            // Planted in patches, each side of the street its own.
            const cellX = Math.floor((cx + nx * offset + originX) / perUnit / PATCH_CELL),
              cellZ = Math.floor((cz + nz * offset + originZ) / perUnit / PATCH_CELL);
            if (hash01(cellX, cellZ, side, nameHash) >= fill) continue;
          } else {
            if (hash01(gx, gz, 11, nameHash) >= yards) continue;
            along = (hash01(gx, gz, 13, nameHash) - 0.5) * YARD_STRAY * spacing;
            offset += hash01(gx, gz, 19, nameHash) * YARD_DEPTH;
          }
          // Where a building stands at the back of the walk (a town centre's frontage), the row's
          // verge and the yard are under it, and the only ground left is the sidewalk: the tree
          // stands in a pit there, 1 m behind the curb, if the walk leaves room beside it. A yard
          // tree that met a house deeper in a yard with a free verge is lost, as before: that
          // frontage has a yard, so its owner's tree is not a street tree.
          let placed = standing(offset, along, strip);
          const noYard =
            placed === 'building' &&
            !avenue &&
            !strip &&
            (verge === offset || standing(verge, along, false, true) === 'building');
          let pit = false;
          if (noYard) {
            placed = standing(pitOffset, along, false);
            pit = true;
          }
          if (typeof placed === 'string') continue;
          const { x, z, wall } = placed;
          // A row's trees were planted together; yard trees are of every age.
          const grow = row ? 0.85 + seed * 0.3 : 0.7 + hash01(gx, gz, 23, nameHash) * 0.55;
          const fullCrown = arterial ? 8.5 : 7;
          seen.add(identity);
          sites.push({
            x,
            z,
            dx: ux,
            dz: uz,
            street: arterial ? 'arterial' : 'local',
            planting: pit ? 'pit' : row ? 'row' : 'yard',
            height: (arterial ? 12 : 10) * grow,
            crown: Math.max(3.5, Math.min(fullCrown * grow, 2 * (wall - 0.5))),
            identity,
            species: hash01(
              nameHash,
              Math.floor((cx + originX) / perUnit / SPECIES_BLOCK),
              Math.floor((cz + originZ) / perUnit / SPECIES_BLOCK),
              7,
            ),
            seed,
          });
        }
      }
    }
  }
  return sites.sort((p, q) => (p.identity < q.identity ? -1 : p.identity > q.identity ? 1 : 0));
}
