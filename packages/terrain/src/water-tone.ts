/**
 * Water's color as it was seen: the `water` part of a package's ground tone grid
 * (ground-tone-grid.ts), read for the water near a point.
 *
 * A regional catalog holds one color for a habitat's lakes and sea, one for its rivers, and a few
 * named waters. Reservoirs and bays differ more than that: read from Sentinel-2, the lake behind
 * Tehri Dam is emerald (a* -19) in a habitat whose lakes are read as indigo. Water is one material,
 * so the visible water takes one color, the camera's; this is that color where a package ships the
 * evidence, and the Earth view asks it before the region (molen-earth's regional-water.ts).
 *
 * `createTerrainWaterTone(source).at(longitude, latitude)` answers at once from the documents it
 * holds and fetches those it lacks, so the first answers at a new place are `undefined` for a
 * moment. The answer is the average of the water cells within `reach`, the nearest most, so it
 * moves smoothly with the camera. Too little water seen within reach is `undefined` too, and the
 * region's color stands: one pond a kilometre off says nothing of the river beside the camera
 * (Haddon Hall's took the blue of a quarry's). A camera high up looks at water farther off, so the
 * reach grows with its height: circling Tehri Dam at 1,650 m, the camera left the lake in full view
 * 5 km behind the dam, and the emerald turned indigo and back once a turn.
 *
 * `terrainWaterTone` turns reflectance into the material's color. Seen from above, molen's water
 * draws a tint with `drawn` times its linear red, green and blue, and stands a little lighter and
 * more colorful than reflectance, as painted ground does; the constants were measured with the
 * regional catalog's waters (content/ecology/source/water-colors.mjs, which uses the same ones).
 *
 * Related: built-up-client.ts (the shared document cache), semantic-client.ts (the material),
 * docs-src/guide/terrain.md ("Ground tone evidence").
 */
import { createTerrainShareGridDocuments } from './built-up-client';
import { decodeTerrainShareGrid, terrainBuiltUpCovers } from './built-up-grid';
import {
  decodeGroundToneGrid,
  linearRgb,
  type TerrainGroundToneGrid,
  type TerrainGroundToneSource,
} from './ground-tone-grid';

/** From water's reflectance to the water material's color. */
export const TERRAIN_WATER_TONE = {
  lift: 2,
  gain: 1.1,
  chroma: 1.2,
  /** Chroma a vivid water is held toward: seen from the side, more of it is sky. */
  vivid: 24,
  drawn: [1.15, 0.97, 0.78],
} as const;

/** The water material's color, `#rrggbb`, for water of CIELAB reflectance `l`, `a`, `b`. */
export function terrainWaterTone(l: number, a: number, b: number): string {
  const { lift, gain, chroma, vivid, drawn } = TERRAIN_WATER_TONE;
  const color = chroma / Math.sqrt(1 + (a * a + b * b) / vivid ** 2);
  return `#${linearRgb(Math.min(100, l * gain + lift), a * color, b * color)
    .map((value, channel) => {
      const linear = Math.min(1, value / (drawn[channel] as number));
      const encoded = linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055;
      return Math.round(255 * encoded)
        .toString(16)
        .padStart(2, '0');
    })
    .join('')}`;
}

/** A document's water: cells across, and `[L*, a*, b*]` a cell, L* 0 where none was seen. */
export interface TerrainWaterToneCells {
  resolution: number;
  lab: Float32Array;
}

const decoded = new WeakMap<TerrainGroundToneGrid, TerrainWaterToneCells>();

export function decodeGroundToneWater(
  grid: TerrainGroundToneGrid,
): TerrainWaterToneCells | undefined {
  const { water } = grid;
  if (water === undefined) return undefined;
  const known = decoded.get(grid);
  if (known !== undefined) return known;
  const lists = [water.runs, water.a, water.b].map((runs) =>
    decodeTerrainShareGrid(
      { ...grid, resolution: water.resolution, runs },
      'molen/ground-tone-grid@1',
      'water tone',
      64,
    ),
  ) as [Uint8Array, Uint8Array, Uint8Array];
  const lab = new Float32Array(water.resolution ** 2 * 3);
  for (let i = 0; i < water.resolution ** 2; i++)
    lab.set(
      [lists[0][i] as number, (lists[1][i] as number) - 50, (lists[2][i] as number) - 50],
      i * 3,
    );
  const cells = { resolution: water.resolution, lab };
  decoded.set(grid, cells);
  return cells;
}

export interface TerrainWaterTone {
  /**
   * The material color of the water seen near a point; undefined where none was, or not yet.
   * `height` is the camera's over the low ground around, where water lies, meters (default 0).
   */
  at(longitude: number, latitude: number, height?: number): string | undefined;
}

export interface TerrainWaterToneOptions {
  fetch?: typeof fetch;
  onError?: (error: Error) => void;
  /**
   * Meters within which water counts (default 5,000). From high up it is `HEIGHT_REACH` times the
   * camera's height, where that is more, and at most `MOST_REACH` times this.
   */
  reach?: number;
}

/** Square meters of water beside the camera, or their worth farther off, that settle its color. */
const LEAST_SEEN = 1_500_000;
/** How far off, in heights of the camera, lies the water it mostly looks at. */
const HEIGHT_REACH = 6;
const MOST_REACH = 3;
const EARTH_CIRCUMFERENCE = 40_075_016.686;
const NO_CELLS = new Uint8Array(0);

export function createTerrainWaterTone(
  source: TerrainGroundToneSource,
  baseUrl?: string | URL,
  options: TerrainWaterToneOptions = {},
): TerrainWaterTone {
  const nearest = options.reach ?? 5000;
  const documents = createTerrainShareGridDocuments(
    {
      label: 'ground tone',
      decode: (grid) => {
        decodeGroundToneGrid(grid as unknown as TerrainGroundToneGrid);
        decodeGroundToneWater(grid as unknown as TerrainGroundToneGrid);
        return NO_CELLS;
      },
    },
    source,
    baseUrl,
    options,
  );
  /** What has arrived, by document; asked for again through `documents`, which retries failures. */
  const arrived = new Map<string, TerrainGroundToneGrid | undefined>();
  const n = 2 ** source.level;
  return {
    at(longitude, latitude, height = 0) {
      const reach = Math.min(nearest * MOST_REACH, Math.max(nearest, height * HEIGHT_REACH));
      const sin = Math.sin((Math.min(85, Math.max(-85, latitude)) * Math.PI) / 180);
      const x = ((longitude + 180) / 360) * n;
      const z = (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * n;
      const meters = (EARTH_CIRCUMFERENCE / n) * Math.sqrt(1 - sin * sin);
      const span = reach / meters;
      let weight = 0;
      const sum = [0, 0, 0];
      for (let tileZ = Math.floor(z - span); tileZ <= Math.floor(z + span); tileZ++)
        for (let column = Math.floor(x - span); column <= Math.floor(x + span); column++) {
          if (tileZ < 0 || tileZ >= n) continue;
          const tileX = ((column % n) + n) % n;
          if (!terrainBuiltUpCovers(source, { level: source.level, x: tileX, z: tileZ })) continue;
          const key = `${tileX}/${tileZ}`;
          void documents(tileX, tileZ).then((loaded) => {
            if (loaded === null) return;
            arrived.set(key, loaded?.grid as unknown as TerrainGroundToneGrid | undefined);
            if (arrived.size > 32) arrived.delete(arrived.keys().next().value as string);
          });
          const grid = arrived.get(key);
          const cells = grid && decodeGroundToneWater(grid);
          if (!cells) continue;
          const size = cells.resolution;
          const area = (meters / size) ** 2;
          for (let i = 0; i < size * size; i++) {
            const light = cells.lab[i * 3] as number;
            if (light === 0) continue;
            const dx = (column + ((i % size) + 0.5) / size - x) * meters;
            const dz = (tileZ + (Math.floor(i / size) + 0.5) / size - z) * meters;
            const near = 1 - (dx * dx + dz * dz) / (reach * reach);
            if (near <= 0) continue;
            // Falls to nothing at the edge of reach, so no cell drops out with a step.
            const share = area * near ** 4;
            weight += share;
            for (let axis = 0; axis < 3; axis++)
              sum[axis] = (sum[axis] as number) + (cells.lab[i * 3 + axis] as number) * share;
          }
        }
      if (weight < LEAST_SEEN) return undefined;
      const [l, a, b] = sum.map((value) => value / weight) as [number, number, number];
      return terrainWaterTone(l, a, b);
    },
  };
}
