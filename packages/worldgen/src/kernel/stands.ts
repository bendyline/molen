/**
 * Stands: a closed wood as patches of crowns, the same crowns at every distance.
 *
 * A rain forest holds some 150 crowns a hectare that meet overhead. Placed one by one like the rest
 * of scatter, a batch's budget kept half of them up close, a twentieth in the next coarser batch and
 * a few hundredths in the one after, each widened to hold the cover: so a wood changed its trees at
 * every handover, and from above it was large round trees standing apart, never a canopy.
 *
 * Here the ground is a lattice of square cells (`ScatterFrame.cell`, anchored like the scatter's own
 * cells), and a cell of closed wood is one of `STAND_TYPES` layouts of crowns, turned by quarters.
 * Four cells make a block and four blocks a square, and those too come in `STAND_TYPES` kinds, whose
 * members are fixed: a coarse batch places one block or square (`span` 2 or 4) for the four or
 * sixteen cells a fine one places there, and it is made of exactly their crowns. A host therefore
 * needs a few shared meshes, simpler with distance, and one instance a patch; what is drawn in a
 * place is one set of crowns however it is drawn.
 *
 * A patch still ends where the wood does. Each crown (or, in a block, each sixteenth of it) has a bit
 * in the patch's mask, cleared where the ground's label, a road, a building, water, a cliff, the tree
 * line or thin observed cover leaves no tree. The decision is the crown's own, by its place in the
 * lattice, so a clearing has the same edge at every tier. A patch lies on the ground by a plane and a
 * curvature fitted to it.
 *
 * Related: `./scatter.ts` (samples a rule's `stand`), `../client/stands.ts` (draws them),
 * `../client/stand-geometry.ts` (the crowns' meshes).
 */

import { dmath } from '@bendyline/molen-kernel/determinism';
import type { ScatterStand } from './scatter-types';
import { fmix32, hashCoord, pickWeighted, unit01 } from './seed';

/** Different layouts of a cell, of a block and of a square: one mesh each, times a level of detail. */
export const STAND_TYPES = 4;
/** The most crowns a cell is across: each has a bit of a patch's mask. */
export const STAND_ACROSS = 5;
/** A block's or a square's mask has a bit for each of this many squares across it. */
export const STAND_REGIONS = 4;
/** Floats a patch in `StandSet.data`; see there. */
export const STAND_STRIDE = 12;

/** One crown of a layout. Lengths are shares of the cell's edge, from the patch's middle. */
export interface StandCrown {
  x: number;
  z: number;
  radius: number;
  /** Its top, as a share of the stand's height. */
  height: number;
  /** Index into `ScatterStand.crowns`. */
  kind: number;
  /** Its own turn about its trunk, radians from x toward z (a patch's quarters turn it back). */
  turn: number;
  /** Lightness, and warmth (toward yellow, or if negative toward blue), about 1 and 0. */
  light: number;
  warm: number;
  /** For the shape of its outline. */
  seed: number;
  /** The bit it has in the mask of a patch of one cell. */
  member: number;
  /** The cell it stands in, from the patch's lowest corner. */
  cellX: number;
  cellZ: number;
}

/** A patch's layout, and how many quarters it is turned (one takes (x, z) to (z, -x)). */
export interface StandPatch {
  type: number;
  turn: number;
}

/** Crowns across a cell `meters` wide. */
export function standAcross(stand: ScatterStand, meters: number): number {
  return Math.min(STAND_ACROSS, Math.max(2, Math.round(meters / stand.spacing)));
}

const LAYOUT_SEED = 0x57a4d;
/** How far a crown may stand from the middle of its share of the cell, as a part of that share. */
const JITTER = 0.78;
/** Of the crowns, those in new leaf or in flower: lighter and yellower than the rest. */
const PALE = 0.04;

/** The crowns of one layout of a cell, `across` a side; a gap is left out. */
function cellCrowns(stand: ScatterStand, across: number, type: number): StandCrown[] {
  const out: StandCrown[] = [];
  const weights = stand.crowns.map((crown) => crown.weight);
  const between = ([low, high]: readonly [number, number], u: number): number =>
    low + (high - low) * u;
  for (let j = 0; j < across; j++)
    for (let i = 0; i < across; i++) {
      const seed = hashCoord(i + type * 16, j, LAYOUT_SEED);
      if (unit01(seed, 0) < (stand.gaps ?? 0)) continue;
      const kind = pickWeighted(unit01(seed, 1), weights);
      const crown = stand.crowns[kind];
      if (crown === undefined) continue;
      const size = unit01(seed, 4);
      const pale = unit01(seed, 9) < PALE;
      out.push({
        x: (i + 0.5 + (unit01(seed, 2) - 0.5) * JITTER) / across - 0.5,
        z: (j + 0.5 + (unit01(seed, 3) - 0.5) * JITTER) / across - 0.5,
        radius: between(crown.width, size) / 2 / (stand.spacing * across),
        // A wide crown is mostly a tall tree's.
        height: between(crown.height, 0.6 * size + 0.4 * unit01(seed, 5)),
        kind,
        turn: unit01(seed, 6) * dmath.TAU,
        light: pale ? 1.26 : 0.78 + 0.44 * unit01(seed, 7),
        warm: pale ? 0.1 : (unit01(seed, 8) - 0.5) * 0.2,
        seed,
        member: j * across + i,
        cellX: 0,
        cellZ: 0,
      });
    }
  return out;
}

/** The turned place of (x, z), `turn` quarters on. */
export function standTurned(x: number, z: number, turn: number): [x: number, z: number] {
  switch (turn & 3) {
    case 1:
      return [z, -x];
    case 2:
      return [-x, -z];
    case 3:
      return [-z, x];
    default:
      return [x, z];
  }
}

/** The member of a block (`span` 2) or square (4) of a type in its corner (u, v), each 0 or 1. */
function childOf(span: number, type: number, u: number, v: number): StandPatch {
  const seed = hashCoord(span * 64 + type * 4 + v * 2 + u, 7, LAYOUT_SEED);
  return { type: Math.floor(unit01(seed, 0) * STAND_TYPES), turn: Math.floor(unit01(seed, 1) * 4) };
}

/** Corner (u, v) of a turned square, as the corner it is of the square unturned. */
function unturnedCorner(u: number, v: number, turn: number): [u: number, v: number] {
  const [x, z] = standTurned(u - 0.5, v - 0.5, 4 - (turn & 3));
  return [x > 0 ? 1 : 0, z > 0 ? 1 : 0];
}

/**
 * The patch at (ix, iz) of the lattice of patches `span` cells wide (1, 2 or 4). The four patches of
 * half its span within it are its members, by the layout of its type.
 */
export function standPatchAt(ix: number, iz: number, span: number, salt: number): StandPatch {
  if (span >= 4) {
    const seed = hashCoord(ix, iz, salt);
    return {
      type: Math.floor(unit01(seed, 0) * STAND_TYPES),
      turn: Math.floor(unit01(seed, 1) * 4),
    };
  }
  const parent = standPatchAt(Math.floor(ix / 2), Math.floor(iz / 2), span * 2, salt);
  const [u, v] = unturnedCorner(ix & 1, iz & 1, parent.turn);
  const child = childOf(span * 2, parent.type, u, v);
  return { type: child.type, turn: (child.turn + parent.turn) & 3 };
}

/** The crowns of a type of patch `span` cells wide, unturned: a block's are those of its cells. */
export function standCrowns(
  stand: ScatterStand,
  across: number,
  type: number,
  span = 1,
): StandCrown[] {
  if (span <= 1) return cellCrowns(stand, across, type);
  const half = span / 2;
  const out: StandCrown[] = [];
  for (let v = 0; v < 2; v++)
    for (let u = 0; u < 2; u++) {
      const child = childOf(span, type, u, v);
      for (const crown of standCrowns(stand, across, child.type, half)) {
        const [x, z] = standTurned(crown.x, crown.z, child.turn);
        const [cx, cz] = standTurned(
          crown.cellX + 0.5 - half / 2,
          crown.cellZ + 0.5 - half / 2,
          child.turn,
        );
        out.push({
          ...crown,
          x: x + (u - 0.5) * half,
          z: z + (v - 0.5) * half,
          turn: crown.turn - (child.turn * dmath.TAU) / 4,
          cellX: Math.floor(cx + half / 2) + u * half,
          cellZ: Math.floor(cz + half / 2) + v * half,
        });
      }
    }
  return out;
}

/** The bit a crown has in the mask of a patch `span` cells wide. */
export function standBit(crown: Pick<StandCrown, 'x' | 'z' | 'member'>, span: number): number {
  if (span <= 1) return crown.member;
  const at = (value: number): number =>
    Math.min(STAND_REGIONS - 1, Math.max(0, Math.floor((value / span + 0.5) * STAND_REGIONS)));
  return at(crown.z) * STAND_REGIONS + at(crown.x);
}

/** A crown's own draws, the same in whatever patch it is met: its cell of the lattice and place. */
export function standCrownHash(cellX: number, cellZ: number, member: number, salt: number): number {
  return fmix32(hashCoord(cellX, cellZ, salt) ^ Math.imul(member + 1, 0x9e3779b1));
}

/** Samples a side of the ground a patch is fitted to. */
const FIT = 5;

/**
 * The plane and curvature nearest the ground under a square of `edge` meters about (x, z), as
 * `[y, along x, along z, xx, zz, xz]`: y + ax + bz + pxx + qzz + rxz at an offset from the middle.
 */
export function standGround(
  sampleHeight: (x: number, z: number) => number,
  x: number,
  z: number,
  edge: number,
): [y: number, a: number, b: number, p: number, q: number, r: number] {
  // On a square grid about the middle the terms are orthogonal once the squares have their mean out.
  let mean = 0,
    a = 0,
    b = 0,
    p = 0,
    q = 0,
    r = 0;
  let m2 = 0;
  for (let i = 0; i < FIT; i++) m2 += (i / (FIT - 1) - 0.5) ** 2 / FIT;
  let s2 = 0,
    s4 = 0,
    s22 = 0;
  for (let j = 0; j < FIT; j++)
    for (let i = 0; i < FIT; i++) {
      const u = i / (FIT - 1) - 0.5,
        v = j / (FIT - 1) - 0.5;
      const h = sampleHeight(x + u * edge, z + v * edge);
      mean += h / (FIT * FIT);
      a += u * h;
      b += v * h;
      p += (u * u - m2) * h;
      q += (v * v - m2) * h;
      r += u * v * h;
      s2 += u * u;
      s4 += (u * u - m2) ** 2;
      s22 += (u * v) ** 2;
    }
  p /= s4;
  q /= s4;
  return [
    mean - (p + q) * m2,
    a / s2 / edge,
    b / s2 / edge,
    p / edge ** 2,
    q / edge ** 2,
    r / s22 / edge ** 2,
  ];
}

/** Patches of one rule over a batch, of one span; what a host draws a closed wood from. */
export interface StandSet {
  setId: string;
  /** The crowns the wood is made of, their models as planted here (a season's variants). */
  stand: ScatterStand;
  /** Height in meters the crowns' heights are shares of, where the ground's own is 1. */
  standHeight: number;
  /** Crowns across a cell. */
  across: number;
  /** Cells across a patch: 1, 2 or 4. */
  span: number;
  /** Edge of a cell, local meters. */
  cell: number;
  count: number;
  /**
   * `STAND_STRIDE` floats a patch: its middle's x and z (local meters); its type plus
   * `STAND_TYPES` times its quarter turns; the ground at the middle, its slope along x and z and its
   * curvature xx, zz and xz (`standGround`); the stand's height, as a share of `standHeight`; its
   * lightness and its warmth, about 1 and 0.
   */
  data: Float32Array;
  /** A bit for each crown (span 1) or sixteenth (see `standBit`) with a tree. */
  masks: Uint32Array;
  /**
   * The ground under each crown, `across * across` a patch by `StandCrown.member`, in sets of
   * span 1: where a host stands whole trees, their feet are on the ground and not on its fit.
   */
  ground?: Float32Array;
}

/**
 * The crowns of each patch that stand at the wood's edge, as `StandSet.masks` has its crowns (or
 * sixteenths): one of the eight places round it has no tree, by the ground's answer and not because
 * the layout leaves a gap there. A host leaves out what it draws between crowns (the shade that hides
 * a sunlit floor) where there is nothing for it to meet: past the last tree of a wood it lay on the
 * verge, the field or the river as a dark slab. A place outside the patches the set spans counts as
 * wood, since the next batch has it.
 */
export function standEdges(set: StandSet): Uint32Array {
  const { data, count, masks, span, across, cell, stand } = set;
  const side = span === 1 ? across : STAND_REGIONS;
  // A place the layout leaves without a crown is wood all the same.
  const gaps = Array.from({ length: STAND_TYPES }, (_, type) => {
    if (span > 1 || !stand.gaps) return 0;
    let held = 0;
    for (const crown of standCrowns(stand, across, type)) held |= 1 << crown.member;
    return ~held;
  });
  // Where each bit of a turned patch lies in the lattice's own rows.
  const turned = Array.from({ length: 4 }, (_, turn) =>
    Array.from({ length: side * side }, (_entry, bit) => {
      const [u, v] = standTurned(
        ((bit % side) + 0.5) / side - 0.5,
        (Math.floor(bit / side) + 0.5) / side - 0.5,
        turn,
      );
      return Math.floor((v + 0.5) * side) * side + Math.floor((u + 0.5) * side);
    }),
  );
  const patch = cell * span;
  const index = (i: number, axis: 0 | 1): number =>
    Math.round(((data[i * STAND_STRIDE + axis] as number) - (data[axis] as number)) / patch);
  const key = (ix: number, iz: number): number => iz * 65536 + ix;
  const wooded = new Map<number, number>();
  const low = [0, 0],
    high = [0, 0];
  const order = (i: number): readonly number[] =>
    turned[Math.floor((data[i * STAND_STRIDE + 2] as number) / STAND_TYPES) & 3] as number[];
  for (let i = 0; i < count; i++) {
    const at = [index(i, 0), index(i, 1)] as const;
    for (const axis of [0, 1] as const) {
      low[axis] = Math.min(low[axis] as number, at[axis]);
      high[axis] = Math.max(high[axis] as number, at[axis]);
    }
    const held =
      (masks[i] as number) | (gaps[(data[i * STAND_STRIDE + 2] as number) % STAND_TYPES] as number);
    let rows = 0;
    order(i).forEach((place, bit) => {
      if ((held & (1 << bit)) !== 0) rows |= 1 << place;
    });
    wooded.set(key(...at), rows);
  }
  const has = (ix: number, iz: number, u: number, v: number): boolean => {
    const px = ix + Math.floor(u / side),
      pz = iz + Math.floor(v / side);
    if (px < (low[0] as number) || px > (high[0] as number)) return true;
    if (pz < (low[1] as number) || pz > (high[1] as number)) return true;
    const place = ((v + side) % side) * side + ((u + side) % side);
    return ((wooded.get(key(px, pz)) ?? 0) & (1 << place)) !== 0;
  };
  const out = new Uint32Array(count);
  for (let i = 0; i < count; i++) {
    const ix = index(i, 0),
      iz = index(i, 1);
    let edge = 0;
    order(i).forEach((place, bit) => {
      if (((masks[i] as number) & (1 << bit)) === 0) return;
      const u = place % side,
        v = Math.floor(place / side);
      for (let k = 0; k < 9; k++)
        if (!has(ix, iz, u + (k % 3) - 1, v + Math.floor(k / 3) - 1)) {
          edge |= 1 << bit;
          break;
        }
    });
    out[i] = edge >>> 0;
  }
  return out;
}
