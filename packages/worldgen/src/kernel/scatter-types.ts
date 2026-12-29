/** Hand-written contract for a validated (defaults-applied) `molen/scatter@1` document. */

import type { NumberRange } from './archstyle-types';

/**
 * Least distance between two plants as a share of their cells' size: each is moved at random by up
 * to the rest of its cell. A rule's `minSpacing` over this is the smallest cell it is sampled on.
 */
export const SPACING_PER_CELL = 0.3;

/**
 * How far plants of a rule with a `standHeight` shrink and grow to the height observed: a wood cut
 * low by wind or cutting is a third of its species' height, and few outgrow it by a third.
 */
export const SCATTER_HEIGHT_FIT: readonly [number, number] = [0.3, 1.35];

export interface ScatterAvoid {
  roads: number;
  buildings: number;
  water: number;
}

export interface ScatterLod {
  /** Keep fraction per detail tier (index 0 = full detail); non-increasing. */
  keepByTier: number[];
  maxInstancesPerBatch: number;
  /**
   * Largest crown widening (at least 1) that holds canopy and understory cover while a coarser
   * tier or an instance budget thins the instances: kept ones widen by 1/sqrt(the kept share) up to
   * this factor, and grow by its square root in height. Omitted means 1, no growth.
   */
  coverGrowth?: number;
}

export interface ScatterTint {
  hue: number;
  saturation: number;
  lightness: number;
}

export interface ScatterAltitude {
  min?: number;
  max?: number;
  /**
   * Meters of height, centered on each limit, over which plants thin to none: a wood changes its
   * trees up a hillside, not along a contour. Two rules that meet at one limit with the same fade
   * hold the stand's density between them.
   */
  fade?: number;
}

export interface ScatterPopulation {
  /** Asset id (pack or imported namespace) or `builtin:<name>`. */
  model: string;
  /** Interchangeable forms, sampled independently of species and placement. Under the model
   * budget, unretained variants use model. All forms must suit the same habitat/scale bounds. */
  variants?: Array<{ model: string; weight: number }>;
  weight: number;
  scale: NumberRange;
  /** Independent multiplier of X/Z scale (crown width/bushiness); defaults to 1. */
  widthScale?: NumberRange;
  /**
   * Crown width in meters of the model at scale 1. A `crowns` rule fits the plant to the width
   * of the crown it stands on with it; `scale` then varies its height alone.
   */
  width?: number;
  yaw: 'random' | 'none' | 'rows';
  align: 'up' | 'normal';
  tint?: ScatterTint;
  slopeMax?: number;
  altitude?: ScatterAltitude;
}

export interface ScatterClustering {
  /** Noise wavelength in meters. */
  scale: number;
  /** Noise value below which density is zero. */
  threshold: number;
  /** Steepness of the density ramp above the threshold. */
  contrast: number;
  seedOffset: number;
  /** Optional common density field across layers of this document. Placement seeds stay independent. */
  sharedSeed?: number;
  /** Smaller wavelength for clumps inside the broad density patches, meters. */
  detailScale?: number;
}

/** One kind of crown of a closed wood (`ScatterRule.stand`). */
export interface ScatterStandCrown {
  /** Asset id or `builtin:<name>` of the tree under it. */
  model: string;
  weight: number;
  /** Least and greatest width, meters. */
  width: [number, number];
  /** Least and greatest height, as shares of the rule's `standHeight`. */
  height: [number, number];
}

/** What a closed wood's canopy is made of; see `ScatterRule.stand`. */
export interface ScatterStand {
  /** Meters from one crown to the next, about: a hundred meters' square holds 10,000 / its square. */
  spacing: number;
  /** Share of the crowns missing, where a tree has fallen. Default none. */
  gaps?: number;
  crowns: ScatterStandCrown[];
}

export interface ScatterRule {
  id: string;
  classes: string[];
  notClasses?: string[];
  densityPerHectare: number;
  minSpacing: number;
  /** Regular cultivation grid, anchored in the same global frame as natural scatter. */
  rows?: { spacing: number; interval: number; angle: number; jitter: number; headland?: number };
  /** Require mapped water within this horizontal distance; never invent an oasis from climate. */
  nearWater?: { maxDistance: number; classes?: string[] };
  /**
   * Require no mapped water within this horizontal distance: the complement of `nearWater`, so a
   * habitat can grow one stand along the water and another inland without the two overlapping.
   */
  awayFromWater?: { minDistance: number; classes?: string[] };
  clustering?: ScatterClustering;
  /**
   * Follow the tree cover the host observes: `densityPerHectare` is for ground with `full` of it
   * under trees, thinner ground gets the share of it that covers as much, and ground nobody
   * observed gets the share `unknown`.
   */
  canopy?: { full: number; unknown: number };
  /**
   * Height in meters of the rule's taller plants as authored. Where the host observes how tall the
   * trees stand (`ScatterSampleInput.canopyHeightAt`), the plants scale by the ratio, from
   * `SCATTER_HEIGHT_FIT[0]` to `[1]` of their size: a low one keeps a relatively wide crown (the
   * square root of the ratio) and the stand closes up to cover as much, as far as
   * `densityPerHectare` allows. Omitted, or where nothing was observed, plants keep their size.
   */
  standHeight?: number;
  /**
   * Draw the rule's ground as a closed canopy: patches of crowns that meet, the same ones at every
   * detail tier and distance (`ScatterSample.stands`), in place of `densityPerHectare` single trees
   * thinned to a budget. Needs `standHeight`, a lattice (`ScatterFrame.cell`) and room for patches
   * (`ScatterBudget.maxStands`); without them the rule plants its `populations` as ever. A stand has
   * no clustering, rows or edges: the ground's label, its clearances, slope, altitude, tree line and
   * observed cover decide where a crown stands.
   */
  stand?: ScatterStand;
  /**
   * Gather the rule along the mapped edge of its own ground, as hedgerow trees stand round a field
   * and not in it: within `within` meters of the edge it plants for `gain` times the cover (of a
   * `canopy` rule's observed trees, else of its density), and away from it for `inside` times. Only
   * on ground of `classes`, where given: one rule can hedge fields and scatter over the rest.
   */
  edges?: { within: number; gain: number; inside: number; classes?: string[] };
  slopeMax?: number;
  altitude?: ScatterAltitude;
  avoid?: Partial<ScatterAvoid>;
  populations: ScatterPopulation[];
  /**
   * Stand one plant on each shrub crown the ground material paints (see `surface.detail`), at
   * its center and fitted to its width, instead of sampling `densityPerHectare`. Maps a ground
   * appearance class to the brush (0..1) the ground paints it with, normally the class's
   * `surface.detail` brush; other classes get no crowns. Up close the painted crown gives way to
   * the plant, so the shrub seen from the air is the one walked up to. Crowns are kept whole:
   * `keepByTier` only switches the rule off, and the plants come out apart from the rule's layer
   * (`ScatterSample.near`, `WorldgenBatchOutput.near`) for a host to draw near its camera, outside
   * every pool and cap but the batch's `maxNearInstances`.
   * Places nothing unless the host supplies the ground's crowns (`ScatterSampleInput.crowns`).
   */
  crowns?: Record<string, number>;
  lod?: Partial<ScatterLod>;
  /**
   * Trees, shoulder-height brush, and low ground detail have independent budget pools. `garden`
   * is planted ornamental vegetation (yards, parks, verges): its own pool, so a wood in the same
   * batch cannot thin a neighborhood's planting, nor the planting the wood's brush.
   */
  layer?: 'canopy' | 'understory' | 'groundcover' | 'agriculture' | 'garden';
}

/**
 * A season of a region's ground (`ScatterDoc.surface.seasons`): the months it lasts and the
 * colors labels take meanwhile. A season is what the ground is made of in those months (cured
 * grass is straw, not a pale shade of turf), so, like `surface.fixed`, a host's land palette does
 * not repaint its labels while it lasts.
 */
export interface ScatterSurfaceSeason {
  /** What the season is, for people: `dry summer`. */
  title: string;
  /**
   * Calendar months 1..12 north of the equator. South of it the same season falls six months
   * later (a Chilean or Cape dry summer is December to March), as molen's plant calendar has it.
   */
  months: number[];
  /** Label to `'#rrggbb'` while the season lasts (`open_ground` is also the surface's default). */
  colors: Record<string, string>;
}

/**
 * How sparsely a region's towns plant their streets (`ScatterDoc.streetTrees`): the share of the
 * street tree plan's trees (`planStreetTrees` in molen-terrain) kept where this rule set applies.
 * A share only drops trees of the default plan, never moves one, so the surface, which keeps its
 * furniture clear of that plan, still clears every tree.
 */
export interface ScatterStreetTrees {
  /** Share of a planted row's trees kept (whole 80 m patches; a pit in a row's place too). Default 1. */
  rowTrees?: number;
  /** Share of the front-yard trees by the street kept (a pit in a yard's place too). Default 1. */
  yardTrees?: number;
}

export interface ScatterDoc {
  format: 'molen/scatter@1';
  id: string;
  title: string;
  doc?: string;
  /** Bump to re-roll every placement of this rule set. */
  version: number;
  surface: {
    default: string;
    colors: Record<string, string>;
    /** Exact label to [brush speckle, bare patches] ground detail, each 0..1. */
    detail?: Record<string, [number, number]>;
    /**
     * Open water seen from above where this rule set applies (`'#rrggbb'`), from matched
     * orthophotos: deep, cold or turbid water reads far darker than the sky it reflects. A host
     * tints its water with the region's under its camera, as the real-world view does.
     */
    water?: string;
    /**
     * Still water's color where this rule set applies (rivers, canals, docks and basins), where it
     * is not `water`'s: a river carries its silt and algae past clear lakes and a blue sea.
     */
    river?: string;
    /**
     * A pond's color where this rule set applies, where it is neither: a village tank is dark
     * green with algae beside a brown river, a park's pond olive beside a blue bay.
     */
    pond?: string;
    /**
     * Labels of `colors` a host's land palette does not repaint where this rule set applies: what
     * the ground is made of in the region rather than a shade of the usual material (a school
     * ground of bare soil, a stone cemetery, paved yards where most regions have lawn). A host
     * palette (the real-world view's `style.landcover`) still restyles every other label.
     */
    fixed?: string[];
    /**
     * Colors some labels take for part of the year where this rule set applies: the straw of
     * unwatered grass in a dry summer (the Pacific Northwest's lowlands, the Mediterranean). Drawn
     * only when the host names a month (the real-world view's `vegetationMonth`); without one the
     * ground keeps `colors`, the green of the growing season. See `ScatterSurfaceSeason` and
     * `surfaceInMonth`.
     */
    seasons?: ScatterSurfaceSeason[];
  };
  defaults: { avoid: ScatterAvoid; slopeMax: number; lod: ScatterLod };
  rules: ScatterRule[];
  /** How this region's towns plant their streets; absent, the plan's defaults. */
  streetTrees?: ScatterStreetTrees;
}
