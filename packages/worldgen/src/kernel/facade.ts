/**
 * Facade elements on top of plain walls: punched, ribbon, or grid windows per bay and floor,
 * storefront glazing on the ground floor, and trim bands (base band, floor lines, cornice).
 * Glazing stays on the wall plane; near detail adds raised surrounds and projecting trim.
 * Texture repeats follow windows/bays, while trim uses metric UVs.
 *
 * A grid facade's pier and spandrel come from the recipe (`gridPane`), so one style can show
 * more than one rhythm along a street. The upper stages of a stepped building are dressed by
 * calling `buildFacade` again with `from`: their floors keep the grid counted from the wall base.
 */

import type { ArchFacadeDetails } from './archstyle-types';
import {
  buildFacadeDetails,
  buildPorch,
  type FacadeDetailWindow,
  roomInFront,
} from './facade-details';
import {
  bandMitre,
  bayUv,
  type Edge,
  edgeOf,
  floorsUnder,
  metricUv,
  moulding,
  nightSeed,
  recessed,
  UNIT_UV,
  WINDOW_PROUD,
  wallQuad,
  windowFrame,
  windowSill,
} from './facade-kit';
import {
  buildOrnateCourses,
  buildOrnateFront,
  buildOrnateWindows,
  buildTurret,
  doorBesideWindows,
  isFront,
  ornamentBudget,
  pickOrnament,
} from './facade-ornament';
import { distancePointToSegment } from './geometry2d';
import type { BuildingOpening } from './interior-types';
import type { MeshBufferBuilder } from './mesh-buffers';
import { hashCoord, unit01 } from './seed';
import {
  buildStoopBlocks,
  doorSpot,
  type GroundAt,
  planStoop,
  STOOP_STONE,
  type Stoop,
  type StoopWall,
  stoopCovers,
  stoopReach,
} from './stoops';
import type { RGB, Vec2 } from './types';
import type { WallSurface } from './walls';

export interface FacadeWindows {
  style: 'punched' | 'ribbon' | 'grid' | 'none';
  /** Window width in meters (clamped to the bay). */
  width: number;
  /** Window height in meters (clamped to the floor). */
  height: number;
  /** Sill height above the floor in meters. */
  sill: number;
  probabilityPerBay: number;
  groundFloor: 'same' | 'storefront' | 'none';
  /**
   * Grid windows: the solid between two panes of a bay row, meters (default 0.3). The recipe
   * draws it per building, with `spandrel`, from the rhythms a grid facade allows.
   */
  pier?: number;
  /** Grid windows: the solid between two floors' panes, meters (default 0.55). */
  spandrel?: number;
}

/** A grid facade's pier and spandrel when the recipe names none, meters. */
export const GRID_PIER = 0.3;
export const GRID_SPANDREL = 0.55;

/** Pane width, sill and height of a grid window in a bay and floor of these sizes. */
export function gridPane(
  windows: Pick<FacadeWindows, 'pier' | 'spandrel'>,
  bayWidth: number,
  floorHeight: number,
): { width: number; sill: number; height: number } {
  const spandrel = windows.spandrel ?? GRID_SPANDREL;
  return {
    width: bayWidth - (windows.pier ?? GRID_PIER),
    // The default 0.55 m spandrel puts 0.3 m under the pane and 0.25 m over it.
    sill: spandrel * (0.3 / 0.55),
    height: floorHeight - spandrel,
  };
}

export interface FacadeBands {
  /** Base band height in meters; 0 disables. */
  baseHeight: number;
  floorLines: boolean;
  /** Cornice height in meters; 0 disables. */
  corniceHeight: number;
}

export interface FacadeInput {
  /** Preferred entrance anchor on the exterior, in the same frame as the outline. */
  entranceAt?: Vec2;
  /** Outer ring first, holes after (canonical orientation, as for walls). */
  rings: readonly (readonly Vec2[])[];
  /** Wall base height. */
  base: number;
  /** Wall top at a 2D point. */
  topAt: (p: Vec2) => number;
  floorHeight: number;
  groundFloorHeight: number;
  /** Resolved storeys; prevents a leftover strip below the roof becoming another floor. */
  floorCount?: number;
  /**
   * Dress only floors from this height up (an upper stage of a stepped building): the storey
   * grid still counts from `base`, so rows line up with the stage below, and no base band,
   * ground floor or entrance is drawn.
   */
  from?: number;
  bayWidth: number;
  cornerMargin: number;
  /** Seed for per-bay draws. */
  salt: number;
  windows?: FacadeWindows;
  /** Budget fallback: sample existing bays/floors without changing their positions or seeds. */
  maxWindowColumns?: number;
  maxWindowRows?: number;
  /**
   * Budget facades: a wall with more bays than `maxWindowColumns` draws each floor's punched or
   * grid windows as one strip, the window texture repeating once per bay, instead of sampling a
   * few. Every floor keeps its row of windows for four vertices per floor and wall.
   */
  windowStrips?: boolean;
  bands?: FacadeBands;
  /** Raised window surrounds and mullions, admitted with the full facade detail tier. */
  relief?: boolean;
  window: WallSurface;
  trim: WallSurface;
  roof?: WallSurface;
  /** The wall's own material, for ornament built of it (channelled courses, brick arches). */
  wall?: WallSurface;
  details?: ArchFacadeDetails;
  /** Height of a flat roof's parapet above the walls, meters; ornament dresses its outer face. */
  parapet?: number;
  /** A mansard's steep slope over the walls, for dormers in line with the bays. */
  attic?: { height: number; slope: number };
  /** Height of the roof's gable over outer-ring walls that stand under its end, by edge index. */
  gableEnds?: ReadonlyMap<number, number>;
  /** Color shutters and the door leaf are painted (sRGB, 0..1); default the trim darkened. */
  paint?: readonly [number, number, number];
  /** Raised building parts cannot support a ground veranda. */
  raised?: boolean;
  /** Outer-ring edges on a cut boundary get no elements. */
  seamEdges?: ReadonlySet<number>;
  /** Outer-ring edges that are party walls: no windows, bands, ornament or entrance. */
  blindEdges?: ReadonlySet<number>;
  /**
   * Outer-ring edges that face a street, where the caller knows: the fallback entrance opens onto
   * one, and an ornamented style dresses them and leaves the walls behind plain.
   */
  streetEdges?: ReadonlySet<number>;
  /**
   * Room in front of outer-ring walls a road passes close to, meters by edge index
   * (wall-room.ts): a veranda, awnings, a porch, door steps and balconies on such a wall reach no
   * farther, and are left off where too little room is left for them. Walls not listed have room
   * to spare.
   */
  wallRoom?: ReadonlyMap<number, number>;
  /** Ground frontage supplied by structural door/window openings. */
  openGroundEdges?: ReadonlySet<number>;
  structuralOpenings?: readonly {
    edge: number;
    bottom: number;
    top: number;
    start?: number;
    end?: number;
    kind?: 'door' | 'window' | 'open';
  }[];
  /**
   * Shopfronts built against outer-ring walls (storefronts.ts), meters along the edge: ornament
   * that stands out from the wall starts above them.
   */
  shopfronts?: readonly { edge: number; start: number; end: number }[];
  /** Internal layout reservation so a fallback entrance does not overlap a punched window. */
  entranceReservation?: { edge: number; start: number; end: number };
  /**
   * Draw the fallback entrance as a door leaf and its light alone, with no frame, handle or
   * mullion: eight vertices, which a simplified facade can spend on every building of a crowded
   * batch. A street of houses with windows and no way in reads as a row of sheds.
   */
  plainEntrance?: boolean;
  /**
   * Ground height beside the walls. With it, a wall whose ground falls away below `base` shows
   * the storeys the slope exposes, windows reaching down toward the pavement; the fallback
   * entrance moves along its wall toward where the ground meets it, with steps down to it.
   */
  groundAt?: GroundAt;
  /** Steps already against the walls (an interior's): nothing opens behind them, and a porch
   * over one stands on its landing. */
  stoops?: readonly Stoop[];
}

export interface FacadeStats {
  windows: number;
  storefronts: number;
  bands: number;
}

/** The `nightSeed` floor of door lights: below any storey a slope exposes. */
const DOOR_FLOOR = -1024;
const FLOOR_LINE_HEIGHT = 0.12;
const MIN_STOREFRONT_LENGTH = 2;

/** A band along a wall: its heights, how far it stands proud, and its paint. */
interface Band {
  y0: number;
  y1: number;
  depth: number;
  surface: WallSurface;
  /** The foot of its front, where a base band meets the ground. */
  foot?: RGB;
}

function sameBand(a: Band, b: Band): boolean {
  return (
    Math.abs(a.y0 - b.y0) < 1e-6 &&
    Math.abs(a.y1 - b.y1) < 1e-6 &&
    Math.abs(a.depth - b.depth) < 1e-6
  );
}

/** Permanent structural frames keep doors open without spending cuboids on hidden faces. */
export function buildOpeningFrames(
  outline: readonly Vec2[],
  openings: readonly BuildingOpening[],
  surface: WallSurface,
  relief: boolean,
  out: MeshBufferBuilder,
): void {
  for (const opening of openings) {
    // An unglazed gap is only a hole in the wall; a frame per bay would cost more than the wall.
    if (opening.kind === 'open') continue;
    const edge = edgeOf(outline, opening.edge, 0, { topAt: () => opening.top });
    windowFrame(
      edge,
      opening.start,
      opening.end,
      opening.bottom,
      opening.top,
      surface,
      out,
      relief,
      opening.kind === 'door',
    );
  }
}

function glazingFrame(
  edge: Edge,
  input: FacadeInput,
  out: MeshBufferBuilder,
  s0: number,
  s1: number,
  y0: number,
  y1: number,
  panes = 1,
  storefront = false,
): void {
  if (!input.relief) return;
  windowFrame(edge, s0, s1, y0, y1, input.trim, out, true);
  // Bound long retail ribbons; repeat the original pane grid rather than rescaling glazing.
  // A high transom above the display and a painted kick plate below. Trade
  // alternate mullions for these two quads, keeping the original vertex ceiling.
  const grid = Math.max(1, Math.ceil(panes / 24));
  const display = storefront && panes > grid * 4 && y1 - y0 >= 1.15;
  const stride = display ? grid * 2 : grid;
  if (display) {
    const height = y1 - y0;
    const bar = y1 - Math.min(0.5, height * 0.21);
    const plinth = y0 + Math.min(0.32, height * 0.14);
    const accent: WallSurface = {
      ...input.trim,
      color: input.paint ? [...input.paint] : recessed(input.trim.color, 0.58),
    };
    wallQuad(
      edge,
      0.078,
      s0,
      s1,
      bar - 0.035,
      bar + 0.035,
      metricUv(0, s1 - s0, 0, 0.07),
      input.trim,
      out,
    );
    wallQuad(edge, 0.078, s0, s1, y0, plinth, metricUv(0, s1 - s0, y0, plinth), accent, out);
  }
  for (let pane = stride; pane < panes; pane += stride) {
    const s = s0 + ((s1 - s0) * pane) / panes;
    wallQuad(edge, 0.09, s - 0.035, s + 0.035, y0, y1, metricUv(0, 0.07, y0, y1), input.trim, out);
  }
}

/** Evenly spaced members of the original grid (all members when uncapped). */
function* gridMembers(count: number, limit = count): Generator<number> {
  const kept = Math.max(0, Math.min(count, Math.floor(limit)));
  for (let index = 0; index < kept; index++) {
    yield kept === count ? index : Math.floor(((index + 0.5) * count) / kept);
  }
}

function buildWindows(
  edge: Edge,
  input: FacadeInput,
  out: MeshBufferBuilder,
  stats: FacadeStats,
  layout: FacadeDetailWindow[],
) {
  const windows = input.windows;
  if (windows === undefined) return;
  const usable = edge.length - 2 * input.cornerMargin;
  const bays = Math.floor(usable / input.bayWidth);
  const floors = floorsUnder(edge, input);
  // Strips cost four vertices a floor, so a strip facade keeps every floor.
  const rows = input.windowStrips === true ? undefined : input.maxWindowRows;
  [...gridMembers(floors.length, rows)].forEach((floor) => {
    const [floorBase, floorHeight] = floors[floor] as [number, number];
    if (input.from !== undefined && floorBase < input.from - 0.01) return;
    if (floor === 0 && input.openGroundEdges?.has(edge.key)) return;
    if (
      input.structuralOpenings?.some(
        (o) => o.edge === edge.key && o.bottom < floorBase + floorHeight && o.top > floorBase,
      )
    )
      return;
    if (floor === 0 && windows.groundFloor === 'none') return;
    if (floor === 0 && windows.groundFloor === 'storefront') {
      if (usable < MIN_STOREFRONT_LENGTH) return;
      const y0 = floorBase + 0.25;
      const y1 = Math.min(floorBase + floorHeight - 0.35, y0 + windows.height);
      if (y1 - y0 < 1) return;
      const s0 = input.cornerMargin;
      const s1 = edge.length - input.cornerMargin;
      const panes = Math.max(1, Math.round(usable / Math.min(input.bayWidth, windows.width)));
      wallQuad(
        edge,
        WINDOW_PROUD,
        s0,
        s1,
        y0,
        y1,
        [
          [0, 0],
          [panes, 0],
          [panes, 1],
          [0, 1],
        ],
        input.window,
        out,
        input.relief
          ? windowSill(input.window.color, unit01(input.salt, 91 + edge.key))
          : undefined,
        nightSeed(input.salt, edge.key, floor),
      );
      stats.storefronts++;
      if (input.details) layout.push({ s0, s1, y0, y1, floor, bay: 0, storefront: true });
      glazingFrame(edge, input, out, s0, s1, y0, y1, panes, true);
      return;
    }
    if (windows.style === 'none' || bays <= 0) return;
    const start = (edge.length - bays * input.bayWidth) / 2;
    if (windows.style === 'ribbon') {
      const hash = hashCoord(edge.key, floor, input.salt);
      if (unit01(hash, 0) >= Math.max(windows.probabilityPerBay, 0.5)) return;
      const height = Math.min(windows.height, floorHeight - windows.sill - 0.25);
      if (height < 0.4) return;
      const y0 = floorBase + windows.sill;
      wallQuad(
        edge,
        WINDOW_PROUD,
        start,
        start + bays * input.bayWidth,
        y0,
        y0 + height,
        [
          [0, 0],
          [bays, 0],
          [bays, 1],
          [0, 1],
        ],
        input.window,
        out,
        undefined,
        nightSeed(input.salt, edge.key, floor),
      );
      stats.windows += bays;
      if (input.details)
        layout.push({
          s0: start,
          s1: start + bays * input.bayWidth,
          y0,
          y1: y0 + height,
          floor,
          bay: 0,
        });
      glazingFrame(edge, input, out, start, start + bays * input.bayWidth, y0, y0 + height, bays);
      return;
    }
    const grid = windows.style === 'grid';
    const pane = grid ? gridPane(windows, input.bayWidth, floorHeight) : undefined;
    const width = pane?.width ?? Math.min(windows.width, input.bayWidth - 0.4);
    const sill = pane?.sill ?? windows.sill;
    const height = pane?.height ?? Math.min(windows.height, floorHeight - windows.sill - 0.25);
    if (width < 0.4 || height < 0.4) return;
    if (input.windowStrips === true && bays > (input.maxWindowColumns ?? bays)) {
      const y0 = floorBase + sill;
      if (y0 + height > edge.top - 0.05) return;
      // One pane per bay, edge to edge: from a distance a floor of windows reads as a row.
      const s0 = start + (input.bayWidth - width) / 2;
      const s1 = start + bays * input.bayWidth - (input.bayWidth - width) / 2;
      // Cell k is bay k, lit as that bay's own window is when the floor is drawn in full.
      wallQuad(
        edge,
        WINDOW_PROUD,
        s0,
        s1,
        y0,
        y0 + height,
        [
          [0, 0],
          [bays, 0],
          [bays, 1],
          [0, 1],
        ],
        input.window,
        out,
        undefined,
        nightSeed(input.salt, edge.key, floor),
      );
      stats.windows += bays;
      return;
    }
    for (const bay of gridMembers(bays, input.maxWindowColumns)) {
      const hash = hashCoord(edge.key, floor * 1024 + bay, input.salt);
      if (unit01(hash, 0) >= windows.probabilityPerBay) continue;
      const centre = start + (bay + 0.5) * input.bayWidth;
      const entrance = input.entranceReservation;
      if (
        floor === 0 &&
        entrance?.edge === edge.key &&
        centre + width / 2 > entrance.start - 0.15 &&
        centre - width / 2 < entrance.end + 0.15
      )
        continue;
      const y0 = floorBase + sill;
      if (y0 + height > edge.top - 0.05) continue;
      wallQuad(
        edge,
        WINDOW_PROUD,
        centre - width / 2,
        centre + width / 2,
        y0,
        y0 + height,
        bayUv(bay),
        input.window,
        out,
        input.relief && floor === 0 && !grid
          ? windowSill(input.window.color, unit01(hash, 37))
          : undefined,
        nightSeed(input.salt, edge.key, floor),
      );
      stats.windows++;
      if (input.details)
        layout.push({
          s0: centre - width / 2,
          s1: centre + width / 2,
          y0,
          y1: y0 + height,
          floor,
          bay,
        });
      glazingFrame(edge, input, out, centre - width / 2, centre + width / 2, y0, y0 + height);
    }
  });
}

/** The base band, floor lines and cornice a wall gets, bottom to top. */
function bandsOf(edge: Edge, input: FacadeInput): Band[] {
  const bands = input.bands;
  if (bands === undefined) return [];
  const runs: Band[] = [];
  const y = input.from ?? input.base;
  // A style with ornament of its own draws its belts and its cornice (facade-ornament.ts).
  const ornament = input.relief === true ? input.details?.ornament : undefined;
  if (
    input.from === undefined &&
    !input.openGroundEdges?.has(edge.key) &&
    bands.baseHeight > 0 &&
    edge.top - y > bands.baseHeight + 0.5
  ) {
    const foot = { ...input.trim, color: recessed(input.trim.color, 0.79) };
    runs.push({
      y0: y,
      y1: y + bands.baseHeight,
      depth: 0.09,
      surface: foot,
      foot: recessed(foot.color, 0.72),
    });
  }
  if (bands.floorLines && ornament?.belts === undefined) {
    const floors = floorsUnder(edge, input);
    floors.forEach(([floorBase], floor) => {
      // An upper stage's lowest line is the ledge it stands on.
      if (floor === 0 || floorBase < y + 0.01) return;
      const y0 = floorBase - FLOOR_LINE_HEIGHT / 2;
      runs.push({ y0, y1: y0 + FLOOR_LINE_HEIGHT, depth: 0.12, surface: input.trim });
    });
  }
  if (
    bands.corniceHeight > 0 &&
    ornament?.cornice === undefined &&
    edge.flatTop &&
    edge.top - y > bands.corniceHeight + 1
  )
    runs.push({
      y0: edge.top - bands.corniceHeight,
      y1: edge.top,
      depth: 0.24,
      surface: input.trim,
    });
  return runs;
}

/**
 * A wall's bands, each mitred against the same band on the walls before and after it (the
 * neighbours that get bands at all), so that none runs over another at an inner corner.
 */
function buildBands(
  edge: Edge,
  input: FacadeInput,
  out: MeshBufferBuilder,
  stats: FacadeStats,
  before: Edge | undefined,
  after: Edge | undefined,
  /** The facade as a neighbouring wall has it, where that is not the same (`onItsStreet`). */
  standing: (edge: Edge) => FacadeInput,
) {
  const runs = bandsOf(edge, input);
  if (runs.length === 0) return;
  const beforeRuns = before !== undefined ? bandsOf(before, standing(before)) : [];
  const afterRuns = after !== undefined ? bandsOf(after, standing(after)) : [];
  for (const run of runs) {
    let start =
      before !== undefined && beforeRuns.some((other) => sameBand(other, run))
        ? bandMitre(edge, before, run.depth, 'start')
        : 0;
    let end =
      after !== undefined && afterRuns.some((other) => sameBand(other, run))
        ? bandMitre(edge, after, run.depth, 'end')
        : 0;
    // Two sharp inner corners on a short wall: the outer edge closes to a point, never crosses.
    if (start + end > edge.length) {
      const share = edge.length / (start + end);
      start *= share;
      end *= share;
    }
    moulding(edge, 0, edge.length, run.y0, run.y1, run.depth, run.surface, out, run.foot, [
      start,
      end,
    ]);
    stats.bands++;
  }
}

/** A facade edge as the frame its doors and steps are measured in. */
function stoopWall(edge: Edge, margin: number): StoopWall {
  return {
    edge: edge.key,
    a: edge.a,
    along: edge.dir,
    out: [edge.normal[0], edge.normal[2]],
    length: edge.length,
    margin,
  };
}

/** Cast stone on the trim's material, as a porch's step: no material group of its own. */
function stoneOf(input: FacadeInput): WallSurface {
  return { ...input.trim, color: STOOP_STONE };
}

/**
 * A door leaf on the wall between `start` and `end`, from `bottom` up `height`: a painted panel
 * with a glass light (a pair for `double`), or a ribbed shutter (`service`). A `plain` door is
 * the panel and its light alone.
 */
function drawEntrance(
  edge: Edge,
  input: FacadeInput,
  start: number,
  end: number,
  bottom: number,
  height: number,
  style: 'single' | 'double' | 'service',
  plain: boolean,
  out: MeshBufferBuilder,
): void {
  const top = bottom + height,
    width = end - start;
  const panel: WallSurface = {
    ...input.trim,
    color: input.paint
      ? [input.paint[0], input.paint[1], input.paint[2]]
      : [input.trim.color[0] * 0.42, input.trim.color[1] * 0.42, input.trim.color[2] * 0.42],
  };
  wallQuad(edge, 0.065, start, end, bottom, top, UNIT_UV, panel, out);
  if (!plain)
    windowFrame(edge, start, end, bottom, top, input.trim, out, input.relief === true, true);
  if (style === 'service') {
    // Broad shutter panels read as a working loading entrance, with bounded horizontal ribs.
    for (let i = 1; i < (plain ? 0 : 7); i++) {
      const y = bottom + (height * i) / 7;
      wallQuad(edge, 0.075, start + 0.04, end - 0.04, y, y + 0.025, UNIT_UV, input.trim, out);
    }
    return;
  }
  const panes = style === 'double' ? 2 : 1;
  // A door's lights are lit together, by where on its wall the door stands.
  const seed = nightSeed(input.salt, edge.key, DOOR_FLOOR, Math.round(start * 100));
  for (let pane = 0; pane < panes; pane++) {
    const centre = start + ((pane + 0.5) * width) / panes;
    const half = (width / panes) * 0.3;
    wallQuad(
      edge,
      0.075,
      centre - half,
      centre + half,
      bottom + height * 0.46,
      top - 0.22,
      UNIT_UV,
      input.window,
      out,
      undefined,
      seed,
    );
    if (plain) continue;
    wallQuad(
      edge,
      0.09,
      centre + half - 0.03,
      centre + half + 0.02,
      bottom + 0.9,
      bottom + 1.08,
      UNIT_UV,
      input.trim,
      out,
    );
  }
  if (panes === 2 && !plain)
    wallQuad(
      edge,
      0.08,
      (start + end) / 2 - 0.035,
      (start + end) / 2 + 0.035,
      bottom,
      top,
      UNIT_UV,
      input.trim,
      out,
    );
}

/** Storeys a falling site exposes below the base, at most. */
const MAX_LOWER_STOREYS = 3;
/** A window below the base keeps this far above the highest ground under it. */
const LOWER_CLEARANCE = 0.3;
/** The shortest window, and storefront, worth opening in an exposed storey. */
const MIN_LOWER_WINDOW = 0.6;
const MIN_LOWER_STOREFRONT = 1;
const LOWER_DOOR_HEIGHT = 2.15;

/**
 * Where the ground falls away below the base along a wall, the blank band under the ground floor
 * becomes the storeys the slope exposes: windows on the floors' own bay grid, each set above the
 * highest ground under its bay, and a storefront that steps down the street with the pavement,
 * with a door in the bay that meets the pavement level. Nothing opens behind steps, where the
 * band is too shallow, or on a raised part. A budget facade (window strips) spends nothing on a
 * slope: its walls reach down to the ground bare, as they always have.
 */
function buildLowerStoreys(
  edge: Edge,
  input: FacadeInput,
  out: MeshBufferBuilder,
  stats: FacadeStats,
): void {
  const windows = input.windows,
    groundAt = input.groundAt;
  if (windows === undefined || groundAt === undefined || input.raised === true) return;
  if (input.windowStrips === true) return;
  const storefront = windows.groundFloor === 'storefront';
  if (!storefront && (windows.style === 'none' || windows.groundFloor === 'none')) return;
  const bayWidth = input.bayWidth;
  const bays = Math.floor((edge.length - 2 * input.cornerMargin) / bayWidth);
  if (bays <= 0) return;
  const start = (edge.length - bays * bayWidth) / 2;
  // Ground just outside the wall at each bay's ends and middle; the highest of them sets a bay.
  const samples: number[] = [];
  for (let k = 0; k <= 2 * bays; k++) {
    const s = start + (k * bayWidth) / 2;
    samples.push(
      groundAt(
        edge.a[0] + edge.dir[0] * s + edge.normal[0] * 0.3,
        edge.a[1] + edge.dir[1] * s + edge.normal[2] * 0.3,
      ),
    );
  }
  const high = (bay: number): number =>
    Math.max(
      samples[2 * bay] as number,
      samples[2 * bay + 1] as number,
      samples[2 * bay + 2] as number,
    );
  const low = (bay: number): number =>
    Math.min(
      samples[2 * bay] as number,
      samples[2 * bay + 1] as number,
      samples[2 * bay + 2] as number,
    );
  let lowestHigh = Number.POSITIVE_INFINITY;
  for (let bay = 0; bay < bays; bay++) lowestHigh = Math.min(lowestHigh, high(bay));
  const height = storefront ? input.groundFloorHeight : input.floorHeight;
  const grid = windows.style === 'grid',
    ribbon = windows.style === 'ribbon';
  const width = grid || ribbon ? bayWidth - 0.3 : Math.min(windows.width, bayWidth - 0.4);
  const sill = storefront ? 0.25 : grid ? 0.3 : windows.sill;
  const tall = storefront
    ? height - 0.6
    : grid
      ? height - 0.55
      : Math.min(windows.height, height - windows.sill - 0.25);
  const shortest = storefront ? MIN_LOWER_STOREFRONT : MIN_LOWER_WINDOW;
  if (width < 0.4 || tall < shortest) return;
  const panes = storefront
    ? Math.max(1, Math.round(bayWidth / Math.min(bayWidth, windows.width)))
    : 1;
  // A bay's glass is its cells of the storey's row: `count` panes from bay * count.
  const glaze = (
    s0: number,
    s1: number,
    y0: number,
    y1: number,
    count: number,
    bay: number,
    level: number,
  ): void => {
    wallQuad(
      edge,
      WINDOW_PROUD,
      s0,
      s1,
      y0,
      y1,
      [
        [bay * count, 0],
        [(bay + 1) * count, 0],
        [(bay + 1) * count, 1],
        [bay * count, 1],
      ],
      input.window,
      out,
      undefined,
      nightSeed(input.salt, edge.key, -level),
    );
    glazingFrame(edge, input, out, s0, s1, y0, y1, count);
  };
  for (let level = 1; level <= MAX_LOWER_STOREYS; level++) {
    const top = input.base - (level - 1) * height,
      floor = top - height;
    // Deeper storeys are only more buried: stop at the first with no room for a window.
    if (
      Math.min(floor + sill + tall, top - 0.25) -
        Math.max(floor + sill, lowestHigh + LOWER_CLEARANCE) <
      shortest
    )
      break;
    // A shop below the street's high end has its door where its floor meets the pavement.
    let door: number | undefined;
    if (storefront && input.relief === true) {
      let best = Number.POSITIVE_INFINITY;
      for (let bay = 0; bay < bays; bay++) {
        const s0 = start + bay * bayWidth;
        if (high(bay) > floor + 0.35 || low(bay) < floor - 0.1) continue;
        if (stoopCovers(input.stoops, edge.key, s0, s0 + bayWidth)) continue;
        const off = Math.abs(high(bay) - floor);
        if (off < best) {
          best = off;
          door = bay;
        }
      }
    }
    for (const bay of gridMembers(bays, input.maxWindowColumns)) {
      const s0 = start + bay * bayWidth,
        centre = s0 + bayWidth / 2;
      const w0 = storefront ? s0 + 0.06 : centre - width / 2,
        w1 = storefront ? s0 + bayWidth - 0.06 : centre + width / 2;
      const shown =
        storefront ||
        ribbon ||
        unit01(hashCoord(edge.key, -level * 1024 + bay, input.salt), 0) < windows.probabilityPerBay;
      const y0 = Math.max(floor + sill, high(bay) + LOWER_CLEARANCE),
        y1 = Math.min(floor + sill + tall, top - 0.25);
      if (!shown || y1 - y0 < shortest || stoopCovers(input.stoops, edge.key, w0, w1)) continue;
      if (bay === door) {
        const doorWidth = Math.min(1.05, bayWidth - 0.6),
          bottom = Math.max(floor, high(bay)) + 0.035;
        if (bottom + LOWER_DOOR_HEIGHT <= top - 0.3) {
          drawEntrance(
            edge,
            input,
            centre - doorWidth / 2,
            centre + doorWidth / 2,
            bottom,
            LOWER_DOOR_HEIGHT,
            'single',
            false,
            out,
          );
          // A transom of glass over the door, as the shopfront either side of it.
          const t0 = bottom + LOWER_DOOR_HEIGHT + 0.15;
          if (top - 0.35 - t0 >= 0.3) glaze(w0, w1, t0, top - 0.35, panes, bay, level);
          continue;
        }
      }
      glaze(w0, w1, y0, y1, panes, bay, level);
      stats.windows++;
    }
  }
}

/** Metres of wall that take a window and its piers: a front with less stays blank. */
const NARROW_BAY = 1.8;

/**
 * The bay of an architectural style, drawn in to a front that holds none of its own. Wide windows
 * between piers (a Chicago front's bay is over four meters) left the narrow plots of a row without
 * any.
 */
function fittedBay(input: FacadeInput): number {
  const ring = input.rings[0] ?? [];
  let front = 0;
  for (let index = 0; index < ring.length; index++) {
    if (input.seamEdges?.has(index) || input.blindEdges?.has(index)) continue;
    front = Math.max(front, edgeOf(ring, index, 0, input).length);
  }
  const room = front - 2 * input.cornerMargin;
  return room >= NARROW_BAY ? Math.min(input.bayWidth, room) : input.bayWidth;
}

/** A front this far below the building's level floor, meters, has a ground floor of its own. */
const STREET_DROP = 1.6;
/** The most a ground floor grows to reach the street; what is left is a plinth, with steps. */
const STREET_STRETCH = 1.2;
/** The lowest ground floor a front is given, meters. */
const LOW_GROUND_FLOOR = 2.6;

/**
 * A front of an architectural style as it stands on its street. A building's level floor is near
 * the mean ground round it, so on a hillside, or on rough elevation data, one front can stand
 * storeys below that: its shops were on the third floor, over plain windows. Such a front is
 * dressed from the highest ground along it. The storeys above keep their lines, so they meet the
 * other walls', and the ground floor is made higher or lower by what is left over. A front with
 * a real way in, or a shop built against it, keeps the level floor those stand on.
 */
function onItsStreet(edge: Edge, input: FacadeInput): FacadeInput {
  const { groundAt, base, floorHeight } = input;
  if (groundAt === undefined || input.from !== undefined || input.raised === true) return input;
  if (input.openGroundEdges?.has(edge.key)) return input;
  if (input.shopfronts?.some((shop) => shop.edge === edge.key)) return input;
  const wayIn = input.structuralOpenings?.some(
    (o) => o.edge === edge.key && o.kind !== 'window' && o.bottom < base + 0.5,
  );
  if (wayIn) return input;
  let high = Number.NEGATIVE_INFINITY;
  const steps = Math.max(2, Math.ceil(edge.length / 3));
  for (let step = 0; step <= steps; step++) {
    const s = (edge.length * step) / steps;
    high = Math.max(
      high,
      groundAt(
        edge.a[0] + edge.dir[0] * s + edge.normal[0] * 0.3,
        edge.a[1] + edge.dir[1] * s + edge.normal[2] * 0.3,
      ),
    );
  }
  const drop = base - high;
  if (!(drop >= STREET_DROP) || !Number.isFinite(drop)) return input;
  const lowest = Math.max(LOW_GROUND_FLOOR, (input.details?.entrance?.height ?? 0) + 0.35);
  let storeys = Math.floor(drop / floorHeight);
  let left = drop - storeys * floorHeight;
  if (left > floorHeight / 2 && input.groundFloorHeight + left - floorHeight >= lowest) {
    storeys++;
    left -= floorHeight;
  }
  left = Math.min(left, STREET_STRETCH);
  return {
    ...input,
    base: base - storeys * floorHeight - left,
    groundFloorHeight: input.groundFloorHeight + left,
    ...(input.floorCount !== undefined ? { floorCount: input.floorCount + storeys } : {}),
  };
}

/** Emit windows and bands for every edge of the rings; returns what was placed. */
export function buildFacade(input: FacadeInput, out: MeshBufferBuilder): FacadeStats {
  if (input.details?.ornament !== undefined) input = { ...input, bayWidth: fittedBay(input) };
  const stats: FacadeStats = { windows: 0, storefronts: 0, bands: 0 };
  // A wall that is dressed at all: a cut seam, a party wall, a sliver or a wall too low gets
  // nothing, and its neighbours' bands end square against it.
  const dressed = (ring: readonly Vec2[], index: number, ringIndex: number): Edge | undefined => {
    if (ringIndex === 0 && input.seamEdges?.has(index) === true) return undefined;
    if (ringIndex === 0 && input.blindEdges?.has(index) === true) return undefined;
    const edge = edgeOf(ring, index, ringIndex, input);
    return edge.length < 0.5 || edge.top - input.base < 1.2 ? undefined : edge;
  };
  // An architectural style's ornament: courses round every free outer wall, the rest on the fronts.
  const picks =
    input.relief === true && input.windowStrips !== true && input.details?.ornament !== undefined
      ? pickOrnament(input.details.ornament, input.salt)
      : undefined;
  const outer = input.rings[0] ?? [];
  // Which walls are fronts: those on a street, where any that could be one is.
  const streets = new Set<number>();
  const onStreet = (edge: Edge): boolean => streets.size === 0 || streets.has(edge.key);
  let longest = 0;
  if (picks !== undefined)
    for (let index = 0; index < outer.length; index++)
      longest = Math.max(longest, dressed(outer, index, 0)?.length ?? 0);
  if (picks !== undefined && input.streetEdges !== undefined)
    for (const index of input.streetEdges) {
      const edge = index < outer.length ? dressed(outer, index, 0) : undefined;
      if (edge !== undefined && isFront(edge, longest)) streets.add(edge.key);
    }
  // A style's street fronts have their ground floor at the street, wherever the level floor is.
  const standings = new Map<number, FacadeInput>();
  const standing = (edge: Edge): FacadeInput => {
    if (picks === undefined || !isFront(edge, longest) || !onStreet(edge)) return input;
    const own = standings.get(edge.key) ?? onItsStreet(edge, input);
    standings.set(edge.key, own);
    return own;
  };
  let entrance = input.details?.entrance;
  let entranceEdge: Edge | undefined;
  let entranceStoop: Stoop | undefined;
  let threshold = input.base;
  // Interior generation owns actual traversable openings. This fallback is facade appearance,
  // and must never paste an opaque panel across a door the walker can enter.
  if (
    entrance !== undefined &&
    input.raised !== true &&
    !input.openGroundEdges?.size &&
    !input.structuralOpenings?.some(
      (opening) => opening.bottom < input.base + input.groundFloorHeight,
    )
  ) {
    const ring = input.rings[0] ?? [];
    for (let index = 0; index < ring.length; index++) {
      if (input.seamEdges?.has(index) || input.blindEdges?.has(index)) continue;
      const edge = edgeOf(ring, index, 0, input);
      if (
        edge.length < (input.entranceAt ? 0.65 : entrance.width) + 2 * input.cornerMargin ||
        edge.top < input.base + entrance.height + 0.2
      )
        continue;
      const score = (e: Edge): number =>
        input.entranceAt
          ? distancePointToSegment(input.entranceAt, e.a, [
              e.a[0] + e.dir[0] * e.length,
              e.a[1] + e.dir[1] * e.length,
            ])
          : (input.streetEdges !== undefined && !input.streetEdges.has(e.key) ? 1000 : 0) -
            e.length;
      if (entranceEdge === undefined || score(edge) < score(entranceEdge)) entranceEdge = edge;
    }
    if (entranceEdge !== undefined) {
      // Narrow lots retain the supplied driveway/door alignment rather than moving the door
      // onto a longer side wall. Unanchored facade entrances retain their authored dimensions.
      if (input.entranceAt)
        entrance = {
          ...entrance,
          width: Math.min(entrance.width, entranceEdge.length - 2 * input.cornerMargin),
        };
      // Asked without `relief`: a door stands where it does at every level of detail.
      const ornament = input.details?.ornament;
      const beside =
        input.entranceAt || ornament === undefined
          ? undefined
          : doorBesideWindows(entranceEdge, input, pickOrnament(ornament, input.salt));
      const middle = entranceEdge.length / 2;
      const reach = Math.max(0, middle - entrance.width / 2 - input.cornerMargin);
      const target = input.entranceAt
        ? (input.entranceAt[0] - entranceEdge.a[0]) * entranceEdge.dir[0] +
          (input.entranceAt[1] - entranceEdge.a[1]) * entranceEdge.dir[1]
        : Math.max(middle - reach, Math.min(middle + reach, beside ?? middle));
      let center = input.entranceAt
        ? Math.max(
            entrance.width / 2 + input.cornerMargin,
            Math.min(entranceEdge.length - entrance.width / 2 - input.cornerMargin, target),
          )
        : target;
      const wall = stoopWall(entranceEdge, input.cornerMargin);
      threshold = standing(entranceEdge).base;
      // On a slope the door moves along its wall toward where the ground meets it, unless a path
      // leads to it.
      if (input.groundAt !== undefined)
        center = doorSpot(
          wall,
          entrance.width,
          target,
          threshold,
          input.groundAt,
          input.entranceAt ? 20 : 0.5,
        ).center;
      const start = center - entrance.width / 2,
        end = center + entrance.width / 2;
      input = { ...input, entranceReservation: { edge: entranceEdge.key, start, end } };
      if (input.groundAt !== undefined && input.plainEntrance !== true) {
        entranceStoop = planStoop(
          wall,
          start,
          end,
          threshold + 0.035,
          input.groundAt,
          roomInFront(input, entranceEdge.key),
        );
        if (entranceStoop !== undefined)
          input = { ...input, stoops: [...(input.stoops ?? []), entranceStoop] };
      }
      standings.clear();
    }
  }
  // One seeded draw per building decides whether its entrance has the style's porch.
  const porch =
    input.details?.porch !== undefined &&
    input.raised !== true &&
    unit01(hashCoord(7, 11, input.salt), 0) < input.details.porch.probability
      ? input.details.porch
      : undefined;
  if (porch !== undefined) {
    // A real doorway (an interior's) takes the porch; the fallback entrance takes it below.
    const door = input.structuralOpenings?.find(
      (opening) =>
        opening.kind === 'door' &&
        opening.start !== undefined &&
        opening.end !== undefined &&
        opening.bottom < input.base + 0.5,
    );
    const ring = input.rings[0] ?? [];
    if (door?.start !== undefined && door.end !== undefined && door.edge < ring.length) {
      const { start, end } = door;
      const stoop = input.stoops?.find(
        (s) => s.edge === door.edge && s.start <= start && s.end >= end,
      );
      buildPorch(
        edgeOf(ring, door.edge, 0, input),
        input,
        porch,
        start,
        end,
        input.base,
        door.top,
        out,
        stoop === undefined ? undefined : stoopReach(stoop),
      );
    }
  }
  const detailBudget = { remaining: 3600 };
  const lower: Edge[] = [];
  let remainingEdges = input.rings.reduce((count, ring) => count + ring.length, 0);
  const fronts: { edge: Edge; layout: FacadeDetailWindow[] }[] = [];
  input.rings.forEach((ring, ringIndex) => {
    for (let index = 0; index < ring.length; index++) {
      remainingEdges--;
      const edge = dressed(ring, index, ringIndex);
      if (edge === undefined) continue;
      const layout: FacadeDetailWindow[] = [];
      const own = standing(edge);
      const front = picks !== undefined && isFront(edge, longest);
      // A wall behind the street front keeps plain windows of the same rhythm.
      if (front && onStreet(edge)) fronts.push({ edge, layout });
      if (front && input.windows?.style === 'punched')
        buildOrnateWindows(edge, own, picks, onStreet(edge), out, stats, layout);
      else buildWindows(edge, own, out, stats, layout);
      if (input.groundAt !== undefined) lower.push(edge);
      const joined = input.bands !== undefined && ring.length > 2;
      buildBands(
        edge,
        own,
        out,
        stats,
        joined ? dressed(ring, (index + ring.length - 1) % ring.length, ringIndex) : undefined,
        joined ? dressed(ring, (index + 1) % ring.length, ringIndex) : undefined,
        standing,
      );
      if (input.details) {
        // Share ornament across the whole perimeter, independent of which edge appears first.
        // Unspent shares from small/blank walls remain available to the later edges.
        const allowance = Math.floor(detailBudget.remaining / (remainingEdges + 1));
        const edgeBudget = { remaining: allowance };
        buildFacadeDetails(edge, own, layout, out, edgeBudget);
        detailBudget.remaining -= allowance - edgeBudget.remaining;
      }
    }
  });
  if (picks !== undefined) {
    const budget = {
      remaining: ornamentBudget(fronts.reduce((sum, { edge }) => sum + edge.length, 0)),
    };
    const doorway = (edge: Edge): boolean =>
      input.entranceReservation?.edge === edge.key ||
      input.structuralOpenings?.some((o) => o.kind === 'door' && o.edge === edge.key) === true;
    // The street front is the long one, and more likely the one with the door.
    const weight = (edge: Edge): number => edge.length * (doorway(edge) ? 1.5 : 1);
    fronts.sort((a, b) => weight(b.edge) - weight(a.edge) || a.edge.key - b.edge.key);
    for (let index = 0; index < outer.length; index++) {
      const edge = dressed(outer, index, 0);
      if (edge === undefined) continue;
      const before = dressed(outer, (index + outer.length - 1) % outer.length, 0),
        after = dressed(outer, (index + 1) % outer.length, 0);
      buildOrnateCourses(edge, standing(edge), picks, onStreet(edge), before, after, out, budget);
      if (
        after !== undefined &&
        fronts.some((front) => front.edge.key === edge.key) &&
        fronts.some((front) => front.edge.key === after.key)
      )
        if (buildTurret(edge, after, input, picks, out, budget)) picks.turret = false;
    }
    fronts.forEach(({ edge, layout }, index) => {
      // The principal front takes up to half as much again as an even share.
      const even = budget.remaining / (fronts.length - index);
      const allowance = Math.floor(index === 0 ? Math.min(budget.remaining, even * 1.5) : even);
      const share = { remaining: allowance };
      buildOrnateFront(edge, standing(edge), picks, layout, index === 0, out, share);
      budget.remaining -= allowance - share.remaining;
    });
  }
  // Only a facade that already glazes its floors opens the storeys below them: a building whose
  // openings are all an interior's real ones has no window material to spend, and a batch counts
  // every material group.
  if (input.groundAt !== undefined && stats.windows + stats.storefronts > 0)
    for (const edge of lower) buildLowerStoreys(edge, standing(edge), out, stats);
  if (
    entrance !== undefined &&
    entranceEdge !== undefined &&
    input.entranceReservation !== undefined
  ) {
    const edge = entranceEdge,
      { start, end } = input.entranceReservation;
    const bottom = threshold + 0.035,
      top = bottom + entrance.height;
    const plain = input.plainEntrance === true;
    if (entranceStoop !== undefined) buildStoopBlocks(entranceStoop, stoneOf(input), out);
    if (!plain && porch !== undefined)
      buildPorch(
        edge,
        input,
        porch,
        start,
        end,
        threshold,
        top,
        out,
        entranceStoop === undefined ? undefined : stoopReach(entranceStoop),
      );
    drawEntrance(edge, input, start, end, bottom, entrance.height, entrance.style, plain, out);
  }
  return stats;
}
