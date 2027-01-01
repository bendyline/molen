/**
 * Which of an airfield's ground is paved and which is grass, for the land cover painter
 * (`TerrainSemanticMeshOptions.airfieldGround`). A map outlines a whole airport as one
 * `aerodrome` area and, where it is mapped in detail, its aprons, runways and taxiways on top.
 * Everything else inside the outline (the strips between runways and taxiways, the ground beyond
 * the field, and at many fields the aprons themselves) is that one class. Painted in one color it
 * is either all paving or all grass, and both are wrong: Boeing Field (Seattle) maps no apron
 * along Boeing's flight line, and its grass strips between the runways and taxiways are the same
 * `aerodrome` ground, so the World drew the strips as apron grey where the photographs show grass.
 *
 * The share paved is decided on a grid across the tile (`TerrainAirfieldPaving`), from:
 * - **Runway strips** (always grass): ground within a runway's strip (`terrainRunwayStripHalfWidth`,
 *   from its width) that no parallel taxiway separates from the runway. Aprons never lie inside a
 *   runway strip, which is kept clear of obstacles; they begin beyond the parallel taxiway, so a
 *   taxiway running within 25° of the runway between the point and the runway ends the strip
 *   there. Connectors and exits, which cross at steeper angles, do not.
 * - **Apron evidence** (paved, outside the strips): mapped aprons and the ground within
 *   `apronReach` of them (stand margins, service roads, the unmapped half of an apron), and
 *   built ground: the urban ground coverage (`terrainUrbanGroundCoverage`, footprints raised to
 *   the tile's built-up evidence), on a lower ramp than a town's (`from`/`full`), since a hangar
 *   or a terminal stands alone on its apron where a town block is many buildings. A satellite
 *   settlement layer reads a concrete flight line with aircraft on it as built (Boeing Field:
 *   36-49% under the flight line, 0-3% over the grass strips) but not every apron (Haneda: 0-7%).
 * - **Taxiways beyond the infield** (paved): a runway's infield is the ground within 300 m on its
 *   side of its parallel taxiways, grass unless an apron or a building says otherwise. Beyond it
 *   (past the parallel taxiway, or at a corner of the field no runway reaches), the ground within
 *   `terrainTaxiwayReach` of a taxiway is paved: the taxilanes between stands and the paving between a
 *   taxiway and its apron, which maps often leave out of the apron (Haneda's mapped apron stops
 *   short of its taxiways). Inside the infield a taxiway does not pave its surroundings: the
 *   grass of a runway's strip runs to the taxiway's edge.
 * - Everything else is grass: the infield between widely spaced runways, and beyond the field.
 *
 * Related Files:
 * - building-coverage.ts — `terrainUrbanGroundCoverage`, the built evidence
 * - semantic-client.ts — `landcoverPainter` paints airfield classes from this grid
 * - landcover-worker.ts — precomputes the grid where the tile's buildings and ways are at hand
 * - airport-surfaces.ts — draws the mapped runways, taxiways and aprons over this ground
 *
 * Gotchas:
 * - Runways and taxiways are read from the tile's own transportation: a runway whose centre line
 *   lies outside the tile (and its buffer) leaves its strip to the evidence there.
 * - Without a mapped width a runway is taken as 30 m wide, as the airside painter draws it.
 * - The grid is per tile, like building coverage; neighbouring tiles agree where their evidence
 *   does.
 */

import {
  sampleTerrainBuildingCoverage,
  type TerrainBuildingCoverage,
  terrainUrbanGroundCoverage,
} from './building-coverage';
import { landcoverAppearance } from './landcover-appearance';
import { pointInPolygon } from './polygon';
import type {
  TerrainSemanticPolygon,
  TerrainSemanticTile,
  TerrainTransportationFeature,
} from './semantic-types';

/** Land-cover appearances painted as an airfield (the default of `TerrainAirfieldGround.classes`). */
export const TERRAIN_AIRFIELD_GROUND_CLASSES: readonly string[] = [
  'aerodrome',
  'airport',
  'airfield',
];

/** The paved share of a tile's airfield ground: 0 grass, 1 paved, on a grid (`size` x `size`). */
export type TerrainAirfieldPaving = TerrainBuildingCoverage;

/** Tuning of `terrainAirfieldPaving`; every field has a default. */
export interface TerrainAirfieldPavingOptions {
  /** Appearances that are airfield ground; default `TERRAIN_AIRFIELD_GROUND_CLASSES`. */
  classes?: readonly string[];
  /** Cells across the tile; default 48 (17 m at a zoom-15 tile of 826 m). */
  size?: number;
  /** Built coverage at which airfield ground starts to pave over, and is paved (0.03, 0.12). */
  from?: number;
  full?: number;
  /** Meters around a mapped apron that are paved: fully to 40% of it, none past it (default 100). */
  apronReach?: number;
}

/** Defaults of `TerrainAirfieldPavingOptions`. */
export const TERRAIN_AIRFIELD_PAVING = {
  size: 48,
  from: 0.03,
  full: 0.12,
  apronReach: 100,
} as const;

/** Width of a runway and a taxiway with no mapped width, meters (as airport-surfaces.ts draws them). */
const RUNWAY_WIDTH = 30;
const TAXIWAY_WIDTH = 18;
/** Meters over which a strip's edge fades into the ground beyond it. */
const STRIP_EDGE = 15;
/**
 * Meters from a runway within which ground on its side of its parallel taxiways is its infield:
 * grass unless an apron or a building says otherwise, and never paved by a taxiway's nearness.
 */
const INFIELD_REACH = 300;
/** A taxiway within this angle of a runway (degrees) separates its strip from what lies beyond. */
const PARALLEL_DEGREES = 25;
const PARALLEL_COS = Math.cos((PARALLEL_DEGREES * Math.PI) / 180);

/**
 * Meters either side of a runway's centre line that are its strip, kept as grass: 1.5 times its
 * width plus 45, from 60 to 150. A 61 m runway (an airliner's) keeps 136 m, a 30 m one 90 m and an
 * 18 m light-aircraft strip 72 m: about where a parallel taxiway runs at fields of each size
 * (ICAO Annex 14's strips are 75-140 m for code 3-4 runways, 30-70 m for code 1-2).
 */
export function terrainRunwayStripHalfWidth(width: number | undefined): number {
  const w = width !== undefined && Number.isFinite(width) && width > 0 ? width : RUNWAY_WIDTH;
  return Math.max(60, Math.min(150, 1.5 * w + 45));
}

/**
 * Meters from a taxiway's centre line that are paved where it runs beyond the infield (aprons'
 * taxilanes, the paving between a taxiway and its stands): half its width plus 30, from 30 to 60.
 * It is also about the clearance a taxiing aircraft's wings are given, which ambient traffic keeps
 * out of (molen-ambient's airside.ts).
 */
export function terrainTaxiwayReach(width: number | undefined): number {
  const w = width !== undefined && Number.isFinite(width) && width > 0 ? width : TAXIWAY_WIDTH;
  return Math.max(30, Math.min(60, w / 2 + 30));
}

/** A runway's or taxiway's way: 'runway', 'taxiway' (taxilanes too), or neither. */
function airsideKind(feature: TerrainTransportationFeature): 'runway' | 'taxiway' | undefined {
  const kind = feature.subclass ?? feature.tags?.aeroway ?? feature.class;
  if (kind === 'runway') return 'runway';
  if (kind === 'taxiway' || kind === 'taxilane') return 'taxiway';
  return undefined;
}

type Point = readonly [number, number];
interface Segment {
  a: Point;
  b: Point;
  /** Unit direction, a to b. */
  ux: number;
  uz: number;
  length: number;
}
interface Runway {
  segments: Segment[];
  half: number;
}

function segmentsOf(line: readonly (readonly number[])[], scale: number): Segment[] {
  const segments: Segment[] = [];
  for (let i = 1; i < line.length; i++) {
    const p = line[i - 1] as readonly number[],
      q = line[i] as readonly number[];
    const a: Point = [(p[0] as number) * scale, (p[1] as number) * scale];
    const b: Point = [(q[0] as number) * scale, (q[1] as number) * scale];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (length < 1e-6) continue;
    segments.push({ a, b, ux: (b[0] - a[0]) / length, uz: (b[1] - a[1]) / length, length });
  }
  return segments;
}

/** Whether open segments p-q and a-b cross. */
function crosses(p: Point, q: Point, a: Point, b: Point): boolean {
  const side = (o: Point, s: Point, t: Point) =>
    (s[0] - o[0]) * (t[1] - o[1]) - (s[1] - o[1]) * (t[0] - o[0]);
  const d1 = side(a, b, p),
    d2 = side(a, b, q),
    d3 = side(p, q, a),
    d4 = side(p, q, b);
  return d1 * d2 < 0 && d3 * d4 < 0;
}

/** Distance from `p` to the nearest edge of `polygon` (meters; polygon in tile units). */
function edgeDistance(p: Point, polygon: TerrainSemanticPolygon, scale: number): number {
  let best = Number.POSITIVE_INFINITY;
  for (const ring of [polygon.outer, ...(polygon.holes ?? [])])
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const a = ring[j] as readonly number[],
        b = ring[i] as readonly number[];
      const ax = (a[0] as number) * scale,
        az = (a[1] as number) * scale;
      const bx = (b[0] as number) * scale,
        bz = (b[1] as number) * scale;
      const dx = bx - ax,
        dz = bz - az;
      const len2 = dx * dx + dz * dz;
      const t =
        len2 < 1e-12 ? 0 : Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - az) * dz) / len2));
      best = Math.min(best, Math.hypot(p[0] - ax - t * dx, p[1] - az - t * dz));
    }
  return best;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * The paved share of a tile's airfield ground on a grid (see the file header), or undefined when
 * no land cover of the tile is airfield ground. `tileSize` is the tile's edge in meters. The tile
 * needs its land cover (airfield areas and aprons), transportation (runways and taxiways) and
 * buildings (or their `buildingCoverage`); a land cover worker that drops them takes the grid
 * precomputed (`TerrainAirfieldGround.paving`).
 */
export function terrainAirfieldPaving(
  tile: Pick<
    TerrainSemanticTile,
    'landcover' | 'transportation' | 'buildings' | 'buildingCoverage' | 'builtUp' | 'water'
  >,
  tileSize: number,
  options: TerrainAirfieldPavingOptions = {},
): TerrainAirfieldPaving | undefined {
  const classes = new Set(options.classes ?? TERRAIN_AIRFIELD_GROUND_CLASSES);
  if (!tile.landcover.some((feature) => classes.has(landcoverAppearance(feature))))
    return undefined;
  const size = Math.max(4, Math.round(options.size ?? TERRAIN_AIRFIELD_PAVING.size));
  const from = options.from ?? TERRAIN_AIRFIELD_PAVING.from;
  const full = Math.max(from + 0.01, options.full ?? TERRAIN_AIRFIELD_PAVING.full);
  const reach = Math.max(1, options.apronReach ?? TERRAIN_AIRFIELD_PAVING.apronReach);
  const coverage = terrainUrbanGroundCoverage(tile);

  const runways: Runway[] = [];
  const taxiways: (Segment & { reach: number })[] = [];
  for (const feature of tile.transportation) {
    if (feature.tunnel === true) continue;
    const kind = airsideKind(feature);
    if (kind === undefined) continue;
    const segments = feature.lines.flatMap((line) => segmentsOf(line, tileSize));
    if (kind === 'runway')
      runways.push({ segments, half: terrainRunwayStripHalfWidth(feature.width) });
    else {
      const reach = terrainTaxiwayReach(feature.width);
      for (const segment of segments) taxiways.push({ ...segment, reach });
    }
  }
  const aprons = tile.landcover
    .filter((feature) => (feature.subclass ?? feature.class) === 'apron')
    .flatMap((feature) => feature.polygons)
    .filter((polygon) => polygon.outer.length >= 3);

  /**
   * Where `p` lies relative to the runways: how much in a strip (0..1), and whether on a
   * runway's side of its parallel taxiways within `INFIELD_REACH` (the infield). Neither counts
   * past a parallel taxiway.
   */
  const scratch = { strip: 0, infield: false };
  const placeOf = (p: Point): typeof scratch => {
    scratch.strip = 0;
    scratch.infield = false;
    for (const runway of runways)
      for (const s of runway.segments) {
        const along = Math.max(
          0,
          Math.min(s.length, (p[0] - s.a[0]) * s.ux + (p[1] - s.a[1]) * s.uz),
        );
        const q: Point = [s.a[0] + along * s.ux, s.a[1] + along * s.uz];
        const d = Math.hypot(p[0] - q[0], p[1] - q[1]);
        if (d >= INFIELD_REACH) continue;
        const inside =
          d < runway.half ? 1 - smoothstep(runway.half - STRIP_EDGE, runway.half, d) : 0;
        if (scratch.infield && inside <= scratch.strip) continue;
        const separated = taxiways.some(
          (t) => Math.abs(t.ux * s.ux + t.uz * s.uz) >= PARALLEL_COS && crosses(p, q, t.a, t.b),
        );
        if (separated) continue;
        scratch.infield = true;
        scratch.strip = Math.max(scratch.strip, inside);
      }
    return scratch;
  };
  /** How near `p` is to a mapped apron (1 on it and within 40% of `reach`, 0 from `reach`). */
  const apron = (p: Point): number => {
    let best = 0;
    for (const polygon of aprons) {
      if (pointInPolygon([p[0] / tileSize, p[1] / tileSize], polygon)) return 1;
      best = Math.max(best, 1 - smoothstep(0.4 * reach, reach, edgeDistance(p, polygon, tileSize)));
    }
    return best;
  };
  /** How near `p` is to a taxiway's centre line (1 within 60% of its reach, 0 from its reach). */
  const taxiway = (p: Point): number => {
    let best = 0;
    for (const t of taxiways) {
      const along = Math.max(
        0,
        Math.min(t.length, (p[0] - t.a[0]) * t.ux + (p[1] - t.a[1]) * t.uz),
      );
      const d = Math.hypot(p[0] - t.a[0] - along * t.ux, p[1] - t.a[1] - along * t.uz);
      best = Math.max(best, 1 - smoothstep(0.6 * t.reach, t.reach, d));
      if (best >= 1) break;
    }
    return best;
  };

  const cells = new Float32Array(size * size);
  for (let row = 0; row < size; row++)
    for (let col = 0; col < size; col++) {
      const u = (col + 0.5) / size,
        v = (row + 0.5) / size;
      const p: Point = [u * tileSize, v * tileSize];
      const place = placeOf(p);
      const kept = 1 - place.strip;
      if (kept <= 0) continue;
      const built = smoothstep(from, full, sampleTerrainBuildingCoverage(coverage, u, v));
      let evidence = built >= 1 ? 1 : Math.max(built, apron(p));
      // Beyond the infield the ground round a taxiway is where aircraft taxi to their stands.
      if (evidence < 1 && !place.infield) evidence = Math.max(evidence, taxiway(p));
      cells[row * size + col] = evidence * kept;
    }
  return { size, cells };
}
