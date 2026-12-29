/**
 * Ground tone evidence: the color open ground was seen to have, from satellite imagery, for
 * ground a palette can only color by its region and class.
 *
 * A regional palette holds one color for a habitat's grassland, one for its fields and so on, the
 * median of what is seen across it. A habitat is large. Round 47 places measured in December 2026
 * the grass was a median 6 and the fields 8 CIELAB units from it, and a third of them 8 to 14:
 * the valley north of Quito is dry brown in a habitat whose grass is dark green. A host can ship
 * the measured colors beside its terrain package (`TerrainPackageDescriptor.groundTone`): this
 * module gives each semantic tile the part over it as `TerrainSemanticTile.groundTone`, and the
 * land-cover painter (semantic-client.ts) moves open ground toward it, by its class
 * (`terrainGroundToneShare`).
 *
 * The grid has the share grids' shape (built-up-grid.ts): XYZ JSON documents at one level, format
 * `molen/ground-tone-grid@1`, read through the same bounded enricher (ground-tone-client.ts).
 * A cell is a few hundred meters: one tone for the country there, with the fields, bare patches
 * and hedges left to the map and the palette. It holds the CIELAB color of the ground's
 * reflectance in whole units: lightness 1..100, 0 where no open ground was seen (woods, water,
 * roofs), and the two color axes plus 50. A document stores one cell more on every side, so
 * neighboring tiles and documents interpolate to the same color along their shared edge.
 *
 * Reflectance is darker and duller than a palette's colors are: a 10 m pixel holds the shade
 * between the plants, which the renderer draws for itself. `TERRAIN_GROUND_TONE.lift` and
 * `.chroma` take it to a palette's terms, as the regional palettes were made from their readings.
 *
 * A document may also carry `water`: the color open water was seen to have, on coarser cells.
 * water-tone.ts reads it for the water near a point; painted ground never does.
 *
 * Gotchas:
 * - The colors must be of the growing season, the season the World's plants are drawn in, and of
 *   ground alone: a builder leaves out the pixels a classification calls trees, water or built.
 * - A missing document, or a tile coarser than the grid's level, has no tone, and the palette's
 *   color stands.
 *
 * This module is pure (no fetch). Related: ground-tone-client.ts (retrieval), semantic-client.ts
 * (`landcoverPainter`), docs-src/guide/terrain.md ("Ground tone evidence").
 */
import { decodeTerrainShareGrid, type TerrainBuiltUpSource } from './built-up-grid';
import type { TerrainPyramidTileAddress } from './pyramid-types';
import { deriveBuiltUpTerrainSemanticTilePacket } from './semantic-packet';
import {
  markTerrainSemanticTileChecked,
  type TerrainGroundTone,
  type TerrainSemanticTile,
  terrainSemanticTileChecked,
} from './semantic-types';

export type { TerrainGroundTone };

/** Where a package's ground tone grid is and what it is: the built-up source's fields. */
export type TerrainGroundToneSource = TerrainBuiltUpSource;

export interface TerrainGroundToneGrid {
  format: 'molen/ground-tone-grid@1';
  level: number;
  x: number;
  z: number;
  /** Cells across the tile, 1..128. Each list holds (resolution + 2)² cells: one more all round. */
  resolution: number;
  source: string;
  year: number;
  /** [run length, lightness L* 1..100 or 0 for no open ground, ...], row-major from the north-west. */
  runs: number[];
  /** The same of a* (green to red), plus 50. */
  a: number[];
  /** The same of b* (blue to yellow), plus 50. */
  b: number[];
  /**
   * Water's reflectance, read well inside its shores, on its own cells across the tile (1..64, no
   * margin): the same three lists, 0 where no water that wide was seen.
   */
  water?: { resolution: number; runs: number[]; a: number[]; b: number[] };
}

/**
 * From reflectance to a palette color: `lift` L* lighter, `chroma` times as colorful, and less what
 * the World's own sun adds, `sunlight` b* and `red` a* for white and its lightness's share of that
 * for darker ground (a* only where it is warm already).
 */
export const TERRAIN_GROUND_TONE = { lift: 9, chroma: 1.2, sunlight: 12, red: 4 } as const;

/** A document's cells: linear RGB as a palette would hold it, three a cell, −1 where none was seen. */
export interface TerrainGroundToneCells {
  /** Cells across the document, its margin included. */
  width: number;
  colors: Float32Array;
}

/** Linear RGB of a CIELAB color, clamped to what sRGB holds. */
export const linearRgb = (l: number, a: number, b: number): [number, number, number] => {
  const y = (l + 16) / 116;
  const inverse = (t: number): number => (t > 6 / 29 ? t * t * t : ((t - 4 / 29) * 3 * 36) / 841);
  const [X, Y, Z] = [0.95047 * inverse(y + a / 500), inverse(y), 1.08883 * inverse(y - b / 200)];
  return [
    Math.min(1, Math.max(0, 3.2404542 * X - 1.5371385 * Y - 0.4985314 * Z)),
    Math.min(1, Math.max(0, -0.969266 * X + 1.8760108 * Y + 0.041556 * Z)),
    Math.min(1, Math.max(0, 0.0556434 * X - 0.2040259 * Y + 1.0572252 * Z)),
  ];
};

const decoded = new WeakMap<TerrainGroundToneGrid, TerrainGroundToneCells>();

export function decodeGroundToneGrid(grid: TerrainGroundToneGrid): TerrainGroundToneCells {
  const known = decoded.get(grid);
  if (known !== undefined) return known;
  if (!Number.isInteger(grid.resolution) || grid.resolution < 1 || grid.resolution > 128)
    throw new Error('Invalid ground tone grid');
  const width = grid.resolution + 2;
  // The share grid's own checks: whole numbers 0..100 in runs that fill the grid.
  const [lightness, green, blue] = [grid.runs, grid.a, grid.b].map((runs) =>
    decodeTerrainShareGrid(
      { ...grid, resolution: width, runs },
      'molen/ground-tone-grid@1',
      'ground tone',
    ),
  ) as [Uint8Array, Uint8Array, Uint8Array];
  const colors = new Float32Array(width * width * 3).fill(-1);
  for (let i = 0; i < lightness.length; i++) {
    const l = lightness[i] as number;
    if (l === 0) continue;
    const { lift, chroma, sunlight, red } = TERRAIN_GROUND_TONE;
    const unlit = (value: number, white: number): number => {
      const added = (white * (l + lift)) / 100;
      return value - added * Math.min(1, Math.max(0, value) / (2 * added));
    };
    colors.set(
      linearRgb(
        Math.min(100, l + lift),
        unlit(((green[i] as number) - 50) * chroma, red),
        unlit(((blue[i] as number) - 50) * chroma, sunlight),
      ),
      i * 3,
    );
  }
  const cells = { width, colors };
  decoded.set(grid, cells);
  return cells;
}

/**
 * The tone over a tile at the grid's level or finer, with the ring of cells round it that
 * interpolation reads; undefined where the grid is not the tile's ancestor or saw no open ground.
 */
export function terrainGroundTone(
  address: TerrainPyramidTileAddress,
  grid: TerrainGroundToneGrid,
): TerrainGroundTone | undefined {
  const factor = 2 ** (address.level - grid.level);
  if (
    factor < 1 ||
    Math.floor(address.x / factor) !== grid.x ||
    Math.floor(address.z / factor) !== grid.z
  )
    return undefined;
  const { width, colors } = decodeGroundToneGrid(grid);
  const n = grid.resolution;
  const [dx, dz] = [address.x - grid.x * factor, address.z - grid.z * factor];
  // In the document's cells, whose first is one before the tile's edge: half a cell each way.
  const from = (d: number): number => Math.max(0, Math.floor((d * n) / factor + 0.5));
  const to = (d: number): number => Math.min(width, Math.ceil(((d + 1) * n) / factor + 0.5) + 1);
  const [x0, z0, x1, z1] = [from(dx), from(dz), to(dx), to(dz)];
  const values: number[] = [];
  let seen = false;
  for (let z = z0; z < z1; z++)
    for (let x = x0; x < x1; x++)
      for (let channel = 0; channel < 3; channel++) {
        const value = colors[(z * width + x) * 3 + channel] as number;
        if (value >= 0) seen = true;
        // Four digits are finer than an eighth-bit channel and keep a posted tile small.
        values.push(Math.round(value * 1e4) / 1e4);
      }
  if (!seen) return undefined;
  const at = (cell: number, d: number): number => ((cell - 1) / n) * factor - d;
  return {
    source: grid.source,
    year: grid.year,
    columns: x1 - x0,
    rows: z1 - z0,
    box: [at(x0, dx), at(z0, dz), at(x1, dx), at(z1, dz)],
    colors: values,
  };
}

/** A copy of `tile` carrying `tone`, keeping its packet (see built-up-grid.ts). */
export function withTerrainGroundTone(
  tile: TerrainSemanticTile,
  tone: TerrainGroundTone,
): TerrainSemanticTile {
  const result: TerrainSemanticTile = { ...tile, groundTone: tone };
  if (terrainSemanticTileChecked(tile)) markTerrainSemanticTileChecked(result);
  deriveBuiltUpTerrainSemanticTilePacket(tile, result);
  return result;
}

/**
 * The tone at a tile-unit point, blended between the centers of the four cells around it that saw
 * open ground: linear RGB into `out`, and how much of the blend was seen (0 for none, `out` left
 * alone), so a tone fades out toward woods and water in place of ending at a cell's edge.
 */
export function sampleTerrainGroundTone(
  tone: TerrainGroundTone,
  u: number,
  v: number,
  out: [number, number, number],
): number {
  const { columns, rows, colors, box } = tone;
  const x = Math.min(columns - 1, Math.max(0, ((u - box[0]) / (box[2] - box[0])) * columns - 0.5));
  const y = Math.min(rows - 1, Math.max(0, ((v - box[1]) / (box[3] - box[1])) * rows - 0.5));
  const [column, row] = [Math.floor(x), Math.floor(y)];
  let weight = 0;
  let [r, g, b] = [0, 0, 0];
  for (let j = 0; j < 2; j++)
    for (let i = 0; i < 2; i++) {
      const share = Math.abs(1 - i - (x - column)) * Math.abs(1 - j - (y - row));
      if (share <= 0) continue;
      const at = (Math.min(rows - 1, row + j) * columns + Math.min(columns - 1, column + i)) * 3;
      if ((colors[at] as number) < 0) continue;
      r += (colors[at] as number) * share;
      g += (colors[at + 1] as number) * share;
      b += (colors[at + 2] as number) * share;
      weight += share;
    }
  if (weight <= 0) return 0;
  out[0] = r / weight;
  out[1] = g / weight;
  out[2] = b / weight;
  return weight;
}

/**
 * How far each class of ground moves to the measured tone. Grass and fields are what the tone was
 * read from. Scrub and bare ground keep part of what tells them from the grass around them. Mown
 * and watered ground follows less: a park is greener than its country, and a dry one's is paler.
 */
const SHARES: Readonly<Record<string, number>> = {
  open_ground: 0.85,
  grassland: 0.85,
  // Mown grass has seasons of its own (a palette's straw months).
  grass: 0.4,
  meadow: 0.85,
  savanna: 0.85,
  farmland: 0.85,
  pasture: 0.85,
  heath: 0.6,
  scrub: 0.6,
  barren: 0.6,
  // A marsh's reeds are as green as the country round it, over ground a little darker.
  wetland: 0.6,
  residential: 0.45,
  park: 0.4,
  garden: 0.4,
  cemetery: 0.4,
  golf_course: 0.2,
};

/**
 * The share of a measured tone that a field takes from its crop's own color. A crop's color is one
 * for the world, and the tone is what the fields of that country look like together: half of each
 * keeps one field apart from the next, and the plain round Zaragoza browner than the Weald.
 */
export const TERRAIN_FIELD_TONE_SHARE = 0.5;

/**
 * The share, 0..1, of a measured tone that ground takes, by its appearance
 * (`landcoverAppearance`) and the class it is mapped as, where that says more: a golf course
 * appears as grass. 0 for what is not open ground.
 */
export function terrainGroundToneShare(appearance: string, mapped: string = appearance): number {
  const label = Object.hasOwn(SHARES, mapped) ? mapped : appearance;
  return Object.hasOwn(SHARES, label) ? (SHARES[label] as number) : 0;
}
