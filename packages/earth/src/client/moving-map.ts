/**
 * A moving map for a driven car's centre screen: the roads and water the view streams anyway,
 * drawn around the car and turned so the way it is going is up, the car a chevron in the lower
 * middle, the street it is on along the bottom and north in a corner. `EarthVehicles` paints it
 * on the screen `findVehicleCenterDisplay` finds in the mounted car's model, in place of the
 * still map printed there (`EarthVehiclesOptions.map`).
 *
 * The map observes the human-features layer, as the locator and the audio terrain do, and keeps
 * per rendered tile only references to the decoded features it draws (nothing copied): drivable
 * roads by kind, water areas and waterways, and the roads with a name or route number. A tile's
 * entry goes when the stream evicts it.
 *
 * A view (`EarthMovingMap.view`, one per screen) draws in two steps:
 * - a north-up base, a square canvas around the car at about the screen's scale, drawn from the
 *   tiles coarsest first, each clipped to its square over a cleared ground, so where the stream
 *   holds a finer tile its roads replace the coarse tile's generalized ones. A tile whose part of
 *   the base finer tiles cover is skipped. The base is redrawn into a second canvas a share of
 *   points a frame (`POINTS_PER_FRAME`) when the car nears its edge, the zoom strays from it, or
 *   tiles on it came or went (at most once a second), and swapped in when done; the old one
 *   shows meanwhile. On boarding the screen shows bare ground for the few frames the first takes.
 * - the screen: the base turned and scaled around the car, then the chevron, compass and street.
 * The zoom follows speed: about 260 m across the screen standing, widening to 1.1 km at speed.
 *
 * A boat's chart plotter (`EarthMovingMapViewOptions.chart`) draws the same map in a chart's
 * colours (buff land, blue water) at a sea zoom, a boat for the chevron with its course over the
 * ground drawn ahead of it, and gives a column down the right to the boat's speed over ground on
 * a dial in knots (molen-client's `paintDialFace`, numbered as the console's speedometer is) and its course
 * over ground in degrees.
 *
 * A destination (`EarthMovingMapOptions.destination`, the view's `setMapDestination`) adds the
 * way to it on every screen, a GPS's direct-to leg: a magenta line from the vehicle straight to
 * it (as the crow flies, not along the roads), a waypoint mark where it lies on the map, else an
 * arrowhead where the line leaves the map, and in the top left its name, its distance and, in the
 * air and at sea, its bearing.
 *
 * Related: `locator.ts` (the same street search, for `EarthView.locate`), `vehicles.ts` (which
 * screen it paints and when), molen-client's `vehicle-screen.ts` (the screen itself),
 * `airfields.ts` (the great-circle distance a destination reads).
 *
 * Gotchas: world +X is east and +Z south; a vehicle's `yaw` 0 faces +Z, so it travels along
 * (sin yaw, cos yaw) and the screen turns the north-up base by `yaw - π`. Line widths are screen
 * pixels at the base's scale: between redraws they grow and shrink with the zoom by up to a
 * quarter. Point counts, not time, pace the redraw, so the same frames draw the same map. Finer
 * tiles cover a coarse one by address (a child of `level/x/z` is `level+1/2x+i/2z+j`).
 * Without a 2D canvas (Node) `view` returns undefined. The world is Web Mercator, so the line to
 * a destination is a rhumb line, straight on the map and steered by holding the bearing shown;
 * its distance is the great circle's.
 */
import {
  createVehicleScreen,
  paintDialFace,
  paintDialNeedle,
  speedometerDial,
  type VehicleDisplay,
  type VehicleScreen,
} from '@bendyline/molen-client/vehicles';
import type {
  TerrainPyramidTileLayerContext,
  TerrainSemanticLine,
  TerrainSemanticTile,
  TerrainTransportationFeature,
} from '@bendyline/molen-terrain/client';
import { isAeroway, roadWidth, transportKind } from '@bendyline/molen-terrain/kernel';
import type * as THREE from 'three';
import { haversineDistance } from './airfields';
import type { SemanticTileObserver } from './ambient-tiles';

type Canvas2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
type Canvas = HTMLCanvasElement | OffscreenCanvas;

/** Where the car is, as the screen needs it. */
export interface EarthMovingMapPose {
  /** World position, meters. */
  x: number;
  z: number;
  /** The vehicle's yaw (0 faces +Z, south). */
  yaw: number;
  /** Speed, m/s; the zoom widens with it. */
  speed: number;
  /**
   * Velocity over the ground [east, south], m/s, where it is not `speed` along `yaw` (a boat
   * sliding sideways or set by a current): a chart plotter reads its speed and course over the
   * ground from it.
   */
  ground?: readonly [number, number];
}

/** How a view draws: see {@link EarthMovingMap.view}. */
export interface EarthMovingMapViewOptions {
  /**
   * How far it shows: `'road'` (default) about 260 m across standing, to 1.1 km at speed;
   * `'air'` 800 m on the ground, half a minute of flight across at speed, to 25 km; `'sea'`
   * 700 m across lying still, to 6 km.
   */
  zoom?: 'road' | 'air' | 'sea';
  /** Name the street along the bottom (default true). */
  street?: boolean;
  /**
   * Draw a boat's chart plotter (see the module comment): chart colours, the boat and its course
   * line, and a column with its speed over ground on a dial in knots, numbered a little past
   * `maxSpeed` (m/s, the boat's top speed), and its course over ground.
   */
  chart?: { maxSpeed: number };
  /**
   * Units of a destination's distance: kilometres, statute miles or nautical miles. Default
   * nautical miles at the `'air'` and `'sea'` zooms, else kilometres.
   */
  distanceUnit?: EarthMapDistanceUnit;
}

/** Units a moving map reads a destination's distance in. */
export type EarthMapDistanceUnit = 'km' | 'mi' | 'nm';

/** A place the moving maps point the way to; see {@link EarthMovingMapOptions.destination}. */
export interface EarthMapDestination {
  latitude: number;
  longitude: number;
  /** What the screens call it, before its distance ("Iolani Palace"); none for the distance alone. */
  label?: string;
}

/** What a map needs besides the tiles; see {@link EarthMovingMap}. */
export interface EarthMovingMapOptions {
  /**
   * The place every screen points the way to (see the module comment), asked at each painting:
   * undefined for none. Needs `frame`.
   */
  destination?: () => EarthMapDestination | undefined;
  /** The view's metric frame: world X/Z of a place, and the place at world X/Z. */
  frame?: {
    toWorld(latitude: number, longitude: number): [x: number, z: number];
    toGeo(x: number, z: number): { latitude: number; longitude: number };
  };
}

/** One screen's drawing of the map; see {@link EarthMovingMap.view}. */
export interface EarthMovingMapView {
  readonly width: number;
  readonly height: number;
  /** Paint the map around `pose` into `context` (a `width` × `height` canvas). */
  draw(context: Canvas2D, pose: EarthMovingMapPose, timeMs: number): void;
  /** The street the last `draw` showed, as printed ("Buena Road", "WA 22"); empty for none. */
  readonly street: string;
  dispose(): void;
}

/** Drawn road kinds, in drawing order: lowest first. */
const TUNNEL = 0;
const SERVICE = 1;
const MINOR = 2;
const MAJOR = 3;
const HIGHWAY = 4;
const KINDS = 5;

/** A rendered tile's features, by what the map draws them as. */
/**
 * Lines in tile units, packed: every point's u and v in turn, the point each line starts at (one
 * entry more than lines: the last is the end), and each line's bounds u0, v0, u1, v1. A map tile
 * keeps its lines so rather than as the decoded tile's own, an array a point: those kept the road
 * network of every tile the stream held alive, nearly a million objects, for a screen.
 */
interface PackedLines {
  points: Float64Array;
  starts: Uint32Array;
  bounds: Float64Array;
}

function packLines(lines: readonly TerrainSemanticLine[]): PackedLines {
  let total = 0;
  for (const line of lines) total += line.length;
  const points = new Float64Array(total * 2);
  const starts = new Uint32Array(lines.length + 1);
  const bounds = new Float64Array(lines.length * 4);
  let at = 0;
  for (let l = 0; l < lines.length; l++) {
    const line = lines[l] as TerrainSemanticLine;
    starts[l] = at;
    let u0 = Infinity,
      v0 = Infinity,
      u1 = -Infinity,
      v1 = -Infinity;
    for (const [u, v] of line) {
      points[at * 2] = u;
      points[at * 2 + 1] = v;
      at++;
      if (u < u0) u0 = u;
      if (v < v0) v0 = v;
      if (u > u1) u1 = u;
      if (v > v1) v1 = v;
    }
    bounds[l * 4] = u0;
    bounds[l * 4 + 1] = v0;
    bounds[l * 4 + 2] = u1;
    bounds[l * 4 + 3] = v1;
  }
  starts[lines.length] = at;
  return { points, starts, bounds };
}

/** Lines in a packing. */
function lineCount(lines: PackedLines): number {
  return lines.starts.length - 1;
}

/** Points of line `l`. */
function pointCount(lines: PackedLines, l: number): number {
  return (lines.starts[l + 1] as number) - (lines.starts[l] as number);
}

/** A road a screen can name: what it prints, half its width, and its lines. */
interface NamedRoad {
  label: string;
  half: number;
  lines: PackedLines;
}

interface MapTile {
  level: number;
  /** Its column and row at its level: a finer tile's address halves into its parent's. */
  x: number;
  z: number;
  origin: readonly [number, number];
  size: number;
  /** By road kind. */
  roads: PackedLines[];
  /** Water's rings, each polygon's outer ring followed by its holes. */
  water: PackedLines;
  /** The ring each water polygon starts at; one entry more than polygons, the last the end. */
  waterPolygons: Uint32Array;
  waterways: PackedLines;
  /** Each waterway's width, meters. */
  waterwayWidths: Float64Array;
  named: NamedRoad[];
}

/** Ways no car drives: tracks, paths, ferries, lifts, airfield pavement. */
const NOT_DRIVEN =
  /^(rail|railway|light_rail|subway|tram|monorail|funicular|narrow_gauge|ferry|aerialway|platform|runway|taxiway|apron)$/;

/**
 * How the map draws `road`, lowest first: 0 a tunnel, 1 a service road, 2 a street, 3 a main road,
 * 4 a motorway; undefined for a way no car drives.
 */
export function movingMapRoadKind(road: TerrainTransportationFeature): number | undefined {
  if (NOT_DRIVEN.test(road.class) || NOT_DRIVEN.test(road.subclass ?? '')) return undefined;
  if (isAeroway(road)) return undefined;
  const kind = transportKind(road);
  if (kind === 'rail' || kind === 'path') return undefined;
  if (road.tunnel) return TUNNEL;
  if (kind === 'service') return SERVICE;
  if (kind === 'motorway') return HIGHWAY;
  const sub = (road.subclass ?? '').replace(/_link$/, '');
  if (road.class === 'major_road' || /^(trunk|primary|secondary)$/.test(sub)) return MAJOR;
  return MINOR;
}

function mapTile(tile: TerrainSemanticTile, context: TerrainPyramidTileLayerContext): MapTile {
  const roads: TerrainSemanticLine[][] = Array.from({ length: KINDS }, () => []);
  const named: NamedRoad[] = [];
  for (const road of tile.transportation) {
    const kind = movingMapRoadKind(road);
    if (kind === undefined) continue;
    for (const line of road.lines) if (line.length >= 2) roads[kind]?.push(line);
    if (kind !== TUNNEL && (road.name !== undefined || road.ref !== undefined))
      named.push({
        label: road.name ?? road.ref?.split(';')[0]?.trim() ?? '',
        half: (road.width ?? roadWidth(road.class)) / 2,
        lines: packLines(road.lines),
      });
  }
  const rings: TerrainSemanticLine[] = [];
  const polygons: number[] = [0];
  const waterways: TerrainSemanticLine[] = [];
  const widths: number[] = [];
  for (const feature of tile.water) {
    for (const polygon of feature.polygons ?? [])
      if (polygon.outer.length >= 3) {
        rings.push(polygon.outer, ...(polygon.holes ?? []));
        polygons.push(rings.length);
      }
    for (const line of feature.lines ?? [])
      if (line.length >= 2) {
        waterways.push(line);
        widths.push(feature.width ?? 0);
      }
  }
  return {
    level: context.address.level,
    x: context.address.x,
    z: context.address.z,
    origin: context.origin,
    size: context.tileSize,
    roads: roads.map(packLines),
    water: packLines(rings),
    waterPolygons: Uint32Array.from(polygons),
    waterways: packLines(waterways),
    waterwayWidths: Float64Array.from(widths),
    named,
  };
}

/** A world square [x0, z0, x1, z1]. */
type Square = readonly [number, number, number, number];

/** The world square a base covers. */
function baseSquare(base: Base): Square {
  const half = base.canvas.width / 2 / base.scale;
  return [base.x - half, base.z - half, base.x + half, base.z + half];
}

function overlaps(ox: number, oz: number, size: number, square: Square): boolean {
  return ox < square[2] && oz < square[3] && ox + size > square[0] && oz + size > square[1];
}

function addressKey(level: number, x: number, z: number): string {
  return `${level}/${x}/${z}`;
}

/** A map's colours. */
interface Look {
  ground: string;
  water: string;
  casing: string;
  /** By road kind, lowest first. */
  roads: readonly string[];
  car: string;
  carEdge: string;
  label: string;
  panel: string;
  north: string;
  /** The line to a destination and its mark, and the edge they are drawn with. */
  route: string;
  routeEdge: string;
}
/** The look of the map: a dark screen, light streets, warm main roads. */
const STYLE = {
  ground: '#1a272d',
  water: '#22536b',
  casing: '#0d1519',
  roads: ['#334950', '#566e78', '#9db0b8', '#e6d394', '#f29d4f'] as const,
  /** Line widths at 512 px across the screen's long side, by kind; casings 2.5 px wider. */
  widths: [2.2, 1.6, 2.8, 4.6, 6.2] as const,
  cased: [false, false, false, true, true] as const,
  car: '#5cc8ff',
  carEdge: '#f4f8fa',
  label: '#f2f5f6',
  panel: 'rgba(9, 15, 18, 0.84)',
  north: '#ff6250',
  // A GPS's magenta active leg, edged dark against the streets.
  route: '#ff52e5',
  routeEdge: '#0d1519',
} as const;
/**
 * A chart plotter's day chart: buff land, blue water, roads pale and thin on the land, the boat
 * dark with a white edge.
 */
const CHART: Look = {
  ground: '#dccb93',
  water: '#79b1d9',
  casing: '#b4a06c',
  roads: ['#c8b783', '#ebdfba', '#f6efd9', '#fffaf0', '#f0b37b'],
  car: '#16232b',
  carEdge: '#ffffff',
  label: '#f2f5f6',
  panel: 'rgba(9, 15, 18, 0.84)',
  north: '#ff6250',
  // A plotter's magenta route, deeper on the buff land, edged white.
  route: '#d0169f',
  routeEdge: '#ffffff',
};
/** The chart plotter's speed column: the console speedometer's colours (speedometer.ts). */
const GAUGE = {
  column: '#101719',
  divider: '#2a3035',
  ink: '#e6eaee',
  subtle: '#9aa4ad',
} as const;
/** Knots in one meter per second. */
const KNOTS = 1.9438444924406046;
/** Meters in a nautical mile and a statute mile; feet in a meter. */
const METERS_PER_NM = 1852;
const METERS_PER_MILE = 1609.344;
const FEET_PER_METER = 3.280839895013123;
/** Share of a chart plotter's width the chart takes; the speed column has the rest. */
const CHART_SHARE = 0.68;
/** Slowest speed over the ground (m/s, half a knot) that has a course to show. */
const COURSE_SPEED = 0.26;
/**
 * The line to a destination's width, and how far in from the map's edge its arrowhead stands
 * when the destination lies beyond the map: pixels at 512 across the long side.
 */
const ROUTE_WIDTH = 3.4;
const ARROW_INSET = 11;
const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

/**
 * Meters across the screen's long side standing still, per m/s of speed, and at most: a car's
 * map, and an aircraft's, which shows about half a minute of flight across.
 */
const ZOOMS: Readonly<
  Record<'road' | 'air' | 'sea', { standing: number; perSpeed: number; most: number }>
> = {
  road: { standing: 260, perSpeed: 14, most: 1100 },
  air: { standing: 800, perSpeed: 30, most: 25_000 },
  // A harbour across lying still; a sailboat at hull speed (5 m/s) 0.9 km, a speedboat 1.4 km.
  sea: { standing: 700, perSpeed: 45, most: 6000 },
};
/**
 * Widest span (meters across the long side) each road kind is drawn at: tunnels and service
 * roads only close in, streets to a few kilometres, main roads to a region. An aircraft's map at
 * speed was a mat of side streets.
 */
const KIND_SPAN = [900, 900, 4500, 40_000, Infinity] as const;
/** Seconds the zoom takes to follow a change of speed (first-order). */
const ZOOM_SECONDS = 2.5;
/** The base is redrawn once the zoom strays this far from its scale either way. */
const ZOOM_STRAY = 1.25;
/** Where the car sits on the screen, as shares of its width and height. */
const CAR_AT: readonly [number, number] = [0.5, 0.7];
/**
 * Points (road and water vertices) drawn into the next base per frame: a count rather than a time,
 * so the same frames draw the same map. A frame draws at least one line or water area past it.
 * Stroking ran at 1-4 µs a point on a laptop on battery (a city's level-8 tile, 7,300 points, was
 * 8-30 ms drawn whole; 1,200 points a frame made the 95th percentile painting 5 ms). A city base
 * of some 15,000 points then takes under a second of paintings, while the car has seven or more
 * seconds of base left at any speed when the redraw starts.
 */
const POINTS_PER_FRAME = 600;

/** What one pass over a tile draws, in order: ground, water, waterways, then each road kind. */
type Pass =
  | { kind: 'ground' }
  | { kind: 'water' }
  | { kind: 'waterways' }
  | { kind: 'road'; road: number; casing: boolean };
const PASSES: readonly Pass[] = [
  { kind: 'ground' },
  { kind: 'water' },
  { kind: 'waterways' },
  ...Array.from({ length: KINDS }, (_, road): Pass[] =>
    STYLE.cased[road]
      ? [
          { kind: 'road', road, casing: true },
          { kind: 'road', road, casing: false },
        ]
      : [{ kind: 'road', road, casing: false }],
  ).flat(),
];
/** Milliseconds between redraws for new tiles (the car's moving away redraws at once). */
const REFRESH_MS = 1000;
/** Tile additions and evictions remembered, for telling whether one touched a base. */
const MAX_CHANGES = 512;
/** Milliseconds between street lookups, and the reach of one past a road's edge (meters). */
const STREET_MS = 500;
const STREET_RADIUS = 25;
/** Meters a road running square to the car counts as being farther away than it is. */
const CROSSING_PENALTY = 12;

/**
 * A 2D canvas drawn on the CPU (`willReadFrequently`), where the platform has one. GPU-backed, a
 * base's drawing stalled at times on a GPU busy with the scene (a single `fillRect` took 18 ms
 * while driving); on the CPU no pass of it took over 6 ms. Stroking costs the same either way.
 */
function canvas2d(
  width: number,
  height: number,
): { canvas: Canvas; context: Canvas2D } | undefined {
  try {
    if (typeof document !== 'undefined') {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      return context ? { canvas, context } : undefined;
    }
    if (typeof OffscreenCanvas !== 'undefined') {
      const canvas = new OffscreenCanvas(width, height);
      const context = canvas.getContext('2d', { willReadFrequently: true });
      return context ? { canvas, context } : undefined;
    }
  } catch {
    // No 2D canvas here.
  }
  return undefined;
}

/** The streamed roads and water, kept for moving maps; see the module comment. */
export class EarthMovingMap {
  private readonly tiles = new Map<THREE.Object3D, MapTile>();
  /** How many held tiles have each address (`level/x/z`): a tile can be rebuilt before it goes. */
  private readonly addresses = new Map<string, number>();
  /** Counts additions and evictions. */
  private revision = 0;
  /**
   * The squares of the latest additions and evictions (up to MAX_CHANGES), oldest first: a view
   * redraws only for a change on its base. The stream adds and evicts tiles all the time while the
   * car moves, mostly far from it.
   */
  private readonly changes: { revision: number; square: Square }[] = [];
  /** The destination last placed in the frame, kept while it stays put. */
  private placed: { latitude: number; longitude: number; x: number; z: number } | undefined;

  constructor(private readonly options: EarthMovingMapOptions = {}) {}

  readonly observer: SemanticTileObserver = {
    added: (object, tile, context) => {
      const entry = mapTile(tile, context);
      const previous = this.tiles.get(object);
      if (previous !== undefined) this.forget(previous);
      this.tiles.set(object, entry);
      const key = addressKey(entry.level, entry.x, entry.z);
      this.addresses.set(key, (this.addresses.get(key) ?? 0) + 1);
      this.changed(entry);
    },
    removed: (object) => {
      const entry = this.tiles.get(object);
      if (entry === undefined) return;
      this.tiles.delete(object);
      this.forget(entry);
      this.changed(entry);
    },
  };

  private changed(entry: MapTile): void {
    const [ox, oz] = entry.origin;
    this.changes.push({
      revision: ++this.revision,
      square: [ox, oz, ox + entry.size, oz + entry.size],
    });
    if (this.changes.length > MAX_CHANGES) this.changes.shift();
  }

  /** Whether a tile overlapping `square` came or went after `revision`. */
  private changedSince(revision: number, square: Square): boolean {
    if (revision >= this.revision) return false;
    // The log no longer reaches back that far: assume so.
    if ((this.changes[0]?.revision ?? Infinity) > revision + 1) return true;
    for (let i = this.changes.length - 1; i >= 0; i--) {
      const change = this.changes[i] as { revision: number; square: Square };
      if (change.revision <= revision) break;
      const [x0, z0, x1] = change.square;
      if (overlaps(x0, z0, x1 - x0, square)) return true;
    }
    return false;
  }

  private forget(entry: MapTile): void {
    const key = addressKey(entry.level, entry.x, entry.z);
    const count = (this.addresses.get(key) ?? 1) - 1;
    if (count > 0) this.addresses.set(key, count);
    else this.addresses.delete(key);
  }

  /**
   * Tiles overlapping the world square [x0, x0 + side] × [z0, z0 + side], coarsest first,
   * without those whose part of the square finer tiles cover: the stream keeps a coarse tile
   * under the fine ones that replaced it, and a city's level-8 tile alone cost 10-50 ms to draw.
   */
  private tilesIn(x0: number, z0: number, side: number): MapTile[] {
    const found: MapTile[] = [];
    let finest = -1;
    for (const tile of this.tiles.values()) if (tile.level > finest) finest = tile.level;
    const square: Square = [x0, z0, x0 + side, z0 + side];
    for (const tile of this.tiles.values()) {
      const [ox, oz] = tile.origin;
      if (!overlaps(ox, oz, tile.size, square)) continue;
      if (this.covered(tile.level, tile.x, tile.z, ox, oz, tile.size, square, finest)) continue;
      found.push(tile);
    }
    return found.sort((a, b) => a.level - b.level);
  }

  /** Whether held tiles finer than this one cover all of it that lies in `square`. */
  private covered(
    level: number,
    x: number,
    z: number,
    ox: number,
    oz: number,
    size: number,
    square: Square,
    finest: number,
  ): boolean {
    if (level >= finest) return false;
    const half = size / 2;
    for (let dz = 0; dz < 2; dz++) {
      for (let dx = 0; dx < 2; dx++) {
        const cx = ox + dx * half;
        const cz = oz + dz * half;
        if (!overlaps(cx, cz, half, square)) continue;
        const column = 2 * x + dx;
        const row = 2 * z + dz;
        if (this.addresses.has(addressKey(level + 1, column, row))) continue;
        if (!this.covered(level + 1, column, row, cx, cz, half, square, finest)) return false;
      }
    }
    return true;
  }

  /**
   * The street at world (x, z) for a car going along `yaw`, as a screen prints it (name, else
   * route number), from the finest tiles holding the place; empty where none is within reach.
   * A road running the car's way wins over a cross street at a junction.
   */
  streetAt(x: number, z: number, yaw: number): string {
    let finest = -1;
    for (const tile of this.tiles.values()) {
      const [ox, oz] = tile.origin;
      if (x >= ox && z >= oz && x <= ox + tile.size && z <= oz + tile.size && tile.level > finest)
        finest = tile.level;
    }
    if (finest < 0) return '';
    const du = Math.sin(yaw);
    const dv = Math.cos(yaw);
    let best = '';
    let bestScore = Infinity;
    for (const tile of this.tiles.values()) {
      if (tile.level !== finest) continue;
      const [ox, oz] = tile.origin;
      const reach = STREET_RADIUS + 40;
      if (
        x < ox - reach ||
        z < oz - reach ||
        x > ox + tile.size + reach ||
        z > oz + tile.size + reach
      )
        continue;
      const u = (x - ox) / tile.size;
      const v = (z - oz) / tile.size;
      for (const road of tile.named) {
        const half = road.half;
        const { points, starts, bounds } = road.lines;
        for (let l = 0; l < lineCount(road.lines); l++) {
          const b0 = bounds[l * 4] as number,
            b1 = bounds[l * 4 + 1] as number,
            b2 = bounds[l * 4 + 2] as number,
            b3 = bounds[l * 4 + 3] as number;
          const outside =
            Math.hypot(Math.max(b0 - u, 0, u - b2), Math.max(b1 - v, 0, v - b3)) * tile.size - half;
          if (outside > STREET_RADIUS || outside >= bestScore) continue;
          const first = starts[l] as number;
          for (let i = first + 1; i < (starts[l + 1] as number); i++) {
            const a0 = points[i * 2 - 2] as number,
              a1 = points[i * 2 - 1] as number;
            const su = (points[i * 2] as number) - a0;
            const sv = (points[i * 2 + 1] as number) - a1;
            const length2 = su * su + sv * sv;
            const t =
              length2 > 0 ? Math.max(0, Math.min(1, ((u - a0) * su + (v - a1) * sv) / length2)) : 0;
            const distance = Math.max(
              0,
              Math.hypot(u - a0 - t * su, v - a1 - t * sv) * tile.size - half,
            );
            if (distance > STREET_RADIUS) continue;
            const across = length2 > 0 ? Math.abs(du * sv - dv * su) / Math.sqrt(length2) : 0;
            const score = distance + CROSSING_PENALTY * across;
            if (score < bestScore) {
              bestScore = score;
              best = road.label;
            }
          }
        }
      }
    }
    return best;
  }

  /**
   * A drawing of the map for a `width` × `height` screen; undefined without a 2D canvas.
   */
  view(
    width: number,
    height: number,
    options: EarthMovingMapViewOptions = {},
  ): EarthMovingMapView | undefined {
    const source: MapSource = {
      version: () => this.revision,
      changedSince: (revision, square) => this.changedSince(revision, square),
      tilesIn: (x0, z0, side) => this.tilesIn(x0, z0, side),
      streetAt: (x, z, yaw) => this.streetAt(x, z, yaw),
      destination: (x, z) => this.destinationFrom(x, z),
    };
    return MovingMapScreen.create(source, width, height, options);
  }

  /**
   * The destination seen from world (x, z): where it is in the frame, its great-circle distance
   * (meters) and its label; undefined without one or without a frame to place it in.
   */
  private destinationFrom(x: number, z: number): MapTarget | undefined {
    const { frame } = this.options;
    const place = this.options.destination?.();
    if (place === undefined || frame === undefined) return undefined;
    const { latitude, longitude } = place;
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return undefined;
    let placed = this.placed;
    if (placed === undefined || placed.latitude !== latitude || placed.longitude !== longitude) {
      const [px, pz] = frame.toWorld(latitude, longitude);
      placed = { latitude, longitude, x: px, z: pz };
      this.placed = placed;
    }
    const meters = haversineDistance(frame.toGeo(x, z), place);
    if (!Number.isFinite(meters)) return undefined;
    return { x: placed.x, z: placed.z, meters, label: place.label?.trim() ?? '' };
  }

  clear(): void {
    this.tiles.clear();
    this.addresses.clear();
    this.revision++;
  }
}

/** What a screen reads of the map. */
interface MapSource {
  /** Counts the stream's additions and evictions: a base drawn at another count is out of date. */
  version(): number;
  changedSince(revision: number, square: Square): boolean;
  tilesIn(x0: number, z0: number, side: number): MapTile[];
  streetAt(x: number, z: number, yaw: number): string;
  /** The destination seen from world (x, z), if there is one. */
  destination(x: number, z: number): MapTarget | undefined;
}

/** A destination as a screen draws it: its world place, distance (meters) and label ('' none). */
interface MapTarget {
  x: number;
  z: number;
  meters: number;
  label: string;
}

/** A north-up drawing of the tiles around a point, at `scale` pixels per meter. */
interface Base {
  canvas: Canvas;
  context: Canvas2D;
  /** World point at the canvas's middle. */
  x: number;
  z: number;
  scale: number;
  /** The map's revision it was drawn from, and when (ms). */
  version: number;
  at: number;
}

/** A base being drawn, a share of points a frame. */
interface Job {
  base: Base;
  tiles: MapTile[];
  /** Where it has got to: the tile, the pass over it, and the next item of that pass. */
  tile: number;
  pass: number;
  item: number;
}

class MovingMapScreen implements EarthMovingMapView {
  /** The base on show, if one is drawn yet; the other of the pair takes the next drawing. */
  private shown: Base | undefined;
  private job: Job | undefined;
  /** Pixels per meter on screen, following the speed. */
  private scale = 0;
  private lastTime: number | undefined;
  private shownStreet = '';
  private streetTime = -Infinity;
  /** Lengths in pixels at 512 px across the long side, scaled to this screen. */
  private readonly unit: number;

  static create(
    source: MapSource,
    width: number,
    height: number,
    options: EarthMovingMapViewOptions,
  ): MovingMapScreen | undefined {
    // A chart plotter's chart leaves a column for the speed.
    const mapWidth = options.chart !== undefined ? Math.round(width * CHART_SHARE) : width;
    const carX = mapWidth * CAR_AT[0];
    const carY = height * CAR_AT[1];
    const reach = Math.max(
      Math.hypot(carX, carY),
      Math.hypot(mapWidth - carX, carY),
      Math.hypot(carX, height - carY),
      Math.hypot(mapWidth - carX, height - carY),
    );
    // Room for the screen to turn about the car, and about as far again to drive before a redraw.
    const side = Math.min(2048, Math.ceil((reach * 3.2) / 64) * 64);
    const one = canvas2d(side, side);
    const two = canvas2d(side, side);
    if (one === undefined || two === undefined) return undefined;
    const base = (paint: { canvas: Canvas; context: Canvas2D }): Base => ({
      ...paint,
      x: 0,
      z: 0,
      scale: 1,
      version: -1,
      at: -Infinity,
    });
    return new MovingMapScreen(
      source,
      width,
      height,
      mapWidth,
      reach,
      [base(one), base(two)],
      options,
    );
  }

  /** The map's colours: a chart's on a chart plotter. */
  private readonly look: Look;

  private constructor(
    private readonly source: MapSource,
    readonly width: number,
    readonly height: number,
    /** Pixels across the map, from the left: the whole width but on a chart plotter. */
    private readonly mapWidth: number,
    /** Screen pixels from the car to the farthest corner of the map. */
    private readonly reach: number,
    private readonly bases: readonly [Base, Base],
    private readonly options: EarthMovingMapViewOptions,
  ) {
    this.unit = Math.max(width, height) / 512;
    this.look = options.chart !== undefined ? CHART : STYLE;
  }

  get street(): string {
    return this.shownStreet;
  }

  draw(context: Canvas2D, pose: EarthMovingMapPose, timeMs: number): void {
    const long = Math.max(this.mapWidth, this.height);
    const speed = Number.isFinite(pose.speed) ? Math.abs(pose.speed) : 0;
    const zoom = ZOOMS[this.options.zoom ?? 'road'];
    const target = long / Math.min(zoom.most, zoom.standing + zoom.perSpeed * speed);
    const dt = this.lastTime === undefined ? 0 : Math.max(0, timeMs - this.lastTime) / 1000;
    this.lastTime = timeMs;
    this.scale =
      this.scale === 0
        ? target
        : this.scale + (target - this.scale) * (1 - Math.exp(-dt / ZOOM_SECONDS));
    this.advance(pose, timeMs);
    if (this.options.street !== false && timeMs - this.streetTime >= STREET_MS) {
      this.streetTime = timeMs;
      this.shownStreet = this.source.streetAt(pose.x, pose.z, pose.yaw);
    }
    this.compose(context, pose);
  }

  /** Whether `base` holds everything the screen shows around `pose`, meters to spare. */
  private spare(base: Base, pose: EarthMovingMapPose): number {
    const half = base.canvas.width / 2 / base.scale;
    return half - this.reach / this.scale - Math.hypot(pose.x - base.x, pose.z - base.z);
  }

  /** Start, continue or finish redrawing the base as the car, zoom and tiles require. */
  private advance(pose: EarthMovingMapPose, timeMs: number): void {
    const shown = this.shown;
    // The screen has left the base on show, or there is none yet (on boarding).
    const lost = shown === undefined || this.spare(shown, pose) < 0;
    // A drawing begun for a place the screen has left is no use either.
    if (lost && this.job !== undefined && this.spare(this.job.base, pose) < 0) this.job = undefined;
    if (this.job === undefined && (lost || this.stale(shown, pose, timeMs)))
      this.begin(pose, timeMs);
    const job = this.job;
    if (job === undefined) return;
    // The frame's share of points, four shares while the screen shows ground where its base ends:
    // drawn whole on boarding, a Lake Union base was a 120 ms frame.
    let budget = lost ? 4 * POINTS_PER_FRAME : POINTS_PER_FRAME;
    while (job.tile < job.tiles.length && budget > 0) {
      const tile = job.tiles[job.tile] as MapTile;
      const pass = PASSES[job.pass] as Pass;
      const { next, spent } = this.drawPass(job.base, tile, pass, job.item, budget);
      budget -= spent;
      if (next !== undefined) {
        job.item = next;
        continue;
      }
      job.item = 0;
      if (++job.pass < PASSES.length) continue;
      job.pass = 0;
      job.tile++;
    }
    if (job.tile < job.tiles.length) return;
    this.job = undefined;
    this.shown = job.base;
  }

  /** The base on show is due a redraw: the car nears its edge, the zoom left it, or tiles came. */
  private stale(base: Base | undefined, pose: EarthMovingMapPose, timeMs: number): boolean {
    if (base === undefined) return true;
    const room = base.canvas.width / 2 / base.scale - this.reach / this.scale;
    return (
      base.scale / this.scale > ZOOM_STRAY ||
      this.scale / base.scale > ZOOM_STRAY ||
      Math.hypot(pose.x - base.x, pose.z - base.z) > 0.35 * room ||
      (timeMs - base.at >= REFRESH_MS && this.source.changedSince(base.version, baseSquare(base)))
    );
  }

  /** Begin drawing the base not on show, around and a little ahead of the car. */
  private begin(pose: EarthMovingMapPose, timeMs: number): void {
    const base = this.bases[0] === this.shown ? this.bases[1] : this.bases[0];
    const side = base.canvas.width;
    // Centred ahead, so the drive away from it is long.
    const ahead = Math.max(0, side / 2 / this.scale - this.reach / this.scale) * 0.3;
    base.x = pose.x + Math.sin(pose.yaw) * ahead;
    base.z = pose.z + Math.cos(pose.yaw) * ahead;
    base.scale = this.scale;
    base.version = this.source.version();
    base.at = timeMs;
    const width = side / base.scale;
    this.job = {
      base,
      tiles: this.source.tilesIn(base.x - width / 2, base.z - width / 2, width),
      tile: 0,
      pass: 0,
      item: 0,
    };
    base.context.setTransform(1, 0, 0, 1, 0, 0);
    base.context.fillStyle = this.look.ground;
    base.context.fillRect(0, 0, side, side);
  }

  /**
   * Draw `pass` over `tile` from its item `from` until `budget` points are spent (at least one
   * item): `next` is the item to go on from, undefined once the pass is done.
   */
  private drawPass(
    base: Base,
    tile: MapTile,
    pass: Pass,
    from: number,
    budget: number,
  ): { next?: number; spent: number } {
    const { context } = base;
    const side = base.canvas.width;
    const k = base.scale;
    const x0 = base.x - side / 2 / k;
    const z0 = base.z - side / 2 / k;
    const [ox, oz] = tile.origin;
    // Tile units to base pixels: (u, v) lands at (ax + s u, az + s v). Points are placed here
    // rather than by a context transform: stroked in tile units under a scale of thousands, a
    // street tile took 8-17 ms.
    const s = k * tile.size;
    const ax = k * (ox - x0);
    const az = k * (oz - z0);
    const place: Place = {
      s,
      ax,
      az,
      u0: -ax / s,
      v0: -az / s,
      u1: (side - ax) / s,
      v1: (side - az) / s,
    };
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.save();
    context.beginPath();
    context.rect(ax, az, s, s);
    context.clip();
    let spent = 0;
    let next: number | undefined;
    if (pass.kind === 'ground') {
      // Over whatever coarser tile was drawn here before.
      context.fillStyle = this.look.ground;
      context.fillRect(ax, az, s, s);
    } else if (pass.kind === 'water') {
      context.beginPath();
      let i = from;
      const rings = tile.water;
      const polygons = tile.waterPolygons;
      const count = polygons.length - 1;
      for (; i < count && (i === from || spent < budget); i++) {
        const outer = polygons[i] as number;
        if (!inView(rings, outer, place)) continue;
        for (let r = outer; r < (polygons[i + 1] as number); r++) {
          tracePath(context, rings, r, place, true);
          spent += pointCount(rings, r);
        }
      }
      if (spent > 0) {
        context.fillStyle = this.look.water;
        context.fill('evenodd');
      }
      if (i < count) next = i;
    } else if (pass.kind === 'waterways') {
      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.strokeStyle = this.look.water;
      let i = from;
      const ways = tile.waterways;
      const count = lineCount(ways);
      for (; i < count && (i === from || spent < budget); i++) {
        const width = tile.waterwayWidths[i] as number;
        // As wide as it is, to 6 px; a stream thinner than a pixel at this zoom leaves no mark.
        const px = width * k;
        if (px < 1 || !inView(ways, i, place)) continue;
        context.lineWidth = Math.min(px, 6 * this.unit);
        context.beginPath();
        tracePath(context, ways, i, place);
        context.stroke();
        spent += pointCount(ways, i);
      }
      if (i < count) next = i;
    } else if (
      Math.max(this.mapWidth, this.height) / base.scale <=
      (KIND_SPAN[pass.road] ?? Number.POSITIVE_INFINITY)
    ) {
      const lines = tile.roads[pass.road];
      const count = lines === undefined ? 0 : lineCount(lines);
      const width = (STYLE.widths[pass.road] ?? 2) * this.unit;
      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.strokeStyle = pass.casing
        ? this.look.casing
        : (this.look.roads[pass.road] ?? this.look.roads[MINOR] ?? STYLE.roads[MINOR]);
      context.lineWidth = pass.casing ? width + 2.5 * this.unit : width;
      context.beginPath();
      let i = from;
      for (; lines !== undefined && i < count && (i === from || spent < budget); i++) {
        if (!inView(lines, i, place)) continue;
        tracePath(context, lines, i, place);
        spent += pointCount(lines, i);
      }
      if (spent > 0) context.stroke();
      if (i < count) next = i;
    }
    context.restore();
    return next === undefined ? { spent } : { next, spent };
  }

  /**
   * The base turned about the car, then the chevron, compass and street name; on a chart plotter
   * the boat and its course line, and the speed column.
   */
  private compose(context: Canvas2D, pose: EarthMovingMapPose): void {
    const { width, height, unit, mapWidth, look } = this;
    const chart = this.options.chart !== undefined;
    const carX = mapWidth * CAR_AT[0];
    const carY = height * CAR_AT[1];
    const turn = pose.yaw - Math.PI;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = look.ground;
    context.fillRect(0, 0, width, height);
    const base = this.shown;
    if (base !== undefined) {
      const k = this.scale;
      const meters = base.canvas.width / base.scale;
      context.save();
      context.translate(carX, carY);
      context.rotate(turn);
      context.scale(k, k);
      context.translate(-pose.x, -pose.z);
      context.imageSmoothingEnabled = true;
      context.drawImage(base.canvas, base.x - meters / 2, base.z - meters / 2, meters, meters);
      context.restore();
    }
    // The way to a destination, under the chevron.
    const target = this.source.destination(pose.x, pose.z);
    if (target !== undefined) this.drawWay(context, pose, target);
    // Over the ground: the way it moves and how fast (a boat can slide off its heading).
    const [east, south] = pose.ground ?? [
      Math.sin(pose.yaw) * pose.speed,
      Math.cos(pose.yaw) * pose.speed,
    ];
    const overGround =
      Number.isFinite(east) && Number.isFinite(south) ? Math.hypot(east, south) : 0;
    const course = Math.atan2(east, south);
    const size = 13 * unit;
    context.setTransform(1, 0, 0, 1, carX, carY);
    context.lineJoin = 'round';
    if (chart) {
      // The course line, from the boat to the chart's edge: up the screen is the heading, and a
      // course to its left (a greater yaw) leans left.
      if (overGround >= COURSE_SPEED) {
        const off = course - pose.yaw;
        context.beginPath();
        context.moveTo(0, 0);
        context.lineTo(-Math.sin(off) * this.reach, -Math.cos(off) * this.reach);
        context.lineWidth = 2 * unit;
        context.strokeStyle = look.car;
        context.stroke();
      }
      // The boat: a hull pointing up the screen, bow to transom.
      context.beginPath();
      context.moveTo(0, -size * 1.15);
      context.quadraticCurveTo(size * 0.58, -size * 0.45, size * 0.48, size * 0.85);
      context.lineTo(-size * 0.48, size * 0.85);
      context.quadraticCurveTo(-size * 0.58, -size * 0.45, 0, -size * 1.15);
      context.closePath();
    } else {
      // The car: a chevron pointing up the screen.
      context.beginPath();
      context.moveTo(0, -size);
      context.lineTo(size * 0.72, size * 0.72);
      context.lineTo(0, size * 0.32);
      context.lineTo(-size * 0.72, size * 0.72);
      context.closePath();
    }
    context.fillStyle = look.car;
    context.fill();
    context.lineWidth = 2 * unit;
    context.strokeStyle = look.carEdge;
    context.stroke();
    // North: the world's -Z turned with the map.
    const radius = 15 * unit;
    const cx = mapWidth - radius - 8 * unit;
    const cy = radius + 8 * unit;
    context.setTransform(1, 0, 0, 1, cx, cy);
    context.beginPath();
    context.arc(0, 0, radius, 0, Math.PI * 2);
    context.fillStyle = look.panel;
    context.fill();
    context.rotate(turn);
    context.beginPath();
    context.moveTo(0, -radius * 0.78);
    context.lineTo(radius * 0.32, 0);
    context.lineTo(-radius * 0.32, 0);
    context.closePath();
    context.fillStyle = look.north;
    context.fill();
    context.beginPath();
    context.moveTo(0, radius * 0.78);
    context.lineTo(radius * 0.32, 0);
    context.lineTo(-radius * 0.32, 0);
    context.closePath();
    context.fillStyle = look.label;
    context.fill();
    // The street, along the bottom.
    const name = this.shownStreet;
    if (name !== '') {
      context.setTransform(1, 0, 0, 1, 0, 0);
      const font = Math.round(19 * unit);
      context.font = `600 ${font}px ${FONT}`;
      const pad = 10 * unit;
      const text = fitText(context, name, mapWidth - 2 * pad - 16 * unit);
      const measured = context.measureText(text).width;
      const panelWidth = measured + 2 * pad;
      const panelHeight = font * 1.55;
      const top = height - panelHeight - 6 * unit;
      context.fillStyle = look.panel;
      roundRect(
        context,
        (mapWidth - panelWidth) / 2,
        top,
        panelWidth,
        panelHeight,
        panelHeight / 2,
      );
      context.fill();
      context.fillStyle = look.label;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      context.fillText(text, mapWidth / 2, top + panelHeight / 2 + font * 0.04);
    }
    if (target !== undefined) this.drawTarget(context, pose, target);
    // The bearing of the course, degrees clockwise from north (world -Z).
    if (chart)
      this.drawSpeed(context, overGround, (((Math.PI - course) * 180) / Math.PI + 360) % 360);
  }

  /**
   * The way to `target`, over the map: a line from the vehicle straight to it, then its waypoint
   * mark where it lies on the map, else an arrowhead where the line leaves the map.
   */
  private drawWay(context: Canvas2D, pose: EarthMovingMapPose, target: MapTarget): void {
    const { unit, mapWidth, height, look } = this;
    const carX = mapWidth * CAR_AT[0];
    const carY = height * CAR_AT[1];
    // Placed as the base is: turned by yaw - π about the car, and scaled (see `compose`).
    const turn = pose.yaw - Math.PI;
    const cos = Math.cos(turn);
    const sin = Math.sin(turn);
    const dx = (target.x - pose.x) * this.scale;
    const dz = (target.z - pose.z) * this.scale;
    const sx = dx * cos - dz * sin;
    const sy = dx * sin + dz * cos;
    const length = Math.hypot(sx, sy);
    if (!Number.isFinite(length)) return;
    const ux = length > 0 ? sx / length : 0;
    const uy = length > 0 ? sy / length : -1;
    const markX = carX + sx;
    const markY = carY + sy;
    const onMap = markX >= 0 && markX <= mapWidth && markY >= 0 && markY <= height;
    // Beyond the map the line ends a little in from its edge, at the arrowhead.
    const reach = onMap
      ? length
      : edgeDistance(carX, carY, ux, uy, ARROW_INSET * unit, mapWidth, height);
    const endX = carX + ux * reach;
    const endY = carY + uy * reach;
    context.save();
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.beginPath();
    context.rect(0, 0, mapWidth, height);
    context.clip();
    context.lineCap = 'round';
    context.lineJoin = 'round';
    if (reach >= 1) {
      const width = ROUTE_WIDTH * unit;
      for (const casing of [true, false]) {
        context.beginPath();
        context.moveTo(carX, carY);
        context.lineTo(endX, endY);
        context.lineWidth = casing ? width + 2.5 * unit : width;
        context.strokeStyle = casing ? look.routeEdge : look.route;
        context.stroke();
      }
    }
    context.beginPath();
    if (onMap) {
      // A waypoint: a disc of the route's colour, edged light, with a light middle.
      context.arc(endX, endY, 7 * unit, 0, Math.PI * 2);
    } else {
      // An arrowhead pointing on along the line.
      const a = 8 * unit;
      const nx = -uy;
      const ny = ux;
      context.moveTo(endX + ux * a, endY + uy * a);
      context.lineTo(endX - ux * a * 0.6 + nx * a * 0.8, endY - uy * a * 0.6 + ny * a * 0.8);
      context.lineTo(endX - ux * a * 0.6 - nx * a * 0.8, endY - uy * a * 0.6 - ny * a * 0.8);
      context.closePath();
    }
    context.fillStyle = look.route;
    context.fill();
    context.lineWidth = 2 * unit;
    context.strokeStyle = look.carEdge;
    context.stroke();
    if (onMap) {
      context.beginPath();
      context.arc(endX, endY, 2.6 * unit, 0, Math.PI * 2);
      context.fillStyle = look.carEdge;
      context.fill();
    }
    context.restore();
  }

  /**
   * The destination in the top left corner, level with the north arrow: a dot of the route's
   * colour, its name where there is room, its distance, and in the air and at sea its bearing
   * (degrees clockwise from north, the way the line runs).
   */
  private drawTarget(context: Canvas2D, pose: EarthMovingMapPose, target: MapTarget): void {
    const { unit, mapWidth, look, options } = this;
    const zoom = options.zoom ?? 'road';
    let reading = formatDistance(
      target.meters,
      options.distanceUnit ?? (zoom === 'road' ? 'km' : 'nm'),
    );
    if (zoom !== 'road') {
      const bearing = (Math.atan2(target.x - pose.x, pose.z - target.z) * 180) / Math.PI;
      reading += ` ${String(Math.round((bearing + 360) % 360) % 360).padStart(3, '0')}°`;
    }
    const font = Math.round(16 * unit);
    const pad = 9 * unit;
    const dot = 4.5 * unit;
    const gap = 7 * unit;
    const left = 8 * unit;
    // The north arrow takes the top right corner: 15 units round, 8 in, and a gap.
    const room = mapWidth - left - 46 * unit - 2 * pad - 2 * dot - gap;
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.font = `700 ${font}px ${FONT}`;
    const readingWidth = context.measureText(reading).width;
    context.font = `500 ${font}px ${FONT}`;
    const nameRoom = room - readingWidth - gap;
    const name =
      target.label !== '' && nameRoom >= 3 * font ? fitText(context, target.label, nameRoom) : '';
    const nameWidth = name === '' ? 0 : context.measureText(name).width + gap;
    const panelWidth = 2 * pad + 2 * dot + gap + nameWidth + readingWidth;
    const panelHeight = font * 1.6;
    const middle = 23 * unit;
    context.fillStyle = look.panel;
    roundRect(context, left, middle - panelHeight / 2, panelWidth, panelHeight, panelHeight / 2);
    context.fill();
    context.beginPath();
    context.arc(left + pad + dot, middle, dot, 0, Math.PI * 2);
    context.fillStyle = look.route;
    context.fill();
    context.textAlign = 'left';
    context.textBaseline = 'middle';
    context.fillStyle = look.label;
    let x = left + pad + 2 * dot + gap;
    if (name !== '') {
      context.fillText(name, x, middle + font * 0.04);
      x += nameWidth;
    }
    context.font = `700 ${font}px ${FONT}`;
    context.fillText(reading, x, middle + font * 0.04);
  }

  /**
   * A chart plotter's column, right of the chart: its speed over the ground on a dial in knots
   * with the speed in digits under it, and its course over the ground under those.
   */
  private drawSpeed(context: Canvas2D, overGround: number, bearing: number): void {
    const maxSpeed = this.options.chart?.maxSpeed ?? 10;
    const { width, height, unit, mapWidth } = this;
    const column = width - mapWidth;
    const pad = 8 * unit;
    context.setTransform(1, 0, 0, 1, mapWidth, 0);
    context.fillStyle = GAUGE.column;
    context.fillRect(0, 0, column, height);
    context.fillStyle = GAUGE.divider;
    context.fillRect(0, 0, Math.max(1, 2 * unit), height);
    const knots = overGround * KNOTS;
    const label = Math.round(13 * unit);
    context.textBaseline = 'middle';
    context.textAlign = 'left';
    context.font = `600 ${label}px ${FONT}`;
    context.fillStyle = GAUGE.subtle;
    context.fillText('SOG', pad, pad + label / 2);
    // The speed in digits and the course along the bottom, the dial between them and the label.
    const digits = Math.round(30 * unit);
    const courseMiddle = height - pad - label / 2;
    const digitsMiddle = courseMiddle - label / 2 - 4 * unit - digits / 2;
    const top = pad + label + 4 * unit;
    const bottom = digitsMiddle - digits / 2 - 2 * unit;
    const radius = Math.max(4 * unit, Math.min((column - 2 * pad) / 2, (bottom - top) / 2));
    const cx = column / 2;
    // The console speedometer's face (speedometer.ts), in knots.
    const dial = speedometerDial(maxSpeed, 'kt');
    const cy = (top + bottom) / 2;
    paintDialFace(context, cx, cy, radius, dial);
    paintDialNeedle(context, cx, cy, radius, knots, dial);
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = GAUGE.ink;
    context.font = `700 ${digits}px ${FONT}`;
    context.fillText(knots.toFixed(1), cx, digitsMiddle);
    context.font = `600 ${label}px ${FONT}`;
    context.fillStyle = GAUGE.subtle;
    // Lying still a boat has no course.
    const degrees = Math.round(bearing) % 360;
    context.fillText(
      `COG ${overGround >= COURSE_SPEED ? `${String(degrees).padStart(3, '0')}°` : '---°'}`,
      cx,
      courseMiddle,
    );
  }

  dispose(): void {
    this.job = undefined;
    this.shown = undefined;
    // A canvas's pixels stay until it is collected; a zero size lets them go now.
    for (const base of this.bases) {
      base.canvas.width = 0;
      base.canvas.height = 0;
    }
  }
}

/** Where a tile lands on a base: pixel scale and offset, and the base's extent in tile units. */
interface Place {
  s: number;
  ax: number;
  az: number;
  u0: number;
  v0: number;
  u1: number;
  v1: number;
}

/** Whether line `l`'s bounds reach the base. */
function inView(lines: PackedLines, l: number, place: Place): boolean {
  const box = lines.bounds;
  return (
    (box[l * 4 + 2] as number) >= place.u0 &&
    (box[l * 4 + 3] as number) >= place.v0 &&
    (box[l * 4] as number) <= place.u1 &&
    (box[l * 4 + 1] as number) <= place.v1
  );
}

/** Add line `l` (tile units) to the context's path in base pixels. */
function tracePath(
  context: Canvas2D,
  lines: PackedLines,
  l: number,
  place: Place,
  close = false,
): void {
  const { s, ax, az } = place;
  const first = lines.starts[l] as number;
  const end = lines.starts[l + 1] as number;
  if (end <= first) return;
  const points = lines.points;
  context.moveTo(
    ax + s * (points[first * 2] as number),
    az + s * (points[first * 2 + 1] as number),
  );
  for (let i = first + 1; i < end; i++)
    context.lineTo(ax + s * (points[i * 2] as number), az + s * (points[i * 2 + 1] as number));
  if (close) context.closePath();
}

/**
 * How far a ray from (x, y), inside the rectangle, runs along the unit direction (ux, uy) before
 * it comes within `inset` of the edge of a `width` × `height` rectangle at the origin.
 */
function edgeDistance(
  x: number,
  y: number,
  ux: number,
  uy: number,
  inset: number,
  width: number,
  height: number,
): number {
  let reach = Infinity;
  if (ux > 0) reach = Math.min(reach, (width - inset - x) / ux);
  else if (ux < 0) reach = Math.min(reach, (inset - x) / ux);
  if (uy > 0) reach = Math.min(reach, (height - inset - y) / uy);
  else if (uy < 0) reach = Math.min(reach, (inset - y) / uy);
  return Number.isFinite(reach) ? Math.max(0, reach) : 0;
}

/**
 * A destination's distance as a screen reads it: nautical miles to a tenth below ten; statute
 * miles likewise, in feet (to 50) under a tenth of a mile; kilometres likewise, in meters (to 10)
 * under one.
 */
function formatDistance(meters: number, unit: EarthMapDistanceUnit): string {
  if (unit === 'nm') {
    const nm = meters / METERS_PER_NM;
    return nm < 9.95 ? `${nm.toFixed(1)} NM` : `${Math.round(nm)} NM`;
  }
  if (unit === 'mi') {
    const miles = meters / METERS_PER_MILE;
    if (miles < 0.1) return `${Math.round((meters * FEET_PER_METER) / 50) * 50} ft`;
    return miles < 9.95 ? `${miles.toFixed(1)} mi` : `${Math.round(miles)} mi`;
  }
  if (meters < 995) return `${Math.round(meters / 10) * 10} m`;
  const km = meters / 1000;
  return km < 9.95 ? `${km.toFixed(1)} km` : `${Math.round(km)} km`;
}

/** `text`, cut short with an ellipsis to fit `width` pixels in the context's font. */
function fitText(context: Canvas2D, text: string, width: number): string {
  if (context.measureText(text).width <= width) return text;
  let cut = text;
  while (cut.length > 1 && context.measureText(`${cut}…`).width > width) cut = cut.slice(0, -1);
  return `${cut.trimEnd()}…`;
}

function roundRect(
  context: Canvas2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.moveTo(x + r, y);
  context.arcTo(x + width, y, x + width, y + height, r);
  context.arcTo(x + width, y + height, x, y + height, r);
  context.arcTo(x, y + height, x, y, r);
  context.arcTo(x, y, x + width, y, r);
  context.closePath();
}

/** Fewest milliseconds between two paintings of a map screen: at most 30 a second. */
const SCREEN_FRAME_MS = 1000 / 30;

/**
 * A moving map kept on the screen of whichever model a host is in: fitted when the model comes
 * (`find` chooses the screen: `findVehicleCenterDisplay` for a car, `findHelmChartDisplay` for a
 * boat, drawn as a chart plotter, `findCockpitMapDisplay` for an aircraft), painted at most 30
 * times a second while the host says so (from the seat), taken off when the host leaves or the
 * model goes. `EarthVehicles` and `EarthAircraft` each keep one.
 */
export class EarthMapScreen {
  private fitted:
    | { model: THREE.Object3D; screen?: VehicleScreen; view?: EarthMovingMapView }
    | undefined;
  private painted = -Infinity;

  constructor(
    private readonly map: EarthMovingMap,
    private readonly options: EarthMovingMapViewOptions = {},
  ) {}

  /** The street the screen last showed; empty for none. */
  get street(): string {
    return this.fitted?.view?.street ?? '';
  }

  /**
   * Keep the map on `model`'s screen (undefined: on none), and paint it around `pose` when `paint`
   * and due. `find` is asked once per model, for a face to lay a screen on or for a screen the
   * model already has (a glass cockpit's own map page), and `view` (over the constructor's options: a boat's
   * chart plotter) read then.
   */
  update(
    model: THREE.Object3D | undefined,
    find: (model: THREE.Object3D) => VehicleDisplay | VehicleScreen | undefined,
    pose: EarthMovingMapPose | undefined,
    paint: boolean,
    view?: EarthMovingMapViewOptions,
  ): void {
    if (this.fitted !== undefined && this.fitted.model !== model) this.dispose();
    if (model === undefined) return;
    if (this.fitted === undefined) {
      const display = find(model);
      const screen =
        display === undefined
          ? undefined
          : 'context' in display
            ? display
            : createVehicleScreen(model, display);
      const drawing =
        screen === undefined
          ? undefined
          : this.map.view(screen.width, screen.height, { ...this.options, ...view });
      if (screen !== undefined && drawing === undefined) screen.dispose();
      this.fitted = {
        model,
        ...(screen !== undefined && drawing !== undefined ? { screen, view: drawing } : {}),
      };
      this.painted = -Infinity;
    }
    const { screen, view: shown } = this.fitted;
    if (screen === undefined || shown === undefined || pose === undefined || !paint) return;
    const now = performance.now();
    if (now - this.painted < SCREEN_FRAME_MS) return;
    this.painted = now;
    shown.draw(screen.context, pose, now);
    screen.refresh();
  }

  /** Take the map off the screen it is on. */
  dispose(): void {
    this.fitted?.view?.dispose();
    this.fitted?.screen?.dispose();
    this.fitted = undefined;
  }
}
