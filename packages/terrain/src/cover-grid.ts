/**
 * Land-cover evidence: what an image classification says each patch of ground is (woods, scrub,
 * grass, fields, bare earth), for ground the map leaves unnamed.
 *
 * Basemaps name land where somebody drew it. Round most of the world's towns, and nearly
 * everywhere outside them, nobody has: within 4 km of town centres half of the unmapped ground is
 * cropland in Bengal and Sudan, a third shrubs in the Cape and the American deserts, two thirds
 * woodland in the American south-east (ESA WorldCover over OpenStreetMap, December 2026), and it
 * all drew as one open ground. classified-cover.ts carries the basemap's own zoom-7
 * classification down to such land, which says "forest" or "grassland" for kilometers at a time.
 * A host can ship a finer one beside its terrain package (`TerrainPackageDescriptor.cover`): this
 * module turns the part over a tile into land-cover features with `evidence: 'classified'`, which
 * lie beneath everything mapped, so every reader (ground color, fields, plants) takes them as it
 * takes the basemap's.
 *
 * The grid has the share grids' shape (built-up-grid.ts): XYZ JSON documents at one level, up to
 * 512 cells across, run-length encoded, format `molen/cover-grid@1`. A cell holds a class code, an
 * index into `TERRAIN_COVER_CLASSES`; 0 names nothing (built ground, water, no data). Each document
 * says how fine it is, so a release can be finer where people look: at some 60 m a cell the lawn
 * round a lighthouse in a wood is one lone cell and disappears, at 30 m it is a clearing.
 *
 * From cells to outlines: cells are tens of meters across, and squares of wood and field would
 * read as pixels from the air. Each class's outline is the half-way contour of its blurred mask,
 * roughened by noise of half a cell's wavelength, so an edge wanders as a wood's or a scrub's does
 * and a lone cell of another class disappears. Classes are nested in `ORDER`: the outline of each
 * holds every class after it, so neighbours share one edge with no gap between them, and painting
 * them in order leaves each its own ground.
 *
 * Gotchas:
 * - Contours are computed from the document alone, so an outline crossing two documents (some
 *   20 km apart) may step by part of a cell there. Tiles under one document always agree.
 * - The features are for the ground and vegetation tiles, as the zoom-7 classification's are:
 *   building infill treats land cover as an obstacle (classified-cover.ts).
 * - A tile coarser than the grid's level keeps the basemap's classification.
 *
 * This module is pure (no fetch). Related: cover-client.ts (retrieval), classified-cover.ts (the
 * coarse classification and the join), semantic-overzoom.ts (the clip).
 */
import { decodeTerrainShareGrid, type TerrainBuiltUpSource } from './built-up-grid';
import type { TerrainPyramidTileAddress } from './pyramid-types';
import { clipTerrainSemanticRing } from './semantic-overzoom';
import type {
  TerrainLandcoverFeature,
  TerrainSemanticPolygon,
  TerrainSemanticRing,
} from './semantic-types';

/** A cell's class by its code; 0 names nothing. */
export const TERRAIN_COVER_CLASSES = [
  '',
  'forest',
  'scrub',
  'grassland',
  'farmland',
  'barren',
  'wetland',
  'mangrove',
  'glacier',
] as const;

/** Codes from the ground up: each class's outline holds the ones after it. */
const ORDER = [5, 8, 3, 4, 2, 6, 1, 7];

/**
 * Where a package's land-cover grid is and what it is: the built-up source's fields. Inside its
 * `bounds` or `areas` a missing document names nothing, and the basemap's classification stands.
 */
export type TerrainCoverSource = TerrainBuiltUpSource;

/** What the ids of a grid's features start with. */
const COVER_ID = 'cover:';

/**
 * Whether a tile's classified feature comes from a land-cover grid, tens of meters fine, and not
 * from a basemap's kilometer-scale classification. A wood the grid sees between houses is there; a
 * forest the basemap draws over them is the country round the town.
 */
export const isTerrainCoverGridFeature = (
  feature: Pick<TerrainLandcoverFeature, 'id' | 'evidence'>,
): boolean => feature.evidence === 'classified' && String(feature.id).startsWith(COVER_ID);

export interface TerrainCoverGrid {
  format: 'molen/cover-grid@1';
  level: number;
  x: number;
  z: number;
  /** Cells across and down, 1..512. */
  resolution: number;
  source: string;
  year: number;
  /** [run length, class code (an index into TERRAIN_COVER_CLASSES), ...], row-major north to south. */
  runs: number[];
}

export function decodeCoverGrid(grid: TerrainCoverGrid): Uint8Array {
  const cells = decodeTerrainShareGrid(grid, 'molen/cover-grid@1', 'land-cover', 512);
  for (const code of cells)
    if (code >= TERRAIN_COVER_CLASSES.length) throw new Error('Invalid land-cover class');
  return cells;
}

/** The most cells a tile's outlines are drawn from: more would be finer than it is seen. */
const DRAWN_CELLS = 256;

/** A grid and its cells, for reading. */
export interface TerrainCoverCells {
  grid: TerrainCoverGrid;
  cells: Uint8Array;
}

const halves = new WeakMap<Uint8Array, Uint8Array>();

/** Each two by two cells as one: what most of them are, and between equals the one drawn on top. */
function halved(cells: Uint8Array, resolution: number): Uint8Array {
  const known = halves.get(cells);
  if (known !== undefined) return known;
  const n = resolution / 2;
  const half = new Uint8Array(n * n);
  for (let z = 0; z < n; z++)
    for (let x = 0; x < n; x++) {
      const at = 2 * z * resolution + 2 * x;
      const four = [cells[at], cells[at + 1], cells[at + resolution], cells[at + resolution + 1]];
      let best = 0;
      let most = 0;
      for (const code of four) {
        const count = four.filter((other) => other === code).length;
        if (count > most || (count === most && ORDER.indexOf(code ?? 0) > ORDER.indexOf(best))) {
          best = code ?? 0;
          most = count;
        }
      }
      half[z * n + x] = best;
    }
  halves.set(cells, half);
  return half;
}

/**
 * A grid as coarse as a tile draws it: a document of 512 cells is halved for a tile at its own
 * level, whose outlines would otherwise take four times the work for detail of a pixel or two.
 */
export function terrainCoverCellsFor(
  address: TerrainPyramidTileAddress,
  { grid, cells }: TerrainCoverCells,
): TerrainCoverCells {
  let resolution = grid.resolution;
  let drawn = cells;
  while (resolution / 2 ** (address.level - grid.level) > DRAWN_CELLS && resolution % 2 === 0) {
    drawn = halved(drawn, resolution);
    resolution /= 2;
  }
  return drawn === cells ? { grid, cells } : { grid: { ...grid, resolution }, cells: drawn };
}

/** Cells read beyond a tile's edge, so its outlines meet its neighbours'. */
const MARGIN = 3;
/** Contour nodes a cell on tiles this many cells across or fewer; coarser tiles take one. */
const FINE_CELLS = 64;
/** How far the roughening noise moves the half-way contour. */
const ROUGHNESS = 0.42;
/** Outlines smaller than this many cells are dropped. */
const MIN_CELLS = 2;

/** A lattice value in [0, 1) fixed to the grid's own cells. */
function lattice(x: number, y: number, salt: number): number {
  let h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(salt, 83492791);
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
  return ((h ^ (h >>> 16)) >>> 0) / 4_294_967_296;
}

interface Field {
  /** Nodes across and down. */
  columns: number;
  rows: number;
  /** The mask at each node; inside is above 0.5. */
  values: Float32Array;
}

/**
 * The closed outlines of a field's ground above one half, in node units, ground on the left (the
 * outer rings run one way, holes the other). The field's rim must be below.
 */
function contours({ columns, rows, values }: Field): TerrainSemanticRing[] {
  const at = (x: number, y: number): number => values[y * columns + x] as number;
  // Each crossing lies on one grid edge: horizontal edges first, then vertical ones.
  const horizontal = (x: number, y: number): number => y * columns + x;
  const vertical = (x: number, y: number): number => rows * columns + y * columns + x;
  const point = (edge: number): [number, number] => {
    const upright = edge >= rows * columns;
    const index = upright ? edge - rows * columns : edge;
    const x = index % columns;
    const y = (index - x) / columns;
    const a = at(x, y);
    const b = upright ? at(x, y + 1) : at(x + 1, y);
    const t = Math.max(0.02, Math.min(0.98, (0.5 - a) / (b - a)));
    return upright ? [x, y + t] : [x + t, y];
  };
  const next = new Map<number, number>();
  for (let y = 0; y + 1 < rows; y++)
    for (let x = 0; x + 1 < columns; x++) {
      const code =
        (at(x, y) > 0.5 ? 1 : 0) |
        (at(x + 1, y) > 0.5 ? 2 : 0) |
        (at(x + 1, y + 1) > 0.5 ? 4 : 0) |
        (at(x, y + 1) > 0.5 ? 8 : 0);
      if (code === 0 || code === 15) continue;
      const top = horizontal(x, y),
        bottom = horizontal(x, y + 1),
        left = vertical(x, y),
        right = vertical(x + 1, y);
      switch (code) {
        case 1:
          next.set(top, left);
          break;
        case 2:
          next.set(right, top);
          break;
        case 3:
          next.set(right, left);
          break;
        case 4:
          next.set(bottom, right);
          break;
        case 6:
          next.set(bottom, top);
          break;
        case 7:
          next.set(bottom, left);
          break;
        case 8:
          next.set(left, bottom);
          break;
        case 9:
          next.set(top, bottom);
          break;
        case 11:
          next.set(right, bottom);
          break;
        case 12:
          next.set(left, right);
          break;
        case 13:
          next.set(top, right);
          break;
        case 14:
          next.set(left, top);
          break;
        // Opposite corners inside: two separate corners, as a blurred mask's thin necks are.
        case 5:
          next.set(top, left);
          next.set(bottom, right);
          break;
        default:
          next.set(right, top);
          next.set(left, bottom);
      }
    }
  const rings: TerrainSemanticRing[] = [];
  while (next.size > 0) {
    const first = next.keys().next().value as number;
    const ring: TerrainSemanticRing = [];
    for (let edge: number | undefined = first; edge !== undefined; ) {
      const following = next.get(edge);
      if (following === undefined) break;
      next.delete(edge);
      ring.push(point(edge));
      edge = following;
    }
    if (ring.length >= 3) rings.push(ring);
  }
  return rings;
}

/** Twice the signed area. */
function signedArea(ring: TerrainSemanticRing): number {
  let area = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[j] as [number, number];
    const b = ring[i] as [number, number];
    area += a[0] * b[1] - b[0] * a[1];
  }
  return area;
}

function inside(point: readonly [number, number], ring: TerrainSemanticRing): boolean {
  let within = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i] as [number, number];
    const b = ring[j] as [number, number];
    if (a[1] > point[1] === b[1] > point[1]) continue;
    if (point[0] < ((b[0] - a[0]) * (point[1] - a[1])) / (b[1] - a[1]) + a[0]) within = !within;
  }
  return within;
}

/** `ring` without the points lying within `tolerance` of the line between those it keeps. */
function thinned(ring: TerrainSemanticRing, tolerance: number): TerrainSemanticRing {
  const kept: TerrainSemanticRing = [ring[0] as [number, number]];
  for (let i = 1; i < ring.length; i++) {
    const from = kept[kept.length - 1] as [number, number];
    const here = ring[i] as [number, number];
    const to = ring[(i + 1) % ring.length] as [number, number];
    const dx = to[0] - from[0];
    const dy = to[1] - from[1];
    const length = Math.hypot(dx, dy);
    const off =
      length > 0
        ? Math.abs((here[0] - from[0]) * dy - (here[1] - from[1]) * dx) / length
        : Number.POSITIVE_INFINITY;
    // A long run is cut now and then, so a gentle curve is not flattened point by point.
    if (off > tolerance || length > 6) kept.push(here);
  }
  return kept.length >= 3 ? kept : ring;
}

/** The part of a grid round one tile, and the nodes its outlines are drawn on. */
export interface TerrainCoverWindow {
  /** Cells across the document. */
  resolution: number;
  /** The tile's corner and side, in cells. */
  cx: number;
  cz: number;
  across: number;
  /** The cells read: the tile's and a margin, inside the document. */
  x0: number;
  z0: number;
  x1: number;
  z1: number;
}

/** The part of `grid` over a tile at its level or finer; undefined where it is not the ancestor. */
export function terrainCoverWindow(
  address: TerrainPyramidTileAddress,
  grid: TerrainCoverGrid,
): TerrainCoverWindow | undefined {
  const factor = 2 ** (address.level - grid.level);
  if (
    factor < 1 ||
    Math.floor(address.x / factor) !== grid.x ||
    Math.floor(address.z / factor) !== grid.z
  )
    return undefined;
  const n = grid.resolution;
  const across = n / factor;
  const [cx, cz] = [(address.x - grid.x * factor) * across, (address.z - grid.z * factor) * across];
  return {
    resolution: n,
    cx,
    cz,
    across,
    x0: Math.max(0, Math.floor(cx) - MARGIN),
    z0: Math.max(0, Math.floor(cz) - MARGIN),
    x1: Math.min(n, Math.ceil(cx + across) + MARGIN),
    z1: Math.min(n, Math.ceil(cz + across) + MARGIN),
  };
}

/**
 * The outline of the cells `holds` answers true for, over a window's tile in its `[u, v]`,
 * reaching `buffer` past it: the half-way contour of the blurred mask, roughened by `salt`'s
 * noise. `holds` is asked for cells past the document's edge too, which repeat the nearest.
 */
export function terrainCoverOutline(
  { cx, cz, across, x0, z0, x1, z1 }: TerrainCoverWindow,
  holds: (x: number, z: number) => boolean,
  salt: number,
  buffer: number = 1 / 64,
): TerrainSemanticPolygon[] {
  // Nodes run over the cells read, ending one cell beyond them, where every mask is empty.
  const step = across <= FINE_CELLS ? 2 : 1;
  const [wide, high] = [x1 - x0, z1 - z0];
  const columns = (wide + 2) * step + 1;
  const rows = (high + 2) * step + 1;
  const box: [number, number, number, number] = [-buffer, -buffer, 1 + buffer, 1 + buffer];
  const place = ([x, y]: readonly [number, number]): [number, number] => [
    (x / step - 1 + x0 - cx) / across,
    (y / step - 1 + z0 - cz) / across,
  ];
  // Each cell blended with its eight neighbours.
  const mask = new Uint8Array((wide + 6) * (high + 6));
  for (let z = -3; z < high + 3; z++)
    for (let x = -3; x < wide + 3; x++)
      if (holds(x0 + x, z0 + z)) mask[(z + 3) * (wide + 6) + x + 3] = 1;
  const blurred = new Float32Array((wide + 4) * (high + 4));
  for (let z = 0; z < high + 4; z++)
    for (let x = 0; x < wide + 4; x++) {
      let sum = 0;
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++)
          if (mask[(z + 1 + j) * (wide + 6) + x + 1 + i] === 1)
            sum += (2 - Math.abs(i)) * (2 - Math.abs(j));
      blurred[z * (wide + 4) + x] = sum / 16;
    }
  const values = new Float32Array(columns * rows);
  for (let row = 1; row + 1 < rows; row++)
    for (let column = 1; column + 1 < columns; column++) {
      // A node in cell units; a cell's value stands at its middle.
      const gx = column / step - 1 - 0.5;
      const gz = row / step - 1 - 0.5;
      const [ix, iz] = [Math.floor(gx), Math.floor(gz)];
      const [tx, tz] = [gx - ix, gz - iz];
      const base = (iz + 2) * (wide + 4) + ix + 2;
      const value =
        ((blurred[base] as number) * (1 - tx) + (blurred[base + 1] as number) * tx) * (1 - tz) +
        ((blurred[base + wide + 4] as number) * (1 - tx) +
          (blurred[base + wide + 5] as number) * tx) *
          tz;
      const rough =
        value > 0 && value < 1
          ? (lattice(2 * x0 + Math.round(2 * gx), 2 * z0 + Math.round(2 * gz), salt) - 0.5) *
            ROUGHNESS
          : 0;
      values[row * columns + column] = value + rough;
    }
  const rings = contours({ columns, rows, values })
    .map((ring) => ({ ring: thinned(ring, 0.05 * step), area: signedArea(ring) / 2 }))
    .filter(({ area }) => Math.abs(area) >= MIN_CELLS * step * step);
  // The outlines' direction tells ground from hole: the widest outline is never a hole.
  rings.sort((a, b) => Math.abs(b.area) - Math.abs(a.area));
  const turn = Math.sign(rings[0]?.area ?? 1);
  const outers = rings
    .filter(({ area }) => Math.sign(area) === turn)
    .map(({ ring }) => ({ ring, holes: [] as TerrainSemanticRing[] }));
  for (const { ring, area } of rings) {
    if (Math.sign(area) === turn) continue;
    // The smallest outline round it: outers run from the widest.
    for (let i = outers.length - 1; i >= 0; i--) {
      const outer = outers[i] as (typeof outers)[number];
      if (!inside(ring[0] as [number, number], outer.ring)) continue;
      outer.holes.push(ring);
      break;
    }
  }
  const polygons: TerrainSemanticPolygon[] = [];
  for (const { ring, holes } of outers) {
    const outer = clipTerrainSemanticRing(ring.map(place), box);
    if (outer.length < 3 || Math.abs(signedArea(outer)) < 1e-7) continue;
    const cut = holes
      .map((hole) => clipTerrainSemanticRing(hole.map(place), box))
      .filter((hole) => hole.length >= 3 && Math.abs(signedArea(hole)) >= 1e-7);
    polygons.push(cut.length > 0 ? { outer, holes: cut } : { outer });
  }
  return polygons;
}

/** A cell's code; a document's own edge is no edge of its woods: cells past it repeat the nearest. */
export function terrainCoverCode(
  cells: Uint8Array,
  resolution: number,
  x: number,
  z: number,
): number {
  const [i, j] = [Math.min(resolution - 1, x), Math.min(resolution - 1, z)];
  return cells[Math.max(0, j) * resolution + Math.max(0, i)] ?? 0;
}

/**
 * The land cover a grid names over a tile at the grid's level or finer, in the tile's `[u, v]`,
 * lowest first; empty where the grid is not the tile's ancestor or names nothing there. `wholeCells`
 * is `decodeCoverGrid(whole)`, for a caller that keeps it; outlines reach `buffer` past the tile.
 */
export function terrainCoverFeatures(
  address: TerrainPyramidTileAddress,
  whole: TerrainCoverGrid,
  wholeCells: Uint8Array = decodeCoverGrid(whole),
  buffer: number = 1 / 64,
): TerrainLandcoverFeature[] {
  const { grid, cells } = terrainCoverCellsFor(address, { grid: whole, cells: wholeCells });
  const window = terrainCoverWindow(address, grid);
  if (window === undefined) return [];
  const { resolution: n, x0, z0, x1, z1 } = window;
  const present = new Set<number>();
  for (let z = z0; z < z1; z++) for (let x = x0; x < x1; x++) present.add(cells[z * n + x] ?? 0);
  const features: TerrainLandcoverFeature[] = [];
  for (const [rank, own] of ORDER.entries()) {
    if (!present.has(own)) continue;
    // The mask of this class and those above it.
    const held = new Set(ORDER.slice(rank));
    const polygons = terrainCoverOutline(
      window,
      (x, z) => held.has(terrainCoverCode(cells, n, x, z)),
      own,
      buffer,
    );
    if (polygons.length === 0) continue;
    const kind = TERRAIN_COVER_CLASSES[own] as string;
    features.push({ id: `${COVER_ID}${kind}`, class: kind, evidence: 'classified', polygons });
  }
  return features;
}
