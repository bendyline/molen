/**
 * The crowns of a stand as meshes: a layout's crowns (`../kernel/stands.ts`) as domes that pass into
 * one another, at the levels of detail a wood is drawn at from a couple of hundred meters out.
 *
 * Every crown is a closed solid of its own: a dome over the crown's outline, a skirt of lower leaves
 * reaching out under its neighbors', and under that a cone closing on the trunk. Near enough to see
 * it, the dome is made of boughs (`boughs`), lobes of the crown and of its outline. Neighbors overlap,
 * so the taller one covers the shorter one's edge, as crowns do, and between them is another's skirt
 * in deep shade, not the ground. A crown whose neighbor is missing (a gap, the edge of the wood, a
 * river) is still whole, and the cones under a wood's edge close over one another into its wall.
 *
 * A conifer's crown (`StandCrownLook.form`) is a spire in place of a dome: as deep as the tree's crown
 * is long, its outline the points of its branches, sprays of needles lying along them near by. Its
 * neighbors meet it only low down, so a wood of them is points with shade between.
 *
 * Near enough for leaves, a crown is its own plant's simplest level with them (`StandCrownLook.plant`),
 * twigs in winter, the same as the plants `./stands.ts` stands round the camera. The wet tropics'
 * umbrella trees are not: from above they are a few fans of leaves, so there a crown is its boughs with
 * leaf cards over them (`drawTree`).
 *
 * Levels differ in how finely the same crowns are drawn, never in which crowns there are, until the
 * last two, where a crown is a pixel or two: there the largest crowns each stand for those around
 * them, where they stood and a mean of their color. Fewer sides cut an outline's corners and fewer
 * rings its valleys, so a coarser level would be a lighter wood; each level is therefore weighed as it
 * looks from the air (`weigh`) and toned to the finest, and a change of level changes neither the trees
 * nor the wood's lightness.
 *
 * The vertices carry the scatter material's attributes (`setScatterCanopy`, `SCATTER_MASS_UV`) and one
 * of their own, `standFoot`: where the crown stands in the patch and its bit of the patch's mask, from
 * which the stand's shader sets each crown on the ground upright and leaves out those that are not
 * there (`./stands.ts`).
 *
 * Lengths are meters for a patch whose cells are `spacing * across` wide and whose stand is
 * `standHeight` tall; the instance scales both.
 *
 * Related: `./stands.ts` (draws them), `./plant-geometry.ts` (the trees they stand for near the
 * camera, whose color and crown they take).
 */
import * as THREE from 'three';
import type { ScatterStand } from '../kernel/scatter-types';
import { unit01 } from '../kernel/seed';
import { STAND_TYPES, type StandCrown, standBit, standCrowns } from '../kernel/stands';
import {
  SCATTER_CANOPY_ATTRIBUTE,
  SCATTER_FINE_CARD_UVS,
  SCATTER_MASS_UV,
  SCATTER_SOLID_UV,
} from './scatter-material';

/** Per vertex: the crown's place in the patch (x and z, meters from its middle), and its bit. */
export const STAND_FOOT_ATTRIBUTE: 'standFoot' = 'standFoot';

/** What a crown takes from the tree under it. */
export interface StandCrownLook {
  /** Leaves' color, linear. */
  color: THREE.Color;
  /** Share of the tree's height below its crown. */
  crownBase: number;
  /** Bark's color, linear, and the trunk's radius as a share of the tree's height. */
  bark: THREE.Color;
  stem: number;
  /**
   * What its crown is from afar: boughs under a dome, or a conifer's spire of branches. The meshes
   * draw no tree with `fronds` near by.
   */
  form: 'dome' | 'spire' | 'fronds';
  /**
   * The plant's own simplest level with leaves (or twigs), to draw its tree as near by. Absent for a
   * crown whose plant is a poor one from above, which is boughs with leaves lying over them.
   */
  plant?: THREE.BufferGeometry;
  /**
   * The plant's far level where it has no leaves: a trunk and a few branches. Twigs hide nothing, and
   * a dome in their place was a mound, so its trees stand on until they are too small to be seen.
   */
  branches?: THREE.BufferGeometry;
}

/** How finely a level draws a crown, and how many crowns it draws. */
interface StandLevel {
  /**
   * Rings of a dome from its middle to its edge, and corners of each, for a crown `ORDINARY` meters
   * in radius; a wider one has more of both (`finer`). Its skirt is one ring more.
   */
  rings: number;
  sides: number;
  /**
   * Crowns nearer than this to a larger one, as a share of the cell's edge, are drawn as part of it;
   * 0 where every crown is drawn.
   */
  merge: number;
  /**
   * Sides of the trunk a crown stands on, its shade closing in a cone round it. 0, too far off to
   * look in under a wood's edge: its skirt hangs to near the ground and it has none.
   */
  trunk: number;
  /** Whether a dome is made of boughs (`boughs`) or is a smooth one. */
  lobes: boolean;
  /** The leaf cards over it, if it has them (`drawTree`). */
  leaves?: LeafCards;
  /** Whether a tree without leaves is still its trunk and branches here (`StandCrownLook.branches`). */
  branches?: boolean;
  /**
   * What its tone is raised by past what `weigh` finds, 1 if absent: simpler domes come out darker in
   * a drawn scene than they are weighed. From pictures of a wood with all its crowns just inside each
   * switch and just past it (Manaus, sun 38 degrees up).
   */
  seen?: number;
  /**
   * What the dome of a leafy crown whose tree is its own plant (`StandCrownLook.plant`) is toned by besides.
   * Such a wood is darker near by than a rainforest's closed roof, for its trees are fans of leaves
   * that shade one another and the ground between; from far off both are the ground's color. So its
   * domes start dark and lighten over several switches, none of which shows (the Berkshires and the
   * Spessart, sun 52 degrees up).
   */
  own?: number;
  /** The same for a spire, alone: it loses its points and hollows (the Black Forest, Issaquah). */
  spire?: number;
}

/** A level's leaf cards. */
interface LeafCards {
  /** Half a card's edge, meters. */
  size: number;
  /** How many times over the cards would cover their crown, laid flat on it. */
  cover: number;
}

/** Finest first. */
const LEVELS: readonly StandLevel[] = [
  { rings: 2, sides: 9, merge: 0, trunk: 5, lobes: true, leaves: { size: 1.05, cover: 1.6 } },
  { rings: 2, sides: 9, merge: 0, trunk: 3, lobes: true, leaves: { size: 1.35, cover: 1.1 } },
  { rings: 2, sides: 8, merge: 0, trunk: 3, lobes: true, branches: true, own: 0.71 },
  { rings: 1, sides: 6, merge: 0, trunk: 0, lobes: true, branches: true, own: 0.74 },
  { rings: 1, sides: 5, merge: 0, trunk: 0, lobes: false, seen: 1.27, own: 0.79 },
  { rings: 0, sides: 5, merge: 0, trunk: 0, lobes: false, seen: 1.5, own: 0.86 },
  { rings: 0, sides: 4, merge: 0.3, trunk: 0, lobes: false, seen: 1.54, own: 0.94 },
  { rings: 0, sides: 4, merge: 2, trunk: 0, lobes: false, seen: 1.54 },
];
export const STAND_LEVELS: number = LEVELS.length;
/** The first of them that is domes alone; before it are the trees with leaves. */
const FINEST_DOME = 2;
/** Levels near enough for a crown's outline to show its leaves (`./stand-material.ts`), or that have them. */
export const STAND_RAGGED_LEVELS = 2;

/** A dome's depth against its radius, at most: crowns that meet are flatter than they are wide. */
const DOME = 0.62;
/** The share of a crown's own height that its dome takes; the rest hangs under its widest. */
const DOME_SHARE = 0.62;
/** How far under a dome's edge its skirt ends, as a share of the crown's radius. */
const SKIRT_DROP = 0.75;
/** Where a skirt with no cone under it ends, as a share of its crown's height: the wood's wall. */
const SKIRT_HANG = 0.2;
/** An ordinary crown's radius, meters. */
const ORDINARY = 4.2;
/** Where the shade under a crown ends, as a share of its height: lower trees fill a closed wood. */
const SHADE_FOOT = 0.3;
/** How far a skirt reaches past its crown's edge, meters: about into the next crown. */
const SKIRT = 1.7;
/** A spire's depth, as a share of the length of its tree's crown; the rest is its skirt's. */
const SPIRE = 0.8;
/** How far a spire's outline comes in between two branches, as a share of its radius. */
const SPIRE_WAIST = 0.66;
/** What the slope of a spire is taken as for its light: branches face the sky more than it does. */
const SPIRE_LEAN = 0.3;
/** A bough's radius, meters: in the narrowest crown, and what each meter of the crown's adds. */
const LOBE = 1.05;
const LOBE_PER_METER = 0.24;
/** How far a bough's radius lies from the next one's, either way. */
const LOBE_SPREAD = 0.28;
/** How many times over a crown's boughs would cover it, were they apart. */
const LOBE_COVER = 1.5;
/** How far a bough stands proud of the crown it is part of, as a share of its own radius. */
const LOBE_RISE = 0.62;
/**
 * Relative height in the wood (the `canopy` attribute, over 1) of a dome's edge, of a skirt's (and of
 * one that hangs to near the ground) and of a foot: how much of the sun and sky the wood round it leaves each (`scatterStandShade`).
 */
const EDGE_HEIGHT = 0.74;
const SPIRE_EDGE_HEIGHT = 0.52;
const SKIRT_HEIGHT = 0.5;
const HANG_HEIGHT = 0.25;
const FOOT_HEIGHT = 0.1;
/** Their tones to the crown's: leaves in among other crowns' boughs, seen down the gaps between. */
const SKIRT_TONE = 0.75;
const HANG_TONE = 0.45;
const FOOT_TONE = 0.45;
/** A crown's tone against its leaves' color, so a wood of domes is as light as its trees near by. */
const CROWN_GAIN = 0.72;
/**
 * What a crown's own plant is toned by where a stand draws it, as an instance near the camera and in
 * the first meshes alike: half of what it lacks of the domes' lightness, which take the rest
 * (`StandLevel.own`).
 */
export const STAND_PLANT_GAIN = 1.2;

const WHITE = new THREE.Color(1, 1, 1);

/** One dome: a crown, or the several crowns it stands for. */
interface Dome {
  x: number;
  z: number;
  radius: number;
  /** Its top, and how far its edge lies under that, meters. */
  top: number;
  depth: number;
  turn: number;
  seed: number;
  bit: number;
  color: THREE.Color;
  /** What its own tones do to its plant's colors. */
  tint: THREE.Color;
  look: StandCrownLook;
}

/** Crown `light` and `warm` over leaves' color. */
export function standTone(
  color: THREE.Color,
  light: number,
  warm: number,
  into: THREE.Color = new THREE.Color(),
): THREE.Color {
  return into.setRGB(color.r * light * (1 + warm), color.g * light, color.b * light * (1 - warm));
}

function crownDomes(
  crowns: readonly StandCrown[],
  looks: readonly StandCrownLook[],
  nominal: number,
  standHeight: number,
  span: number,
): Dome[] {
  return crowns.map((crown): Dome => {
    const look = looks[crown.kind] as StandCrownLook;
    const radius = crown.radius * nominal;
    const top = crown.height * standHeight;
    return {
      x: crown.x * nominal,
      z: crown.z * nominal,
      radius,
      top,
      depth:
        look.form === 'spire'
          ? top * (1 - look.crownBase) * SPIRE
          : Math.min(radius * DOME, top * (1 - look.crownBase) * DOME_SHARE),
      turn: crown.turn,
      seed: crown.seed,
      bit: standBit(crown, span),
      color: standTone(look.color, crown.light, crown.warm),
      tint: standTone(WHITE, crown.light, crown.warm),
      look,
    };
  });
}

/**
 * Domes for a cell's crowns where those within `merge` (a share of its edge) of a larger one are part
 * of it: as much ground as they all cover, about where the largest stands, in their mean color.
 */
function mergedDomes(
  crowns: readonly StandCrown[],
  domes: readonly Dome[],
  merge: number,
  nominal: number,
): Dome[] {
  // Within a cell, so a patch of several has the same domes as its cells have.
  const cells = new Map<number, Dome[]>();
  crowns.forEach((crown, i) => {
    const key = crown.cellZ * 64 + crown.cellX;
    const cell = cells.get(key);
    if (cell === undefined) cells.set(key, [domes[i] as Dome]);
    else cell.push(domes[i] as Dome);
  });
  const apart = (a: Dome, b: Dome): number => Math.hypot(a.x - b.x, a.z - b.z);
  return [...cells.values()].flatMap((cell) => {
    const kept: { largest: Dome; members: Dome[] }[] = [];
    // A seed breaks a tie, so the order does not depend on how the patch lists them.
    for (const dome of [...cell].sort((a, b) => b.radius - a.radius || a.seed - b.seed))
      if (kept.every(({ largest }) => apart(largest, dome) >= merge * nominal))
        kept.push({ largest: dome, members: [] });
    for (const dome of cell)
      kept
        .reduce((a, b) => (apart(b.largest, dome) < apart(a.largest, dome) ? b : a))
        .members.push(dome);
    return kept.map(({ largest, members }): Dome => {
      const color = new THREE.Color(0, 0, 0);
      let area = 0,
        x = 0,
        z = 0,
        top = 0;
      for (const dome of members) {
        const own = dome.radius ** 2;
        area += own;
        x += dome.x * own;
        z += dome.z * own;
        top += dome.top * own;
        color.r += dome.color.r * own;
        color.g += dome.color.g * own;
        color.b += dome.color.b * own;
      }
      const radius = Math.sqrt(area);
      return {
        ...largest,
        x: (largest.x + x / area) / 2,
        z: (largest.z + z / area) / 2,
        radius,
        top: (largest.top + top / area) / 2,
        depth: Math.min(radius * DOME, (top / area) * 0.45),
        color: color.multiplyScalar(1 / area),
      };
    });
  });
}

/** One bough of a crown: a dome of its own, its middle from the crown's, meters. */
interface Bough {
  x: number;
  z: number;
  radius: number;
  /** Its top under the crown's. */
  drop: number;
}

/**
 * The boughs a crown is made of, about evenly over it: more, and hardly wider ones, in a wider
 * crown. It is from them that a crown seen from the air has its lobes, and its outline.
 */
function boughs({ radius, depth, turn, seed }: Dome): Bough[] {
  const size = Math.min(radius * 0.7, LOBE + LOBE_PER_METER * radius);
  const count = Math.max(3, Math.round(LOBE_COVER * (radius / size) ** 2));
  const own = (k: number, of: number): number => unit01(seed, 20 + k * 4 + of);
  return Array.from({ length: count }, (_, k): Bough => {
    const wide = size * (1 + LOBE_SPREAD * (2 * own(k, 0) - 1));
    // A golden angle on from the last, each ring of them as full as the next.
    const angle = turn + k * 2.39996 + 0.7 * own(k, 1);
    const out = (radius - wide * 0.85) * Math.sqrt((k + 0.2 + 0.6 * own(k, 2)) / count);
    const u = Math.min(0.95, out / radius);
    return {
      x: Math.cos(angle) * out,
      z: Math.sin(angle) * out,
      radius: wide,
      drop: depth * (1 - Math.sqrt(1 - u * u)) * 0.9 + 0.45 * wide * own(k, 3),
    };
  });
}

/** The least any crown's outline comes in between two boughs, as a share of its radius. */
const WAIST = 0.72;

/** A dome's surface: how far under its top it lies at a place, and how far out it reaches. */
interface Surface {
  drop: (x: number, z: number) => number;
  edge: (angle: number) => number;
}

/** A conifer's: a spire whose outline is the points of `points` branches, or a round one of none. */
function spireOf({ radius, depth, turn, seed }: Dome, points: number): Surface {
  const mean = (1 + SPIRE_WAIST) / 2;
  const edge = (angle: number): number =>
    points === 0
      ? radius * mean
      : radius *
        (mean + (1 - mean) * Math.cos(points * (angle - turn))) *
        (0.94 + 0.12 * own(angle));
  // Branches of one tree are not all as long: each its own, the same all the way up.
  const own = (angle: number): number => {
    const branch = Math.round(((angle - turn) * points) / (Math.PI * 2));
    return unit01(seed, 60 + (((branch % points) + points) % points));
  };
  return {
    // A little fuller than a cone, as a spruce is under its leader.
    drop: (x, z) => {
      const out = Math.hypot(x, z);
      return out === 0 ? 0 : depth * Math.min(1, out / edge(Math.atan2(z, x))) ** 1.12;
    },
    edge,
  };
}

function surfaceOf(dome: Dome, lobes: boolean, points: number): Surface {
  if (dome.look.form === 'spire') return spireOf(dome, lobes ? points : 0);
  const { radius, depth } = dome;
  const body = (x: number, z: number): number => {
    const u = Math.min(0.95, Math.hypot(x, z) / radius);
    return (depth * (1 - Math.sqrt(1 - u * u))) / (1 - Math.sqrt(1 - 0.95 ** 2));
  };
  if (!lobes) return { drop: body, edge: () => radius };
  const parts = boughs(dome);
  return {
    // The body a little lower, so the boughs stand out of it and it closes the ground between them.
    drop: (x, z) =>
      parts.reduce(
        (least, bough) => {
          const u = Math.hypot(x - bough.x, z - bough.z) / bough.radius;
          if (u >= 1) return least;
          return Math.min(
            least,
            bough.drop + bough.radius * LOBE_RISE * (1 - Math.sqrt(1 - u * u)),
          );
        },
        body(x, z) + Math.min(depth * 0.3, 1.2),
      ),
    edge: (angle) => {
      const cos = Math.cos(angle),
        sin = Math.sin(angle);
      let far = radius * WAIST;
      for (const bough of parts) {
        const along = bough.x * cos + bough.z * sin;
        const off = bough.radius ** 2 - (bough.x * sin - bough.z * cos) ** 2;
        if (off > 0) far = Math.max(far, along + Math.sqrt(off));
      }
      return far;
    },
  };
}

type Triple = readonly [number, number, number];

/** A mesh as it is put together; `vertex` returns the new vertex's index. */
class Buffers {
  readonly position: number[] = [];
  readonly normal: number[] = [];
  readonly color: number[] = [];
  readonly uv: number[] = [];
  readonly canopy: number[] = [];
  readonly foot: number[] = [];
  /** What each vertex's tone is raised by for the pictures its level was matched in (`StandLevel.seen`). */
  readonly seen: number[] = [];
  readonly index: number[] = [];

  constructor(private readonly level: StandLevel) {}

  get count(): number {
    return this.canopy.length;
  }

  /** A vertex of `dome`'s tree at `height` in the wood (over 1), `at` from its patch's middle. */
  vertex(
    dome: Dome,
    at: Triple,
    normal: Triple,
    height: number,
    color: THREE.Color,
    tone: number,
    uv: readonly [number, number] = SCATTER_MASS_UV,
    own = 0,
  ): number {
    const length = Math.hypot(...normal) || 1;
    this.position.push(...at);
    this.normal.push(normal[0] / length, normal[1] / length, normal[2] / length);
    this.color.push(color.r * tone, color.g * tone, color.b * tone);
    this.uv.push(...uv);
    this.canopy.push(1 + height);
    this.foot.push(dome.x, dome.z, dome.bit + own);
    const { seen = 1, own: plain = 1, spire = 1 } = this.level;
    const { form, plant, branches } = dome.look;
    const leafy = plant !== undefined && branches === undefined;
    this.seen.push(form === 'spire' ? spire : leafy ? seen * plain : seen);
    return this.canopy.length - 1;
  }
}

/** A crown's surface with its light: what a dome and the leaves on it both follow. */
class CrownSurface {
  readonly surface: Surface;
  /** A crown under its neighbors' tops is a little in their shade. */
  private readonly reach: number;

  constructor(
    readonly dome: Dome,
    lobes: boolean,
    standHeight: number,
    /** Branches round a spire. */
    points = 5,
  ) {
    this.surface = surfaceOf(dome, lobes, points);
    this.reach = Math.min(1, 0.78 + (0.22 * dome.top) / standHeight);
  }

  private get spire(): boolean {
    return this.dome.look.form === 'spire';
  }

  /** The normal at a place, from what the surface leans by over `span` meters either way. */
  normal(x: number, z: number, span: number): Triple {
    const { drop } = this.surface;
    const slope = (this.spire ? SPIRE_LEAN : 1) / (2 * span);
    return [
      (drop(x + span, z) - drop(x - span, z)) * slope,
      1,
      (drop(x, z + span) - drop(x, z - span)) * slope,
    ];
  }

  /** Height in the wood `drop` meters under the crown's top. */
  height(drop: number): number {
    const share = Math.min(1, drop / Math.max(0.1, this.dome.depth));
    return this.spire
      ? this.reach + (SPIRE_EDGE_HEIGHT - this.reach) * share
      : this.reach + (EDGE_HEIGHT - this.reach) * share ** 2;
  }
}

/** How much more finely a crown is drawn than an `ORDINARY` one. */
const finerFor = ({ radius }: Dome): number => Math.min(1.9, Math.max(0.8, radius / ORDINARY));

/** Branches round a spire at a level. */
const branches = (dome: Dome, level: StandLevel): number =>
  Math.max(3, Math.round((level.sides * finerFor(dome)) / 2));

/** A crown's trunk of `sides` sides, from the ground to within the shade under it. */
function drawTrunk(dome: Dome, sides: number, out: Buffers): void {
  const { x, z, top, turn, look } = dome;
  const stem = Math.max(0.1, top * look.stem * 0.7);
  const ring = [-1, top * SHADE_FOOT + 2].map((y, end) =>
    Array.from({ length: sides }, (_, side): number => {
      const angle = turn + (side * Math.PI * 2) / sides;
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      const wide = stem * (end === 0 ? 1.15 : 0.8);
      return out.vertex(
        dome,
        [x + cos * wide, y, z + sin * wide],
        [cos, 0.1, sin],
        FOOT_HEIGHT,
        look.bark,
        0.5,
        SCATTER_SOLID_UV,
      );
    }),
  ) as [number[], number[]];
  for (let side = 0; side < sides; side++) {
    const next = (side + 1) % sides;
    const [a, b, c, d] = [ring[0][side], ring[0][next], ring[1][side], ring[1][next]] as number[];
    out.index.push(a as number, c as number, b as number, b as number, c as number, d as number);
  }
}

/**
 * A crown as a dome, a skirt and what closes it below, on its trunk. `under` meters inside its
 * surface it is what fills a tree's leaves (`drawTree`).
 */
function drawDome(
  dome: Dome,
  level: StandLevel,
  standHeight: number,
  out: Buffers,
  { under = 0, tone = CROWN_GAIN } = {},
): void {
  const { x, z, radius, turn, color } = dome;
  const top = dome.top - under;
  const { trunk, lobes } = level;
  const finer = finerFor(dome);
  const pointed = lobes && dome.look.form === 'spire';
  // A corner on each branch's point and one between, up the whole of a spire.
  const sides = pointed
    ? 2 * branches(dome, level)
    : lobes
      ? Math.round(level.sides * finer)
      : level.sides;
  const stagger = pointed ? 0 : 0.5;
  const count = lobes ? Math.round(level.rings * Math.max(1, finer)) : level.rings;
  const rings = Array.from({ length: count }, (_, i) => (count === 1 ? 0.9 : (i + 1) / count));
  rings.push(1 + SKIRT / radius);
  // Farther than a wood's edge shows, a crown is its dome's middle and one ring.
  const hangs = trunk === 0 && count > 0;
  const crown = new CrownSurface(dome, lobes, standHeight, sides / 2);
  const { drop, edge } = crown.surface;
  // About the spacing of the vertices the surface is drawn with.
  const span = (radius * Math.PI) / sides / 2;
  const middle = drop(0, 0);
  const first = out.vertex(
    dome,
    [x, top - middle, z],
    crown.normal(0, 0, span),
    crown.height(middle),
    color,
    tone,
  );
  rings.forEach((share, ring) => {
    const skirt = share > 1;
    for (let side = 0; side < sides; side++) {
      // Rings turn half a side against each other, so no ridge runs down the crown.
      const angle = turn + ((side + (ring % 2) * stagger) * Math.PI * 2) / sides;
      const cos = Math.cos(angle),
        sin = Math.sin(angle);
      const wide = edge(angle) - under * Math.min(1, share);
      const ox = cos * wide * Math.min(0.96, share),
        oz = sin * wide * Math.min(0.96, share);
      const down = drop(ox, oz);
      const y = !skirt
        ? top - down
        : hangs
          ? top * SKIRT_HANG
          : top - down - Math.min(radius * SKIRT_DROP, (top - down) * 0.8);
      out.vertex(
        dome,
        [x + cos * wide * share, y, z + sin * wide * share],
        crown.normal(ox, oz, span),
        skirt ? (hangs ? HANG_HEIGHT : SKIRT_HEIGHT) : crown.height(down),
        color,
        skirt ? tone * (hangs ? HANG_TONE : SKIRT_TONE) : tone,
      );
    }
  });
  const at = (ring: number, side: number): number => first + 1 + ring * sides + (side % sides);
  for (let side = 0; side < sides; side++) {
    out.index.push(first, at(0, side + 1), at(0, side));
    for (let ring = 1; ring < rings.length; ring++) {
      const [a, b, c, d] = [
        at(ring - 1, side),
        at(ring - 1, side + 1),
        at(ring, side),
        at(ring, side + 1),
      ];
      // An odd ring leans half a side on, an even one half a side back.
      if (ring % 2 === 1) out.index.push(a, b, c, b, d, c);
      else out.index.push(a, d, c, a, b, d);
    }
  }
  if (trunk === 0) return;
  // A spire's skirt may hang lower than the shade under other trees.
  const skirt = top - dome.depth - Math.min(radius * SKIRT_DROP, (top - dome.depth) * 0.8);
  const base = out.vertex(
    dome,
    [x, Math.min(dome.top * SHADE_FOOT, Math.max(0.3, skirt - 0.4)), z],
    [0, -1, 0],
    FOOT_HEIGHT,
    color,
    tone * FOOT_TONE,
  );
  for (let side = 0; side < sides; side++)
    out.index.push(at(rings.length - 1, side), at(rings.length - 1, side + 1), base);
  drawTrunk(dome, trunk, out);
}

/** What is added to a crown's bit in `standFoot` where it is drawn as its own plant. */
const OWN_TREE = 0.25;
/** The same where the vertex is of the shade between crowns: gone from one at the wood's edge. */
const BETWEEN = 0.05;
/**
 * The shade under a crown drawn so: its sides, how far it reaches at least, as a share of the crowns'
 * spacing (so that it meets the next ones' where crowns stand apart and a sunlit floor would show),
 * its tone to the crown's, and its rim's height to its middle's.
 */
const UNDER_SIDES = 5;
const UNDER_REACH = 0.85;
const UNDER_TONE = CROWN_GAIN * HANG_TONE;
const UNDER_DROP = 0.8;
const leaf = new THREE.Color();
/** How far one leaf card's size lies from the next's, as a share. */
const CARD_SPREAD = 0.3;
/** The share of a crown's cards that hang down its sides, under its edge. */
const CARD_SIDES = 0.36;
/** How far a card leans from the surface it lies on, radians: at least, and how much more. */
const CARD_LEAN = 0.35;
const CARD_LEAN_MORE = 0.75;
/** How far inside the leaves the dome that fills them lies, meters. */
const FILL_UNDER = 0.6;
/** The tone of that dome, which is seen between them, and of a card's root and tip, to a dome's. */
const FILL_TONE = 0.95;
const CARD_TONES: readonly [number, number] = [1.45, 2.6];
/**
 * A leaf card at `at`, its sprig growing along `up` and `across` wide, half a card's edge long: seen
 * from either side, as the plant models' cards are, and lit as a surface facing `lit`.
 */
function drawCard(
  dome: Dome,
  at: Triple,
  across: THREE.Vector3,
  up: THREE.Vector3,
  size: readonly [wide: number, long: number],
  lit: THREE.Vector3,
  height: number,
  tones: readonly [root: number, tip: number],
  uvs: readonly (readonly [number, number])[],
  turn: number,
  out: Buffers,
): void {
  const corners = uvs.map((_, corner) => {
    const a = corner === 0 || corner === 3 ? -size[0] : size[0],
      b = corner < 2 ? -0.5 * size[1] : 1.5 * size[1];
    return out.vertex(
      dome,
      [
        at[0] + across.x * a + up.x * b,
        at[1] + across.y * a + up.y * b,
        at[2] + across.z * a + up.z * b,
      ],
      [lit.x, lit.y, lit.z],
      height,
      dome.color,
      tones[corner < 2 ? 0 : 1],
      uvs[(corner + turn) % 4] as readonly [number, number],
    );
  });
  for (const corner of [0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2])
    out.index.push(corners[corner] as number);
}

/**
 * A crown as its own tree, the plant's simplest level with leaves: placed, sized and toned as
 * `StandObject` draws the plant itself round the camera, so nothing changes where the one takes over
 * from the other. Under it is the shade the wood stands in, which hides the sunlit ground.
 */
function drawPlant(dome: Dome, plant: THREE.BufferGeometry, spacing: number, out: Buffers): void {
  const { x, z, radius, top, turn, tint } = dome;
  const box = plant.boundingBox as THREE.Box3;
  const wide = (4 * radius) / Math.max(0.1, box.max.x - box.min.x + (box.max.z - box.min.z)),
    tall = top / Math.max(0.1, box.max.y);
  const cos = Math.cos(turn),
    sin = Math.sin(turn);
  const from = (name: string): THREE.BufferAttribute =>
    plant.getAttribute(name) as THREE.BufferAttribute;
  const [position, normal, color, uv, canopy] = [
    from('position'),
    from('normal'),
    from('color'),
    from('uv'),
    from(SCATTER_CANOPY_ATTRIBUTE),
  ];
  const first = out.count;
  for (let v = 0; v < position.count; v++) {
    const px = position.getX(v) * wide,
      pz = position.getZ(v) * wide;
    const nx = normal.getX(v) / wide,
      nz = normal.getZ(v) / wide;
    out.vertex(
      dome,
      [x + px * cos - pz * sin, position.getY(v) * tall, z + px * sin + pz * cos],
      [nx * cos - nz * sin, normal.getY(v) / tall, nx * sin + nz * cos],
      canopy.getX(v) - 1,
      leaf.setRGB(color.getX(v) * tint.r, color.getY(v) * tint.g, color.getZ(v) * tint.b),
      STAND_PLANT_GAIN,
      [uv.getX(v), uv.getY(v)],
      OWN_TREE,
    );
  }
  const { index } = plant;
  for (let i = 0; i < (index?.count ?? position.count); i++)
    out.index.push(first + (index?.getX(i) ?? i));
  // A wood without leaves lets the light through to its floor.
  if (dome.look.branches !== undefined) return;
  const over = top * Math.max(SHADE_FOOT, dome.look.crownBase);
  const rim = Math.max(radius + SKIRT, spacing * UNDER_REACH);
  const shade = (at: Triple, normal: Triple): number =>
    out.vertex(dome, at, normal, HANG_HEIGHT, dome.color, UNDER_TONE, SCATTER_MASS_UV, BETWEEN);
  const middle = shade([x, over, z], [0, 1, 0]);
  for (let side = 0; side < UNDER_SIDES; side++) {
    const angle = turn + (side * Math.PI * 2) / UNDER_SIDES;
    const [ux, uz] = [Math.cos(angle), Math.sin(angle)];
    shade([x + ux * rim, over * UNDER_DROP, z + uz * rim], [ux * 0.3, 1, uz * 0.3]);
    out.index.push(middle, middle + 1 + ((side + 1) % UNDER_SIDES), middle + 1 + side);
  }
}

/**
 * A crown as a tree a few dozen meters off: the same boughs with leaf cards lying over them and
 * hanging down its sides, on a trunk, the crown's dome within filling them up. It is lit as its dome
 * is, so the two are one tree.
 */
function drawTree(
  dome: Dome,
  level: StandLevel,
  { size: half, cover }: LeafCards,
  standHeight: number,
  out: Buffers,
): void {
  const { x, z, radius, top, depth, turn, seed } = dome;
  drawDome(dome, level, standHeight, out, {
    under: FILL_UNDER,
    tone: CROWN_GAIN * FILL_TONE,
  });
  const crown = new CrownSurface(dome, true, standHeight);
  const over = Math.max(5, Math.round((cover * Math.PI * radius ** 2 * 1.2) / (2 * half) ** 2));
  const count = Math.round(over / (1 - CARD_SIDES));
  const fall = Math.min(radius * SKIRT_DROP, (top - depth) * 0.6);
  const own = (k: number, of: number): number => unit01(seed, 400 + k * 8 + of);
  const normal = new THREE.Vector3(),
    across = new THREE.Vector3(),
    up = new THREE.Vector3();
  for (let k = 0; k < count; k++) {
    const angle = turn + k * 2.39996;
    const side = k >= over;
    const share = side ? 1 : Math.sqrt((k + 0.5) / over) * 0.98;
    const wide = crown.surface.edge(angle) * share;
    const px = Math.cos(angle) * wide,
      pz = Math.sin(angle) * wide;
    const under = side ? fall * own(k, 4) : 0;
    const drop = crown.surface.drop(px * 0.96, pz * 0.96) + under;
    normal.set(...crown.normal(px * 0.94, pz * 0.94, 0.5)).normalize();
    if (side) normal.set(Math.cos(angle), 0.5, Math.sin(angle)).normalize();
    const size = half * (1 + CARD_SPREAD * (2 * own(k, 0) - 1));
    // Any way round on the surface, then leaning up from it about its own width.
    const round = own(k, 1) * Math.PI * 2;
    across.set(Math.cos(round), 0, Math.sin(round));
    across.addScaledVector(normal, -across.dot(normal)).normalize();
    const lean = CARD_LEAN + CARD_LEAN_MORE * own(k, 2);
    up.crossVectors(across, normal)
      .multiplyScalar(Math.cos(lean))
      .addScaledVector(normal, Math.sin(lean));
    // Of the two ways it faces, the one toward the sky.
    const lit = new THREE.Vector3().crossVectors(up, across);
    if (lit.dot(normal) < 0) lit.negate();
    lit.multiplyScalar(0.4).add(normal);
    const tone = CROWN_GAIN * (0.82 + 0.36 * own(k, 5));
    drawCard(
      dome,
      [x + px, top - drop - 0.2, z + pz],
      across,
      up,
      [size, size],
      lit,
      crown.height(drop) - (side ? (0.2 * under) / Math.max(1, fall) : 0),
      [tone * CARD_TONES[0], tone * CARD_TONES[1]],
      SCATTER_FINE_CARD_UVS,
      k,
      out,
    );
  }
}

/** Texels a side of the pictures a level is weighed in. */
const WEIGH = 48;
/** Of the types of cell, how many are weighed: the same ones at each level. */
const WEIGH_TYPES = 2;
/** The sun it is weighed under. */
const WEIGH_SUN = new THREE.Vector3(0.45, 0.8, 0.4).normalize();
/** Where it is weighed from: how far a ray to the camera goes along x and z for a meter it rises. */
const WEIGH_FROM: readonly (readonly [x: number, z: number])[] = [
  [0, 0],
  [1.1, 0.5],
  [-0.5, -1.1],
];
/** The light of the ground in a gap against the crowns' own: a forest's is painted about as light. */
const WEIGH_GROUND = 1;
/** Milliseconds of building at a stretch (`StandGeometries.prepare`). */
const BUILD_SLICE_MS = 4;

/**
 * How light a patch's crowns are seen from above and from aslant, about as the scatter material
 * lights them with no shadow map read (`scatterStandShade`): each texel's nearest surface, over a
 * patch repeated on every side.
 */
function weigh({ position, normal, color, canopy, index }: Buffers, edge: number): number {
  const shade = (vertex: number): number => {
    const n = (k: number): number => normal[vertex * 3 + k] as number;
    const c = (k: number): number => color[vertex * 3 + k] as number;
    const height = (canopy[vertex] as number) - 1;
    const lit = Math.max(0, n(0) * WEIGH_SUN.x + n(1) * WEIGH_SUN.y + n(2) * WEIGH_SUN.z);
    const stand = 0.6 + 0.4 * THREE.MathUtils.smoothstep(height, 0.55, 1);
    const own = 0.72 + 0.36 * THREE.MathUtils.smoothstep(height, 0, 0.95);
    return (
      (0.2126 * c(0) + 0.7152 * c(1) + 0.0722 * c(2)) *
      own *
      (0.1 + 0.2 * (0.5 + 0.5 * n(1)) + 0.7 * lit * stand)
    );
  };
  const shades = canopy.map((_, vertex) => shade(vertex));
  const mean = shades.reduce((sum, value) => sum + value, 0) / Math.max(1, shades.length);
  const texel = (value: number): number => (value / edge + 0.5) * WEIGH;
  const wrap = (value: number): number => ((value % WEIGH) + WEIGH) % WEIGH;
  let total = 0;
  for (const [fromX, fromZ] of WEIGH_FROM) {
    const high = new Float32Array(WEIGH * WEIGH).fill(Number.NEGATIVE_INFINITY);
    const light = new Float32Array(WEIGH * WEIGH).fill(mean * WEIGH_GROUND);
    // Where a vertex is seen on the ground's plane; of two on one ray the higher is the nearer.
    const at = (vertex: number, axis: 0 | 2): number =>
      texel(
        (position[vertex * 3 + axis] as number) -
          (position[vertex * 3 + 1] as number) * (axis === 0 ? fromX : fromZ),
      );
    for (let t = 0; t < index.length; t += 3) {
      const [a, b, c] = [index[t], index[t + 1], index[t + 2]] as [number, number, number];
      const ax = at(a, 0),
        ay = at(a, 2);
      const bx = at(b, 0),
        by = at(b, 2);
      const cx = at(c, 0),
        cy = at(c, 2);
      const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      if (Math.abs(area) < 1e-9) continue;
      for (let y = Math.floor(Math.min(ay, by, cy)); y <= Math.max(ay, by, cy); y++)
        for (let x = Math.floor(Math.min(ax, bx, cx)); x <= Math.max(ax, bx, cx); x++) {
          const px = x + 0.5,
            py = y + 0.5;
          const v = ((px - ax) * (cy - ay) - (py - ay) * (cx - ax)) / area;
          const w = ((bx - ax) * (py - ay) - (by - ay) * (px - ax)) / area;
          const u = 1 - v - w;
          if (u < 0 || v < 0 || w < 0) continue;
          const height =
            u * (position[a * 3 + 1] as number) +
            v * (position[b * 3 + 1] as number) +
            w * (position[c * 3 + 1] as number);
          const i = wrap(y) * WEIGH + wrap(x);
          if (height <= (high[i] as number)) continue;
          high[i] = height;
          light[i] =
            u * (shades[a] as number) + v * (shades[b] as number) + w * (shades[c] as number);
        }
    }
    total += light.reduce((sum, value) => sum + value, 0) / light.length;
  }
  return total / WEIGH_FROM.length;
}

/** The meshes of one stand's patches, each built when first asked for. */
export class StandGeometries {
  private readonly built = new Map<string, THREE.BufferGeometry>();
  /** How light each level of each type of cell weighed is, by `level * WEIGH_TYPES + type`. */
  private readonly weighed = new Map<number, number>();
  private readonly preparing = new Map<number, Promise<void>>();
  /** Edge in meters of a cell as the meshes are built. */
  readonly nominal: number;

  constructor(
    private readonly stand: ScatterStand,
    private readonly looks: readonly StandCrownLook[],
    readonly standHeight: number,
    private readonly across: number,
  ) {
    this.nominal = stand.spacing * across;
  }

  /** Whether the meshes have trees for a kind of crown (`ScatterStand.crowns`), and not a palm. */
  hasTree(kind: number): boolean {
    return (this.looks[kind] as StandCrownLook).form !== 'fronds';
  }

  /** Whether those trees are the plant itself, as good from above as it is. */
  hasPlant(kind: number): boolean {
    return (this.looks[kind] as StandCrownLook).plant !== undefined;
  }

  /** The mesh of a type of patch `span` cells wide at a level of `STAND_LEVELS`, 0 the finest. */
  get(type: number, span: number, level: number): THREE.BufferGeometry {
    const key = `${type}:${span}:${level}`;
    let geometry = this.built.get(key);
    if (geometry === undefined) {
      const buffers = this.buffers(type, span, level);
      const gain = this.gain(level);
      geometry = new THREE.BufferGeometry();
      const floats = (values: readonly number[], size: number): THREE.BufferAttribute =>
        new THREE.BufferAttribute(Float32Array.from(values), size);
      geometry.setAttribute('position', floats(buffers.position, 3));
      geometry.setAttribute('normal', floats(buffers.normal, 3));
      geometry.setAttribute(
        'color',
        floats(
          buffers.color.map(
            (value, i) => value * gain * (buffers.seen[Math.floor(i / 3)] as number),
          ),
          3,
        ),
      );
      geometry.setAttribute('uv', floats(buffers.uv, 2));
      geometry.setAttribute(SCATTER_CANOPY_ATTRIBUTE, floats(buffers.canopy, 1));
      geometry.setAttribute(STAND_FOOT_ATTRIBUTE, floats(buffers.foot, 3));
      geometry.setIndex(buffers.index);
      geometry.computeBoundingBox();
      geometry.computeBoundingSphere();
      geometry.name = `worldgen:stand:${key}`;
      this.built.set(key, geometry);
    }
    return geometry;
  }

  /** `solid` for the crowns' domes whatever the level has instead of them: what `gain` compares. */
  private buffers(type: number, span: number, level: number, solid = false): Buffers {
    const shape = LEVELS[level] as StandLevel;
    const crowns = standCrowns(this.stand, this.across, type, span);
    const own = crownDomes(crowns, this.looks, this.nominal, this.standHeight, span);
    const domes = shape.merge === 0 ? own : mergedDomes(crowns, own, shape.merge, this.nominal);
    const out = new Buffers(shape);
    for (const dome of domes) {
      const { form, plant, branches } = dome.look;
      const tree = shape.branches === true && !solid ? branches : shape.leaves && plant;
      // A palm has no crown of leaves: near by it is its plant.
      if (tree !== undefined) drawPlant(dome, tree, this.stand.spacing, out);
      else if (shape.leaves === undefined || form === 'fronds')
        drawDome(dome, shape, this.standHeight, out);
      else drawTree(dome, shape, shape.leaves, this.standHeight, out);
    }
    return out;
  }

  /**
   * Build every mesh a batch of patches `span` cells wide draws, a little at a time. Built as they are
   * first seen they would take a tenth of a second out of one frame.
   */
  prepare(span: number): Promise<void> {
    let done = this.preparing.get(span);
    if (done === undefined) {
      done = this.build(span);
      this.preparing.set(span, done);
    }
    return done;
  }

  private async build(span: number): Promise<void> {
    let since = performance.now();
    const rest = async (): Promise<void> => {
      if (performance.now() - since < BUILD_SLICE_MS) return;
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
      since = performance.now();
    };
    for (let level = 0; level < STAND_LEVELS; level++) {
      if (level >= FINEST_DOME)
        for (let type = 0; type < WEIGH_TYPES; type++) {
          this.lightness(level, type);
          await rest();
        }
      // A patch of several cells is never seen as whole trees.
      if (span > 1 && (LEVELS[level] as StandLevel).leaves !== undefined) continue;
      for (let type = 0; type < STAND_TYPES; type++) {
        this.get(type, span, level);
        await rest();
      }
    }
  }

  private lightness(level: number, type: number): number {
    const key = level * WEIGH_TYPES + type;
    let light = this.weighed.get(key);
    if (light === undefined) {
      light = weigh(this.buffers(type, 1, level, true), this.nominal);
      this.weighed.set(key, light);
    }
    return light;
  }

  /** What a level's tone is raised by to look as light as the finest dome. */
  gain(level: number): number {
    if (level <= FINEST_DOME) return 1;
    const mean = (of: number): number => {
      let sum = 0;
      for (let type = 0; type < WEIGH_TYPES; type++) sum += this.lightness(of, type);
      return sum;
    };
    return mean(FINEST_DOME) / mean(level);
  }

  dispose(): void {
    for (const geometry of this.built.values()) geometry.dispose();
    this.built.clear();
  }
}
