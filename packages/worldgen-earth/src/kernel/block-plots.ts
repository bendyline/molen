/**
 * House plots for a street block its map draws as one outline.
 *
 * Old towns are mapped two ways. In some every house has a footprint; in others a whole row, or a
 * whole block with its courts, is one outline with no name, height or use. Measured on 35 old
 * centres in December 2026, unnamed outlines over 1,000 m² of unknown height were 49 % of the
 * building area in York, 46 % in Edinburgh, 42 % in Venice, 40 % in Matera, 32 % in Mexico City
 * and about 20 % in Rome, Florence and Amsterdam. Drawn as mapped, each was one building: a hall
 * the size of a supermarket under one flat roof, in the middle of streets of narrow houses.
 *
 * `divideBlocks` cuts such an outline into plots about as large as the houses round it. Every plot
 * is a building from there on: it takes its own style, colour, storeys and roof, stands on its own
 * ground (a block on a hillside steps down it) and has party walls with the next. Cuts run across
 * the block's longer side, so plots front the street, and fall on the outline's own jogs where it
 * has some near: a step in a merged facade is where one house ended. A plot with no wall on the
 * outline or on a court is a back building, and is kept low.
 *
 * Only what is likely to be a merge is cut: dense ground (`TownSettingAt`), no name, height, floor
 * count or use of its own, an outline that is large and irregular or very large, and one on ground
 * of its own: a mapped part, or an outline inside another building, is a piece of that one
 * (Vienna's MuseumsQuartier lost its south wing to the plots of a part of it). A town that builds
 * high (`MAX_STOREYS`) keeps its outlines, which are blocks of flats there.
 *
 * A few houses mapped inside the outline keep their ground, and the rest is cut round them: a
 * hillside of Matera is 8,400 m² in one outline with four houses of it mapped again. An outline
 * with parts inside, or mostly covered by buildings (`GROUPED`), is a grouping, left to
 * building-parts.ts.
 *
 * A storey count on an outline makes it one building, except where the town is mapped by the block
 * (`byTheBlock`): there it says how tall the street is. In Toledo whole street blocks are outlines
 * of three or four floors, half of all building area, and in York; in Paris, Milan or Prague, where
 * houses have footprints, such outlines are 10 to 20 % of it and are palaces and large buildings.
 * Plots of a measured block keep its height, some a floor below it, back buildings low.
 *
 * Gotchas:
 * - The tile that owns the block draws all its plots (`isBlockPlot`): two tiles may not agree on
 *   whether a block at their edge is dense enough, so plots are never judged one at a time.
 * - A block no tile holds whole is cut by each tile for its own side, up to the tile's edge, which
 *   is a party wall there (`seamEdgesOf`). The tiles need not agree on the plots, nor even on
 *   whether it is a merge: each draws its side and closes it. Such blocks are the largest there
 *   are, a hillside of Matera or a quarter of Toledo.
 * - Plots share their block's id and are told apart by `sourcePolygonIndices`, from which their
 *   identities come (building-identity.ts).
 * - The map's outline stays the record of the block: a survey of mapped buildings
 *   (client/building-survey.ts) and the ground's paint read the tile, not this.
 */
import {
  pointInPolygon,
  polygonArea,
  polygonBounds,
  type TerrainBuildingFeature,
  type TerrainSemanticPoint,
  type TerrainSemanticPolygon,
  type TerrainSemanticTile,
} from '@bendyline/molen-terrain/kernel';
import { hashString, ringCentroid, unit01 } from '@bendyline/molen-worldgen/kernel';
import polygonClipping, { type Polygon } from 'polygon-clipping';
import type { BuildingPiece } from './building-parts';
import { associateBuildingUses } from './building-use';
import { buildingLabels, contextLabelForPolygon } from './labels';
import { isMapOverrideFeature } from './map-override-tags';
import { analyzeTileEdge } from './tile-edges';
import { CORE_SETTING, type TownSettingAt } from './town-setting';

/** Marks a plot cut from a block, on its feature's tags. */
const PLOT_TAG = 'molen:block_plot';
/** Building classes that say no more than "a building of a street". */
const STREET_CLASSES: ReadonlySet<string> = new Set([
  'building',
  'yes',
  'residential',
  'apartments',
  'house',
  'terrace',
  'retail',
  'commercial',
]);
/** Land whose large buildings are what they look like. */
const WHOLE_LAND: ReadonlySet<string> = new Set([
  'industrial',
  'military',
  'school',
  'university',
  'college',
  'hospital',
  'aerodrome',
  'airport',
  'railway',
  'zoo',
  'port',
]);
/**
 * Uses found inside an outline that a street of houses holds as readily: a hotel or a museum in a
 * few of them, a mall's count of shops along their ground floors (a real mall has a name).
 */
const STREET_USES: ReadonlySet<string> = new Set([
  'apartments',
  'office',
  'hotel',
  'museum',
  'library',
  'mall',
]);
/** An irregular outline (jogs or courts) is a merge from here, m². */
const MERGED_AREA = 800;
/** Corners that make an outline irregular. */
const MERGED_CORNERS = 9;
/** The share of an outline mapped again as buildings from which it is only a grouping of them. */
const GROUPED = 0.5;
/** Any outline is one from here, m²: a plain rectangle this large is no old town house. */
const BLOCK_AREA = 2200;
/** An outline that shows how a town is mapped: large, m², and jogged or with several courts. */
const SHOWN: { area: number; corners: number; courts: number } = {
  area: 1500,
  corners: 16,
  courts: 2,
};
/** A town is mapped by the block where such outlines are this share of its building area. */
const BY_BLOCK = 0.3;
/** Fewer of them than this in a tile show nothing. */
const LEAST_SHOWN = 8;
/** The tallest measured outline that is still a street of houses there, storeys. */
const STREET_STOREYS = 6;
/** A floor where a height comes without a floor count, meters. */
const FLOOR = 3.4;
/** The tallest a place may build and still be cut into houses, storeys. */
const MAX_STOREYS = 8;
/** Bounds on the plot a block is cut to, m². The neighbours' own size says where between. */
const PLOT_AREA: readonly [number, number] = [110, 380];
/** Footprints that count as neighbouring houses, m²: neither sheds nor blocks. */
const HOUSE_AREA: readonly [number, number] = [50, 700];
/** The least plot, m², and the least mean width, meters, a cut may leave. */
const LEAST_AREA = 45;
const LEAST_WIDTH = 4;
/** No plot is longer than this, whatever its area, meters. */
const MAX_LENGTH = 26;
/** Edge of an outline that reads as a wall, for its direction, meters. */
const WALL = 3;
/** Wall on the street or a court that makes a plot a front, meters. */
const FRONT = 2.5;
/** Most cuts to one block: a plan of a hectare at the least plot. */
const MAX_PLOTS = 96;

type Point = [number, number];
type Ring = Point[];
/** Outer ring, then holes, in meters, open (no repeated first point). */
type Plan = Ring[];

/** Whether a feature is a plot cut from a block, drawn whole by the tile that cut it. */
export function isBlockPlot(feature: TerrainBuildingFeature): boolean {
  return feature.tags?.[PLOT_TAG] !== undefined;
}

/** What `divideBlocks` needs besides the tile. */
export interface BlockPlotOptions {
  /** The tile's edge, meters. */
  size: number;
  /** The footprints' clip buffer, as a share of the tile (tile-edges.ts). */
  buffer: number;
  settingAt: TownSettingAt;
  /** The most storeys guessed here (district-heights.ts). */
  storeyCeiling: number;
}

/** The tile with its merged street blocks cut into plots; the tile itself where it has none. */
export function divideBlocks(
  tile: TerrainSemanticTile,
  options: BlockPlotOptions,
): TerrainSemanticTile {
  const { size, buffer, storeyCeiling } = options;
  if (tile.buildingsGeneralized || storeyCeiling > MAX_STOREYS) return tile;
  const blocks = mergedBlocks(tile, options);
  if (blocks.size === 0) return tile;
  const target = houseArea(tile, size);
  const plotted = new Map<TerrainBuildingFeature, TerrainBuildingFeature[]>();
  for (const [feature, houses] of blocks) {
    const polygon = feature.polygons[0] as TerrainSemanticPolygon;
    const decision = analyzeTileEdge(polygon, buffer);
    if (decision.mode === 'skip') continue;
    const own = decision.mode === 'clipped' ? decision.polygon : polygon;
    const seam = decision.mode === 'clipped' ? size : undefined;
    const plan = planOf(own, size);
    const seed = hashString(`plots:${feature.id}`);
    const plots = without(
      plan,
      houses.map((house) => planOf(house, size)),
      seam,
    ).flatMap((rest) => plotsOf(rest, target, seed, seam));
    if (plots.length < 2) continue;
    const source = feature.sourcePolygonIndices?.[0] ?? 0;
    plotted.set(
      feature,
      plots.map((plot, index): TerrainBuildingFeature => {
        const back = !isFront(plot, plan, seam);
        return {
          ...feature,
          polygons: [semantic(plot, size)],
          sourcePolygonIndices: [(source + 1) * 1000 + index],
          tags: { ...feature.tags, [PLOT_TAG]: back ? 'back' : 'front' },
          ...(back
            ? { levels: storeyCeiling > 2 && index % 2 === 1 ? 2 : 1, height: undefined }
            : frontHeight(feature, unit01(seed, 5003 + index))),
        };
      }),
    );
  }
  if (plotted.size === 0) return tile;
  return {
    ...tile,
    buildings: tile.buildings.flatMap((feature) => plotted.get(feature) ?? [feature]),
  };
}

/** The outlines of a tile that are several houses in one, each with the houses mapped inside it. */
function mergedBlocks(
  tile: TerrainSemanticTile,
  { size, settingAt }: BlockPlotOptions,
): Map<TerrainBuildingFeature, TerrainSemanticPolygon[]> {
  const candidates: BuildingPiece[] = [];
  let blocks: boolean | undefined;
  for (const feature of tile.buildings) {
    if (
      feature.id === undefined ||
      feature.class === 'building_part' ||
      feature.polygons.length !== 1 ||
      (feature.minHeight ?? 0) > 0 ||
      (feature.layer ?? 0) !== 0 ||
      feature.name !== undefined ||
      feature.brand !== undefined ||
      feature.tags?.['molen:inferred'] !== undefined ||
      isMapOverrideFeature(feature)
    )
      continue;
    const polygon = feature.polygons[0] as TerrainSemanticPolygon;
    if (polygon.outer.length < 4) continue;
    const area = polygonArea(polygon) * size * size;
    if (area < MERGED_AREA) continue;
    const irregular = polygon.outer.length >= MERGED_CORNERS || (polygon.holes?.length ?? 0) > 0;
    if (!irregular && area < BLOCK_AREA) continue;
    const storeys = storeysOf(feature);
    if (storeys !== undefined) {
      if (storeys > STREET_STOREYS) continue;
      blocks ??= byTheBlock(tile, size);
      if (!blocks) continue;
    }
    const labels = buildingLabels(feature);
    if (!labels.every((label) => STREET_CLASSES.has(label))) continue;
    const middle = ringCentroid(polygon.outer);
    if (settingAt(middle[0], middle[1], area, `f:${feature.id}`) !== CORE_SETTING) continue;
    if (WHOLE_LAND.has(contextLabelForPolygon(polygon, middle, tile.landcover) ?? '')) continue;
    candidates.push({ feature, polygon, polygonIndex: 0, labels });
  }
  if (candidates.length === 0) return new Map();
  const footprints = tile.buildings.flatMap((feature) =>
    feature.polygons.map((polygon) => ({
      feature,
      polygon,
      bounds: polygonBounds(polygon),
      at: ringCentroid(polygon.outer),
    })),
  );
  const grounds = new Map<BuildingPiece, BuildingPiece[]>();
  for (const piece of candidates) {
    const inside = housesInside(piece, footprints);
    if (inside !== undefined) grounds.set(piece, inside);
  }
  // With the houses inside, so that what stands in one of them is not read as the block's.
  const uses = associateBuildingUses(
    tile,
    [...new Set([...grounds].flatMap(([piece, inside]) => [piece, ...inside]))],
    size,
    () => undefined,
  );
  const found = new Map<TerrainBuildingFeature, TerrainSemanticPolygon[]>();
  for (const [piece, inside] of grounds) {
    const evidence = uses.get(piece);
    // What the map says the outline itself is, it is. So is a school or a church found in it,
    // unless shops and others share the outline.
    if (evidence?.source === 'identity') continue;
    if (evidence !== undefined && !evidence.shared && !STREET_USES.has(evidence.use)) continue;
    found.set(
      piece.feature,
      inside.map(({ polygon }) => polygon),
    );
  }
  return found;
}

/** The floors a map gives a building, by count or by its height. */
function storeysOf({ height, levels }: TerrainBuildingFeature): number | undefined {
  return levels ?? (height === undefined ? undefined : Math.max(1, Math.round(height / FLOOR)));
}

/** A measured block's height for one of its houses: the block's own, or for some a floor less. */
function frontHeight(
  feature: TerrainBuildingFeature,
  draw: number,
): Pick<TerrainBuildingFeature, 'height' | 'levels'> {
  const storeys = storeysOf(feature);
  if (storeys === undefined || storeys < 3 || draw > 0.4) return {};
  const levels = storeys - 1;
  return {
    levels,
    ...(feature.height !== undefined ? { height: (feature.height * levels) / storeys } : {}),
  };
}

/** Whether a tile's houses are mapped a street block at a time. */
function byTheBlock(tile: TerrainSemanticTile, size: number): boolean {
  let total = 0;
  let shown = 0;
  let count = 0;
  for (const feature of tile.buildings) {
    if (feature.class === 'building_part' || feature.tags?.['molen:inferred'] !== undefined)
      continue;
    const plain =
      feature.name === undefined &&
      buildingLabels(feature).every((label) => STREET_CLASSES.has(label));
    for (const polygon of feature.polygons) {
      const [u, v] = ringCentroid(polygon.outer);
      if (u < 0 || v < 0 || u >= 1 || v >= 1) continue;
      const area = polygonArea(polygon) * size * size;
      total += area;
      if (!plain || area < SHOWN.area) continue;
      if (polygon.outer.length < SHOWN.corners && (polygon.holes?.length ?? 0) < SHOWN.courts)
        continue;
      shown += area;
      count++;
    }
  }
  return count >= LEAST_SHOWN && shown >= BY_BLOCK * total;
}

interface Footprint {
  feature: TerrainBuildingFeature;
  polygon: TerrainSemanticPolygon;
  bounds: readonly [number, number, number, number];
  at: readonly [number, number];
}

/**
 * The buildings mapped inside an outline, or undefined where the outline is no ground of its own:
 * one with parts, or one mostly covered by buildings, is a grouping of them, and one standing on
 * another's ground is a piece of it (building-parts.ts). Cut into plots, it would take the other
 * building apart round them.
 */
function housesInside(
  { feature, polygon }: BuildingPiece,
  footprints: readonly Footprint[],
): BuildingPiece[] | undefined {
  const bounds = polygonBounds(polygon);
  const middle = ringCentroid(polygon.outer);
  const inside: BuildingPiece[] = [];
  let covered = 0;
  for (const other of footprints) {
    if (other.feature === feature) continue;
    if (within(other.at, polygon, bounds)) {
      if (other.feature.class === 'building_part' || isMapOverrideFeature(other.feature))
        return undefined;
      covered += polygonArea(other.polygon);
      inside.push({
        feature: other.feature,
        polygon: other.polygon,
        polygonIndex: other.feature.polygons.indexOf(other.polygon),
        labels: buildingLabels(other.feature),
      });
    } else if (within(middle, other.polygon, other.bounds)) return undefined;
  }
  return covered < GROUPED * polygonArea(polygon) ? inside : undefined;
}

function within(
  at: readonly [number, number],
  polygon: TerrainSemanticPolygon,
  [minU, minV, maxU, maxV]: readonly [number, number, number, number],
): boolean {
  return (
    at[0] > minU &&
    at[0] < maxU &&
    at[1] > minV &&
    at[1] < maxV &&
    pointInPolygon([at[0], at[1]], polygon)
  );
}

/** A footprint's rings in meters. */
function planOf(polygon: TerrainSemanticPolygon, size: number): Plan {
  return [polygon.outer, ...(polygon.holes ?? [])].map((ring) =>
    ring.map(([u, v]): Point => [u * size, v * size]),
  );
}

/** What the houses mapped inside a plan leave of it, less the slivers along their walls. */
function without(plan: Plan, houses: readonly Plan[], seam: number | undefined): Plan[] {
  if (houses.length === 0) return [plan];
  try {
    return polygonClipping
      .difference(plan as Polygon, ...(houses as Polygon[]))
      .map((polygon) => polygon.map((ring) => ring.slice(0, -1) as Ring))
      .filter((rest) => isPlot(rest, seam));
  } catch {
    // Malformed source rings: the block is drawn as mapped.
    return [];
  }
}

/** The footprint a typical square meter of the tile's houses belongs to, m². */
function houseArea(tile: TerrainSemanticTile, size: number): number {
  const areas: number[] = [];
  let sum = 0;
  for (const feature of tile.buildings)
    for (const polygon of feature.polygons) {
      const area = polygonArea(polygon) * size * size;
      if (area < HOUSE_AREA[0] || area > HOUSE_AREA[1]) continue;
      areas.push(area);
      sum += area;
    }
  areas.sort((a, b) => a - b);
  let held = 0;
  for (const area of areas) {
    held += area;
    if (held >= sum / 2) return Math.max(PLOT_AREA[0], Math.min(PLOT_AREA[1], area));
  }
  return PLOT_AREA[0] * 2;
}

/**
 * A plan (outer ring and holes, meters) cut into plots of about `target` m², `[plan]` where no cut
 * leaves two buildings. Deterministic in the plan and the seed. `seam` is the tile's size, meters,
 * where the plan was clipped to the tile: edges on its sides are no walls of the block.
 */
export function plotsOf(plan: Plan, target: number, seed: number, seam?: number): Plan[] {
  const done: Plan[] = [];
  const open: Plan[] = [plan];
  let draw = 0;
  while (open.length > 0) {
    const next = open.pop() as Plan;
    // Each plot's own size: half to one and a half of the target.
    const wanted = target * (0.6 + 0.8 * unit01(seed, 11 + draw));
    const parts =
      done.length + open.length + 1 < MAX_PLOTS
        ? divide(next, wanted, unit01(seed, 977 + draw), seam)
        : undefined;
    draw++;
    if (parts === undefined) done.push(next);
    else open.push(...parts);
  }
  return done;
}

/** One cut across the longer side of a plan, or undefined where it is one plot already. */
function divide(
  plan: Plan,
  wanted: number,
  jitter: number,
  seam: number | undefined,
): Plan[] | undefined {
  const outer = plan[0] as Ring;
  const area = planArea(plan);
  const [ax, az] = mainDirection(outer, seam);
  const along = extent(outer, ax, az);
  const across = extent(outer, -az, ax);
  const longest = Math.max(along[1] - along[0], across[1] - across[0]);
  if (plan.length === 1 && area <= wanted * 1.45 && longest <= MAX_LENGTH) return undefined;
  const sides: Array<[Point, [number, number]]> = [
    [[ax, az], along],
    [[-az, ax], across],
  ];
  if (across[1] - across[0] > along[1] - along[0]) sides.reverse();
  for (const [axis, [from, to]] of sides) {
    const span = to - from;
    if (span < 2 * LEAST_WIDTH) continue;
    const middle = from + span * (0.42 + 0.16 * jitter);
    for (const at of cutsNear(outer, axis, from, to, middle)) {
      const parts = cut(plan, axis, at);
      if (parts !== undefined && parts.length > 1 && parts.every((part) => isPlot(part, seam)))
        return parts;
    }
  }
  return undefined;
}

/** Where a cut may fall: jogs of the outline near the middle, nearest first, then the middle. */
function cutsNear(ring: Ring, axis: Point, from: number, to: number, middle: number): number[] {
  const reach = (to - from) * 0.18;
  const jogs: number[] = [];
  for (let index = 0; index < ring.length; index++) {
    const a = ring[(index + ring.length - 1) % ring.length] as Point;
    const b = ring[index] as Point;
    const c = ring[(index + 1) % ring.length] as Point;
    const at = b[0] * axis[0] + b[1] * axis[1];
    if (Math.abs(at - middle) > reach) continue;
    const [px, pz, qx, qz] = [b[0] - a[0], b[1] - a[1], c[0] - b[0], c[1] - b[1]];
    const lengths = Math.sqrt((px * px + pz * pz) * (qx * qx + qz * qz));
    // A bend of 20 degrees or more: a point along a curved front is no corner of a house.
    if (lengths > 0 && Math.abs(px * qz - pz * qx) >= 0.34 * lengths) jogs.push(at);
  }
  jogs.sort((a, b) => Math.abs(a - middle) - Math.abs(b - middle));
  return [...jogs.slice(0, 3), middle, from + (to - from) * 0.36, from + (to - from) * 0.64];
}

/** The two sides of a plan at `at` along `axis`; undefined where clipping fails. */
function cut(plan: Plan, axis: Point, at: number): Plan[] | undefined {
  const [ux, uz] = axis;
  // Far enough to hold any block: a half-plane as a rectangle.
  const far = 4000;
  const line = (t: number, s: number): Point => [
    ux * (at + t) - uz * s + 0,
    uz * (at + t) + ux * s + 0,
  ];
  const centre = plan[0]?.[0] as Point;
  const mid = -uz * centre[0] + ux * centre[1];
  const half = (sign: 1 | -1): Polygon => [
    [
      line(0, mid - far),
      line(sign * far, mid - far),
      line(sign * far, mid + far),
      line(0, mid + far),
    ],
  ];
  try {
    return [half(-1), half(1)].flatMap((side) =>
      polygonClipping
        .intersection(plan as Polygon, side)
        .map((polygon) => polygon.map((ring) => ring.slice(0, -1) as Ring)),
    );
  } catch {
    // Malformed source rings: the block is drawn as mapped.
    return undefined;
  }
}

/** Large and wide enough for a house. */
function isPlot(plan: Plan, seam: number | undefined): boolean {
  const outer = plan[0] as Ring;
  const area = planArea(plan);
  if (area < LEAST_AREA) return false;
  const [ax, az] = mainDirection(outer, seam);
  const along = extent(outer, ax, az);
  const across = extent(outer, -az, ax);
  return area >= LEAST_WIDTH * Math.max(along[1] - along[0], across[1] - across[0]);
}

/** Whether an edge lies on a side of a tile `seam` meters across, to a decimeter. */
function onSeam(a: Point, b: Point, seam: number | undefined): boolean {
  if (seam === undefined) return false;
  const on = (axis: 0 | 1, side: number): boolean =>
    Math.abs(a[axis] - side) < 0.1 && Math.abs(b[axis] - side) < 0.1;
  return on(0, 0) || on(0, seam) || on(1, 0) || on(1, seam);
}

/** Whether a plot has a wall on its block's outline or courts. */
function isFront(plot: Plan, block: Plan, seam: number | undefined): boolean {
  let length = 0;
  for (const ring of plot)
    for (let index = 0; index < ring.length; index++) {
      const a = ring[index] as Point;
      const b = ring[(index + 1) % ring.length] as Point;
      if (onSeam(a, b, seam)) continue;
      const middle: Point = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (block.some((edge) => onRing(middle, edge)))
        length += Math.sqrt((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2);
      if (length >= FRONT) return true;
    }
  return false;
}

/** Whether a point lies on a ring's line, to a centimeter. */
function onRing(point: Point, ring: Ring): boolean {
  for (let index = 0; index < ring.length; index++) {
    const a = ring[index] as Point;
    const b = ring[(index + 1) % ring.length] as Point;
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const length2 = dx * dx + dz * dz;
    if (length2 === 0) continue;
    const t = ((point[0] - a[0]) * dx + (point[1] - a[1]) * dz) / length2;
    if (t < 0 || t > 1) continue;
    const away = (point[0] - a[0]) * dz - (point[1] - a[1]) * dx;
    if (away * away <= 1e-4 * length2) return true;
  }
  return false;
}

/** The unit direction most of a ring's walls run along or square to. */
function mainDirection(ring: Ring, seam: number | undefined): Point {
  const walls: Array<[number, number, number]> = [];
  for (let index = 0; index < ring.length; index++) {
    const a = ring[index] as Point;
    const b = ring[(index + 1) % ring.length] as Point;
    const [dx, dz] = [b[0] - a[0], b[1] - a[1]];
    const length = Math.sqrt(dx * dx + dz * dz);
    if (length >= WALL && !onSeam(a, b, seam)) walls.push([dx / length, dz / length, length]);
  }
  let best: Point = [1, 0];
  let most = 0;
  walls.sort((a, b) => b[2] - a[2]);
  for (const [x, z] of walls.slice(0, 10)) {
    let score = 0;
    for (const [ox, oz, length] of walls) {
      const square = Math.max(Math.abs(x * ox + z * oz), Math.abs(x * oz - z * ox));
      // cos(8 degrees): walls that run with it or square to it.
      if (square > 0.99) score += length;
    }
    if (score > most + 1e-9) {
      most = score;
      best = [x, z];
    }
  }
  return best;
}

function extent(ring: Ring, ux: number, uz: number): [number, number] {
  let from = Number.POSITIVE_INFINITY;
  let to = Number.NEGATIVE_INFINITY;
  for (const [x, z] of ring) {
    const at = x * ux + z * uz;
    from = Math.min(from, at);
    to = Math.max(to, at);
  }
  return [from, to];
}

function planArea(plan: Plan): number {
  return polygonArea({ outer: plan[0] as Ring, holes: plan.slice(1) });
}

function semantic(plan: Plan, size: number): TerrainSemanticPolygon {
  const ring = (points: Ring): TerrainSemanticPoint[] =>
    points.map(([x, z]): TerrainSemanticPoint => [x / size, z / size]);
  const holes = plan.slice(1).map(ring);
  return { outer: ring(plan[0] as Ring), ...(holes.length > 0 ? { holes } : {}) };
}
