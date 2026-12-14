/**
 * A correction of road grading's reference ground that is data rather than a function, so that it
 * crosses to the elevation worker with a grading request.
 *
 * Water staging holds the ground beside a filled lake down to the lake's bank (water-stages.ts),
 * and road grading reads its ground through that correction. A host's correction is a function,
 * which the worker cannot be handed, so a tile it reaches is graded on the main thread. Over
 * Amsterdam's ponds and canals that was every tile of the city, about 120 ms of each second of a
 * flight. The staging's correction is a lattice of caps, though, and each thread reads it with the
 * same code (`terrainGroundCapsCorrection`), so a tile graded in the worker over these caps comes
 * out as it would have here.
 */

/** Caps over part of a lattice: `cols` x `rows` of its points from column `i0`, row `j0`. */
export interface TerrainGroundCapWindow {
  i0: number;
  j0: number;
  cols: number;
  rows: number;
  /** The cap at each point, row after row: Infinity where nothing caps it. */
  caps: Float32Array;
}

/**
 * The reference ground held down to caps on a lattice, each position read at its nearest lattice
 * point. Positions are first taken into the lattice's frame: `origin + (x - from) * scale` on
 * each axis, where the lattice's point (i, j) stands at (i * step, j * step). The caps are kept in
 * square blocks of the lattice, and only the parts of them that cap anything are held: the ground
 * elsewhere stands, as it does beyond the points the caps answer for.
 */
export interface TerrainGroundCaps {
  /** The lattice's frame: x' = origin[0] + (x - from[0]) * scale, and z' likewise. */
  origin: readonly [number, number];
  from: readonly [number, number];
  scale: number;
  /** The distance between the lattice's points, in its frame. */
  step: number;
  /** The points the caps answer for: the lattice's columns `i0`..`i1` and rows `j0`..`j1`. */
  i0: number;
  j0: number;
  i1: number;
  j1: number;
  /** Points along a side of the blocks the caps are kept in: each of `windows` lies within one. */
  block: number;
  /** The capped part of each block held, at most one a block. */
  windows: readonly TerrainGroundCapWindow[];
}

/**
 * A correction of the reference ground: the elevation at a world position, given the uncorrected
 * one. `caps` is the same correction as data, where it is one (`terrainGroundCapsCorrection`).
 */
export type TerrainGroundCorrection = ((x: number, z: number, elevation: number) => number) & {
  readonly caps?: TerrainGroundCaps;
};

/** The correction `caps` describes, carrying them as its `caps`. */
export function terrainGroundCapsCorrection(caps: TerrainGroundCaps): TerrainGroundCorrection {
  const { i0, j0, i1, j1, block, windows } = caps;
  // The windows by block, over the blocks the points answered for lie in.
  const bi0 = Math.floor(i0 / block),
    bj0 = Math.floor(j0 / block);
  const across = Math.floor(i1 / block) - bi0 + 1,
    down = Math.floor(j1 / block) - bj0 + 1;
  const grid: (TerrainGroundCapWindow | undefined)[] = new Array(Math.max(0, across * down));
  for (const window of windows) {
    const bi = Math.floor(window.i0 / block) - bi0,
      bj = Math.floor(window.j0 / block) - bj0;
    if (bi >= 0 && bj >= 0 && bi < across && bj < down) grid[bj * across + bi] = window;
  }
  const correct = terrainGroundCapsReader(
    caps,
    (bi, bj) => grid[(bj - bj0) * across + bi - bi0] ?? undefined,
  );
  return Object.assign(correct, { caps });
}

/**
 * The correction over caps a block at a time, each block's window found by `windowAt` (its
 * column and row of blocks; undefined where nothing in it is capped) when a point in it is first
 * read: `terrainGroundCapsCorrection` reads the windows it holds, a host may work them out as they
 * are wanted. The same reading either way. `caps.windows` is not read.
 * @internal
 */
export function terrainGroundCapsReader(
  caps: Omit<TerrainGroundCaps, 'windows'>,
  windowAt: (bi: number, bj: number) => TerrainGroundCapWindow | null | undefined,
): (x: number, z: number, elevation: number) => number {
  const {
    origin: [ox, oz],
    from: [fx, fz],
    scale,
    step,
    i0,
    j0,
    i1,
    j1,
    block,
  } = caps;
  return (x, z, elevation) => {
    const i = Math.round((ox + (x - fx) * scale) / step),
      j = Math.round((oz + (z - fz) * scale) / step);
    if (i < i0 || j < j0 || i > i1 || j > j1) return elevation;
    const window = windowAt(Math.floor(i / block), Math.floor(j / block));
    if (!window) return elevation;
    const c = i - window.i0,
      r = j - window.j0;
    if (c < 0 || r < 0 || c >= window.cols || r >= window.rows) return elevation;
    return Math.min(elevation, window.caps[r * window.cols + c] as number);
  };
}

/** `ground` held down to `caps` where a request carries them, else `ground` itself. */
export function cappedReferenceGround(
  ground: (x: number, z: number) => number,
  caps: TerrainGroundCaps | undefined,
): (x: number, z: number) => number {
  if (!caps) return ground;
  const correct = terrainGroundCapsCorrection(caps);
  return (x, z) => correct(x, z, ground(x, z));
}
