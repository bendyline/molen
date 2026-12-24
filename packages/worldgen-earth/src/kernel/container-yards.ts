/**
 * Container terminals: blocks of stacked shipping containers behind a quay, and ship-to-shore
 * gantry cranes standing along the quay's edge with their booms out over the water. A map rarely
 * carries a terminal's layout (OpenStreetMap maps the yard's outline at best, never its stacks),
 * and a basemap's land use often carries no port at all, so the layout is inferred here from what
 * a tile does say, the way land-sites.ts lays out golf courses and cemeteries.
 *
 * Where: a **quay** is a straight edge of a large water polygon (`QUAY_LEAST` of straight shore
 * at least, open water `QUAY_DEPTH` out from it: a harbour basin or the sea, not a canal). Ground
 * within `YARD_REACH` of a quay, on its land side, is **yard** where the tile names a port (a
 * land-cover class or subclass `port`, `harbour`, `container_terminal`), or where it is unmapped
 * or `industrial` ground on which the tile's built-up evidence (`TerrainSemanticTile.builtUp`, read
 * over land as the ground paving reads it) says much more is built than the mapped footprints
 * cover (`YARD_EVIDENCE`, `YARD_EXCESS`). A settlement layer counts stacked containers, sheds and
 * trailers as built-up; a map counts only the sheds: Shinagawa's terminal in Tokyo is 41-51%
 * built in GHSL against a tenth under footprints, with no land use at all. Ground by a residential
 * street (frontage that infill builds on) or under any other mapped use is never yard.
 *
 * What: rows of containers end-on to the quay, `ROWS` of them to a block along it, each row laid
 * inland from the apron (`APRON` deep, where the cranes stand) slot by slot: a mapped way or
 * building is a lane, `SLOTS` boxes without one are followed by a lane of the yard's own, and the
 * row ends at a public road (the terminal's fence) or past a stretch that is not yard. So blocks
 * fill the ground between the yard's own mapped ways. Each stack is one tinted
 * `builtin:box.containers` (a block's level, 2-4 high, one up or down for three in ten; 40 ft or a
 * pair of 20 ft) in one of a dozen weathered line colors, so a block reads as a terminal's
 * colored stripes from the air; worldgen's container-stacks.ts draws its tiers, rails, corner
 * posts, doors and a paint per tier below the top, so from a truck lane it reads as containers
 * rather than walls of color. Cranes stand every `CRANE_PITCH` along a quay where the
 * tile's own ground behind them is yard: a portal straddling the apron and a boom reaching
 * `CRANE_OUTREACH` over the water, all of `builtin:box` beams in one livery per stretch of quay
 * (placements lifted with `ModelPlacementRequest.lift`).
 *
 * Stability: rows and crane stations sit on a lattice along the quay, at a fixed projected pitch
 * from a world origin, turned to the quay's direction rounded to `ANGLE_STEP`; each block's rows
 * measure inland from the quay line at the block's middle. So two tiles of one terminal draw the
 * same rows, and every stack, crane and beam belongs to the tile its base (a crane's: its foot on
 * the quay) is in. A seed re-rolls fill, heights, colors and liveries.
 *
 * Quays across a tile edge: a tile finds quays in its own water, which reaches only the source's
 * clip buffer past its edges (about 15 m), so the yard behind a quay in the next tile had none.
 * A host passes what the tiles around tell (`around`, `containerYardsAround`: each neighbour's own
 * `tileQuays` and the public roads of `tileYardFences`, moved into this tile's frame), gathered
 * only for a tile that may hold yard (`mayHoldContainerYard`). The quays are the very ones the
 * neighbour lays its yard from, so its blocks carry on across the edge on the same lattice, and a
 * walk inland from one ends at the terminal's fence even where that road lies wholly in the
 * neighbour (Shinagawa's runs 20 m inside its tile, past the 15 m buffer the next tile sees).
 *
 * Related files: land-sites.ts (golf courses and cemeteries, the same kind of layout),
 * semantic-adapter.ts (the caller; the blocks keep plants off as scatter exclusions), terrain's
 * building-coverage.ts (the evidence read over land), built-up-gate.ts (the same evidence for
 * invented buildings).
 *
 * Gotchas:
 * - The finest level only; coarser tiles draw a terminal as its paved ground.
 * - Boxes are solid where they are drawn: walkers and vehicles stop at containers and crane legs.
 * - A quay is found from the tile's own water polygons, plus `around` when the host passes it.
 *   Without it, a terminal whose quay lies wholly in a neighbouring tile beyond the clip buffer
 *   has no quay here, so its yard is left paved. A quay two tiles away (past the eight around)
 *   is never read: a yard reaches `YARD_REACH`, which a zoom-15 tile spans up to about 68 degrees
 *   of latitude (Narvik's quays would need two).
 * - Across the edge a tile knows a neighbour's quays and public roads, not its land use, buildings
 *   or evidence: a walk from a neighbour's quay crosses that tile's ground as yard by this tile's
 *   edge evidence (clamped) until a fence, so its rows enter this tile in the lattice's phase, and
 *   a block straddling the edge may meet the neighbour's rows a few meters off where the
 *   neighbour shifted them round its own buildings.
 * - A tile whose quay direction rounds to the other side of an `ANGLE_STEP` boundary from its
 *   neighbour's (rare: the two read the same shore within a few hundredths of a degree) draws its
 *   blocks on a lattice turned by one step; the seam is a lane, not an overlap of stacks.
 */
import { dmath } from '@bendyline/molen-kernel/determinism';
import {
  pointInPolygon,
  polygonArea,
  polygonBounds,
  roadWidth,
  sampleTerrainBuildingCoverage,
  type TerrainBuildingCoverage,
  type TerrainLandcoverFeature,
  type TerrainSemanticPolygon,
  type TerrainSemanticTile,
  type TerrainTransportationFeature,
  terrainBuildingCoverage,
  terrainUrbanGroundCoverage,
  WEB_MERCATOR_EARTH_RADIUS_METERS,
} from '@bendyline/molen-terrain/kernel';
import {
  hashString,
  type ModelPlacementRequest,
  type ScatterExclusion,
  unit01,
  type Vec2,
  type Vec3,
} from '@bendyline/molen-worldgen/kernel';
import { distance, InfillBins } from './infill-geometry';
import { isLandcoverDesignation } from './labels';
import type { TileGeometry } from './semantic-adapter';

export interface ContainerYardOptions {
  /** Re-rolls fill, stack heights, colors and crane liveries. */
  seed?: number;
  /** Most container stacks a tile draws (never more than `MOST_STACKS`); past it whole blocks stay bare. */
  maxStacks?: number;
  /**
   * What the tiles around this one tell its yards, in this tile's frame (`containerYardsAround`):
   * their quays, so yard here whose quay lies in a neighbouring tile is laid out too, on the
   * lattice that tile lays its own blocks on, and their public roads, which end a yard as this
   * tile's own do. Without it a wide terminal stops at the tile edge beyond its quay.
   */
  around?: ContainerYardsAround;
}

/** A public road's segment from a neighbouring tile, in a tile's local meters: a yard ends there. */
export interface ContainerFence {
  a: Vec2;
  b: Vec2;
  /** Half the road's width and the clearance kept from it, local units. */
  clear: number;
}

/** What the tiles around a tile tell its container yards (see `ContainerYardOptions.around`). */
export interface ContainerYardsAround {
  quays: readonly ContainerQuay[];
  fences: readonly ContainerFence[];
}

export interface ContainerYards {
  /** Container stacks and crane beams, tinted `builtin:box` placements. */
  props: ModelPlacementRequest[];
  /** The blocks drawn, as rings in the tile's local meters: plants keep off them. */
  exclusions: ScatterExclusion[];
  /** Stacks and cranes drawn (for diagnostics and tests). */
  stacks: number;
  cranes: number;
}

/** Land-cover classes (or subclasses) that name a port's working ground outright. */
export const PORT_LAND_CLASSES: readonly string[] = ['port', 'harbour', 'container_terminal'];

/** Least straight shore that is a quay, ground meters. */
export const QUAY_LEAST = 150;
/**
 * Water reaching at least this far out from a quay, ground meters: room for a ship to berth and
 * turn. Tokyo's 50-60 m canals, lined with warehouses whose yards read built-up, are not berths.
 */
export const QUAY_DEPTH = 100;
/** Least area of a water polygon (its part in the tile) whose edges may be quays, m². */
const QUAY_WATER_AREA = 30_000;
/** Turn between successive shore edges, and their offset, still read as one straight quay. */
const QUAY_TURN = (4 * Math.PI) / 180;
const QUAY_OFFSET = 3;
/** Water kinds that are never a harbour (Protomaps `kind`/`kind_detail`). */
const NOT_HARBOUR = new Set([
  'swimming_pool',
  'fountain',
  'pond',
  'reservoir',
  'wastewater',
  'reef',
  'moat',
]);

/** How far a yard reaches inland from its quay, ground meters. */
export const YARD_REACH = 420;
/** Built-up evidence (share of the ground, over land) at which unmapped or industrial ground may be yard. */
export const YARD_EVIDENCE = 0.3;
/** How far that evidence must exceed the mapped footprints' coverage. */
export const YARD_EXCESS = 0.18;
/** Ground no stack stands on: the apron between the quay edge and the first block. */
export const APRON = 34;
/** Land uses a yard may lie on besides the port classes: unmapped ground counts too. */
const YARD_LAND = new Set(['industrial', ...PORT_LAND_CLASSES]);
/** Roads whose frontage is building plots, not a yard (frontage infill builds along them). */
const FRONTAGE = new Set(['residential', 'living_street']);
/** Roads a terminal's fence stands behind: the yard ends where one runs (motorways and through roads). */
const PUBLIC_ROADS = new Set([
  'highway',
  'major_road',
  'motorway',
  'trunk',
  'primary',
  'secondary',
  'tertiary',
]);
/** Ground meters from a frontage road within which no yard lies. */
const FRONTAGE_REACH = 45;

/** One container slot across a block (a 40 ft box, 12.19 m, and the gap to the next). */
const SLOT = 12.6;
/** Slots across a block, and the lane between blocks across the quay direction. */
const SLOTS = 4;
const BLOCK = SLOT * SLOTS;
const LANE_ACROSS = 15;
/** Rows along a block (2.44 m boxes and the gap between rows), and the lane between blocks. */
const ROW = 2.75;
const ROWS = 30;
const LANE_ALONG = 10;
const PITCH_ALONG = ROW * ROWS + LANE_ALONG;
const PITCH_ACROSS = BLOCK + LANE_ACROSS;
/** Quay direction step of the block lattice. */
const ANGLE_STEP = (2 * Math.PI) / 180;
/** Projected northing band (radians of Mercator northing) sharing one lattice scale. */
const NORTHING_BAND = 0.02;
/** Container dimensions, meters (ISO: 8 ft wide, 8 ft 6 in high, 40 ft or 20 ft long). */
const BOX_WIDTH = 2.44;
const BOX_HEIGHT = 2.59;
const BOX_LONG = 12.19;
const BOX_SHORT = 6.06;
/** Yard slots (counted in all of a block's rows) below which a block stays bare. */
const LEAST_YARD_SLOTS = 12;
/** Stacks a tile draws at most. */
export const MOST_STACKS = 4000;
/** Clearance kept from buildings and from a road's edge, meters. */
const BUILDING_CLEAR = 2.5;
const ROAD_CLEAR = 1.5;

/** Crane stations along a quay, ground meters apart; a share of them have a crane. */
export const CRANE_PITCH = 85;
const CRANE_KEEP = 0.6;
/** Rail gauge (waterside to landside legs), the waterside legs' setback from the edge, the leg spacing along the quay. */
const GAUGE = 30;
const SETBACK = 4;
const LEG_SPACING = 17;
/** Height of the boom's underside, and its reach over the water past the waterside legs. */
const BOOM_HEIGHT = 40;
export const CRANE_OUTREACH = 52;
const BACKREACH = 26;
/** Cranes a tile draws at most. */
const MOST_CRANES = 24;

/**
 * Container colors, sRGB, and how common each is: the lines' and lessors' paints as a yard shows
 * them from above, weathered and dusty (Tokyo's Shinagawa yard measured median saturation 0.06,
 * 0.16 at the 90th percentile, in an aerial photograph), with white, grey and beige boxes common.
 * The box's top face is drawn at 0.72 of its color (instanced-box.ts), so these sit a little
 * lighter than the paint.
 */
const CONTAINER_COLORS: ReadonlyArray<readonly [Vec3, number]> = [
  [[0.6, 0.72, 0.8], 3],
  [[0.5, 0.6, 0.72], 2],
  [[0.8, 0.42, 0.4], 3],
  [[0.66, 0.5, 0.46], 1],
  [[0.88, 0.68, 0.5], 1],
  [[0.94, 0.94, 0.92], 5],
  [[0.82, 0.83, 0.83], 3],
  [[0.88, 0.84, 0.76], 1],
  [[0.6, 0.68, 0.62], 1],
  [[0.8, 0.56, 0.66], 1],
  [[0.9, 0.85, 0.64], 1],
  [[0.54, 0.7, 0.71], 1],
  [[0.46, 0.5, 0.6], 1],
];
const COLOR_WEIGHT = CONTAINER_COLORS.reduce((sum, [, weight]) => sum + weight, 0);
/** Crane liveries: portal and boom, then machinery house. */
const CRANE_LIVERIES: ReadonlyArray<readonly [Vec3, Vec3]> = [
  [
    [0.74, 0.17, 0.13],
    [0.9, 0.9, 0.88],
  ],
  [
    [0.4, 0.6, 0.78],
    [0.9, 0.9, 0.88],
  ],
  [
    [0.86, 0.86, 0.84],
    [0.24, 0.4, 0.62],
  ],
  [
    [0.9, 0.5, 0.14],
    [0.9, 0.9, 0.88],
  ],
];
/** How full a region of a yard is: one in twelve empty, the rest 80-100%. */
const FILLS = [0, 0.8, 0.85, 0.88, 0.9, 0.92, 0.94, 0.95, 0.96, 0.97, 0.98, 1];
/** A region's usual stack height. */
const REGION_TIERS = [2, 3, 3, 3, 4];

export interface ContainerQuay {
  /** Ends of the straight shore, tile-local meters. */
  a: Vec2;
  b: Vec2;
  /** Unit direction a → b and unit normal toward land, tile-local. */
  dir: Vec2;
  land: Vec2;
  /** The lattice's direction (rounded), its sine and cosine, and its index. */
  angle: number;
  cos: number;
  sin: number;
  bin: number;
  /** Sign of the land normal along the lattice's across axis. */
  side: 1 | -1;
  /** Lattice coordinates (projected meters) of the ends. */
  alongA: number;
  acrossA: number;
  alongB: number;
  acrossB: number;
}

interface Cover {
  polygon: TerrainSemanticPolygon;
  bounds: [number, number, number, number];
}

const cover = (polygon: TerrainSemanticPolygon): Cover => ({
  polygon,
  bounds: polygonBounds(polygon),
});

const isPublicRoad = (road: TerrainTransportationFeature): boolean =>
  PUBLIC_ROADS.has(road.class) || (road.subclass !== undefined && PUBLIC_ROADS.has(road.subclass));

const isPort = (feature: TerrainLandcoverFeature): boolean =>
  PORT_LAND_CLASSES.includes(feature.class) ||
  (feature.subclass !== undefined && PORT_LAND_CLASSES.includes(feature.subclass));

const pick = (value: number): Vec3 => {
  let left = value * COLOR_WEIGHT;
  for (const [color, weight] of CONTAINER_COLORS) {
    if (left < weight) return color;
    left -= weight;
  }
  return (CONTAINER_COLORS[0] as readonly [Vec3, number])[0];
};

/**
 * A stack's height: its region's (2-4 high, by `mean`), one lower or higher for three stacks in
 * ten. A yard keeps a block level, so its rows do not shade one another as a random skyline would.
 */
const tiersOf = (value: number, mean: number): number => {
  const level = REGION_TIERS[Math.floor(mean * REGION_TIERS.length)] ?? 3;
  const step = value < 0.15 ? -1 : value > 0.85 ? 1 : 0;
  return Math.max(1, Math.min(5, level + step));
};

/**
 * The quays of a tile: straight edges of its large water polygons with water at least
 * `QUAY_DEPTH` out, in tile-local meters, with the lattice each one lays its yard on.
 */
export function tileQuays(
  tile: Pick<TerrainSemanticTile, 'water'>,
  geom: TileGeometry,
): ContainerQuay[] {
  const { size, metersPerUnit: scale } = geom;
  const unit = groundUnit(geom);
  const water: Cover[] = [];
  const harbours: TerrainSemanticPolygon[] = [];
  for (const feature of tile.water ?? []) {
    const kind = [feature.class, feature.subclass];
    const ownHarbour = !kind.some((label) => label !== undefined && NOT_HARBOUR.has(label));
    for (const polygon of feature.polygons ?? []) {
      if (polygon.outer.length < 3) continue;
      water.push(cover(polygon));
      const area = polygonArea(polygon) * (size / unit) * (size / unit);
      if (ownHarbour && area >= QUAY_WATER_AREA) harbours.push(polygon);
    }
  }
  const wet = (x: number, z: number): boolean => {
    const u = x / size,
      v = z / size;
    return water.some(
      ({ polygon, bounds }) =>
        u >= bounds[0] &&
        u <= bounds[2] &&
        v >= bounds[1] &&
        v <= bounds[3] &&
        pointInPolygon([u, v], polygon),
    );
  };
  const quays: ContainerQuay[] = [];
  const close = (run: Vec2[]): void => {
    if (run.length < 2) return;
    const a = run[0] as Vec2,
      b = run[run.length - 1] as Vec2;
    const length = dmath.hypot(b[0] - a[0], b[1] - a[1]);
    if (length / unit < QUAY_LEAST) return;
    const dir: Vec2 = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
    const mid: Vec2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const normal: Vec2 = [-dir[1], dir[0]];
    const probe = 6 * unit,
      depth = QUAY_DEPTH * unit;
    // Land lies on the side the water does not; both sides wet or dry is no quay (a mole, a pier).
    const plus = wet(mid[0] + normal[0] * probe, mid[1] + normal[1] * probe);
    const minus = wet(mid[0] - normal[0] * probe, mid[1] - normal[1] * probe);
    if (plus === minus) return;
    const land: Vec2 = plus ? [-normal[0], -normal[1]] : normal;
    // Deep water: still wet QUAY_DEPTH out at the middle and a third of the way to each end.
    for (const t of [0.33, 0.5, 0.67]) {
      const x = a[0] + (b[0] - a[0]) * t - land[0] * depth,
        z = a[1] + (b[1] - a[1]) * t - land[1] * depth;
      if (!wet(x, z)) return;
    }
    let angle = dmath.atan2(dir[1], dir[0]);
    if (angle < 0) angle += dmath.PI;
    let bin = Math.round(angle / ANGLE_STEP);
    if (bin * ANGLE_STEP >= dmath.PI - 1e-9) bin = 0;
    const rounded = bin * ANGLE_STEP;
    const cos = dmath.cos(rounded),
      sin = dmath.sin(rounded);
    const side = -sin * land[0] + cos * land[1] >= 0 ? 1 : -1;
    const lattice = (point: Vec2): [number, number] => {
      const mx = (geom.originX + point[0]) / scale,
        mz = (geom.originZ + point[1]) / scale;
      return [mx * cos + mz * sin, -mx * sin + mz * cos];
    };
    const [alongA, acrossA] = lattice(a),
      [alongB, acrossB] = lattice(b);
    quays.push({
      a,
      b,
      dir,
      land,
      angle: rounded,
      cos,
      sin,
      bin,
      side,
      alongA,
      acrossA,
      alongB,
      acrossB,
    });
  };
  for (const polygon of harbours)
    for (const ring of [polygon.outer, ...(polygon.holes ?? [])]) {
      let run: Vec2[] = [];
      for (let k = 0; k < ring.length; k++) {
        const p = ring[k] as Vec2,
          q = ring[(k + 1) % ring.length] as Vec2;
        // An edge wholly beyond one side of the tile is the source's clip line or a neighbour's shore.
        const beyond =
          (p[0] <= 0 && q[0] <= 0) ||
          (p[0] >= 1 && q[0] >= 1) ||
          (p[1] <= 0 && q[1] <= 0) ||
          (p[1] >= 1 && q[1] >= 1);
        if (beyond) {
          close(run);
          run = [];
          continue;
        }
        const from: Vec2 = [p[0] * size, p[1] * size],
          to: Vec2 = [q[0] * size, q[1] * size];
        if (run.length === 0) {
          run = [from, to];
          continue;
        }
        const start = run[0] as Vec2;
        const dx = to[0] - start[0],
          dz = to[1] - start[1];
        const ex = to[0] - from[0],
          ez = to[1] - from[1];
        const runLength = dmath.hypot(dx, dz),
          edgeLength = dmath.hypot(ex, ez);
        const turn =
          runLength > 0 && edgeLength > 0
            ? dmath.acos(Math.max(-1, Math.min(1, (dx * ex + dz * ez) / (runLength * edgeLength))))
            : 0;
        const straight =
          turn <= QUAY_TURN &&
          run.every((point) => distance(point, start, to) <= QUAY_OFFSET * unit);
        if (straight) run.push(to);
        else {
          close(run);
          run = [from, to];
        }
      }
      close(run);
    }
  return quays;
}

/**
 * Whether a tile may hold container yard at all: ground it names a port, or built-up evidence
 * of at least `YARD_EVIDENCE` somewhere in it. A cheap test (no footprints read) for a host
 * deciding whether to gather what the tiles around it tell (`containerYardsAround`).
 */
export function mayHoldContainerYard(tile: TerrainSemanticTile): boolean {
  if (tile.landcover.some(isPort)) return true;
  return tile.builtUp?.values.some((value) => value >= YARD_EVIDENCE) === true;
}

/**
 * The public roads of a tile (`PUBLIC_ROADS`, not tunnels or bridges), as segments in its local
 * meters with the clearance a yard keeps from them: what a neighbouring tile's yard ends at
 * (`containerYardsAround`).
 */
export function tileYardFences(
  tile: Pick<TerrainSemanticTile, 'transportation'>,
  geom: TileGeometry,
): ContainerFence[] {
  const { size } = geom;
  const unit = groundUnit(geom);
  const fences: ContainerFence[] = [];
  for (const road of tile.transportation) {
    if (road.tunnel || road.bridge || !isPublicRoad(road)) continue;
    const clear = (roadWidth(road.class, road.width) / 2 + ROAD_CLEAR) * unit;
    for (const line of road.lines)
      for (let k = 1; k < line.length; k++)
        fences.push({
          a: [(line[k - 1] as Vec2)[0] * size, (line[k - 1] as Vec2)[1] * size],
          b: [(line[k] as Vec2)[0] * size, (line[k] as Vec2)[1] * size],
          clear,
        });
  }
  return fences;
}

/**
 * What the tiles around a tile tell its yards, in its frame, or undefined when no quay of theirs
 * reaches it. Each neighbour's quays are its own `tileQuays` (what that tile lays its yard from,
 * on the same lattice) and its fences its own `tileYardFences`, moved by the offset between the
 * two tiles' corners; a quay is kept when its yard (`YARD_REACH`) can reach the tile, a fence
 * when it lies within that reach of it. Pass the result to `containerYards` as `around`.
 */
export function containerYardsAround(
  geom: TileGeometry,
  neighbours: ReadonlyArray<{
    geom: TileGeometry;
    quays: readonly ContainerQuay[];
    fences: readonly ContainerFence[];
  }>,
): ContainerYardsAround | undefined {
  const reach = (YARD_REACH + 40) * groundUnit(geom);
  const near = (a: Vec2, b: Vec2): boolean =>
    Math.max(a[0], b[0]) >= -reach &&
    Math.min(a[0], b[0]) <= geom.size + reach &&
    Math.max(a[1], b[1]) >= -reach &&
    Math.min(a[1], b[1]) <= geom.size + reach;
  const quays: ContainerQuay[] = [];
  const fences: ContainerFence[] = [];
  for (const neighbour of neighbours) {
    const dx = neighbour.geom.originX - geom.originX,
      dz = neighbour.geom.originZ - geom.originZ;
    if (dx === 0 && dz === 0) continue;
    const move = (point: Vec2): Vec2 => [point[0] + dx, point[1] + dz];
    for (const quay of neighbour.quays) {
      const a = move(quay.a),
        b = move(quay.b);
      if (near(a, b)) quays.push({ ...quay, a, b });
    }
    for (const fence of neighbour.fences) {
      const a = move(fence.a),
        b = move(fence.b);
      if (near(a, b)) fences.push({ a, b, clear: fence.clear });
    }
  }
  return quays.length > 0 ? { quays, fences } : undefined;
}

/** World units per ground meter at the tile's middle. */
function groundUnit(geom: TileGeometry): number {
  const northing =
    (geom.originZ + geom.size / 2) / geom.metersPerUnit / WEB_MERCATOR_EARTH_RADIUS_METERS;
  return (geom.metersPerUnit * (dmath.exp(northing) + dmath.exp(-northing))) / 2;
}

/**
 * Container stacks and quay cranes for a finest-level tile (see the header), as tinted box
 * placements, and the blocks as rings plants keep off.
 */
export function containerYards(
  tile: TerrainSemanticTile,
  geom: TileGeometry,
  settings: boolean | ContainerYardOptions = true,
): ContainerYards {
  const none: ContainerYards = { props: [], exclusions: [], stacks: 0, cranes: 0 };
  if (!settings || geom.levelBelowMax !== 0 || !(geom.metersPerUnit > 0) || !(geom.size > 0))
    return none;
  const options = typeof settings === 'object' ? settings : {};
  const seed = options.seed ?? 0;
  if (!Number.isFinite(seed)) throw new Error('container yards require a finite seed');
  const mostStacks = Math.max(
    0,
    Math.floor(Math.min(MOST_STACKS, options.maxStacks ?? MOST_STACKS)),
  );
  // The tile's own quays, then those of the tiles around it that reach its ground.
  const quays = [...tileQuays(tile, geom), ...(options.around?.quays ?? [])];
  if (quays.length === 0) return none;
  const { size, metersPerUnit: scale } = geom;
  const unit = groundUnit(geom);

  // What the ground is: mapped uses, water, buildings, roads, and the evidence of building.
  const ports: Cover[] = [];
  const blockers: Cover[] = [];
  for (const feature of tile.landcover) {
    if (feature.evidence === 'classified' || isLandcoverDesignation(feature)) continue;
    const port = isPort(feature);
    const allowed =
      port ||
      YARD_LAND.has(feature.class) ||
      (feature.subclass !== undefined && YARD_LAND.has(feature.subclass));
    if (port) ports.push(...feature.polygons.map(cover));
    else if (!allowed) blockers.push(...feature.polygons.map(cover));
  }
  const water = (tile.water ?? []).flatMap((feature) => (feature.polygons ?? []).map(cover));
  const buildings = new InfillBins<Cover>(size);
  for (const feature of tile.buildings)
    for (const polygon of feature.polygons) {
      const shape = cover(polygon);
      const [u0, v0, u1, v1] = shape.bounds;
      const clear = BUILDING_CLEAR * unit;
      buildings.add(shape, [
        u0 * size - clear,
        v0 * size - clear,
        u1 * size + clear,
        v1 * size + clear,
      ]);
    }
  const ways = new InfillBins<{ a: Vec2; b: Vec2; clear: number }>(size);
  const frontage = new InfillBins<{ a: Vec2; b: Vec2 }>(size);
  const publicRoads = new InfillBins<{ a: Vec2; b: Vec2; clear: number }>(size);
  for (const road of tile.transportation) {
    if (road.tunnel || road.bridge) continue;
    const clear = (roadWidth(road.class, road.width) / 2 + ROAD_CLEAR) * unit;
    const front = road.subclass !== undefined && FRONTAGE.has(road.subclass);
    for (const line of road.lines)
      for (let k = 1; k < line.length; k++) {
        const a: Vec2 = [(line[k - 1] as Vec2)[0] * size, (line[k - 1] as Vec2)[1] * size],
          b: Vec2 = [(line[k] as Vec2)[0] * size, (line[k] as Vec2)[1] * size];
        const box: [number, number, number, number] = [
          Math.min(a[0], b[0]) - clear,
          Math.min(a[1], b[1]) - clear,
          Math.max(a[0], b[0]) + clear,
          Math.max(a[1], b[1]) + clear,
        ];
        ways.add({ a, b, clear }, box);
        if (isPublicRoad(road)) publicRoads.add({ a, b, clear }, box);
        if (front) {
          const reach = FRONTAGE_REACH * unit;
          frontage.add({ a, b }, [
            Math.min(a[0], b[0]) - reach,
            Math.min(a[1], b[1]) - reach,
            Math.max(a[0], b[0]) + reach,
            Math.max(a[1], b[1]) + reach,
          ]);
        }
      }
  }
  // The neighbours' public roads end a yard here too: a walk inland from a quay across the edge
  // stops at the terminal's fence as that tile's own does.
  for (const fence of options.around?.fences ?? [])
    publicRoads.add(fence, [
      Math.min(fence.a[0], fence.b[0]) - fence.clear,
      Math.min(fence.a[1], fence.b[1]) - fence.clear,
      Math.max(fence.a[0], fence.b[0]) + fence.clear,
      Math.max(fence.a[1], fence.b[1]) + fence.clear,
    ]);
  let urban: TerrainBuildingCoverage | undefined;
  let mapped: TerrainBuildingCoverage | undefined;
  const inside = (list: readonly Cover[], u: number, v: number): boolean =>
    list.some(
      ({ polygon, bounds }) =>
        u >= bounds[0] &&
        u <= bounds[2] &&
        v >= bounds[1] &&
        v <= bounds[3] &&
        pointInPolygon([u, v], polygon),
    );
  /** Whether the ground at a tile-local point may be yard (block level: use and evidence). */
  const yardGround = (x: number, z: number): boolean => {
    const u = x / size,
      v = z / size;
    if (inside(water, u, v) || inside(blockers, u, v)) return false;
    const reach = FRONTAGE_REACH * unit;
    if (
      frontage
        .query([x - reach, z - reach, x + reach, z + reach])
        .some((road) => distance([x, z], road.a, road.b) < reach)
    )
      return false;
    if (inside(ports, u, v)) return true;
    if (tile.builtUp === undefined) return false;
    // The evidence as measured: its surplus over the footprints is what this reads, and the
    // calibration the paint reads by trims part of a modest surplus away.
    urban ??= terrainUrbanGroundCoverage(tile, undefined, { calibrated: false });
    mapped ??= terrainBuildingCoverage(tile);
    const evidence = sampleTerrainBuildingCoverage(urban, u, v);
    return (
      evidence >= YARD_EVIDENCE &&
      evidence - sampleTerrainBuildingCoverage(mapped, u, v) >= YARD_EXCESS
    );
  };
  /** Whether a stack's footprint (its middle and ends) is clear of water, other uses, buildings and roads. */
  const clearGround = (points: readonly Vec2[]): boolean =>
    points.every(([x, z]) => {
      const u = x / size,
        v = z / size;
      if (inside(water, u, v) || inside(blockers, u, v)) return false;
      const clear = BUILDING_CLEAR * unit;
      if (
        buildings.query([x, z, x, z]).some(({ polygon, bounds }) => {
          if (
            u < bounds[0] - clear / size ||
            u > bounds[2] + clear / size ||
            v < bounds[1] - clear / size ||
            v > bounds[3] + clear / size
          )
            return false;
          if (pointInPolygon([u, v], polygon)) return true;
          for (const ring of [polygon.outer, ...(polygon.holes ?? [])])
            for (let k = 0; k < ring.length; k++) {
              const p = ring[k] as Vec2,
                q = ring[(k + 1) % ring.length] as Vec2;
              if (distance([x, z], [p[0] * size, p[1] * size], [q[0] * size, q[1] * size]) < clear)
                return true;
            }
          return false;
        })
      )
        return false;
      return !ways
        .query([x - 1, z - 1, x + 1, z + 1])
        .some((way) => distance([x, z], way.a, way.b) < way.clear);
    });
  /** Whether a public road (not a yard's own service way) runs at a tile-local point: a yard ends there. */
  const endsYard = (x: number, z: number): boolean =>
    publicRoads
      .query([x - 1, z - 1, x + 1, z + 1])
      .some((way) => distance([x, z], way.a, way.b) < way.clear);
  /** Distance from a quay's line on its land side, ground meters, or undefined beyond its ends. */
  const fromQuay = (
    quay: ContainerQuay,
    x: number,
    z: number,
    beyond: number,
  ): number | undefined => {
    const length = dmath.hypot(quay.b[0] - quay.a[0], quay.b[1] - quay.a[1]);
    const t = (x - quay.a[0]) * quay.dir[0] + (z - quay.a[1]) * quay.dir[1];
    if (t < -beyond * unit || t > length + beyond * unit) return undefined;
    const d = ((x - quay.a[0]) * quay.land[0] + (z - quay.a[1]) * quay.land[1]) / unit;
    return d >= 0 ? d : undefined;
  };
  const nearest = (x: number, z: number): ContainerQuay | undefined => {
    let best: ContainerQuay | undefined,
      bestDistance = Infinity;
    for (const quay of quays) {
      const d = fromQuay(quay, x, z, 40);
      if (d !== undefined && d < bestDistance) {
        best = quay;
        bestDistance = d;
      }
    }
    return best;
  };

  interface Stack {
    rank: number;
    requests: ModelPlacementRequest[];
  }
  const stacks: Stack[] = [];
  /** Per quay, the block columns with yard within reach of a crane's back legs. */
  const fronts = new Map<ContainerQuay, Set<number>>();
  const rings: Array<{ rank: number; ring: Vec2[] }> = [];
  const half = (BOX_LONG / 2) * unit;
  for (const quay of quays) {
    const { cos, sin, side } = quay;
    // Projected meters per ground meter in this northing band: the lattice's pitch everywhere in it.
    const northing = (geom.originZ + size / 2) / scale / WEB_MERCATOR_EARTH_RADIUS_METERS;
    const band = (Math.floor(Math.abs(northing) / NORTHING_BAND) + 0.5) * NORTHING_BAND;
    const k = (dmath.exp(band) + dmath.exp(-band)) / 2;
    const toLocal = (along: number, across: number): Vec2 => {
      const mx = along * cos - across * sin,
        mz = along * sin + across * cos;
      return [mx * scale - geom.originX, mz * scale - geom.originZ];
    };
    const acrossAt = (along: number): number =>
      quay.acrossA +
      ((quay.acrossB - quay.acrossA) * (along - quay.alongA)) / (quay.alongB - quay.alongA || 1);
    const lo = Math.min(quay.alongA, quay.alongB) - 40 * k,
      hi = Math.max(quay.alongA, quay.alongB) + 40 * k;
    const pitchAlong = PITCH_ALONG * k;
    const front = new Set<number>();
    fronts.set(quay, front);
    for (
      let column = Math.floor(lo / pitchAlong);
      column <= Math.floor(hi / pitchAlong);
      column++
    ) {
      const alongMid = (column + 0.5) * pitchAlong;
      if (alongMid < lo || alongMid > hi) continue;
      // Every row of the column measures inland from the quay line at the column's middle, so its
      // blocks keep one edge.
      const line = acrossAt(alongMid);
      // A column wholly beyond the tile (most of a neighbour's quay) holds no stack it owns.
      const reach = line + side * YARD_REACH * k;
      const corners = [
        toLocal(column * pitchAlong, line),
        toLocal((column + 1) * pitchAlong, line),
        toLocal(column * pitchAlong, reach),
        toLocal((column + 1) * pitchAlong, reach),
      ];
      if (
        corners.every(([x]) => x < 0) ||
        corners.every(([x]) => x >= size) ||
        corners.every(([, z]) => z < 0) ||
        corners.every(([, z]) => z >= size)
      )
        continue;
      let deepest = 0,
        yardSlots = 0,
        fronted = false;
      const placed: Stack[] = [];
      for (let r = 0; r < ROWS; r++) {
        const along = column * pitchAlong + (LANE_ALONG / 2 + (r + 0.5) * ROW) * k;
        // Walk the row inland from the apron, slot by slot: a mapped road or a building is a lane,
        // `SLOTS` boxes in a row without one are followed by a lane of the yard's own, and the
        // yard ends at a public road or past a stretch that is not yard.
        let from = APRON,
          run = 0,
          lost = 0;
        while (from + SLOT <= YARD_REACH) {
          const middle = from + SLOT / 2;
          const [x, z] = toLocal(along, line + side * middle * k);
          if (nearest(x, z) !== quay || !yardGround(x, z)) {
            lost += SLOT;
            if (lost > LANE_ACROSS * 2) break;
            run = 0;
            from += SLOT;
            continue;
          }
          lost = 0;
          const ends: Vec2[] = [
            [x, z],
            [x + quay.land[0] * half, z + quay.land[1] * half],
            [x - quay.land[0] * half, z - quay.land[1] * half],
          ];
          if (ends.some(([ex, ez]) => endsYard(ex, ez))) break;
          if (!clearGround(ends)) {
            run = 0;
            from += SLOT / 2;
            continue;
          }
          const owned = x >= 0 && z >= 0 && x < size && z < size;
          // Cranes stand where this tile's own ground behind them is yard.
          if (owned && middle < APRON + 3 * SLOT) fronted = true;
          deepest = Math.max(deepest, from + SLOT);
          yardSlots++;
          // Fill and heights by region: about a block's ground on a fixed grid inland.
          const region = Math.floor((from - APRON) / PITCH_ACROSS);
          const regionHash = hashString(`port:block:v2:${seed}:${quay.bin}:${column}:${region}`);
          // One region in twelve is empty ground; the rest are 80-100% full.
          const fill = FILLS[Math.floor(unit01(regionHash, 0) * FILLS.length)] ?? 0;
          const slot = Math.round(from * 10);
          const hash = hashString(`port:stack:v2:${seed}:${quay.bin}:${column}:${r}:${slot}`);
          if (owned && unit01(hash, 0) < fill) {
            const mean = unit01(regionHash, 1);
            const pair = unit01(hash, 1) < 0.12;
            const requests: ModelPlacementRequest[] = [];
            for (let part = 0; part < (pair ? 2 : 1); part++) {
              const tiers = tiersOf(unit01(hash, 2 + part), mean);
              const tone = pick(unit01(hash, 4 + part));
              const shade = 0.9 + unit01(hash, 6 + part) * 0.16;
              const offset = pair ? (part === 0 ? -1 : 1) * (BOX_SHORT / 2 + 0.12) * unit : 0;
              requests.push({
                identity: `port:box:${quay.bin}:${column}:${r}:${slot}${pair ? `:${part}` : ''}`,
                // Drawn as containers: tiers, rails, doors, a paint per tier (worldgen's
                // container-stacks.ts reads the tiers from the box's height over its width).
                model: 'builtin:box.containers',
                at: [x + quay.land[0] * offset, z + quay.land[1] * offset],
                // Local z (the box's length) runs across the quay, toward the land.
                yaw: -quay.angle,
                scale: [
                  BOX_WIDTH * unit,
                  tiers * BOX_HEIGHT * unit,
                  (pair ? BOX_SHORT : BOX_LONG) * unit,
                ],
                color: [
                  Math.min(1, tone[0] * shade),
                  Math.min(1, tone[1] * shade),
                  Math.min(1, tone[2] * shade),
                ],
              });
            }
            placed.push({ rank: unit01(regionHash, 2), requests });
          }
          from += SLOT;
          run++;
          if (run === SLOTS) {
            run = 0;
            from += LANE_ACROSS;
          }
        }
      }
      // A yard is an area: a block with only a few slots of yard (a lot by the shore) stays bare.
      if (yardSlots < LEAST_YARD_SLOTS) continue;
      stacks.push(...placed);
      if (fronted) front.add(column);
      if (deepest > APRON) {
        const corner = (fa: number, depth: number): Vec2 =>
          toLocal(
            column * pitchAlong + (LANE_ALONG / 2 + fa * ROW * ROWS) * k,
            line + side * depth * k,
          );
        rings.push({
          rank: unit01(hashString(`port:block:v2:${seed}:${quay.bin}:${column}:0`), 2),
          ring: [corner(0, APRON), corner(1, APRON), corner(1, deepest), corner(0, deepest)],
        });
      }
    }
  }
  // Past the cap whole blocks stay bare, lowest rank last, so the rest keep their rows.
  if (stacks.length > mostStacks) {
    stacks.sort((a, b) => {
      if (a.rank !== b.rank) return a.rank - b.rank;
      const ia = (a.requests[0] as ModelPlacementRequest).identity,
        ib = (b.requests[0] as ModelPlacementRequest).identity;
      return ia < ib ? -1 : ia > ib ? 1 : 0;
    });
    stacks.length = mostStacks;
  }
  const props = stacks.flatMap((stack) => stack.requests);

  // Cranes: stations along each quay with yard behind them.
  let cranes = 0;
  for (const quay of quays) {
    if (cranes >= MOST_CRANES) break;
    const front = fronts.get(quay) as Set<number>;
    const northing = (geom.originZ + size / 2) / scale / WEB_MERCATOR_EARTH_RADIUS_METERS;
    const band = (Math.floor(Math.abs(northing) / NORTHING_BAND) + 0.5) * NORTHING_BAND;
    const k = (dmath.exp(band) + dmath.exp(-band)) / 2;
    const lo = Math.min(quay.alongA, quay.alongB) + 15 * k,
      hi = Math.max(quay.alongA, quay.alongB) - 15 * k;
    const pitch = CRANE_PITCH * k;
    const pitchAlong = PITCH_ALONG * k;
    const angle = dmath.atan2(quay.dir[1], quay.dir[0]);
    for (
      let station = Math.ceil(lo / pitch - 0.5);
      station <= Math.floor(hi / pitch - 0.5);
      station++
    ) {
      if (cranes >= MOST_CRANES) break;
      const along = (station + 0.5) * pitch;
      const hash = hashString(`port:crane:v1:${seed}:${quay.bin}:${station}`);
      if (unit01(hash, 0) >= CRANE_KEEP) continue;
      // Yard behind it, within the first few slots inland.
      if (!front.has(Math.floor(along / pitchAlong))) continue;
      // The crane's foot: where the station's line meets the quay edge.
      const across =
        quay.acrossA +
        ((quay.acrossB - quay.acrossA) * (along - quay.alongA)) / (quay.alongB - quay.alongA || 1);
      const mx = along * quay.cos - across * quay.sin,
        mz = along * quay.sin + across * quay.cos;
      const foot: Vec2 = [mx * scale - geom.originX, mz * scale - geom.originZ];
      if (foot[0] < 0 || foot[1] < 0 || foot[0] >= size || foot[1] >= size) continue;
      const at = (alongM: number, acrossM: number): Vec2 => [
        foot[0] + (quay.dir[0] * alongM + quay.land[0] * acrossM) * unit,
        foot[1] + (quay.dir[1] * alongM + quay.land[1] * acrossM) * unit,
      ];
      const legs = [-1, 1].flatMap((sign) =>
        [SETBACK, SETBACK + GAUGE].map((acrossM) => at((sign * LEG_SPACING) / 2, acrossM)),
      );
      if (
        legs.some(([x, z]) => {
          const u = x / size,
            v = z / size;
          return (
            inside(water, u, v) ||
            buildings.query([x, z, x, z]).some(({ polygon }) => pointInPolygon([u, v], polygon))
          );
        })
      )
        continue;
      const livery =
        CRANE_LIVERIES[
          Math.floor(
            unit01(
              hashString(`port:livery:v1:${seed}:${quay.bin}:${Math.floor(along / (1500 * k))}`),
              0,
            ) * CRANE_LIVERIES.length,
          )
        ] ?? (CRANE_LIVERIES[0] as readonly [Vec3, Vec3]);
      const [frame, house] = livery;
      const dark: Vec3 = [frame[0] * 0.55, frame[1] * 0.55, frame[2] * 0.55];
      const landside = SETBACK + GAUGE;
      const boomFrom = SETBACK - CRANE_OUTREACH,
        boomTo = landside + BACKREACH;
      // [along, across, width along, height, depth across, lift, color]: every beam's middle is over the quay.
      const parts: Array<[number, number, number, number, number, number, Vec3]> = [
        ...[-1, 1].flatMap(
          (sign): Array<[number, number, number, number, number, number, Vec3]> => [
            [(sign * LEG_SPACING) / 2, SETBACK, 1.6, BOOM_HEIGHT + 3, 1.6, 0, frame],
            [(sign * LEG_SPACING) / 2, landside, 1.6, BOOM_HEIGHT + 3, 1.6, 0, frame],
            [(sign * LEG_SPACING) / 2, (SETBACK + landside) / 2, 1.2, 1.8, GAUGE, 16, frame],
            [sign * 3, landside - 2, 1.3, 20, 1.3, BOOM_HEIGHT + 3.5, frame],
          ],
        ),
        [0, SETBACK, LEG_SPACING + 2, 2.4, 2.2, 0, dark],
        [0, landside, LEG_SPACING + 2, 2.4, 2.2, 0, dark],
        [0, SETBACK, LEG_SPACING + 1.6, 2.2, 1.8, BOOM_HEIGHT - 2, frame],
        [0, landside, LEG_SPACING + 1.6, 2.2, 1.8, BOOM_HEIGHT - 2, frame],
        [0, (boomFrom + boomTo) / 2, 4.6, 3.4, boomTo - boomFrom, BOOM_HEIGHT, frame],
        [0, landside - 2, 7.3, 1.5, 1.5, BOOM_HEIGHT + 23, frame],
        [0, landside + 14, 9, 6, 14, BOOM_HEIGHT + 3.4, house],
        [0, SETBACK + 8, 6, 3, 7, BOOM_HEIGHT - 3, house],
      ];
      parts.forEach(([alongM, acrossM, width, height, depth, lift, color], index) => {
        props.push({
          identity: `port:crane:${quay.bin}:${station}:${index}`,
          model: 'builtin:box',
          at: at(alongM, acrossM),
          yaw: -angle,
          scale: [width * unit, height * unit, depth * unit],
          ...(lift > 0 ? { lift: lift * unit } : {}),
          color: [color[0], color[1], color[2]],
        });
      });
      cranes++;
    }
  }
  const exclusions: ScatterExclusion[] = rings.map((block) => ({
    ring: block.ring,
    radius: 1,
    kind: 'buildings',
  }));
  return { props, exclusions, stacks: stacks.length, cranes };
}
