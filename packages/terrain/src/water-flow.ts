/**
 * The surface of flowing water, falling along its course.
 *
 * A river was drawn flat in each tile, at the lower quartile of the elevation inside its piece
 * there. Where the reach falls, that is above its lower end: the Bow at Banff stood on walls of
 * earth up to 15 m over its own banks for 1.5 km, and stepped 22 m to the tile below it. Here its
 * level is read all along it instead, once for a whole feature tile, so every finer tile cropped
 * from that one draws the same slope:
 *
 * - **Its own level** at each node of a grid over the tile (`NODES` a side) is read from the water
 *   within a node and a half: a fall line fitted through those heights, and along it their lower
 *   quartile (a lower share for a channel a cell or two wide, whose samples are mostly bank), as a
 *   flat piece was read. It stands at most `ABOVE_BANK` over the lower quartile of its banks, on
 *   the same line. Between nodes it is interpolated.
 * - **Where it meets other water** it is at that water's surface, and eases from there to its own
 *   level over a run in proportion to the difference, so a river comes into a lake or the sea
 *   without a step. It comes down to a lake or the sea however far, and up to other water only
 *   where that stands little higher: a reservoir above the river it feeds is held by a dam.
 * - **At the sea's level** it is the sea, as `terrainWaterSurfaceHeight` has it, unless the land
 *   around lies below the sea as well: a polder's ditches and a delta behind its dikes keep their
 *   own level. Drawn at the sea's, Alexandria's canals stood 8 m over the fields of the delta.
 *
 * Heights here are the drawn surface's without the renderer's water offset, so the sea's is
 * `TERRAIN_SEA_MARGIN` over its datum.
 *
 * Related files: water-stages.ts (finds the water, reads the ground, keeps the results),
 * water-shore.ts (lays the surface), semantic-client.ts (`terrainWaterSurfaceHeight`).
 *
 * Gotchas:
 * - A tile's water is read alone. Two feature tiles may read a river a little apart where they
 *   meet, a few decimeters where a flat piece in each stood meters apart.
 * - Elevation inside a river is noisy (bridges, trees over a creek): its surface may rise a little
 *   downstream. It is a level fit for drawing, not hydrology.
 */

/** The sea's surface above its datum, clearing coastal elevation noise, meters. */
export const TERRAIN_SEA_MARGIN = 1.5;
/** Water whose level reaches within this of sea level (meters) is at the sea's. */
export const TERRAIN_SEA_BAND = 2;

/** Land this far (meters) below the sea's level is a basin the sea is kept out of. */
export const TERRAIN_BASIN_DEPTH = 0.5;

/** Nodes along a side of the feature tile, less one: some 300 m apart at the finest (level 13). */
const NODES = 16;
/** How far around a node the water is read, in nodes. */
const REACH = 1.5;
/** How far across the water the fall line is damped, in nodes: it runs along a river, not over it. */
const DAMPING = 0.35;
/** The steepest a surface falls, meters a meter: a cascade. */
const STEEPEST = 0.3;
/** Of the heights in the water, the share its surface stands above: wide water, then narrow. */
const LOW_WIDE = 0.25;
const LOW_NARROW = 0.12;
/** Heights within this of one another (meters, all but the odd ones) are one level. */
const LEVEL_RANGE = 0.5;
/** The most a surface stands above the lower quartile of its banks, meters (a low levee). */
export const TERRAIN_WATER_ABOVE_BANK = 1;
/** Of basins below the sea: the most a surface stands below its banks (their bed may be sounded). */
const BELOW_BANK = 3;
/** A surface eases to its own level from the water it meets over this many meters a meter. */
const EASE_RUN = 40;
/** The longest such a run, in nodes. */
const LONGEST_RUN = 2;
/** The most a river rises to meet other water (meters): more than that is held by a dam. */
const MOST_RISE = 2;
/** The most it comes down to meet another river (meters): more than that is a weir or a fall. */
const MOST_FALL = 10;
/** Surfaces this close (meters) are at one level. */
const SAME_LEVEL = 0.01;
/** Fewer samples than this near a node say nothing about it. */
const MIN_SAMPLES = 6;
/** The most samples read of one water, and of its banks. */
const MOST_SAMPLES = 1500;

/** The grid over a feature tile: `cols` x `rows` points, `step` apart from (`x0`, `z0`). */
export interface TerrainWaterFlowGrid {
  x0: number;
  z0: number;
  step: number;
  cols: number;
  rows: number;
}

/** Water whose surface is known, that flowing water may meet. */
export interface TerrainWaterFlowOther {
  /** Its surface, without the renderer's water offset. */
  surface: number;
  /**
   * A stretch of the same mapped water, whose level a host sets: the river comes to it however far
   * up or down.
   */
  same?: boolean;
  /** The sea, or water open to it: what flows into it stands no lower. */
  open?: boolean;
}

export interface TerrainWaterFlowInput {
  grid: TerrainWaterFlowGrid;
  /** The flowing water at each point: 1 + its index in `waters`, 0 for none. */
  flowing: Uint16Array;
  /** The other water at each point: 1 + its index in `others`, 0 for none. */
  beside: Uint16Array;
  /** Undefined where its surface is not known: a river keeps its own level beside it. */
  others: readonly (TerrainWaterFlowOther | undefined)[];
  /**
   * Each flowing water: points to read it at where the grid holds too little of it (x, z, x, z),
   * and about how wide it is.
   */
  waters: readonly { outline: Float64Array; width: number }[];
  /** The elevation's own cell, for how narrow is narrow. */
  cell: number;
  ground: (x: number, z: number) => number;
  seaLevel?: number;
}

/** The surface of one flowing water, over the feature tile it was read in. */
export interface TerrainWaterFlow {
  /** The surface at a point, without the renderer's water offset. */
  at(x: number, z: number): number;
}

const smooth = (t: number): number => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/** The value below which `q` of the weight of `values` lies. */
function weightedQuantile(
  values: readonly number[],
  weights: readonly number[],
  q: number,
): number {
  const order = values
    .map((_, i) => i)
    .sort((a, b) => (values[a] as number) - (values[b] as number));
  let total = 0;
  for (const weight of weights) total += weight;
  let sum = 0;
  for (const i of order) {
    sum += weights[i] as number;
    if (sum >= total * q) return values[i] as number;
  }
  return values[order[order.length - 1] as number] as number;
}

/** Every n-th of a list, so that at most `most` are left. */
function thinned(list: readonly number[], most: number): readonly number[] {
  const every = Math.ceil(list.length / most);
  return every <= 1 ? list : list.filter((_, i) => i % every === 0);
}

/** Heights at places (x, z, height), found by the square of the node grid they lie in. */
class Samples {
  readonly list: number[] = [];
  private readonly squares: (number[] | undefined)[] = new Array(NODES * NODES);

  constructor(
    private readonly x0: number,
    private readonly z0: number,
    private readonly spacing: number,
  ) {}

  private square(value: number, from: number): number {
    return Math.max(0, Math.min(NODES - 1, Math.floor((value - from) / this.spacing)));
  }

  add(x: number, z: number, height: number): void {
    const key = this.square(z, this.z0) * NODES + this.square(x, this.x0);
    let square = this.squares[key];
    if (square === undefined) {
      square = [];
      this.squares[key] = square;
    }
    square.push(this.list.length);
    this.list.push(x, z, height);
  }

  /** The samples within `reach` of a place: their offsets and heights, and their weights. */
  near(x: number, z: number, reach: number): { at: number[]; weights: number[] } {
    const at: number[] = [];
    const weights: number[] = [];
    for (let r = this.square(z - reach, this.z0); r <= this.square(z + reach, this.z0); r++)
      for (let c = this.square(x - reach, this.x0); c <= this.square(x + reach, this.x0); c++)
        for (const k of this.squares[r * NODES + c] ?? []) {
          const dx = (this.list[k] as number) - x,
            dz = (this.list[k + 1] as number) - z;
          const w = 1 - (dx * dx + dz * dz) / (reach * reach);
          if (w <= 0) continue;
          at.push(dx, dz, this.list[k + 2] as number);
          weights.push(w * w);
        }
    return { at, weights };
  }
}

/**
 * The surfaces of a feature tile's flowing waters, in the order of `waters`. Pauses between them,
 * and between rows of nodes, for whoever shares its thread.
 */
export function* terrainWaterFlows(
  input: TerrainWaterFlowInput,
): Generator<void, TerrainWaterFlow[]> {
  const { grid, flowing, beside, others, waters, ground, seaLevel } = input;
  const { x0, z0, step, cols, rows } = grid;
  const px = (i: number): number => x0 + (i % cols) * step;
  const pz = (i: number): number => z0 + Math.floor(i / cols) * step;
  const spacing = ((Math.max(cols, rows) - 1) * step) / NODES;
  const reach = spacing * REACH;
  const read = (cells: readonly number[]): Samples => {
    const samples = new Samples(x0, z0, spacing);
    for (const i of thinned(cells, MOST_SAMPLES)) samples.add(px(i), pz(i), ground(px(i), pz(i)));
    return samples;
  };

  // The grid's own rim is left out, so every point of a water has all its neighbors.
  const points: number[][] = waters.map(() => []);
  for (let r = 1; r < rows - 1; r++)
    for (let i = r * cols + 1; i < (r + 1) * cols - 1; i++) {
      const owner = flowing[i] as number;
      if (owner !== 0) (points[owner - 1] as number[]).push(i);
    }
  const rim = (i: number): boolean =>
    i < cols || i >= flowing.length - cols || i % cols === 0 || i % cols === cols - 1;
  /** The four points beside one, then the four at its corners. */
  const beyond = [-1, 1, -cols, cols, -cols - 1, -cols + 1, cols - 1, cols + 1];
  /** Whether a water runs into the sea here, or into water open to it. */
  const opens = others.some((other) => other?.open === true);
  const reachesSea = (own: readonly number[]): boolean => {
    if (!opens) return false;
    const sea = (j: number): boolean => others[(beside[j] as number) - 1]?.open === true;
    return own.some((i) => sea(i) || sea(i - 1) || sea(i + 1) || sea(i - cols) || sea(i + cols));
  };
  /** Dry ground all over the tile, for whether the land around low water is a basin. */
  let land: Samples | undefined;
  const dryLand = (): Samples => {
    if (land !== undefined) return land;
    land = new Samples(x0, z0, spacing);
    const every = Math.max(1, Math.round(spacing / step / 4));
    for (let r = 0; r < rows; r += every)
      for (let c = 0; c < cols; c += every) {
        const i = r * cols + c;
        if (flowing[i] === 0 && beside[i] === 0) land.add(px(i), pz(i), ground(px(i), pz(i)));
      }
    return land;
  };
  yield;

  // What the waters are walked with, one at a time: marks good for the walk that made them.
  const marks = new Uint32Array(flowing.length);
  let walk = 0;
  const surfaceAt = new Float64Array(flowing.length);
  /** The dry points `out` steps from a water's own: its banks. */
  const banksOf = (own: readonly number[], out: number): number[] => {
    walk++;
    for (const i of own) marks[i] = walk;
    let front = own;
    for (let ring = 0; ring < out; ring++) {
      const next: number[] = [];
      for (const i of front) {
        if (rim(i)) continue;
        for (let k = 0; k < 4; k++) {
          const j = i + (beyond[k] as number);
          if (marks[j] === walk) continue;
          marks[j] = walk;
          next.push(j);
        }
      }
      front = next;
    }
    return front.filter((i) => flowing[i] === 0 && beside[i] === 0);
  };

  const flows = new Array<TerrainWaterFlow>(waters.length);
  // The widest first: a tributary meets its river at the river's surface.
  const order = waters
    .map((_, i) => i)
    .sort((a, b) => (points[b] as number[]).length - (points[a] as number[]).length || a - b);
  for (const owner of order) {
    const { outline, width } = waters[owner] as TerrainWaterFlowInput['waters'][number];
    const own = points[owner] as number[];
    const samples = read(own);
    if (own.length < MIN_SAMPLES)
      for (let k = 0; k + 1 < outline.length; k += 2) {
        const [x, z] = [outline[k] as number, outline[k + 1] as number];
        samples.add(x, z, ground(x, z));
      }
    const banks = read(banksOf(own, Math.max(1, Math.round((2 * input.cell) / step))));
    yield;
    const field = yield* ownLevel(samples, banks, dryLand, {
      x0,
      z0,
      spacing,
      reach,
      low: width < 2 * input.cell ? LOW_NARROW : LOW_WIDE,
      open: reachesSea(own),
      ...(seaLevel === undefined ? {} : { seaLevel }),
    });

    // Where it meets water already settled, each other water by itself.
    const meetings = new Map<number, number[]>();
    walk++;
    const meet = (j: number): void => {
      const other = beside[j] as number,
        river = flowing[j] as number;
      if (marks[j] === walk || (other === 0 && (river === 0 || river === owner + 1))) return;
      marks[j] = walk;
      const surface = other !== 0 ? others[other - 1]?.surface : flows[river - 1]?.at(px(j), pz(j));
      if (surface === undefined) return;
      surfaceAt[j] = surface;
      const key = other !== 0 ? other : -river;
      const cells = meetings.get(key);
      if (cells === undefined) meetings.set(key, [j]);
      else cells.push(j);
    };
    for (const i of own) {
      meet(i);
      for (let k = 0; k < 4; k++) meet(i + (beyond[k] as number));
    }
    yield;
    // Drawn to each meeting's surface by a weight that falls from all of it there to none at the
    // end of its run, so between two waters it goes from one to the other.
    const pulls = new Map<number, { weight: number; toward: number }>();
    for (const [key, cells] of meetings) {
      const rises = cells.map((i) => (surfaceAt[i] as number) - field(px(i), pz(i)));
      if (rises.every((rise) => Math.abs(rise) < SAME_LEVEL)) continue;
      const rise = rises.slice().sort((a, b) => a - b)[rises.length >> 1] as number;
      if (key < 0 || others[key - 1]?.same !== true) {
        if (rise > MOST_RISE) continue;
        if (key < 0 && rise < -MOST_FALL) continue;
      }
      const longest = (LONGEST_RUN * spacing) / step;
      const run = Math.max(4, Math.min(longest, (Math.abs(rise) * EASE_RUN) / step));
      walk++;
      for (const i of cells) marks[i] = walk;
      let front = cells;
      // Rings by four neighbors and by eight in turn: near enough to round.
      for (let ring = 0; front.length > 0 && ring <= run; ring++) {
        const share = smooth((ring - 1) / run);
        const weight = (1 - share) / Math.max(share, 1e-6);
        const next: number[] = [];
        for (const i of front) {
          const surface = surfaceAt[i] as number;
          const known = pulls.get(i);
          if (known === undefined) pulls.set(i, { weight, toward: weight * surface });
          else {
            known.weight += weight;
            known.toward += weight * surface;
          }
          if (rim(i)) continue;
          for (let k = 0; k < (ring % 2 === 1 ? 8 : 4); k++) {
            const j = i + (beyond[k] as number);
            // Water it lies over is a meeting of its own.
            if (marks[j] === walk || flowing[j] !== owner + 1 || beside[j] !== 0) continue;
            marks[j] = walk;
            surfaceAt[j] = surface;
            next.push(j);
          }
        }
        front = next;
      }
      yield;
    }
    if (pulls.size === 0) {
      flows[owner] = { at: field };
      continue;
    }
    // Its difference from its own level at each point, a little past its banks too: a corner of
    // its outline lies between points of which some are dry.
    const eased = new Map<number, number>();
    for (const [i, { weight, toward }] of pulls) {
      const level = field(px(i), pz(i));
      eased.set(i, (toward - weight * level) / (weight + 1));
    }
    for (let ring = 0; ring < 2; ring++) {
      const past = new Map<number, { sum: number; count: number }>();
      for (const [i, difference] of eased) {
        if (rim(i)) continue;
        for (const offset of beyond) {
          const j = i + offset;
          if (flowing[j] === owner + 1 || eased.has(j)) continue;
          const known = past.get(j);
          if (known === undefined) past.set(j, { sum: difference, count: 1 });
          else {
            known.sum += difference;
            known.count++;
          }
        }
      }
      for (const [j, { sum, count }] of past) eased.set(j, sum / count);
    }
    flows[owner] = { at: easedLevel(field, eased, grid) };
    yield;
  }
  return flows;
}

/** A level and the differences from it kept at points of the grid (none elsewhere). */
function easedLevel(
  field: (x: number, z: number) => number,
  eased: ReadonlyMap<number, number>,
  { x0, z0, step, cols, rows }: TerrainWaterFlowGrid,
): TerrainWaterFlow['at'] {
  // As two sorted arrays: a tile's flows are kept as long as its water is.
  const cells = Int32Array.from([...eased.keys()].sort((a, b) => a - b));
  const differences = Float32Array.from(cells, (i) => eased.get(i) as number);
  const differenceAt = (c: number, r: number): number => {
    if (c < 0 || r < 0 || c >= cols || r >= rows) return 0;
    const wanted = r * cols + c;
    let low = 0,
      high = cells.length - 1;
    while (low <= high) {
      const middle = (low + high) >> 1;
      const cell = cells[middle] as number;
      if (cell === wanted) return differences[middle] as number;
      if (cell < wanted) low = middle + 1;
      else high = middle - 1;
    }
    return 0;
  };
  return (x, z) => {
    const u = Math.max(0, Math.min(cols - 1, (x - x0) / step)),
      v = Math.max(0, Math.min(rows - 1, (z - z0) / step));
    const c = Math.floor(u),
      r = Math.floor(v);
    const fu = u - c,
      fv = v - r;
    return (
      field(x, z) +
      (differenceAt(c, r) * (1 - fu) + differenceAt(c + 1, r) * fu) * (1 - fv) +
      (differenceAt(c, r + 1) * (1 - fu) + differenceAt(c + 1, r + 1) * fu) * fv
    );
  };
}

interface LevelRules {
  x0: number;
  z0: number;
  spacing: number;
  reach: number;
  /** The share of its heights the surface stands above. */
  low: number;
  /** Whether it runs into the sea, so that low land around it does not make it a basin's. */
  open: boolean;
  seaLevel?: number;
}

/** A water's own level all over the tile, from the heights in it and on its banks. */
function* ownLevel(
  samples: Samples,
  banks: Samples,
  land: () => Samples,
  rules: LevelRules,
): Generator<void, TerrainWaterFlow['at']> {
  const { x0, z0, spacing, reach } = rules;
  const { list } = samples;
  let minX = Infinity,
    minZ = Infinity,
    maxX = -Infinity,
    maxZ = -Infinity;
  const heights: number[] = [];
  for (let k = 0; k < list.length; k += 3) {
    minX = Math.min(minX, list[k] as number);
    maxX = Math.max(maxX, list[k] as number);
    minZ = Math.min(minZ, list[k + 1] as number);
    maxZ = Math.max(maxZ, list[k + 1] as number);
    heights.push(list[k + 2] as number);
  }
  if (heights.length === 0) {
    const level = rules.seaLevel === undefined ? 0 : rules.seaLevel + TERRAIN_SEA_MARGIN;
    return () => level;
  }
  heights.sort((a, b) => a - b);
  const share = (q: number): number => heights[Math.floor((heights.length - 1) * q)] as number;
  // One level all through (a canal's reach, a tidal river): read once, from all of it.
  const middle = [(minX + maxX) / 2, (minZ + maxZ) / 2] as const;
  const all = Math.hypot(maxX - minX, maxZ - minZ) + spacing;
  const whole = (): number =>
    levelAt(...middle, all, Infinity, 1, samples, banks, land, rules) ?? share(rules.low);
  if (share(0.95) - share(0.05) <= LEVEL_RANGE || heights.length < MIN_SAMPLES) {
    const level = whole();
    return () => level;
  }
  const c0 = Math.max(0, Math.floor((minX - x0) / spacing));
  const r0 = Math.max(0, Math.floor((minZ - z0) / spacing));
  const across = Math.min(NODES, Math.ceil((maxX - x0) / spacing)) - c0 + 1;
  const down = Math.min(NODES, Math.ceil((maxZ - z0) / spacing)) - r0 + 1;
  const nodes = new Float64Array(Math.max(1, across * down)).fill(Number.NaN);
  for (let r = 0; r < down; r++) {
    for (let c = 0; c < across; c++) {
      const level = levelAt(
        x0 + (c0 + c) * spacing,
        z0 + (r0 + r) * spacing,
        reach,
        DAMPING * spacing,
        MIN_SAMPLES,
        samples,
        banks,
        land,
        rules,
      );
      if (level !== undefined) nodes[r * across + c] = level;
    }
    yield;
  }
  spreadNodes(nodes, across, down);
  if (Number.isNaN(nodes[0] as number)) {
    const level = whole();
    return () => level;
  }
  return (x, z) => {
    const u = Math.max(0, Math.min(across - 1, (x - x0) / spacing - c0));
    const v = Math.max(0, Math.min(down - 1, (z - z0) / spacing - r0));
    const c = Math.floor(u),
      r = Math.floor(v);
    const c1 = Math.min(across - 1, c + 1),
      r1 = Math.min(down - 1, r + 1);
    const fu = u - c,
      fv = v - r;
    const node = (row: number, column: number): number => nodes[row * across + column] as number;
    return (
      (node(r, c) * (1 - fu) + node(r, c1) * fu) * (1 - fv) +
      (node(r1, c) * (1 - fu) + node(r1, c1) * fu) * fv
    );
  };
}

/** The surface at a place from the samples within `reach` of it; undefined with fewer than `least`. */
function levelAt(
  x: number,
  z: number,
  reach: number,
  damping: number,
  least: number,
  samples: Samples,
  banks: Samples,
  land: () => Samples,
  { low, open, seaLevel }: LevelRules,
): number | undefined {
  const { at, weights } = samples.near(x, z, reach);
  const n = weights.length;
  if (n < least) return undefined;
  // The fall line: a plane by least squares, damped so that the few cells across a river, where
  // the heights are its banks' as much as its own, do not tip it sideways.
  let gx = 0,
    gz = 0;
  if (damping !== Infinity) {
    let sum = 0,
      mx = 0,
      mz = 0,
      mh = 0;
    for (let k = 0; k < n; k++) {
      const w = weights[k] as number;
      sum += w;
      mx += w * (at[k * 3] as number);
      mz += w * (at[k * 3 + 1] as number);
      mh += w * (at[k * 3 + 2] as number);
    }
    mx /= sum;
    mz /= sum;
    mh /= sum;
    let xx = damping * damping,
      zz = damping * damping,
      xz = 0,
      xh = 0,
      zh = 0;
    for (let k = 0; k < n; k++) {
      const w = (weights[k] as number) / sum;
      const dx = (at[k * 3] as number) - mx,
        dz = (at[k * 3 + 1] as number) - mz,
        dh = (at[k * 3 + 2] as number) - mh;
      xx += w * dx * dx;
      zz += w * dz * dz;
      xz += w * dx * dz;
      xh += w * dx * dh;
      zh += w * dz * dh;
    }
    const determinant = xx * zz - xz * xz;
    gx = (xh * zz - zh * xz) / determinant;
    gz = (zh * xx - xh * xz) / determinant;
    const steep = Math.hypot(gx, gz);
    if (steep > STEEPEST) {
      gx *= STEEPEST / steep;
      gz *= STEEPEST / steep;
    }
  }
  const onLine = (places: readonly number[], count: number): number[] => {
    const heights: number[] = [];
    for (let k = 0; k < count; k++)
      heights.push(
        (places[k * 3 + 2] as number) -
          gx * (places[k * 3] as number) -
          gz * (places[k * 3 + 1] as number),
      );
    return heights;
  };
  let level = weightedQuantile(onLine(at, n), weights, low);
  const shore = banks.near(x, z, reach);
  const bank =
    shore.weights.length >= MIN_SAMPLES
      ? weightedQuantile(onLine(shore.at, shore.weights.length), shore.weights, 0.25)
      : undefined;
  if (bank !== undefined) level = Math.min(level, bank + TERRAIN_WATER_ABOVE_BANK);
  if (seaLevel === undefined || level >= seaLevel + TERRAIN_SEA_BAND) return level;
  // The sea's, unless the land around is a basin: a sounded bed under a tidal river reads as low.
  // Water that runs into the sea is in no basin, though land made since the survey (Dubai's shore)
  // reads as sea bed.
  if (open) return seaLevel + TERRAIN_SEA_MARGIN;
  const dry = land().near(x, z, reach);
  const basin =
    dry.weights.length >= MIN_SAMPLES &&
    weightedQuantile(
      dry.weights.map((_, k) => dry.at[k * 3 + 2] as number),
      dry.weights,
      0.5,
    ) <
      seaLevel - TERRAIN_BASIN_DEPTH;
  if (!basin) return seaLevel + TERRAIN_SEA_MARGIN;
  return bank === undefined ? level : Math.max(level, bank - BELOW_BANK);
}

/** Nodes with nothing near them take the mean of those beside them, outward from the ones read. */
function spreadNodes(nodes: Float64Array, across: number, down: number): void {
  for (let pass = 0; pass < across + down; pass++) {
    const filled: [number, number][] = [];
    for (let r = 0; r < down; r++)
      for (let c = 0; c < across; c++) {
        if (!Number.isNaN(nodes[r * across + c] as number)) continue;
        let sum = 0,
          count = 0;
        for (let dr = -1; dr <= 1; dr++)
          for (let dc = -1; dc <= 1; dc++) {
            if (r + dr < 0 || c + dc < 0 || r + dr >= down || c + dc >= across) continue;
            const value = nodes[(r + dr) * across + c + dc] as number;
            if (Number.isNaN(value)) continue;
            sum += value;
            count++;
          }
        if (count > 0) filled.push([r * across + c, sum / count]);
      }
    if (filled.length === 0) return;
    for (const [i, value] of filled) nodes[i] = value;
  }
}
