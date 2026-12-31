/**
 * The map around a place, for fitting a site (`EarthView.survey`): every way (roads, paths,
 * railways, runways, tunnels flagged) and water from the feature tiles the view streams, the
 * buildings worldgen holds, the landmarks of the catalog (loaded or not) and the overrides set.
 *
 * `EarthSiteSurvey` observes the human-features layer, like the locator and the moving map, but
 * keeps everything that runs on or across the ground, named or not: the locator keeps only named
 * streets (`isStreet` drops rail, unnamed roads and tunnels). The view chains it inside
 * `withMapOverrides`, so it reads the edited map (a road an override cleared is gone from it).
 * Per rendered tile it keeps the ways and water as every reader of the map's tiles does
 * (`keepTerrainFeatures`, one copy between them) and, the first time a query reaches the tile,
 * indexes its lines once: each line's world bounds, grown by the
 * way's half width, in one `Float64Array`, as worldgen's building index does for footprints. A
 * query scans those arrays for the tiles under its square and converts only the lines that reach
 * it, clipped to the square.
 *
 * Which tiles: the finest level of the pyramid (`pyramid.maxLevel`), when every one of its tiles
 * over the square is held (the survey is then `complete`); otherwise, the held tiles over the
 * square without those whose part of it finer held tiles cover, so a coarse tile's generalized
 * roads never double the fine ones. A tile rebuilt in place (an override changed it) is read from
 * the copy added last.
 *
 * `surveyEarth` puts a survey together from those tiles and the view's other sources, converting
 * to `[longitude, latitude]`. Costs: a query at 120 m in a dense city reads one to four tiles'
 * bounds arrays and the buildings near the place; well under a millisecond once the tiles are
 * indexed (indexing a tile costs a pass over its lines, once).
 *
 * Related: sites/survey.ts (the shape), sites/site-fit.ts (its reader), locator.ts and
 * moving-map.ts (the other feature-tile observers), buildings.ts (`earthBuildingHit`),
 * worldgen-earth's building-index.ts.
 *
 * Gotchas: world +X is east and +Z south. Feature lines are tile-normalized and may run a little
 * past the tile (the decoder's buffer), so neighbors repeat the same stretch; a way with a map id
 * is reported once with every tile's lines. Without content packs (no worldgen) there are no
 * buildings or landmarks.
 */
import type {
  TerrainPyramidTileLayerContext,
  TerrainSemanticLine,
  TerrainSemanticPolygon,
  TerrainSemanticTile,
  TerrainTransportationFeature,
  TerrainWaterFeature,
} from '@bendyline/molen-terrain/client';
import {
  isAeroway,
  keepTerrainFeatures,
  type TerrainKeptFeatures,
  transportKind,
  transportWidth,
  waterwayWidth,
} from '@bendyline/molen-terrain/kernel';
import type {
  WorldgenBuildingHit,
  WorldgenSemanticRenderers,
} from '@bendyline/molen-worldgen-earth/client';
import {
  AIRPORT_BRIDGE_SUBCLASS,
  AIRPORT_STAND_TAG,
  type ResolvedMapOverride,
  type StructureIndex,
  unprojectMercator,
} from '@bendyline/molen-worldgen-earth/kernel';
import type * as THREE from 'three';
import {
  type EarthSurvey,
  type EarthSurveyLandmark,
  type EarthSurveyQuery,
  type EarthSurveyWater,
  type EarthSurveyWay,
  type EarthSurveyWayKind,
  SURVEY_MAX_RADIUS,
  SURVEY_RADIUS,
} from '../sites/survey';
import type { SemanticTileObserver } from './ambient-tiles';
import { earthBuildingHit } from './buildings';

/** A way found by {@link EarthSiteSurvey.query}, its lines in world X/Z clipped to the square. */
export interface SurveyedWay {
  feature: TerrainTransportationFeature;
  kind: EarthSurveyWayKind;
  /** Meters as drawn. */
  width: number;
  lines: [x: number, z: number][][];
}

/** Water found by {@link EarthSiteSurvey.query}, in world X/Z clipped to the square. */
export interface SurveyedWater {
  feature: TerrainWaterFeature;
  outlines: [x: number, z: number][][];
  lines: [x: number, z: number][][];
  width?: number;
}

/** What {@link EarthSiteSurvey.query} returns. */
export interface SurveyedTiles {
  /** Every tile of the pyramid's finest level over the square is held. */
  complete: boolean;
  /** The finest level read, or undefined when no tile reaches the square. */
  level: number | undefined;
  ways: SurveyedWay[];
  water: SurveyedWater[];
}

/** Ferries and lifts cross no ground. */
const NOT_GROUND = /^(ferry|aerialway|cable_car|gondola|chair_lift|drag_lift)$/;
/** Drawn widths of airfield pavement with none mapped, meters. */
const RUNWAY_WIDTH = 45;
const TAXIWAY_WIDTH = 23;

/** How the survey files a way, or undefined for one that crosses no ground. */
export function surveyWayKind(
  feature: TerrainTransportationFeature,
): EarthSurveyWayKind | undefined {
  if (NOT_GROUND.test(feature.class) || NOT_GROUND.test(feature.subclass ?? '')) return undefined;
  // An airport's stands and jet bridges are furniture: a host's ground clears them.
  if (feature.subclass === AIRPORT_BRIDGE_SUBCLASS || feature.tags?.[AIRPORT_STAND_TAG])
    return undefined;
  if (isAeroway(feature)) return 'runway';
  return transportKind(feature);
}

/** A way's drawn width in meters, as the surface painter draws it. */
export function surveyWayWidth(
  feature: TerrainTransportationFeature,
  kind: EarthSurveyWayKind,
): number {
  if (kind === 'runway')
    return (
      feature.width ??
      (/runway/.test(`${feature.class} ${feature.subclass ?? ''} ${feature.tags?.aeroway ?? ''}`)
        ? RUNWAY_WIDTH
        : TAXIWAY_WIDTH)
    );
  return transportWidth(feature, kind);
}

interface WayRecord {
  feature: TerrainTransportationFeature;
  kind: EarthSurveyWayKind;
  width: number;
}

interface WaterPiece {
  record: number;
  polygon?: TerrainSemanticPolygon;
  line?: TerrainSemanticLine;
}

interface TileIndex {
  ways: WayRecord[];
  /** Per line: `[minX, minZ, maxX, maxZ]` in world units, grown by the way's half width. */
  lineBounds: Float64Array;
  lineWay: Uint32Array;
  lines: TerrainSemanticLine[];
  water: { feature: TerrainWaterFeature; width: number }[];
  waterBounds: Float64Array;
  waterPieces: WaterPiece[];
}

interface SurveyTile {
  level: number;
  x: number;
  z: number;
  origin: readonly [number, number];
  size: number;
  /** The pyramid's finest level and its root square, from the tile's context. */
  maxLevel: number | undefined;
  root: { origin: readonly [number, number]; size: number } | undefined;
  transportation: TerrainKeptFeatures<TerrainTransportationFeature>;
  water: TerrainKeptFeatures<TerrainWaterFeature>;
  /** Added order: of two held tiles at one address, the later is the one to read. */
  order: number;
  index?: TileIndex;
}

type Square = readonly [number, number, number, number];

function overlaps(tile: SurveyTile, square: Square): boolean {
  const [ox, oz] = tile.origin;
  return (
    ox < square[2] && oz < square[3] && ox + tile.size > square[0] && oz + tile.size > square[1]
  );
}

function indexTile(tile: SurveyTile): TileIndex {
  const ways: WayRecord[] = [];
  const lines: TerrainSemanticLine[] = [];
  const owners: number[] = [];
  const bounds: number[] = [];
  const { origin, size } = tile;
  const measure = (line: TerrainSemanticLine, grow: number): void => {
    let minU = Infinity;
    let minV = Infinity;
    let maxU = -Infinity;
    let maxV = -Infinity;
    for (const [u, v] of line) {
      if (u < minU) minU = u;
      if (v < minV) minV = v;
      if (u > maxU) maxU = u;
      if (v > maxV) maxV = v;
    }
    bounds.push(
      origin[0] + minU * size - grow,
      origin[1] + minV * size - grow,
      origin[0] + maxU * size + grow,
      origin[1] + maxV * size + grow,
    );
  };
  for (const feature of tile.transportation.features()) {
    const kind = surveyWayKind(feature);
    if (kind === undefined) continue;
    const width = surveyWayWidth(feature, kind);
    const record = ways.length;
    ways.push({ feature, kind, width });
    for (const line of feature.lines) {
      if (line.length < 1) continue;
      lines.push(line);
      owners.push(record);
      measure(line, width / 2);
    }
  }
  const lineBounds = new Float64Array(bounds);
  bounds.length = 0;
  const water: TileIndex['water'] = [];
  const pieces: WaterPiece[] = [];
  for (const feature of tile.water.features()) {
    const record = water.length;
    const width = waterwayWidth(feature.class, feature.width);
    water.push({ feature, width });
    for (const polygon of feature.polygons ?? []) {
      if (polygon.outer.length < 3) continue;
      pieces.push({ record, polygon });
      measure(polygon.outer, 0);
    }
    for (const line of feature.lines ?? []) {
      if (line.length < 2) continue;
      pieces.push({ record, line });
      measure(line, width / 2);
    }
  }
  return {
    ways,
    lineBounds,
    lineWay: Uint32Array.from(owners),
    lines,
    water,
    waterBounds: new Float64Array(bounds),
    waterPieces: pieces,
  };
}

function boxMeets(bounds: Float64Array, at: number, square: Square): boolean {
  return (
    (bounds[at] as number) <= square[2] &&
    (bounds[at + 2] as number) >= square[0] &&
    (bounds[at + 1] as number) <= square[3] &&
    (bounds[at + 3] as number) >= square[1]
  );
}

/** A line's pieces inside the square (Liang-Barsky per segment, joined where they meet). */
function clipLine(points: readonly [number, number][], square: Square): [number, number][][] {
  const pieces: [number, number][][] = [];
  let current: [number, number][] | undefined;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1] as [number, number];
    const b = points[i] as [number, number];
    let t0 = 0;
    let t1 = 1;
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    let inside = true;
    for (const [p, q] of [
      [-dx, a[0] - square[0]],
      [dx, square[2] - a[0]],
      [-dz, a[1] - square[1]],
      [dz, square[3] - a[1]],
    ] as [number, number][]) {
      if (p === 0) {
        if (q < 0) inside = false;
        continue;
      }
      const t = q / p;
      if (p < 0) {
        if (t > t1) inside = false;
        else if (t > t0) t0 = t;
      } else if (t < t0) inside = false;
      else if (t < t1) t1 = t;
    }
    if (!inside || t0 > t1) {
      current = undefined;
      continue;
    }
    const start: [number, number] = t0 === 0 ? a : [a[0] + t0 * dx, a[1] + t0 * dz];
    const end: [number, number] = t1 === 1 ? b : [a[0] + t1 * dx, a[1] + t1 * dz];
    if (current === undefined || t0 > 0) {
      current = [start];
      pieces.push(current);
    }
    current.push(end);
    if (t1 < 1) current = undefined;
  }
  if (points.length === 1) {
    const [x, z] = points[0] as [number, number];
    if (x >= square[0] && x <= square[2] && z >= square[1] && z <= square[3]) pieces.push([[x, z]]);
  }
  return pieces;
}

/** A ring's part inside the square (Sutherland-Hodgman), or undefined when none of it is. */
function clipRing(
  points: readonly [number, number][],
  square: Square,
): [number, number][] | undefined {
  let ring = points as [number, number][];
  const clip = (axis: 0 | 1, bound: number, above: boolean): void => {
    const out: [number, number][] = [];
    const inside = (p: [number, number]): boolean => (above ? p[axis] >= bound : p[axis] <= bound);
    for (let i = 0; i < ring.length; i++) {
      const current = ring[i] as [number, number];
      const previous = ring[(i + ring.length - 1) % ring.length] as [number, number];
      const isIn = inside(current);
      if (isIn !== inside(previous)) {
        const t = (bound - previous[axis]) / (current[axis] - previous[axis]);
        out.push([
          previous[0] + t * (current[0] - previous[0]),
          previous[1] + t * (current[1] - previous[1]),
        ]);
      }
      if (isIn) out.push(current);
    }
    ring = out;
  };
  clip(0, square[0], true);
  if (ring.length > 0) clip(0, square[2], false);
  if (ring.length > 0) clip(1, square[1], true);
  if (ring.length > 0) clip(1, square[3], false);
  return ring.length >= 3 ? ring : undefined;
}

/** The streamed ways and water, kept for site surveys; see the module comment. */
export class EarthSiteSurvey {
  private readonly tiles = new Map<THREE.Object3D, SurveyTile>();
  /** Held tiles by address (`level/x/z`): a tile can be rebuilt before the old one goes. */
  private readonly addresses = new Map<string, Set<SurveyTile>>();
  private added = 0;

  readonly observer: SemanticTileObserver = {
    added: (object, tile, context) => this.add(object, tile, context),
    removed: (object) => this.remove(object),
  };

  private add(
    object: THREE.Object3D,
    tile: TerrainSemanticTile,
    context: TerrainPyramidTileLayerContext,
  ): void {
    this.remove(object);
    const pyramid = context.pyramid as
      | Partial<TerrainPyramidTileLayerContext['pyramid']>
      | undefined;
    const entry: SurveyTile = {
      level: context.address.level,
      x: context.address.x,
      z: context.address.z,
      origin: context.origin,
      size: context.tileSize,
      maxLevel: pyramid?.maxLevel,
      root:
        pyramid?.origin !== undefined && pyramid.rootSize !== undefined
          ? { origin: pyramid.origin, size: pyramid.rootSize }
          : undefined,
      transportation: keepTerrainFeatures(tile.transportation),
      water: keepTerrainFeatures(tile.water),
      order: ++this.added,
    };
    this.tiles.set(object, entry);
    const key = `${entry.level}/${entry.x}/${entry.z}`;
    let held = this.addresses.get(key);
    if (held === undefined) {
      held = new Set();
      this.addresses.set(key, held);
    }
    held.add(entry);
  }

  private remove(object: THREE.Object3D): void {
    const entry = this.tiles.get(object);
    if (entry === undefined) return;
    this.tiles.delete(object);
    const key = `${entry.level}/${entry.x}/${entry.z}`;
    const held = this.addresses.get(key);
    held?.delete(entry);
    if (held !== undefined && held.size === 0) this.addresses.delete(key);
  }

  /** The tile held at an address, the one added last. */
  private at(level: number, x: number, z: number): SurveyTile | undefined {
    let latest: SurveyTile | undefined;
    for (const tile of this.addresses.get(`${level}/${x}/${z}`) ?? [])
      if (latest === undefined || tile.order > latest.order) latest = tile;
    return latest;
  }

  /** The tiles to read for a square: see the module comment. */
  private select(square: Square): { tiles: SurveyTile[]; complete: boolean } {
    let sample: SurveyTile | undefined;
    for (const tile of this.tiles.values()) {
      sample = tile;
      break;
    }
    if (sample === undefined) return { tiles: [], complete: false };
    const { maxLevel, root } = sample;
    if (maxLevel !== undefined && root !== undefined && Number.isFinite(root.size)) {
      const count = 2 ** maxLevel;
      const size = root.size / count;
      const column = (value: number, start: number): number =>
        Math.min(count - 1, Math.max(0, Math.floor((value - start) / size)));
      // A square ending on a tile's edge does not reach into the next tile.
      const reach = size * 1e-9;
      const x0 = column(square[0], root.origin[0]);
      const x1 = column(square[2] - reach, root.origin[0]);
      const z0 = column(square[1], root.origin[1]);
      const z1 = column(square[3] - reach, root.origin[1]);
      const finest: SurveyTile[] = [];
      let all = (x1 - x0 + 1) * (z1 - z0 + 1) <= 64;
      for (let z = z0; all && z <= z1; z++)
        for (let x = x0; all && x <= x1; x++) {
          const tile = this.at(maxLevel, x, z);
          if (tile === undefined) all = false;
          else finest.push(tile);
        }
      if (all) return { tiles: finest, complete: true };
    }
    // Otherwise each held tile over the square that finer held tiles do not cover there.
    const found: SurveyTile[] = [];
    for (const held of this.addresses.values()) {
      let tile: SurveyTile | undefined;
      for (const candidate of held)
        if (tile === undefined || candidate.order > tile.order) tile = candidate;
      if (tile === undefined || !overlaps(tile, square)) continue;
      if (this.covered(tile.level, tile.x, tile.z, tile.origin, tile.size, square, 0)) continue;
      found.push(tile);
    }
    return { tiles: found, complete: false };
  }

  /**
   * Whether held tiles finer than this one cover all of it that lies in the square: each quarter
   * over the square is held, or covered in turn (a few levels down at most).
   */
  private covered(
    level: number,
    x: number,
    z: number,
    origin: readonly [number, number],
    size: number,
    square: Square,
    depth: number,
  ): boolean {
    if (depth > 4) return false;
    const half = size / 2;
    for (let dz = 0; dz < 2; dz++)
      for (let dx = 0; dx < 2; dx++) {
        const cx = origin[0] + dx * half;
        const cz = origin[1] + dz * half;
        if (!(cx < square[2] && cz < square[3] && cx + half > square[0] && cz + half > square[1]))
          continue;
        if (this.at(level + 1, 2 * x + dx, 2 * z + dz) !== undefined) continue;
        if (!this.covered(level + 1, 2 * x + dx, 2 * z + dz, [cx, cz], half, square, depth + 1))
          return false;
      }
    return true;
  }

  /**
   * Ways and water within the square of side `2 * radius` around world (x, z), clipped to it:
   * see the module comment for which tiles answer.
   */
  query(x: number, z: number, radius: number): SurveyedTiles {
    const square: Square = [x - radius, z - radius, x + radius, z + radius];
    const { tiles, complete } = this.select(square);
    const ways = new Map<unknown, SurveyedWay>();
    const water = new Map<unknown, SurveyedWater>();
    let level: number | undefined;
    for (const tile of tiles) {
      if (level === undefined || tile.level > level) level = tile.level;
      tile.index ??= indexTile(tile);
      const index = tile.index;
      const { origin, size } = tile;
      const world = (line: readonly (readonly [number, number])[]): [number, number][] =>
        line.map(([u, v]) => [origin[0] + u * size, origin[1] + v * size]);
      for (let i = 0; i < index.lines.length; i++) {
        if (!boxMeets(index.lineBounds, i * 4, square)) continue;
        const record = index.ways[index.lineWay[i] as number] as WayRecord;
        const pieces = clipLine(world(index.lines[i] as TerrainSemanticLine), square);
        if (pieces.length === 0) continue;
        // One way per map id across tiles; a feature without one is its own.
        const key =
          record.feature.id !== undefined
            ? `${record.kind}|${String(record.feature.id)}`
            : record.feature;
        let way = ways.get(key);
        if (way === undefined) {
          way = { feature: record.feature, kind: record.kind, width: record.width, lines: [] };
          ways.set(key, way);
        }
        way.lines.push(...pieces);
      }
      for (let i = 0; i < index.waterPieces.length; i++) {
        if (!boxMeets(index.waterBounds, i * 4, square)) continue;
        const piece = index.waterPieces[i] as WaterPiece;
        const record = index.water[piece.record] as TileIndex['water'][number];
        const key =
          record.feature.id !== undefined ? `w|${String(record.feature.id)}` : record.feature;
        let entry = water.get(key);
        if (entry === undefined) {
          entry = { feature: record.feature, outlines: [], lines: [] };
          water.set(key, entry);
        }
        if (piece.polygon !== undefined) {
          const ring = clipRing(world(piece.polygon.outer), square);
          if (ring !== undefined) entry.outlines.push(ring);
        } else if (piece.line !== undefined) {
          const pieces = clipLine(world(piece.line), square);
          if (pieces.length > 0) {
            entry.lines.push(...pieces);
            entry.width = record.width;
          }
        }
      }
    }
    return {
      complete,
      level,
      ways: [...ways.values()],
      water: [...water.values()].filter(
        (entry) => entry.outlines.length > 0 || entry.lines.length > 0,
      ),
    };
  }

  clear(): void {
    this.tiles.clear();
    this.addresses.clear();
  }
}

/** Where {@link surveyEarth} reads from: a view's own parts, or a host's composition of them. */
export interface EarthSurveySources {
  /** The feature tiles; without them a survey has no ways or water and is never complete. */
  tiles?: Pick<EarthSiteSurvey, 'query'>;
  /** Worldgen's renderers, for buildings and which landmarks are placed. */
  buildings?: Pick<WorldgenSemanticRenderers, 'buildingsNear' | 'structureFrames'>;
  /** The landmark catalog (with the overrides' changes: `withMapOverrideStructures`). */
  structures?: Pick<StructureIndex, 'query' | 'isLoaded'>;
  /** The overrides set (`MapOverrideSet.query`). */
  overrides?: {
    query(bounds: readonly [number, number, number, number]): readonly ResolvedMapOverride[];
  };
  /** The view's frame: world X/Z of a place, and back. */
  toWorld(latitude: number, longitude: number): [number, number];
  toGeo(x: number, z: number): { latitude: number; longitude: number };
}

/** Meters past the survey's square a landmark's anchor may lie and still reach into it. */
const LANDMARK_REACH = 300;

/**
 * A survey of the map around a place from a view's sources: see `EarthView.survey`. World units
 * are meters (the Earth view's metric frame).
 */
export function surveyEarth(sources: EarthSurveySources, query: EarthSurveyQuery): EarthSurvey {
  const radius = Math.max(1, Math.min(SURVEY_MAX_RADIUS, query.radius ?? SURVEY_RADIUS));
  const center: [number, number] = [query.longitude, query.latitude];
  const [x, z] = sources.toWorld(query.latitude, query.longitude);
  const geo = ([px, pz]: readonly [number, number]): [number, number] => {
    const place = sources.toGeo(px, pz);
    return [place.longitude, place.latitude];
  };
  const tiles = sources.tiles?.query(x, z, radius);
  let complete = tiles?.complete === true;
  const ways: EarthSurveyWay[] = (tiles?.ways ?? []).map(({ feature, kind, width, lines }) => ({
    ...(feature.id !== undefined ? { id: String(feature.id) } : {}),
    kind,
    class: feature.class,
    ...(feature.subclass !== undefined ? { subclass: feature.subclass } : {}),
    ...(feature.name !== undefined ? { name: feature.name } : {}),
    ...(feature.ref !== undefined ? { ref: feature.ref } : {}),
    width,
    ...(feature.bridge === true ? { bridge: true } : {}),
    ...(feature.tunnel === true ? { tunnel: true } : {}),
    ...(feature.layer !== undefined && feature.layer !== 0 ? { layer: feature.layer } : {}),
    lines: lines.map((line) => line.map(geo)),
  }));
  const water: EarthSurveyWater[] = (tiles?.water ?? []).map((entry) => ({
    ...(entry.feature.class !== undefined ? { class: entry.feature.class } : {}),
    ...(entry.outlines.length > 0 ? { outlines: entry.outlines.map((ring) => ring.map(geo)) } : {}),
    ...(entry.lines.length > 0
      ? {
          lines: entry.lines.map((line) => line.map(geo)),
          ...(entry.width !== undefined ? { width: entry.width } : {}),
        }
      : {}),
  }));

  // Buildings from the finest level read, so a coarse tile's merged blocks stay out.
  const hits: WorldgenBuildingHit[] =
    sources.buildings?.buildingsNear(
      x,
      z,
      radius,
      tiles?.level !== undefined ? { minLevel: tiles.level } : {},
    ) ?? [];
  const buildings = hits
    .filter((hit) => hit.kind === 'building')
    .map((hit) => earthBuildingHit(hit, sources.toGeo, 1, [x, z]));

  // The square as WGS84, and grown for landmarks anchored outside it that reach in.
  const bounds = (grow: number): [number, number, number, number] => {
    const [west, north] = geo([x - radius - grow, z - radius - grow]);
    const [east, south] = geo([x + radius + grow, z + radius + grow]);
    return [west, south, east, north];
  };
  const landmarks: EarthSurveyLandmark[] = [];
  const structures = sources.structures;
  if (structures !== undefined) {
    const reach = bounds(LANDMARK_REACH);
    if (structures.isLoaded !== undefined && !structures.isLoaded(reach)) complete = false;
    const placed = new Set(
      (sources.buildings?.structureFrames(x, z, radius + LANDMARK_REACH) ?? []).map(
        (frame) => frame.entry.id,
      ),
    );
    for (const entry of structures.query(reach)) {
      // An override's own models stand in its rectangle, which the survey reports.
      if (entry.source === 'molen:map-override') continue;
      let distance: number;
      if (entry.bounds !== undefined) {
        const [west, south, east, north] = entry.bounds;
        const [minX, minZ] = sources.toWorld(north, west);
        const [maxX, maxZ] = sources.toWorld(south, east);
        distance = Math.hypot(Math.max(minX - x, 0, x - maxX), Math.max(minZ - z, 0, z - maxZ));
      } else {
        const [ax, az] = sources.toWorld(entry.anchor[1], entry.anchor[0]);
        distance = Math.hypot(ax - x, az - z);
      }
      if (distance > radius) continue;
      landmarks.push({
        id: entry.id,
        ...(entry.title !== undefined ? { title: entry.title } : {}),
        anchor: [entry.anchor[0], entry.anchor[1]],
        ...(entry.bounds !== undefined
          ? { bounds: [entry.bounds[0], entry.bounds[1], entry.bounds[2], entry.bounds[3]] }
          : {}),
        loaded: placed.has(entry.id),
      });
    }
  }

  // A corridor is told segment by segment: what lies inside a loop is free ground.
  const overrides = (sources.overrides?.query(bounds(0)) ?? []).flatMap((override) =>
    override.parts.map((part) => ({
      id: override.id,
      ring: part.ring.map(([mx, mz]): [number, number] => {
        const [longitude, latitude] = unprojectMercator(mx, mz);
        return [longitude, latitude];
      }),
    })),
  );

  return {
    center,
    radius,
    complete,
    ways,
    water,
    buildings,
    landmarks,
    overrides,
  };
}
