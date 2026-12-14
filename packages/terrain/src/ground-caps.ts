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

/**
 * The reference ground held down to caps on a lattice, each position read at its nearest lattice
 * point. Positions are first taken into the lattice's frame: `origin + (x - from) * scale` on
 * each axis. Only the part of the lattice that caps anything is held; the ground elsewhere stands.
 */
export interface TerrainGroundCaps {
  /** The lattice's frame: x' = origin[0] + (x - from[0]) * scale, and z' likewise. */
  origin: readonly [number, number];
  from: readonly [number, number];
  scale: number;
  /** The lattice's first point, in its frame, and the distance between its points. */
  x0: number;
  z0: number;
  step: number;
  /** The part of the lattice held: from column `c0` and row `r0`, `cols` by `rows` points. */
  c0: number;
  r0: number;
  cols: number;
  rows: number;
  /** The cap at each point held, row after row: Infinity where nothing caps it. */
  caps: Float32Array;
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
  const {
    origin: [ox, oz],
    from: [fx, fz],
    scale,
    x0,
    z0,
    step,
    c0,
    r0,
    cols,
    rows,
    caps: values,
  } = caps;
  const correct = (x: number, z: number, elevation: number): number => {
    const c = Math.round((ox + (x - fx) * scale - x0) / step) - c0;
    const r = Math.round((oz + (z - fz) * scale - z0) / step) - r0;
    if (c < 0 || r < 0 || c >= cols || r >= rows) return elevation;
    return Math.min(elevation, values[r * cols + c] as number);
  };
  return Object.assign(correct, { caps });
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
