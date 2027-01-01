// Shared material for instanced scatter (trees, shrubs, ground cover) and props: vertex and
// instance colors, plus leaf-scale speckle so a crown is no longer one flat tone per facet, and
// a little occlusion low in each plant so trunks and lower crowns sit in their own shade. The
// detail is in the shader, from model-space positions and a per-vertex canopy height. One small
// generated atlas cuts leaf cards out along a clump of leaves; every other surface samples its
// opaque white block, so all levels of detail and every prop still share one program.

import { enableSnowCover } from '@bendyline/molen-client/snow';
import * as THREE from 'three';
import type { MeshStandardNodeMaterial, Node, NodeBuilder } from 'three/webgpu';
import { unit01 } from '../kernel/seed';

/** Scatter material for either the legacy WebGL renderer or the WebGPU node renderer. */
export type ScatterMaterial = THREE.MeshStandardMaterial | MeshStandardNodeMaterial;

const distantShadowTerms = new WeakMap<THREE.Material, Node<'float'>>();

/**
 * A node scatter material's shadow term for its distant levels: a twin whose `receivedShadowNode`
 * returns it never samples the sun's shadow map, and shades a crown below its top as a stand of
 * trees shades itself. Undefined for the plain (WebGL) material, which does the same in its hooks.
 */
export function scatterDistantShadowTerm(material: THREE.Material): Node<'float'> | undefined {
  return distantShadowTerms.get(material);
}

/**
 * Per-vertex `canopy` attribute: 1 + relative height (1 at the base to 2 at the top) for plants;
 * for props 0, or the finish of the part (`scatterFinishCode`, below -1). `ModelLibrary` writes it
 * on every geometry it prepares.
 */
export const SCATTER_CANOPY_ATTRIBUTE: 'canopy' = 'canopy';

/** How a prop's surface takes light: glTF's roughness and metalness, 0 to 1. */
export interface ScatterFinish {
  roughness: number;
  metalness: number;
}

/** The finish of plants, and of a prop that names none. */
const MATT = 0.92;
/** What foliage reflects at a grazing angle, where a smooth surface reflects all of it. */
const LEAF_SHEEN = 0.2;

/**
 * What a prop's vertices carry in place of a canopy height: its finish, as one number below -1. A
 * plant's vertices have no use for a finish, nor a prop's for a height, so neither costs memory.
 */
export function scatterFinishCode({ roughness, metalness }: ScatterFinish): number {
  const within = (value: number, low: number): number =>
    Math.min(1, Math.max(low, Number.isFinite(value) ? value : 1));
  return -1 - within(roughness, 0.05) - 2 * Math.round(within(metalness, 0) * 10);
}

/** Give every vertex of a prop's geometry (or of one part, before it is merged) a finish. */
export function setScatterFinish(geometry: THREE.BufferGeometry, finish: ScatterFinish): void {
  const count = geometry.getAttribute('position')?.count ?? 0;
  geometry.setAttribute(
    SCATTER_CANOPY_ATTRIBUTE,
    new THREE.BufferAttribute(new Float32Array(count).fill(scatterFinishCode(finish)), 1),
  );
}

/**
 * Defined for a material that reads its models' vertices from a texture
 * (`./merged-placements.ts`): there the shader names the canopy height itself.
 */
export const SCATTER_FETCHED_DEFINE: 'WORLDGEN_FETCHED_MODELS' = 'WORLDGEN_FETCHED_MODELS';

/** Leaf speckle and clump cell sizes, and the spacing of branch tiers, model meters. */
const LEAF = 0.35;
const CLUMP = 2.2;
const TIER = 1.5;
/**
 * A foliage mass (see `SCATTER_MASS_UV`) is drawn, near the camera, as a grain of leaves, sprays
 * this size and single leaves this size among them, model meters, over clusters this size with
 * gaps of shade between them; past the sprays, as clumps (see `PUFF`). A near crown of leaf cards
 * seen from a far level's distance is a speckle of leaves over a crown lit as a whole. The grain
 * is as coarse as it is so that it still shows there (a pixel is 0.1 to 0.3 m at the far level's
 * distances in the explorer). The clusters are a smooth noise field cut at a level, so the gaps
 * are irregular patches: the clumps, each outlined by its gap and domed in its normal, with a
 * finer lattice of them among them, read up close as a brain or a cauliflower (owner, 11-28).
 */
const FOLIAGE_CLUSTER = 1.5;
const FOLIAGE_SPRAY = 0.8;
const FOLIAGE_LEAF = 0.35;
/** Share of the grain from single leaves; the rest is from sprays. */
const FOLIAGE_LEAF_SHARE = 0.5;
/** Footprints, as shares of a grain's size, over which the grain fades out. */
const FOLIAGE_GRAIN_FADE: readonly [number, number] = [0.7, 1.4];
/**
 * Half the span of noise over which the grain goes from one leaf's tone to the next's: a value
 * noise taken as it is was a soft mottle, more lichen than leaves.
 */
const FOLIAGE_GRAIN_EDGE = 0.22;
/**
 * Field levels between which a gap turns into a cluster: about a third of the surface lies in
 * gaps (by sampling: see `.artifacts/tree-lod/foliage-stats.mjs`).
 */
const FOLIAGE_GAP_FROM = 0.3;
const FOLIAGE_GAP_TO = 0.46;
/** Light left in a gap, against a cluster's: deep gaps were patches of camouflage paint. */
const FOLIAGE_GAP_LIGHT = 0.55;
/** How far the grain moves a cluster's edge, in field levels: leaves, not a clean rim. */
const FOLIAGE_RAGGED = 0.45;
/** How far a leaf's tone lies from the next's, either way. */
const FOLIAGE_GRAIN = 0.3;
/**
 * How far sprays and leaves stand proud of the crown's surface, model meters. The normal follows
 * them, so leaves turn every way and the sunlit side is a dapple of lit and shaded ones. Only
 * the grain tilts it, and mostly the single leaves: domed at the scale of clusters, every crown
 * was a cauliflower, and sprays as high as this many times over made a crown near the camera a
 * pumice stone. The sprays mark out the crown by their tone instead.
 */
const FOLIAGE_SPRAY_RELIEF = 0.05;
const FOLIAGE_LEAF_RELIEF = 0.08;
/**
 * How much lighter a cluster is where the field falls away upward (its upper side, under the
 * sky) and darker where it rises (under the cluster above), at its full slope: the light, not a
 * tilted normal, so a cluster does not round into a lump with a sunlit side and a shaded one.
 */
const FOLIAGE_LIFT = 0.25;
/** The field's slope, per cell, that counts as full: about one and a half times its RMS. */
const FOLIAGE_SLOPE = 0.5;
/** How flat a cluster is: its width over its height. Leaves lie in sprays, more wide than tall. */
const FOLIAGE_FLAT = 1.35;
/**
 * What a mass settles to once a pixel covers more than one cluster, so a crown neither brightens
 * nor darkens as the pattern fades out with distance. The pattern is scaled to it. Measured
 * against the near tree (the tree-lod page's `view=measure`), the far crown is as light as it
 * at this mean; at the clump lattice's 0.805 it was 6% lighter, since a shallower relief than
 * the clumps' darkens a lit crown less.
 */
const FOLIAGE_MEAN = 0.75;
/**
 * The pattern's own mean, by sampling (`foliage-stats.mjs`): the same to three places with both
 * grains, with sprays alone and with neither, so it holds as each fades out.
 */
const FOLIAGE_SAMPLED_MEAN = 0.877;
/**
 * Once the sprays are past seeing, a crown is a few dozen pixels across, and the grain and the
 * clusters as shallow and flat as near the camera left a smooth potato where the tree it stands
 * for is still clumps of leaves in sun and shade. There the mass takes over a lattice of clumps
 * this far apart, model meters, as the sprays fade: each lit across its face in a tone of its
 * own, more toward its top, shaded along the gap where it meets the next, and domed in its
 * normal. Near the camera, where a clump is many pixels across, that lattice was a cauliflower
 * (and a finer one among it a brain), so it never shows there.
 */
const PUFF = 2.3;
/** Light left in the gap between two clumps. */
const PUFF_GAP = 0.6;
/** How far from the line where two clumps meet their relief falls away, in cells. */
const PUFF_GAP_WIDTH = 0.32;
/**
 * How far a clump's shade reaches from that line into its upper side, as a share of that width;
 * into its underside it reaches all of it. (No further: past that width the second-nearest
 * clump is not always among those looked at, and the shade would break along the lattice.)
 */
const PUFF_SHADE_TOP = 0.45;
/** How much lighter a clump's top is than its middle, and its underside darker: sky light. */
const PUFF_LIFT = 0.16;
/** How far one clump's tone lies from the next's, either way. */
const PUFF_TONE = 0.1;
/** How flat a clump is: its width over its height. */
const PUFF_FLAT = 1.15;
/**
 * The clump lattice is bent before it is read, by this share of a cell in waves this many
 * radians a cell: each cell holds one clump near its middle, so unbent they stood in rows, and
 * a crown seen from above was courses of brick.
 */
const PUFF_BEND = 0.35;
const PUFF_BEND_RATE = 1.9;
/**
 * How far a clump stands proud of the crown's surface at its middle, model meters. The surface
 * normal follows that relief, so each clump has a sunlit side and a shaded one.
 */
const PUFF_RELIEF = 0.5;
/** The clumps' mean brightness, which the lattice is scaled from to `FOLIAGE_FAR_MEAN`. */
const PUFF_MEAN = 0.87;
/**
 * What the clumps are scaled to: as `FOLIAGE_MEAN`, measured against the near tree from 300 m,
 * where they show. Their relief darkens a lit crown more than the grain's does.
 */
const FOLIAGE_FAR_MEAN = 0.8;
/**
 * Sunlight comes through leaves: a leaf passes on about as much as it reflects, yellower. The
 * share of the sun on a leaf's far side that leaves its near side, and what it is tinted by.
 */
const LEAF_THROUGH = 0.7;
const LEAF_THROUGH_TINT: readonly [number, number, number] = [1.12, 1.08, 0.6];
/**
 * How much of that reaches a leaf with others of its own crown in the way, which the shadow map
 * has in shade. All of a crown's underside is such leaves, so with none it was black at noon.
 */
const LEAF_DEEP = 0.4;
/** How far toward the sun a crown's own leaves may stand over one, meters. */
const LEAF_OVER = 5;
/** Sunlit share of a crown's lower part among its neighbours: sun on the horizon, and overhead. */
const STAND_SHADE_LOW = 0.12;
const STAND_SHADE_HIGH = 0.7;

/**
 * Leaf-card atlas, texels: a leaf sprig in the lower left square, a fir spray beside it, a column
 * of blossoms, and an opaque white block at the right, each with clear margins so mip levels do
 * not bleed between them. Over the sprig stands a second one of small leaves (`FINE_LEAVES`).
 */
const ATLAS_WIDTH = 512;
const ATLAS_HEIGHT = 512;
/** Rows of one band of the atlas: each has its own coverage kept through the mip levels. */
const ATLAS_BAND = 256;
const SPRAY_FROM = 264;
const SPRAY_TO = 440;
/**
 * The blossom column: cells this many texels square, one above the next. It starts on a multiple
 * of 16 texels, so the fir spray's edge samples no blossom down to the mip level where a bough
 * card is a few texels wide.
 */
const BLOSSOM_FROM = 448;
const BLOSSOM_SIZE = 28;
const BLOSSOM_PITCH = 42;
const BLOSSOM_KINDS = 6;
const SOLID_FROM = 480;
/** Twigs fan out about a golden angle apart. */
const TWIG_TURN = 2.39996;

/**
 * The two leaf sprigs: how many leaves, and how long they are as shares of the card (the shortest,
 * and how much longer the longest is). A leaf of the first is a tenth of its card, right for a
 * shrub or a small tree; on the 17 m cards of a rainforest giant it was a leaf of 1.7 m, and the
 * tree looked like a small one seen close. The second has leaves a third of that size on twigs of
 * their own (`twigs`, `spread` a twig's reach as a share of the card), as many as cover the same
 * share of the card.
 */
interface SprigLeaves {
  count: number;
  length: number;
  more: number;
  seed: number;
  twigs?: { count: number; spread: number };
}
const COARSE_LEAVES: SprigLeaves = { count: 180, length: 0.075, more: 0.05, seed: 7 };
const FINE_LEAVES: SprigLeaves = {
  count: 1250,
  length: 0.026,
  more: 0.022,
  seed: 23,
  twigs: { count: 21, spread: 0.1 },
};

/** Atlas coordinates of a leaf card's corners, counterclockwise from its lower left. */
export const SCATTER_CARD_UVS: readonly (readonly [number, number])[] = [
  [0, 0],
  [ATLAS_BAND / ATLAS_WIDTH, 0],
  [ATLAS_BAND / ATLAS_WIDTH, ATLAS_BAND / ATLAS_HEIGHT],
  [0, ATLAS_BAND / ATLAS_HEIGHT],
];

/** The same for a card of small leaves, for a crown whose cards are large (`FINE_LEAVES`). */
export const SCATTER_FINE_CARD_UVS: readonly (readonly [number, number])[] = [
  [0, ATLAS_BAND / ATLAS_HEIGHT],
  [ATLAS_BAND / ATLAS_WIDTH, ATLAS_BAND / ATLAS_HEIGHT],
  [ATLAS_BAND / ATLAS_WIDTH, (2 * ATLAS_BAND) / ATLAS_HEIGHT],
  [0, (2 * ATLAS_BAND) / ATLAS_HEIGHT],
];

/** Atlas coordinates of a bough card's corners: the spray's root along the lower edge. */
export const SCATTER_SPRAY_UVS: readonly (readonly [number, number])[] = [
  [SPRAY_FROM / ATLAS_WIDTH, 0],
  [SPRAY_TO / ATLAS_WIDTH, 0],
  [SPRAY_TO / ATLAS_WIDTH, ATLAS_BAND / ATLAS_HEIGHT],
  [SPRAY_FROM / ATLAS_WIDTH, ATLAS_BAND / ATLAS_HEIGHT],
];

/**
 * Atlas coordinates of each blossom card's corners, one set per kind of flower: five broad
 * petals, six narrow ones, a truss of three florets, four broad bracts, a head of small florets,
 * and five cupped petals. Each is pale petals round a darker eye; the vertex color gives the hue.
 */
export const SCATTER_BLOSSOM_UVS: readonly (readonly (readonly [number, number])[])[] = Array.from(
  { length: BLOSSOM_KINDS },
  (_, kind) => {
    const left = BLOSSOM_FROM / ATLAS_WIDTH,
      right = (BLOSSOM_FROM + BLOSSOM_SIZE) / ATLAS_WIDTH;
    const bottom = (6 + kind * BLOSSOM_PITCH) / ATLAS_HEIGHT,
      top = (6 + kind * BLOSSOM_PITCH + BLOSSOM_SIZE) / ATLAS_HEIGHT;
    return [
      [left, bottom],
      [right, bottom],
      [right, top],
      [left, top],
    ];
  },
);

/** Share of a blossom card's half extent that its petals reach. */
export const SCATTER_BLOSSOM_FILL = 0.95;

/** Share of a leaf card's half extent that its sprig of leaves reaches; the corners are clear. */
export const SCATTER_CARD_FILL = 0.92;

/**
 * Atlas coordinates of its opaque white block, for every surface that is not a leaf card (bark,
 * fronds, props). A constant coordinate has no screen derivatives, so it always samples the
 * block at full resolution and leaves the vertex color unchanged at any distance.
 */
export const SCATTER_SOLID_UV: readonly [number, number] = [0.97, 0.5];

/**
 * Atlas coordinates of a foliage mass: a crown drawn as one solid (a broadleaf's far level). The
 * same opaque white block, higher up it, so the shader can tell such a surface from bark and
 * props by its coordinate alone and shade it as puffs of leaves. No extra attribute, no second
 * program.
 */
export const SCATTER_MASS_UV: readonly [number, number] = [0.97, 0.9];

let atlas: THREE.DataTexture | undefined;

/** Where a stroke of the atlas may fall: columns `[from, to)`, and the lowest row of its band. */
interface AtlasRegion {
  columns: readonly [number, number];
  bottom: number;
}

/**
 * The shared leaf atlas, generated once. Each mip level rescales its alpha so as many texels
 * pass the alpha test as at full size: distant cards keep their leafy mass instead of thinning
 * to nothing as coverage averages away.
 */
function leafAtlas(): THREE.DataTexture {
  if (atlas !== undefined) return atlas;
  const tone = new Float32Array(ATLAS_WIDTH * ATLAS_HEIGHT).fill(0.8);
  const alpha = new Float32Array(ATLAS_WIDTH * ATLAS_HEIGHT);
  /** One stroke in texels, kept within the columns and rows of its region. */
  const paint = (
    from: readonly [number, number],
    direction: number,
    length: number,
    width: number,
    shade: number,
    leaf: boolean,
    { columns: [left, right], bottom }: AtlasRegion,
  ): void => {
    const dx = Math.cos(direction),
      dy = Math.sin(direction);
    const reach = length + width;
    const x0 = Math.max(left, Math.floor(from[0] - reach)),
      x1 = Math.min(right - 1, Math.ceil(from[0] + reach));
    const y0 = Math.max(bottom, Math.floor(from[1] - reach)),
      y1 = Math.min(bottom + ATLAS_BAND - 1, Math.ceil(from[1] + reach));
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5 - from[0],
          py = y + 0.5 - from[1];
        const along = (px * dx + py * dy) / length;
        const across = -px * dy + py * dx;
        if (along < 0 || along > 1) continue;
        // A pointed blade, widest a little below its middle; a twig or needle is a tapering
        // stroke.
        const half = leaf
          ? (width / 2) * Math.sin(Math.PI * along ** 0.8) ** 0.8
          : (width / 2) * (1 - 0.6 * along);
        const cover = Math.min(1, Math.max(0, half - Math.abs(across) + 0.5));
        if (cover <= 0) continue;
        // Darker at the stalk and along the midrib, one half of each blade a little lighter.
        const rib = Math.max(0, 1 - Math.abs(across));
        const value = leaf
          ? shade * (0.84 + 0.16 * along) * (1 - 0.2 * rib) * (across > 0 ? 1.05 : 0.97)
          : shade;
        const i = y * ATLAS_WIDTH + x;
        tone[i] = (tone[i] as number) + (value - (tone[i] as number)) * cover;
        alpha[i] = cover + (alpha[i] as number) * (1 - cover);
      }
  };
  const size = ATLAS_BAND;
  /** A sprig of leaves filling a square of the atlas, its middle at `[size / 2, bottom + size / 2]`. */
  const sprig = (
    { count, length: shortest, more, seed, twigs }: SprigLeaves,
    bottom: number,
  ): void => {
    const region: AtlasRegion = { columns: [0, size], bottom };
    const middle = bottom + size / 2;
    // Twigs from the sprig's middle, under the leaves, show through the gaps between them.
    for (let i = 0; i < 6; i++)
      paint(
        [size / 2, middle],
        (i * TWIG_TURN) % (Math.PI * 2),
        0.36 * size,
        0.012 * size,
        0.42,
        false,
        region,
      );
    const leaves = Array.from({ length: count }, (_, i) => {
      const length = shortest + more * unit01(seed, i * 5);
      let radius = (0.46 - length) * unit01(seed, i * 5 + 1) ** 0.6;
      let angle = Math.PI * 2 * unit01(seed, i * 5 + 2);
      let at: [number, number] = [Math.cos(angle) * radius, Math.sin(angle) * radius];
      let tone = 1;
      if (twigs !== undefined) {
        // Round its twig's middle, twigs a golden angle apart from the sprig's middle outward.
        const twig = i % twigs.count;
        // Some reach less far than others, so the sprig is no disc, and each has a shade of its own.
        const out =
          (0.46 - length - twigs.spread) *
          ((twig + 0.5) / twigs.count) ** 0.5 *
          (0.72 + 0.34 * unit01(seed, twig + 90001));
        const turn = twig * TWIG_TURN + 0.5 * unit01(seed, twig + 90101);
        tone = 0.74 + 0.3 * unit01(seed, twig + 90201);
        const off = twigs.spread * unit01(seed, i * 5 + 1) ** 0.55;
        at = [
          Math.cos(turn) * out + at[0] * (off / radius),
          Math.sin(turn) * out + at[1] * (off / radius),
        ];
        radius = Math.hypot(at[0], at[1]);
        // Outward along the twig and away from the sprig's middle, half and half.
        angle = Math.atan2(at[1] / radius + Math.sin(angle), at[0] / radius + Math.cos(angle));
      }
      return {
        from: [size / 2 + at[0] * size, middle + at[1] * size] as [number, number],
        // Leaves point outward from the sprig, give or take; inner leaves sit in its shade.
        direction: angle + (unit01(seed, i * 5 + 3) - 0.5) * 1.6,
        length: length * size,
        width: length * size * (0.44 + 0.16 * unit01(seed, i * 5 + 4)),
        shade: tone * (0.66 + 0.34 * unit01(seed, i * 5 + 5)) * (0.8 + (0.2 * radius) / 0.38),
      };
    });
    // Brighter leaves draw last, on top, so the sprig has depth.
    leaves.sort((a, b) => a.shade - b.shade);
    for (const leaf of leaves)
      paint(leaf.from, leaf.direction, leaf.length, leaf.width, leaf.shade, true, region);
  };
  sprig(COARSE_LEAVES, 0);
  sprig(FINE_LEAVES, ATLAS_BAND);
  // The fir spray: a stem from its root (row 0) to its tip, branchlets alternating forward along
  // it, widest a third of the way up, each fringed with needles that lighten toward its tip.
  const spray: AtlasRegion = { columns: [SPRAY_FROM, SPRAY_TO], bottom: 0 };
  const middle = (SPRAY_FROM + SPRAY_TO) / 2,
    spread = (SPRAY_TO - SPRAY_FROM) / 2 - 4;
  const stem = ATLAS_BAND - 10;
  paint([middle, 4], Math.PI / 2, stem, 3.2, 0.48, false, spray);
  /**
   * A branchlet fringed with needles both ways, lightening toward its tip. Needle pitch, angle and
   * each branchlet's own tone vary: an even comb of branchlets, alike in tone, read on a tree as
   * stacked parallel stripes.
   */
  const branchlet = (
    root: readonly [number, number],
    direction: number,
    length: number,
    stream: number,
    tone = 1,
  ): void => {
    paint(root, direction, length, 2, 0.5 * tone, false, spray);
    for (let s = 2, n = 0; s < length; s += 1.5 + 0.9 * unit01(13, stream + n), n++)
      for (const turn of [-0.75, 0.75]) {
        const at = s / length;
        const jitter = unit01(11, stream + n * 2 + (turn > 0 ? 1 : 0));
        paint(
          [root[0] + Math.cos(direction) * s, root[1] + Math.sin(direction) * s],
          direction + turn + (jitter - 0.5) * 0.7,
          (9 - 4 * at) * (0.7 + 0.6 * jitter),
          2,
          (0.58 + 0.34 * at) * (0.86 + 0.24 * jitter) * tone,
          false,
          spray,
        );
      }
  };
  for (let k = 0; k < 34; k++) {
    const t = Math.min(0.97, 0.04 + (0.92 * (k + 0.9 * unit01(12, k))) / 34);
    const side = k % 2 === 0 ? -1 : 1;
    const forward = 0.75 + 0.5 * unit01(12, k + 100);
    const envelope = Math.sin(Math.PI * t ** 0.75) ** 0.8;
    const length =
      (spread * (0.12 + 0.88 * envelope) * (0.72 + 0.28 * unit01(12, k + 200))) / Math.sin(forward);
    const root: [number, number] = [middle, 4 + t * stem];
    const direction = Math.atan2(Math.cos(forward), side * Math.sin(forward));
    const tone = 0.78 + 0.3 * unit01(12, k + 300);
    branchlet(root, direction, length, k * 1000, tone);
    // Shorter side shoots fill the gaps between branchlets.
    for (const [at, n] of [
      [0.35, 1],
      [0.65, 2],
    ] as const)
      if (length > 24)
        branchlet(
          [
            root[0] + Math.cos(direction) * length * at,
            root[1] + Math.sin(direction) * length * at,
          ],
          direction + side * 0.55,
          length * 0.34,
          k * 1000 + n * 300,
          tone,
        );
  }
  // Blossoms: petals from a darker eye, lighter toward their tips; a truss or head is several
  // small florets. Kinds as listed at SCATTER_BLOSSOM_UVS.
  const column: AtlasRegion = {
    columns: [BLOSSOM_FROM, BLOSSOM_FROM + BLOSSOM_SIZE],
    bottom: 0,
  };
  const floret = (
    center: readonly [number, number],
    petals: number,
    length: number,
    width: number,
    turn: number,
    shade = 1,
  ): void => {
    for (let i = 0; i < petals; i++)
      paint(
        center,
        turn + (i * Math.PI * 2) / petals,
        length,
        width,
        shade * (0.9 + 0.1 * unit01(17, i + petals * 7)),
        true,
        column,
      );
    for (let i = 0; i < 6; i++)
      paint(center, i * TWIG_TURN, Math.max(1.2, length * 0.22), 2.2, 0.42, false, column);
  };
  for (let kind = 0; kind < BLOSSOM_KINDS; kind++) {
    const c: [number, number] = [
      BLOSSOM_FROM + BLOSSOM_SIZE / 2,
      6 + kind * BLOSSOM_PITCH + BLOSSOM_SIZE / 2,
    ];
    const reach = BLOSSOM_SIZE / 2 - 1;
    if (kind === 0) floret(c, 5, reach, reach * 0.9, 0.3);
    else if (kind === 1) floret(c, 6, reach, reach * 0.48, 0.1);
    else if (kind === 3) floret(c, 4, reach, reach * 1.05, 0.78);
    else if (kind === 5) {
      // Cupped: the inner petals a step darker, under the outer ones' tips.
      floret(c, 5, reach * 0.7, reach * 0.8, 0.9, 0.82);
      floret(c, 5, reach, reach * 0.62, 0.3);
    } else
      for (let i = 0, count = kind === 2 ? 3 : 6; i < count; i++) {
        const angle = i * TWIG_TURN + 0.4;
        const out = kind === 2 ? reach * 0.45 : reach * (i === count - 1 ? 0 : 0.58);
        const size = kind === 2 ? reach * 0.55 : reach * 0.4;
        floret(
          [c[0] + Math.cos(angle) * out, c[1] + Math.sin(angle) * out],
          5,
          size,
          size * 0.9,
          angle,
          0.88 + 0.12 * unit01(19, i + kind * 10),
        );
      }
  }
  let width = ATLAS_WIDTH,
    height = ATLAS_HEIGHT;
  // Clear texels take the tone of the leaves beside them (a few rings, then their region's mean),
  // so filtering at a cut edge never blends a pale rim into the leaves: at medium distance, where
  // a card is a few texels across, that rim read as pale speckles across every crown.
  const known = new Uint8Array(width * height);
  for (let i = 0; i < width * height; i++) known[i] = (alpha[i] as number) > 0.02 ? 1 : 0;
  let clear: number[] = [];
  for (let i = 0; i < width * height; i++) if (!known[i] && i % width < SOLID_FROM) clear.push(i);
  for (let pass = 0; pass < 8; pass++) {
    const found: number[] = [],
      values: number[] = [],
      left: number[] = [];
    for (const i of clear) {
      const x = i % width;
      let sum = 0,
        count = 0;
      const beside = (inside: boolean, j: number): void => {
        if (!inside || !known[j]) return;
        sum += tone[j] as number;
        count++;
      };
      beside(x + 1 < SOLID_FROM, i + 1);
      beside(x > 0, i - 1);
      beside(i + width < width * height, i + width);
      beside(i >= width, i - width);
      if (count === 0) left.push(i);
      else {
        found.push(i);
        values.push(sum / count);
      }
    }
    for (const [n, i] of found.entries()) {
      tone[i] = values[n] as number;
      known[i] = 1;
    }
    clear = left;
  }
  for (const [from, to, bottom] of [
    [0, SPRAY_FROM, 0],
    [SPRAY_FROM, SOLID_FROM, 0],
    [0, SOLID_FROM, ATLAS_BAND],
  ] as const) {
    let sum = 0,
      count = 0;
    for (let y = bottom; y < bottom + ATLAS_BAND; y++)
      for (let x = from; x < to; x++)
        if (known[y * width + x]) {
          sum += tone[y * width + x] as number;
          count++;
        }
    const mean = count > 0 ? sum / count : 0.8;
    for (let y = bottom; y < bottom + ATLAS_BAND; y++)
      for (let x = from; x < to; x++) if (!known[y * width + x]) tone[y * width + x] = mean;
  }
  const level0 = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const solid = i % width >= SOLID_FROM;
    level0[i * 4] =
      level0[i * 4 + 1] =
      level0[i * 4 + 2] =
        Math.round(Math.min(1, solid ? 1 : (tone[i] as number)) * 255);
    level0[i * 4 + 3] = solid ? 255 : Math.round((alpha[i] as number) * 255);
  }
  /** How many texels of rows `[from, to)`, left of the solid block, have each alpha. */
  const alphas = (data: Uint8Array, w: number, [from, to]: readonly [number, number]): number[] => {
    const counts = new Array<number>(256).fill(0);
    const span = Math.max(1, (w * SOLID_FROM) / ATLAS_WIDTH);
    for (let y = from; y < to; y++)
      for (let x = 0; x < span; x++) {
        const value = data[(y * w + x) * 4 + 3] as number;
        counts[value] = (counts[value] as number) + 1;
      }
    return counts;
  };
  /** The share of them that passes the alpha test once scaled. */
  const coverage = (counts: readonly number[], scale: number): number => {
    let passed = 0,
      total = 0;
    for (const [value, count] of counts.entries()) {
      total += count;
      if (value * scale > 127.5) passed += count;
    }
    return passed / total;
  };
  /** The atlas's bands in a level `h` rows high (one, once they share its last row). */
  const bands = (h: number): [number, number][] => {
    const rows = (h * ATLAS_BAND) / ATLAS_HEIGHT;
    return rows < 1
      ? [[0, h]]
      : Array.from({ length: h / rows }, (_, i): [number, number] => [i * rows, (i + 1) * rows]);
  };
  const targets = bands(height).map((rows) => coverage(alphas(level0, width, rows), 1));
  const mipmaps = [{ data: level0, width, height }];
  while (width > 1 || height > 1) {
    const previous = mipmaps[mipmaps.length - 1] as {
      data: Uint8Array;
      width: number;
      height: number;
    };
    const w = Math.max(1, width >> 1),
      h = Math.max(1, height >> 1);
    const data = new Uint8Array(w * h * 4);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let r = 0,
          a = 0,
          plain = 0;
        for (const [sx, sy] of [
          [0, 0],
          [1, 0],
          [0, 1],
          [1, 1],
        ] as const) {
          const o =
            (Math.min(height - 1, y * 2 + sy) * width + Math.min(width - 1, x * 2 + sx)) * 4;
          const weight = previous.data[o + 3] as number;
          r += (previous.data[o] as number) * weight;
          a += weight;
          plain += previous.data[o] as number;
        }
        const o = (y * w + x) * 4;
        data[o] = data[o + 1] = data[o + 2] = Math.round(a > 0 ? r / a : plain / 4);
        data[o + 3] = Math.round(a / 4);
      }
    // The alpha scale that keeps the cards' coverage at its full-size share, band by band: the
    // small leaves lose more of theirs than the large ones do.
    for (const [band, rows] of bands(h).entries()) {
      const counts = alphas(data, w, rows);
      let low = 1,
        high = 4;
      for (let step = 0; step < 16; step++) {
        const middle = (low + high) / 2;
        if (coverage(counts, middle) < (targets[band] as number)) low = middle;
        else high = middle;
      }
      for (let i = rows[0] * w * 4 + 3; i < rows[1] * w * 4; i += 4)
        data[i] = Math.min(255, Math.round((data[i] as number) * high));
    }
    mipmaps.push({ data, width: w, height: h });
    width = w;
    height = h;
  }
  atlas = new THREE.DataTexture(level0, ATLAS_WIDTH, ATLAS_HEIGHT, THREE.RGBAFormat);
  atlas.name = 'worldgen:leaf-atlas';
  atlas.mipmaps = mipmaps as unknown as THREE.DataTexture['mipmaps'];
  atlas.generateMipmaps = false;
  atlas.minFilter = THREE.LinearMipmapLinearFilter;
  atlas.magFilter = THREE.LinearFilter;
  atlas.needsUpdate = true;
  return atlas;
}

/** Atlas alpha below which a leaf card is cut away. */
const SCATTER_ALPHA_CUT = 0.5;

const glslVec3 = (v: readonly [number, number, number]): string =>
  `vec3(${v.map((n) => n.toFixed(3)).join(', ')})`;

const parameters = (): THREE.MeshStandardMaterialParameters => ({
  vertexColors: true,
  roughness: MATT,
  map: leafAtlas(),
  // Leaf cards cut out along the atlas's leaf edges; with multisampling, alpha to coverage
  // antialiases the cut instead of stair-stepping it.
  alphaTest: SCATTER_ALPHA_CUT,
  alphaToCoverage: true,
});

// `scatterHash` below is Dave Hoskins' "Hash without Sine", MIT, Copyright (c) 2014 David Hoskins
// (package NOTICE.md).
const GLSL = /* glsl */ `
  varying vec3 vScatterLocal;
  varying float vScatterCanopy;

  float scatterHash(vec2 c) {
    vec3 p3 = fract(vec3(c.xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }

  float scatterNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = p - i;
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(scatterHash(i), scatterHash(i + vec2(1.0, 0.0)), u.x),
      mix(scatterHash(i + vec2(0.0, 1.0)), scatterHash(i + vec2(1.0, 1.0)), u.x), u.y);
  }

  float scatterCorner(vec3 c) {
    return scatterHash(vec2(c.x + c.z * 37.0, c.y - c.z * 17.0));
  }

  // Value noise on a 3D lattice, 0 to 1, and how it changes along the lattice, per cell.
  float scatterValue(vec3 p, out vec3 slope) {
    vec3 i = floor(p);
    vec3 f = p - i;
    vec3 u = f * f * (3.0 - 2.0 * f);
    // The corners, as the terms of the blend: a, then what each axis and each pair of axes and
    // all three add.
    float a = scatterCorner(i);
    float x = scatterCorner(i + vec3(1.0, 0.0, 0.0)) - a;
    float y = scatterCorner(i + vec3(0.0, 1.0, 0.0)) - a;
    float z = scatterCorner(i + vec3(0.0, 0.0, 1.0)) - a;
    float xy = scatterCorner(i + vec3(1.0, 1.0, 0.0)) - a - x - y;
    float yz = scatterCorner(i + vec3(0.0, 1.0, 1.0)) - a - y - z;
    float zx = scatterCorner(i + vec3(1.0, 0.0, 1.0)) - a - z - x;
    float xyz = scatterCorner(i + 1.0) - a - x - y - z - xy - yz - zx;
    slope = 6.0 * f * (1.0 - f) * vec3(x + xy * u.y + zx * u.z + xyz * u.y * u.z,
      y + yz * u.z + xy * u.x + xyz * u.z * u.x, z + zx * u.x + yz * u.y + xyz * u.x * u.y);
    return a + x * u.x + y * u.y + z * u.z + xy * u.x * u.y + yz * u.y * u.z + zx * u.z * u.x +
      xyz * u.x * u.y * u.z;
  }

  // A share of one grain of leaves at a point of its own lattice, faded toward 0.5 by fade; its
  // relief's slope there, per cell, in slope.
  float scatterGrain(vec3 p, float fade, out vec3 slope) {
    float raw = scatterValue(p, slope);
    return mix(0.5, smoothstep(${(0.5 - FOLIAGE_GRAIN_EDGE).toFixed(2)}, ${(0.5 + FOLIAGE_GRAIN_EDGE).toFixed(2)}, raw), fade);
  }

  // A foliage mass at a point of its cluster lattice (cells FOLIAGE_CLUSTER meters across): its
  // light. Clusters of leaves, lighter on their upper sides (up: which way that is in the
  // lattice), with patches of shade between them, under a grain of sprays and leaves
  // (sprays, leaves: how much of each shows, 0 to 1, by distance). tilt: how the grain's relief
  // changes there, along the lattice, meters a meter.
  float scatterFoliage(vec3 c, vec3 up, float sprays, float leaves, out vec3 tilt) {
    vec3 slope;
    vec3 spraySlope = vec3(0.0);
    vec3 leafSlope = vec3(0.0);
    float field = scatterValue(c, slope);
    float spray = 0.5;
    float leaf = 0.5;
    if (sprays > 0.0)
      spray = scatterGrain(c * ${(FOLIAGE_CLUSTER / FOLIAGE_SPRAY).toFixed(3)} + vec3(31.0, 17.0, 5.0), sprays, spraySlope);
    if (leaves > 0.0)
      leaf = scatterGrain(c * ${(FOLIAGE_CLUSTER / FOLIAGE_LEAF).toFixed(3)} + vec3(13.0, 29.0, 3.0), leaves, leafSlope);
    tilt = spraySlope * (sprays * ${(FOLIAGE_SPRAY_RELIEF / FOLIAGE_SPRAY).toFixed(4)}) +
      leafSlope * (leaves * ${(FOLIAGE_LEAF_RELIEF / FOLIAGE_LEAF).toFixed(4)});
    float grain = mix(spray, leaf, ${FOLIAGE_LEAF_SHARE.toFixed(2)});
    float cluster = smoothstep(${FOLIAGE_GAP_FROM.toFixed(2)}, ${FOLIAGE_GAP_TO.toFixed(2)}, field + ${FOLIAGE_RAGGED.toFixed(2)} * (grain - 0.5));
    float top = clamp(-dot(slope, up) / ${FOLIAGE_SLOPE.toFixed(2)}, -1.0, 1.0);
    return ${(FOLIAGE_MEAN / FOLIAGE_SAMPLED_MEAN).toFixed(4)} * mix(${FOLIAGE_GAP_LIGHT.toFixed(2)}, 1.0, cluster) *
      (1.0 + ${FOLIAGE_LIFT.toFixed(2)} * top * cluster) * (1.0 + ${FOLIAGE_GRAIN.toFixed(2)} * (2.0 * grain - 1.0));
  }

  // The two nearest of the eight clump centers round a point of a clump lattice: their
  // distances in cells (x the nearer) and the vectors to them, and a number of the nearer one's
  // own. Each cell holds one center, kept to its middle, so the nearest is among the eight.
  // The two are kept by arithmetic, not by branches: with one more value set in a branch here,
  // a Direct3D shader compiler returned other centers than the nearest (seen as a square grid
  // on every crown).
  vec2 scatterPuff(vec3 q, out vec3 toFirst, out vec3 toSecond, out float seed) {
    vec3 i = floor(q - 0.5);
    vec3 f = q - i;
    vec2 nearest = vec2(16.0);
    toFirst = vec3(0.0);
    toSecond = vec3(0.0);
    seed = 0.0;
    for (int z = 0; z < 2; z++)
      for (int y = 0; y < 2; y++)
        for (int x = 0; x < 2; x++) {
          vec3 g = vec3(float(x), float(y), float(z));
          vec3 c = i + g;
          float h = scatterHash(vec2(c.x + c.z * 37.0, c.y - c.z * 17.0));
          vec3 r = g + 0.2 + 0.6 * fract(h * vec3(1.0, 61.0, 127.0)) - f;
          float d = dot(r, r);
          float closest = step(d, nearest.x);
          float closer = (1.0 - closest) * step(d, nearest.y);
          toSecond = mix(mix(toSecond, r, closer), toFirst, closest);
          nearest.y = mix(mix(nearest.y, d, closer), nearest.x, closest);
          toFirst = mix(toFirst, r, closest);
          nearest.x = mix(nearest.x, d, closest);
          seed = mix(seed, h, closest);
        }
    return sqrt(nearest);
  }

  // A clump at a point of its lattice. Returned: its light, in its own tone across its face and
  // down to PUFF_GAP on the line where it meets the next clump. That shade reaches a little way
  // into a clump's upper side and well into its underside (up: which way that is in the
  // lattice), so each reads as a mass of leaves under the sky; shaded the same all round it was
  // a stone in mortar. slope: how its relief changes there, per cell; the relief is 1 at a
  // clump's middle, falls toward its rim and is 0 in the gap.
  float scatterClumps(vec3 q, vec3 up, out vec3 slope) {
    vec3 a;
    vec3 b;
    float seed;
    vec3 bend = ${PUFF_BEND_RATE.toFixed(2)} * q;
    vec2 d = scatterPuff(q + ${PUFF_BEND.toFixed(2)} * sin(bend.yzx + vec3(1.3, 2.9, 5.2)), a, b, seed);
    float gap = d.y - d.x;
    float t = clamp(gap / ${PUFF_GAP_WIDTH.toFixed(2)}, 0.0, 1.0);
    float face = t * t * (3.0 - 2.0 * t);
    float u = clamp(d.x / 0.7, 0.0, 1.0);
    float dome = 1.0 - 0.6 * u * u * (3.0 - 2.0 * u);
    // How each distance changes with the point: away from its center.
    vec3 nearer = -a / max(d.x, 0.0001);
    vec3 farther = -b / max(d.y, 0.0001);
    slope = (6.0 * t * (1.0 - t) / ${PUFF_GAP_WIDTH.toFixed(2)}) * dome * (farther - nearer) -
      face * (3.6 * u * (1.0 - u) / 0.7) * nearer;
    // That was along the bent lattice; back to the lattice itself.
    slope += slope.zxy * ${(PUFF_BEND * PUFF_BEND_RATE).toFixed(3)} * cos(bend + vec3(5.2, 1.3, 2.9));
    // 1 at the clump's top, -1 at its underside, 0 through its middle.
    float side = dot(nearer, up) * min(d.x / 0.25, 1.0);
    float s = clamp(gap / mix(${PUFF_GAP_WIDTH.toFixed(3)}, ${(PUFF_GAP_WIDTH * PUFF_SHADE_TOP).toFixed(3)}, 0.5 + 0.5 * side), 0.0, 1.0);
    float lit = (1.0 + ${PUFF_LIFT.toFixed(2)} * side) *
      (1.0 + ${PUFF_TONE.toFixed(2)} * (2.0 * fract(seed * 419.0) - 1.0));
    return mix(${PUFF_GAP.toFixed(2)}, lit, s * s * (3.0 - 2.0 * s));
  }

  // A point of the model on a foliage lattice: flattened (squash: width over height) and turned
  // off the model's axes; and a slope along that lattice back on the model's axes.
  vec3 scatterTurn(vec3 q, float squash) {
    vec3 squat = q * vec3(1.0, squash, 1.0);
    return vec3(dot(squat, vec3(0.8, 0.36, -0.48)), dot(squat, vec3(-0.6, 0.48, -0.64)),
      dot(squat, vec3(0.0, 0.8, 0.6)));
  }
  vec3 scatterUnturn(vec3 slope, float squash) {
    return (slope.x * vec3(0.8, 0.36, -0.48) + slope.y * vec3(-0.6, 0.48, -0.64) +
      slope.z * vec3(0.0, 0.8, 0.6)) * vec3(1.0, squash, 1.0);
  }

  // How the relief of a foliage mass's leaves changes at this fragment, along the model's axes
  // (meters of height a meter): set by scatterFactor, read where the normal is found.
  vec3 scatterSlope = vec3(0.0);

  // The normal of a foliage mass under its leaves: tilted down the slope of their relief, so the
  // sunlit side is a dapple of leaves turned to the sun and away from it. The slope is known
  // along the model's axes and the normal in view, so the pixel's own two edges, known in both,
  // carry it across: no tangents, and no grain, since the slope itself is exact at every pixel.
  vec3 scatterBump(vec3 normal, vec3 viewPosition, vec3 slope) {
    vec3 a = dFdx(vScatterLocal);
    vec3 b = dFdy(vScatterLocal);
    vec3 viewA = dFdx(viewPosition);
    vec3 viewB = dFdy(viewPosition);
    float aa = dot(a, a);
    float ab = dot(a, b);
    float bb = dot(b, b);
    float det = aa * bb - ab * ab;
    if (det < 1e-14) return normal;
    float ga = dot(slope, a);
    float gb = dot(slope, b);
    return normalize(normal - ((ga * bb - gb * ab) * viewA + (gb * aa - ga * ab) * viewB) / det);
  }

  // How much of this fragment is leaf rather than bark, blossom or a prop: set by scatterFactor.
  float scatterLeaf = 0.0;
  // mass: 1 on a foliage mass (a crown drawn as one solid), 0 elsewhere.
  float scatterFactor(vec2 atlas, vec3 color) {
    float mass = step(0.94, atlas.x) * step(0.7, atlas.y);
    vec3 q = vScatterLocal;
    // A slanted plane through the model, so the pattern varies with height as well.
    vec2 p = q.xz + q.y * vec2(0.71, -0.53);
    float footprint = max(length(fwidth(q)), 0.0001);
    float plant = step(0.5, vScatterCanopy);
    // Each layer only where it still shows, so distant canopy skips its noise.
    float leafFade = 1.0 - smoothstep(0.25, 0.6, footprint / ${LEAF.toFixed(2)});
    float clumpFade = 1.0 - smoothstep(0.25, 0.6, footprint / ${CLUMP.toFixed(2)});
    float leaf = 0.0;
    if (leafFade > 0.0) leaf = (scatterNoise(p / ${LEAF.toFixed(2)}) - 0.5) * leafFade;
    if (clumpFade > 0.0)
      leaf += (scatterNoise(p / ${CLUMP.toFixed(2)} + 17.0) - 0.5) * 0.7 * clumpFade;
    float height = clamp(vScatterCanopy - 1.0, 0.0, 1.0);
    // Boughs: a darker band between tiers, so a crown reads as layered rather than smooth.
    float tierFade = 1.0 - smoothstep(0.25, 0.6, footprint / ${TIER.toFixed(1)});
    float tier = 0.0;
    if (tierFade > 0.0) {
      // The clump noise wobbles each tier so no crown carries regular stripes.
      float wobble = scatterNoise(p / ${CLUMP.toFixed(2)} + 41.0) - 0.5;
      tier = pow(0.5 + 0.5 * cos(6.2831853 * (q.y / ${TIER.toFixed(1)} + wobble * 0.8)), 3.0) *
        tierFade;
    }
    // Preserve reflected light in the lower crown, including under sun shadows.
    float occlusion = mix(1.0, mix(0.72, 1.08, smoothstep(0.0, 0.95, height)) * (1.0 - 0.16 * tier),
      plant);
    float foliage = 1.0;
    if (mass > 0.5) {
      // The grain fades out while it still spans a couple of pixels (the footprint, over all
      // three axes and both of the pixel's, is two or three times a pixel's width): faded
      // sooner, a crown at a far level's distance had none of it left. Past the sprays the
      // clump lattice takes over (far), for as long as its clumps show.
      float sprayFade = 1.0 - smoothstep(${FOLIAGE_GRAIN_FADE[0].toFixed(2)}, ${FOLIAGE_GRAIN_FADE[1].toFixed(2)}, footprint / ${FOLIAGE_SPRAY.toFixed(2)});
      float singleFade = 1.0 - smoothstep(${FOLIAGE_GRAIN_FADE[0].toFixed(2)}, ${FOLIAGE_GRAIN_FADE[1].toFixed(2)}, footprint / ${FOLIAGE_LEAF.toFixed(2)});
      float far = 1.0 - sprayFade;
      float puffFade = 1.0 - smoothstep(0.3, 0.8, footprint / ${PUFF.toFixed(2)});
      // Each lattice is turned off the model's axes, so its rows do not line up with the crown;
      // the model's up, turned with it, is (0.36, 0.48, 0.8).
      vec3 up = vec3(0.36, 0.48, 0.8);
      float leafy = ${FOLIAGE_MEAN.toFixed(3)};
      vec3 leafyTilt = vec3(0.0);
      if (sprayFade > 0.0)
        leafy = scatterFoliage(scatterTurn(q, ${FOLIAGE_FLAT.toFixed(2)}) / ${FOLIAGE_CLUSTER.toFixed(2)}, up, sprayFade,
          singleFade, leafyTilt);
      float clumps = ${FOLIAGE_FAR_MEAN.toFixed(3)};
      vec3 clumpTilt = vec3(0.0);
      if (far > 0.0 && puffFade > 0.0) {
        vec3 slope;
        clumps = mix(clumps, scatterClumps(scatterTurn(q, ${PUFF_FLAT.toFixed(2)}) / ${PUFF.toFixed(2)}, up, slope) *
          ${(FOLIAGE_FAR_MEAN / PUFF_MEAN).toFixed(4)}, puffFade);
        clumpTilt = slope * (puffFade * ${(PUFF_RELIEF / PUFF).toFixed(4)});
      }
      foliage = mix(leafy, clumps, far);
      scatterSlope = mix(scatterUnturn(leafyTilt, ${FOLIAGE_FLAT.toFixed(2)}), scatterUnturn(clumpTilt, ${PUFF_FLAT.toFixed(2)}), far);
    }
    // Light leaks through the thin foliage between tiers, especially under a
    // crown. Exclude the solid bark texel and retire with the clump detail.
    float leaves = plant * (mass + 1.0 - step(0.94, atlas.x));
    // Blades, fronds and needle skirts are solids of the bark's texel: told from it by their green.
    scatterLeaf = max(leaves,
      plant * smoothstep(0.0, 0.15, (color.g - max(color.r, color.b)) / max(color.g, 0.001)));
    float bounce = leaves * clumpFade * (1.0 - height) * (1.0 - tier);
    return (1.0 + leaf * mix(0.12, 0.4, plant)) * (occlusion + 0.36 * bounce) * foliage;
  }

  // The sun a crown gets where the shadow map is not read (a tree's distant levels): its top
  // in the sun, the rest in its own and its neighbours' shade, more so the lower the sun. The
  // near levels get this from the shadow map; without it the distant ones stood fully lit, and
  // from the air the trees near an aircraft were a dark disc among bright ones.
  float scatterStandShade(float sunHeight) {
    float plant = step(0.5, vScatterCanopy);
    float height = clamp(vScatterCanopy - 1.0, 0.0, 1.0);
    float low = mix(${STAND_SHADE_LOW.toFixed(2)}, ${STAND_SHADE_HIGH.toFixed(2)}, smoothstep(0.15, 0.95, sunHeight));
    return mix(1.0, mix(low, 1.0, smoothstep(0.55, 1.0, height)), plant);
  }
`;

/**
 * three's lookup of a directional light's shadow, up to its unshadowed case. The renderer's own hook
 * has by then put its maps around three's call, so only the statement's two ends are named here:
 * matched on the call's last argument, this did nothing from the day the hook gave it one more.
 */
const SHADOWED =
  /(directLight\.color \*= \( directLight\.visible && receiveShadow \) \? [^;]*vDirectionalShadowCoord\[ i \][^;]*) : 1\.0;/;

/**
 * Share of a crown's or prop's up-facing surface that lying snow whitens (see `enableSnowCover`):
 * foliage holds a dusting with its own color still showing through, where a roof is covered.
 * Snow clings to steeper faces here than on a building: a conifer is all steep sides, and its
 * simpler distant shapes are plain cones, so the range reaches down to faces just past vertical.
 */
const SCATTER_SNOW = 0.8;
const SCATTER_SNOW_FACING: readonly [number, number] = [-0.05, 0.55];

/** Beside main, where three's lighting types are known. */
const THROUGH_GLSL = /* glsl */ `
  // The sun as it falls on the crown, and whether it does there (molenSunOver).
  vec3 scatterSun = vec3(0.0);
  float scatterOver = 1.0;

  // Sunlight through a leaf to the side the camera sees, and through the leaves over that one.
  // lit: the sun as the shadow map has it here.
  void scatterThrough(vec3 lit, vec3 toSun, vec3 normal, vec3 leaf, inout ReflectedLight light) {
    if (scatterLeaf <= 0.0) return;
    float behind = clamp((0.2 - dot(normal, toSun)) / 1.2, 0.0, 1.0);
    vec3 through = mix(lit, scatterSun * scatterOver, ${LEAF_DEEP.toFixed(2)}) * behind;
    light.directDiffuse += through * leaf * ${glslVec3(LEAF_THROUGH_TINT)} *
      (scatterLeaf * ${LEAF_THROUGH.toFixed(2)} * RECIPROCAL_PI);
  }
`;

const SUN = 'getDirectionalLightInfo( directionalLight, directLight );';
const REFLECT = 'RE_Direct( directLight,';

/** Add the light that comes through leaves to a shader's directional lights. */
function throughLeaves(fragment: string): string {
  const sun = fragment.indexOf(SUN);
  const reflect = fragment.indexOf(REFLECT, sun);
  if (sun < 0 || reflect < 0) return fragment;
  const lit = `${fragment.slice(0, sun)}${SUN}
		scatterSun = directLight.color;
		scatterOver = 1.0;${fragment.slice(sun + SUN.length, reflect)}scatterThrough( directLight.color, directLight.direction, geometryNormal, material.diffuseColor, reflectedLight );
		${fragment.slice(reflect)}`;
  return lit.replace('void main() {', () => `${THROUGH_GLSL}\nvoid main() {`);
}

/**
 * The node material's light through leaves (WebGPU), added as emission. Unlike the GLSL path's
 * scatterThrough it reads no shadow, so its share is about what scatterThrough gives a leaf in its
 * crown's own shade (LEAF_THROUGH * LEAF_DEEP).
 *
 * Sunlight that comes through leaves, as a share of what falls on them. A leaf lets through about
 * as much light as it reflects, so a crown seen against the sun, or its shaded side, glows a
 * little with the light passing through it. A standard material reflects only: with real leaf
 * reflectances (4 to 8% of the light) that side fell to the sky's fill alone and drew nearly
 * black, a hole in the picture where photographs show dark green. The light reaches leaves
 * turned from the sun in full and leaves facing it by `NODE_LEAF_THROUGH_ALL`, from the leaves
 * behind them. No shadow is read for it: the shadow on a crown's far side is its own.
 */
const NODE_LEAF_THROUGH = 0.26;
const NODE_LEAF_THROUGH_ALL = 0.3;
/** What leaves let through against what they reflect: more yellow-green, little blue. */
const NODE_LEAF_THROUGH_TINT: readonly [number, number, number] = [1.05, 1.1, 0.65];

/** WebGL scatter material: a standard vertex-color material with the detail in its hooks. */
export function createScatterMaterial(): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial(parameters());
  material.name = 'worldgen:models';
  // Its distant models may be drawn together (`./merged-placements.ts`); its clones stay marked.
  material.userData.worldgenMergeable = true;
  material.onBeforeCompile = (shader, renderer): void => {
    // Renderer-wide hooks (a Molen renderer's cloud shadows) live on the prototype.
    THREE.Material.prototype.onBeforeCompile.call(material, shader, renderer);
    shader.vertexShader = `
      #ifndef ${SCATTER_FETCHED_DEFINE}
        attribute float ${SCATTER_CANOPY_ATTRIBUTE};
      #endif
      varying vec3 vScatterLocal;
      varying float vScatterCanopy;
    ${shader.vertexShader}`.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       vScatterLocal = transformed;
       vScatterCanopy = ${SCATTER_CANOPY_ATTRIBUTE};`,
    );
    shader.fragmentShader = `${GLSL}
    ${shader.fragmentShader}`
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
       diffuseColor.rgb *= scatterFactor( vMapUv, diffuseColor.rgb );`,
      )
      // A prop's own finish (scatterFinishCode).
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
       float scatterFinish = - 1.0 - vScatterCanopy;
       if ( scatterFinish > 0.0 ) roughnessFactor = scatterFinish - 2.0 * floor( scatterFinish * 0.5 );`,
      )
      .replace(
        '#include <metalnessmap_fragment>',
        `#include <metalnessmap_fragment>
       if ( scatterFinish > 0.0 ) metalnessFactor = floor( scatterFinish * 0.5 ) * 0.1;`,
      )
      // Leaves and blades shade one another from a grazing sun, which a smooth sheet would mirror:
      // without this a lawn seen toward a low sun was white.
      .replace(
        '#include <lights_physical_fragment>',
        `#include <lights_physical_fragment>
       if ( scatterFinish <= 0.0 ) material.specularF90 = ${LEAF_SHEEN.toFixed(2)};`,
      )
      // A foliage mass's leaves tilt its normal; elsewhere the relief is zero and this is the
      // normal unchanged.
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
       normal = scatterBump( normal, - vViewPosition, scatterSlope );`,
      )
      // A renderer's own hooks may already have written the lighting chunk out in full.
      .replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin)
      // Only while the sun's shadows are drawn: a parked map shades the near levels no more.
      .replace(
        SHADOWED,
        `$1 : mix( 1.0, scatterStandShade( dot( directLight.direction, normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz ) ) ), directionalLightShadow.shadowIntensity );
		#if defined( MOLEN_SUN_OVER ) && UNROLLED_LOOP_INDEX == 0
		if ( scatterLeaf > 0.0 && directLight.visible && receiveShadow )
			scatterOver = molenSunOver( directionalShadowMap[ i ], directionalLightShadow.shadowIntensity, vDirectionalShadowCoord[ i ], inverseTransformDirection( directLight.direction, viewMatrix ), ${LEAF_OVER.toFixed(1)} );
		#endif`,
      );
    shader.fragmentShader = throughLeaves(shader.fragmentShader);
  };
  material.customProgramCacheKey = (): string => 'worldgen-scatter@10';
  return enableSnowCover(material, SCATTER_SNOW, SCATTER_SNOW_FACING);
}

/** Scatter material for an initialized renderer's backend; WebGPU builds the same as nodes. */
export async function createScatterMaterialAsync(
  backend: 'webgl' | 'webgpu' = 'webgl',
): Promise<ScatterMaterial> {
  if (backend === 'webgl') return createScatterMaterial();
  const [
    { MeshStandardNodeMaterial },
    {
      attribute,
      cameraViewMatrix,
      dFdx,
      dFdy,
      dot,
      float,
      floor,
      Fn,
      fract,
      fwidth,
      If,
      lightTargetDirection,
      materialColor,
      max,
      min,
      mix,
      normalize,
      normalView,
      normalViewGeometry,
      positionGeometry,
      positionView,
      pow,
      cos,
      reference,
      renderGroup,
      sin,
      smoothstep,
      sqrt,
      step,
      clamp,
      texture,
      uv,
      varying,
      vec2,
      vec3,
      vec4,
    },
  ] = await Promise.all([import('three/webgpu'), import('three/tsl')]);
  type F = Node<'float'>;
  type V2 = Node<'vec2'>;
  type V3 = Node<'vec3'>;
  // Dave Hoskins' "Hash without Sine", MIT, Copyright (c) 2014 David Hoskins (package NOTICE.md).
  const hash = (cell: V2): F => {
    const p = fract(vec3(cell.x, cell.y, cell.x).mul(0.1031));
    const q = p.add(dot(p, p.yzx.add(33.33)));
    return fract(q.x.add(q.y).mul(q.z)) as unknown as F;
  };
  const noise = (p: V2): F => {
    const i = floor(p);
    const f = p.sub(i);
    const u = f.mul(f).mul(f.mul(-2).add(3));
    return mix(
      mix(hash(i as unknown as V2), hash(i.add(vec2(1, 0)) as unknown as V2), u.x),
      mix(hash(i.add(vec2(0, 1)) as unknown as V2), hash(i.add(vec2(1, 1)) as unknown as V2), u.x),
      u.y,
    ) as unknown as F;
  };
  const q = varying(positionGeometry).toVar() as unknown as V3;
  const canopy = varying(attribute(SCATTER_CANOPY_ATTRIBUTE, 'float')) as unknown as F;
  // Value noise on a 3D lattice, 0 to 1, and how it changes along the lattice, per cell: as
  // scatterValue in GLSL.
  const valueNoise = (p: V3): { value: F; slope: V3 } => {
    const i = floor(p).toVar();
    const f = p.sub(i).toVar();
    const u = f.mul(f).mul(f.mul(-2).add(3)).toVar();
    const corner = (x: number, y: number, z: number): F => {
      const c = i.add(vec3(x, y, z));
      return hash(vec2(c.x.add(c.z.mul(37)), c.y.sub(c.z.mul(17))) as unknown as V2);
    };
    // The corners, as the terms of the blend: a, then what each axis and each pair of axes and
    // all three add.
    const a = corner(0, 0, 0).toVar();
    const x = corner(1, 0, 0).sub(a).toVar();
    const y = corner(0, 1, 0).sub(a).toVar();
    const z = corner(0, 0, 1).sub(a).toVar();
    const xy = corner(1, 1, 0).sub(a).sub(x).sub(y).toVar();
    const yz = corner(0, 1, 1).sub(a).sub(y).sub(z).toVar();
    const zx = corner(1, 0, 1).sub(a).sub(z).sub(x).toVar();
    const xyz = corner(1, 1, 1).sub(a).sub(x).sub(y).sub(z).sub(xy).sub(yz).sub(zx).toVar();
    const slope = f
      .mul(f.oneMinus())
      .mul(6)
      .mul(
        vec3(
          x.add(xy.mul(u.y)).add(zx.mul(u.z)).add(xyz.mul(u.y).mul(u.z)),
          y.add(yz.mul(u.z)).add(xy.mul(u.x)).add(xyz.mul(u.z).mul(u.x)),
          z.add(zx.mul(u.x)).add(yz.mul(u.y)).add(xyz.mul(u.x).mul(u.y)),
        ),
      );
    const value = a
      .add(x.mul(u.x))
      .add(y.mul(u.y))
      .add(z.mul(u.z))
      .add(xy.mul(u.x).mul(u.y))
      .add(yz.mul(u.y).mul(u.z))
      .add(zx.mul(u.z).mul(u.x))
      .add(xyz.mul(u.x).mul(u.y).mul(u.z));
    return { value: value as unknown as F, slope: slope as unknown as V3 };
  };
  // One grain of leaves at a point of its own lattice, faded toward 0.5, and its relief's slope
  // there, per cell: as scatterGrain in GLSL.
  const grainOf = (at: V3, fade: F): { value: F; slope: V3 } => {
    const raw = valueNoise(at);
    return {
      value: mix(
        0.5,
        smoothstep(0.5 - FOLIAGE_GRAIN_EDGE, 0.5 + FOLIAGE_GRAIN_EDGE, raw.value),
        fade,
      ) as unknown as F,
      slope: raw.slope,
    };
  };
  // A point of the model on a foliage lattice, and a slope along it back on the model's axes:
  // as scatterTurn and scatterUnturn in GLSL.
  const turn = (at: V3, squash: number): V3 => {
    const squat = at.mul(vec3(1, squash, 1));
    return vec3(
      dot(squat, vec3(0.8, 0.36, -0.48)),
      dot(squat, vec3(-0.6, 0.48, -0.64)),
      dot(squat, vec3(0, 0.8, 0.6)),
    ) as unknown as V3;
  };
  const unturn = (along: V3, squash: number): V3 =>
    vec3(0.8, 0.36, -0.48)
      .mul(along.x)
      .add(vec3(-0.6, 0.48, -0.64).mul(along.y))
      .add(vec3(0, 0.8, 0.6).mul(along.z))
      .mul(vec3(1, squash, 1)) as unknown as V3;
  // A clump at a point of its lattice, as scatterPuff and scatterClumps in GLSL: its light, and
  // how its relief changes there.
  const clumps = (at: V3, up: readonly [number, number, number]): { light: F; slope: V3 } => {
    // The lattice bent before it is read, so clumps do not stand in rows.
    const bend = at.mul(PUFF_BEND_RATE).toVar();
    const bent = at.add(sin(bend.yzx.add(vec3(1.3, 2.9, 5.2))).mul(PUFF_BEND)).toVar();
    const cell = floor(bent.sub(0.5)).toVar();
    const within = bent.sub(cell).toVar();
    const first = float(16).toVar();
    const second = float(16).toVar();
    const toFirst = vec3(0).toVar();
    const toSecond = vec3(0).toVar();
    const seed = float(0).toVar();
    for (let z = 0; z < 2; z++)
      for (let y = 0; y < 2; y++)
        for (let x = 0; x < 2; x++) {
          const c = cell.add(vec3(x, y, z));
          const h = hash(vec2(c.x.add(c.z.mul(37)), c.y.sub(c.z.mul(17))) as unknown as V2);
          const r = vec3(x, y, z)
            .add(0.2)
            .add(fract(vec3(1, 61, 127).mul(h)).mul(0.6))
            .sub(within)
            .toVar();
          const d = dot(r, r).toVar();
          // By arithmetic, not by branches: see scatterPuff.
          const closest = step(d, first).toVar();
          const closer = closest.oneMinus().mul(step(d, second)).toVar();
          toSecond.assign(mix(mix(toSecond, r, closer), toFirst, closest));
          second.assign(mix(mix(second, d, closer), first, closest));
          toFirst.assign(mix(toFirst, r, closest));
          first.assign(mix(first, d, closest));
          seed.assign(mix(seed, h, closest));
        }
    const d1 = sqrt(first).toVar();
    const d2 = sqrt(second).toVar();
    const gap = d2.sub(d1).toVar();
    const t = clamp(gap.div(PUFF_GAP_WIDTH), 0, 1).toVar();
    const face = t.mul(t).mul(t.mul(-2).add(3)).toVar();
    const u = clamp(d1.div(0.7), 0, 1).toVar();
    const dome = u.mul(u).mul(u.mul(-2).add(3)).mul(-0.6).add(1);
    const nearer = toFirst.div(max(d1, 0.0001)).negate().toVar();
    const farther = toSecond.div(max(d2, 0.0001)).negate();
    const along = farther
      .sub(nearer)
      .mul(t.mul(t.oneMinus()).mul(6 / PUFF_GAP_WIDTH))
      .mul(dome)
      .sub(nearer.mul(face.mul(u.mul(u.oneMinus())).mul(3.6 / 0.7)))
      .toVar();
    // That was along the bent lattice; back to the lattice itself.
    const slope = along.add(
      along.zxy.mul(cos(bend.add(vec3(5.2, 1.3, 2.9)))).mul(PUFF_BEND * PUFF_BEND_RATE),
    );
    // 1 at the clump's top, -1 at its underside, 0 through its middle.
    const side = dot(nearer, vec3(...up))
      .mul(min(d1.div(0.25), 1))
      .toVar();
    const s = clamp(
      gap.div(mix(PUFF_GAP_WIDTH, PUFF_GAP_WIDTH * PUFF_SHADE_TOP, side.mul(0.5).add(0.5))),
      0,
      1,
    ).toVar();
    const lit = side
      .mul(PUFF_LIFT)
      .add(1)
      .mul(fract(seed.mul(419)).mul(2).sub(1).mul(PUFF_TONE).add(1));
    return {
      light: mix(PUFF_GAP, lit, s.mul(s).mul(s.mul(-2).add(3))) as unknown as F,
      slope: slope as unknown as V3,
    };
  };
  // 1 on a foliage mass (see SCATTER_MASS_UV), 0 elsewhere.
  const mass = step(0.94, uv().x).mul(step(0.7, uv().y)) as unknown as F;
  const p = q.xz.add(vec2(0.71, -0.53).mul(q.y)).toVar() as unknown as V2;
  // Each layer only where it still shows, so distant canopy skips its noise. The derivative
  // comes first, outside the branches.
  // xyz: the slope of a foliage mass's clumps; w: the factor on the surface's color.
  const shade = Fn(() => {
    const footprint = max(fwidth(q).length(), 0.0001).toVar();
    const plant = step(0.5, canopy).toVar();
    const leafFade = smoothstep(0.25, 0.6, footprint.div(LEAF)).oneMinus().toVar();
    const clumpFade = smoothstep(0.25, 0.6, footprint.div(CLUMP)).oneMinus().toVar();
    const leaf = float(0).toVar();
    If(leafFade.greaterThan(0), () => {
      leaf.assign(
        noise(p.div(LEAF) as unknown as V2)
          .sub(0.5)
          .mul(leafFade),
      );
    });
    If(clumpFade.greaterThan(0), () => {
      leaf.addAssign(
        noise(p.div(CLUMP).add(17) as unknown as V2)
          .sub(0.5)
          .mul(0.7)
          .mul(clumpFade),
      );
    });
    const height = clamp(canopy.sub(1), 0, 1);
    // Boughs: a darker band between tiers, so a crown reads as layered rather than smooth.
    const tierFade = smoothstep(0.25, 0.6, footprint.div(TIER)).oneMinus().toVar();
    const tier = float(0).toVar();
    If(tierFade.greaterThan(0), () => {
      // The clump noise wobbles each tier so no crown carries regular stripes.
      const wobble = noise(p.div(CLUMP).add(41) as unknown as V2).sub(0.5);
      tier.assign(
        pow(
          cos(
            q.y
              .div(TIER)
              .add(wobble.mul(0.8))
              .mul(2 * Math.PI),
          )
            .mul(0.5)
            .add(0.5),
          3,
        ).mul(tierFade),
      );
    });
    const occlusion = mix(
      1,
      mix(0.72, 1.08, smoothstep(0, 0.95, height)).mul(tier.mul(0.16).oneMinus()),
      plant,
    );
    const foliage = float(1).toVar();
    // How the leaves' relief changes here, along the model's axes: scatterSlope in GLSL.
    const slope = vec3(0).toVar();
    If(mass.greaterThan(0.5), () => {
      // As scatterFactor in GLSL: leaves near the camera, clumps past the sprays.
      const [fadeFrom, fadeTo] = FOLIAGE_GRAIN_FADE;
      const sprayFade = smoothstep(fadeFrom, fadeTo, footprint.div(FOLIAGE_SPRAY))
        .oneMinus()
        .toVar();
      const singleFade = smoothstep(fadeFrom, fadeTo, footprint.div(FOLIAGE_LEAF))
        .oneMinus()
        .toVar();
      const far = sprayFade.oneMinus().toVar();
      const puffFade = smoothstep(0.3, 0.8, footprint.div(PUFF)).oneMinus().toVar();
      const leafy = float(FOLIAGE_MEAN).toVar();
      const leafyTilt = vec3(0).toVar();
      If(sprayFade.greaterThan(0), () => {
        const c = turn(q, FOLIAGE_FLAT).div(FOLIAGE_CLUSTER).toVar() as unknown as V3;
        const field = valueNoise(c);
        const spray = float(0.5).toVar();
        const leaves = float(0.5).toVar();
        const tilt = vec3(0).toVar();
        If(sprayFade.greaterThan(0), () => {
          const grain = grainOf(
            c.mul(FOLIAGE_CLUSTER / FOLIAGE_SPRAY).add(vec3(31, 17, 5)) as unknown as V3,
            sprayFade as unknown as F,
          );
          spray.assign(grain.value);
          tilt.addAssign(grain.slope.mul(sprayFade.mul(FOLIAGE_SPRAY_RELIEF / FOLIAGE_SPRAY)));
        });
        If(singleFade.greaterThan(0), () => {
          const grain = grainOf(
            c.mul(FOLIAGE_CLUSTER / FOLIAGE_LEAF).add(vec3(13, 29, 3)) as unknown as V3,
            singleFade as unknown as F,
          );
          leaves.assign(grain.value);
          tilt.addAssign(grain.slope.mul(singleFade.mul(FOLIAGE_LEAF_RELIEF / FOLIAGE_LEAF)));
        });
        const grain = mix(spray, leaves, FOLIAGE_LEAF_SHARE).toVar();
        const cluster = smoothstep(
          FOLIAGE_GAP_FROM,
          FOLIAGE_GAP_TO,
          field.value.add(grain.sub(0.5).mul(FOLIAGE_RAGGED)),
        ).toVar();
        const top = clamp(
          dot(field.slope, vec3(0.36, 0.48, 0.8))
            .negate()
            .div(FOLIAGE_SLOPE),
          -1,
          1,
        );
        leafy.assign(
          mix(FOLIAGE_GAP_LIGHT, 1, cluster)
            .mul(top.mul(cluster).mul(FOLIAGE_LIFT).add(1))
            .mul(grain.mul(2).sub(1).mul(FOLIAGE_GRAIN).add(1))
            .mul(FOLIAGE_MEAN / FOLIAGE_SAMPLED_MEAN),
        );
        leafyTilt.assign(tilt);
      });
      const distant = float(FOLIAGE_FAR_MEAN).toVar();
      const clumpTilt = vec3(0).toVar();
      If(far.greaterThan(0).and(puffFade.greaterThan(0)), () => {
        const clump = clumps(turn(q, PUFF_FLAT).div(PUFF) as unknown as V3, [0.36, 0.48, 0.8]);
        distant.assign(mix(distant, clump.light.mul(FOLIAGE_FAR_MEAN / PUFF_MEAN), puffFade));
        clumpTilt.assign(clump.slope.mul(puffFade.mul(PUFF_RELIEF / PUFF)));
      });
      foliage.assign(mix(leafy, distant, far));
      slope.assign(mix(unturn(leafyTilt, FOLIAGE_FLAT), unturn(clumpTilt, PUFF_FLAT), far));
    });
    const leaves = plant.mul(mass.add(step(0.94, uv().x).oneMinus()));
    const bounce = leaves.mul(clumpFade).mul(height.oneMinus()).mul(tier.oneMinus());
    return vec4(
      slope,
      leaf
        .mul(mix(0.12, 0.4, plant))
        .add(1)
        .mul(occlusion.add(bounce.mul(0.36)))
        .mul(foliage),
    );
  })().toVar() as unknown as Node<'vec4'>;
  const factor = shade.w as unknown as F;
  const material = new MeshStandardNodeMaterial(parameters());
  material.name = 'worldgen:models';
  // A prop's own finish, as in the GLSL path.
  const finish = canopy.negate().sub(1).toVar() as unknown as F;
  const metal = floor(finish.mul(0.5)).toVar() as unknown as F;
  const finished = step(0.0001, finish) as unknown as F;
  material.roughnessNode = mix(MATT, finish.sub(metal.mul(2)), finished) as unknown as F;
  material.metalnessNode = metal.mul(0.1).mul(finished) as unknown as F;
  const color = materialColor as unknown as Node<'vec4'>;
  material.colorNode = vec4(color.rgb.mul(factor), color.a);
  // The normal of a foliage mass under its leaves, as scatterBump in GLSL: tilted down the slope
  // of their relief, carried from the model's axes into view by the pixel's own two edges.
  material.normalNode = Fn(() => {
    const a = dFdx(q).toVar();
    const b = dFdy(q).toVar();
    const viewA = dFdx(positionView).toVar();
    const viewB = dFdy(positionView).toVar();
    const aa = dot(a, a).toVar();
    const ab = dot(a, b).toVar();
    const bb = dot(b, b).toVar();
    const det = max(aa.mul(bb).sub(ab.mul(ab)), 1e-14);
    const ga = dot(shade.xyz, a).toVar();
    const gb = dot(shade.xyz, b).toVar();
    const tilt = viewA
      .mul(ga.mul(bb).sub(gb.mul(ab)))
      .add(viewB.mul(gb.mul(aa).sub(ga.mul(ab))))
      .div(det);
    return normalize(normalViewGeometry.sub(tilt));
  })();
  // The cut is a node, not `alphaTest`: Three copies each shadow caster's `alphaTest` onto the
  // light's one shadow-pass material, and every switch between a carded and a solid caster
  // bumped that material's version, so every caster after it rebuilt its render-object key
  // each frame (milliseconds of main thread at street level). The shadow mask samples the atlas
  // itself: in the shadow pass `materialColor` is the shadow material's own color, without the
  // atlas, and every card then cast its whole quad, a hard star of a shadow under each crown.
  material.alphaTest = 0;
  material.alphaTestNode = float(SCATTER_ALPHA_CUT);
  material.maskShadowNode = texture(material.map as THREE.Texture, uv()).a.greaterThanEqual(
    SCATTER_ALPHA_CUT,
  );
  // Sunlight through the leaves (NODE_LEAF_THROUGH), in place of the GLSL path's scatterThrough.
  // The sun is the light that casts the shadows, or the only one there is where a low quality
  // casts none.
  material.emissiveNode = Fn((_inputs: unknown[], builder: NodeBuilder): V3 => {
    const suns = (builder.lightsNode?.getLights() ?? []).filter(
      (light): light is THREE.DirectionalLight =>
        (light as THREE.DirectionalLight).isDirectionalLight === true,
    );
    const sun = suns.find((light) => light.castShadow) ?? suns[0];
    if (sun === undefined) return vec3(0) as unknown as V3;
    // Three's own per-render uniforms, as for the stand shade below.
    const shared = <T>(property: string, type: string): T =>
      (reference(property, type, sun) as unknown as { setGroup(group: unknown): T }).setGroup(
        renderGroup,
      );
    const light = shared<V3>('color', 'color').mul(shared<F>('intensity', 'float'));
    const through = mix(
      NODE_LEAF_THROUGH_ALL,
      1,
      clamp(dot(normalView, lightTargetDirection(sun)).negate(), 0, 1),
    );
    const leaves = step(0.5, canopy).mul(step(0.94, uv().x).oneMinus().add(mass));
    return color.rgb
      .mul(factor)
      .mul(vec3(...NODE_LEAF_THROUGH_TINT))
      .mul(light)
      .mul(leaves.mul(through).mul(NODE_LEAF_THROUGH / Math.PI)) as unknown as V3;
  })();
  // No uniforms of its own: replayed render bundles need not refresh every batch each frame.
  // (Lying snow reads the renderer's, which live in its render group.)
  material.userData.bundleStatic = true;
  // The sun a crown gets on a distant level, as scatterStandShade in the GLSL path. Without it
  // those levels stood fully lit, and a forest seen from the air was far paler than on WebGL.
  // The sun is the scene's shadow-casting directional light; its direction and its shadow's
  // intensity are three's own per-render uniforms, so the material still has none of its own.
  const standShade = Fn((_inputs: unknown[], builder: NodeBuilder): F => {
    const sun = builder.lightsNode
      ?.getLights()
      .find(
        (light): light is THREE.DirectionalLight =>
          (light as THREE.DirectionalLight).isDirectionalLight === true && light.castShadow,
      );
    if (sun === undefined) return float(1) as unknown as F;
    const plant = step(0.5, canopy);
    const height = clamp(canopy.sub(1), 0, 1);
    // r184's typings leave out both methods used here, which three's own light nodes call.
    const up = (
      cameraViewMatrix as unknown as { transformDirection(direction: Node): V3 }
    ).transformDirection(vec3(0, 1, 0));
    const sunHeight = dot(lightTargetDirection(sun), up);
    const low = mix(STAND_SHADE_LOW, STAND_SHADE_HIGH, smoothstep(0.15, 0.95, sunHeight));
    const shade = mix(1, mix(low, 1, smoothstep(0.55, 1, height)), plant);
    // Only while the sun's shadows are drawn: a parked map shades the near levels no more.
    const drawn = (
      reference('intensity', 'float', sun.shadow) as unknown as { setGroup(group: unknown): F }
    ).setGroup(renderGroup);
    return mix(1, shade, drawn) as unknown as F;
  })();
  distantShadowTerms.set(material, standShade as unknown as Node<'float'>);
  return enableSnowCover(material, SCATTER_SNOW, SCATTER_SNOW_FACING);
}

/**
 * Write the `canopy` attribute: relative height for plants (1 at the base to 2 at the top), 0 for
 * everything else. Every geometry the scatter material draws carries it, so all share a program.
 * A geometry without atlas coordinates also gets the solid `uv` (see `SCATTER_SOLID_UV`).
 */
export function setScatterCanopy(geometry: THREE.BufferGeometry, plant: boolean): void {
  const position = geometry.getAttribute('position');
  if (geometry.getAttribute('uv') === undefined) {
    const uvs = new Float32Array((position?.count ?? 0) * 2);
    for (let i = 0; i < uvs.length; i += 2) {
      uvs[i] = SCATTER_SOLID_UV[0];
      uvs[i + 1] = SCATTER_SOLID_UV[1];
    }
    geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  }
  if (geometry.getAttribute(SCATTER_CANOPY_ATTRIBUTE) !== undefined) return;
  const values = new Float32Array(position?.count ?? 0);
  if (plant && position !== undefined && position.count > 0) {
    if (geometry.boundingBox === null) geometry.computeBoundingBox();
    const box = geometry.boundingBox as THREE.Box3;
    const span = Math.max(0.01, box.max.y - box.min.y);
    for (let i = 0; i < position.count; i++)
      values[i] = 1 + Math.min(1, Math.max(0, (position.getY(i) - box.min.y) / span));
  }
  geometry.setAttribute(SCATTER_CANOPY_ATTRIBUTE, new THREE.BufferAttribute(values, 1));
}
