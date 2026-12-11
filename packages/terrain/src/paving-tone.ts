/**
 * Paving tone: how much lighter or darker one stretch of road or one parking lot is than its
 * style's color.
 *
 * Real paving is never one tone. A street is resurfaced a stretch at a time, so from the air it
 * runs from near-black fresh asphalt (albedo about 0.05) through weathered grey (about 0.12) to
 * pale patched or concrete stretches (about 0.3), and every lot was laid and sealed at its own
 * time. Aerial photographs of Tokyo and Seattle spread their roads over L* 25–70 and 0–80, where
 * one flat road color drew a single peak at L* 40–50: right on average, missing both ends.
 *
 * The tone is a factor in linear light, `2^(stops × s)` with `s` uniform in [-1, 1]: symmetric in
 * stops, so a surface's median (and geometric mean) stays its style color while its spread
 * widens. It is world-anchored: a road takes its tone from the cell of a turned lattice
 * (`TERRAIN_PAVING_STRETCH` meters, turned `TERRAIN_PAVING_TURN` radians so street grids running
 * north–south or east–west still cross its lines) that its centre line passes through. A street
 * changes tone where it crosses into the next cell, every 60–110 m along a straight street, and
 * the same street in the neighboring tile, or at a coarser level, takes the same tones. Parking
 * lots take one tone each, from their centroid.
 *
 * Everything is computed while a tile's surfaces are built (the vertex color and a marking's
 * `beneath`), so the pavement material, either backend, pays nothing per frame.
 *
 * Related: `surface-client.ts` (roads, markings, turning circles and lots call it),
 * `linear-features.ts` (`appendTerrainLineBand`'s `tone` option, `terrainPaintBeneath`),
 * `surface-styles.ts` (`TerrainSurfaceStyle.pavingTone`), and the ground material's paved tone
 * for paved land cover (`ground-material.ts`, `PAVED_TONE`).
 */

/** Spread of the modern style's paving tone, in stops either way of its color. */
export const TERRAIN_PAVING_TONE = 1;
/** Side of the lattice cells roads take their tone from, meters. */
export const TERRAIN_PAVING_STRETCH = 80;
/** The lattice's turn, radians (about 23°), off the north–south and east–west street grids. */
export const TERRAIN_PAVING_TURN = 0.4;
/**
 * A road stretch toned at least this much darker than its road (a factor) is fresh asphalt and
 * drawn one wear grade better kept (fewer cracks and patches, no potholes on a fair road).
 */
export const TERRAIN_PAVING_FRESH = 0.7;

const COS = Math.cos(TERRAIN_PAVING_TURN);
const SIN = Math.sin(TERRAIN_PAVING_TURN);

/** A stable value in [0, 1) for two integers and a salt. */
function cellHash(i: number, j: number, salt: number): number {
  let h =
    Math.imul(i | 0, 0x27d4eb2d) ^ Math.imul(j | 0, 0x165667b1) ^ Math.imul(salt | 0, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** The factor for a value `u` in [0, 1): `2^(stops × (2u − 1))`. */
export function terrainPavingFactor(u: number, stops: number): number {
  return 2 ** (stops * (2 * u - 1));
}

/**
 * Tone of the road stretch whose centre line passes world X/Z `x`, `z`: a linear-light factor
 * over the road's color, between `2^-stops` and `2^stops`. `salt` gives another surface its own
 * tones on the same lattice.
 */
export function terrainPavingTone(x: number, z: number, stops: number, salt = 0): number {
  if (!(stops > 0) || !Number.isFinite(x) || !Number.isFinite(z)) return 1;
  const u = Math.floor((x * COS + z * SIN) / TERRAIN_PAVING_STRETCH);
  const v = Math.floor((z * COS - x * SIN) / TERRAIN_PAVING_STRETCH);
  return terrainPavingFactor(cellHash(u, v, salt), stops);
}

/**
 * Tone of a paved area (a parking lot) whose centroid lies at world X/Z `x`, `z`: one factor for
 * the whole lot, from the lattice cell its centroid lies in, with tones of its own (not the
 * street's beside it). A lot a tile edge cuts is two polygons, one per tile, and their centroids
 * can fall in different cells: such a lot may change tone at the tile edge.
 */
export function terrainPavingAreaTone(x: number, z: number, stops: number): number {
  return terrainPavingTone(x, z, stops, 1);
}
