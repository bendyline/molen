/**
 * Hand-written contract for a validated (defaults-applied) `molen/archstyle@1` document: how to
 * turn any outline plus metrics plus a seed into a building recipe. The Zod schema in
 * archstyle-schema.ts is the validation engine; keep the two in sync.
 */

import type { GlassTintName } from './glass-tint';
import type { LotPlanChoice } from './lot-plans';
import type { SelectionWhen } from './rules';

export interface NumberRange {
  min: number;
  max: number;
}

/**
 * `half-hip` is a gable whose peak is clipped back to a small hip (a jerkinhead: Germany, the
 * Alps, France). `gablet` is a hip roof with a little gable under each end of its ridge (a Dutch
 * gable; East Asia's hip-and-gable).
 */
export type ArchRoofType =
  | 'flat'
  | 'gable'
  | 'hip'
  | 'half-hip'
  | 'gablet'
  | 'pyramid'
  | 'shed'
  | 'mansard'
  | 'gambrel';

export const ARCH_ROOF_TYPES: readonly ArchRoofType[] = [
  'flat',
  'gable',
  'hip',
  'half-hip',
  'gablet',
  'pyramid',
  'shed',
  'mansard',
  'gambrel',
];

export type ArchMaterialPart = 'wall' | 'roof' | 'trim' | 'foundation' | 'window';

export type ArchLodFeature =
  | 'roof-shape'
  | 'roof-features'
  | 'facade-texture'
  | 'facade-bands'
  | 'props';

export const ARCH_LOD_FEATURES: readonly ArchLodFeature[] = [
  'roof-shape',
  'roof-features',
  'facade-texture',
  'facade-bands',
  'props',
];

export interface ArchApplicability {
  classes: string[];
  contextClasses?: string[];
  areaMin?: number;
  areaMax?: number;
  notes?: string;
}

export interface ArchHeightRule {
  when?: SelectionWhen;
  levels?: NumberRange;
  height?: NumberRange;
}

export interface ArchMassing {
  floorHeight: NumberRange;
  groundFloorHeight?: NumberRange;
  /** Used only when a request has neither height nor levels; ordered; last rule is a catch-all. */
  heightFallback: ArchHeightRule[];
  groundFit: 'platform-average' | 'platform-max' | 'platform-min';
  foundation: { height: NumberRange; exposeOnSlope: boolean };
  wings: {
    split: 'none' | 'rectangles';
    maxWingSpan: number;
    minWingArea: number;
    secondaryHeightScale: NumberRange;
  };
  setbacks: Array<{ aboveHeight: number; inset: number }>;
  respectMinHeight: boolean;
}

export interface ArchRoofChoice {
  type: ArchRoofType;
  weight: number;
  when?: SelectionWhen;
  pitchDeg?: NumberRange;
  lowerPitchDeg?: NumberRange;
  overhang?: NumberRange;
  ridge?: 'long-axis' | 'short-axis';
  /** `of`: what its faces are made of (default `trim`); its coping is always trim. */
  parapet?: { height: NumberRange; thickness: number; of?: 'trim' | 'wall' };
  shedDirection?: 'downhill' | 'random' | 'long-axis';
}

export interface ArchRoofFeatures {
  dormers?: {
    probability: number;
    perRidgeMeters: number;
    style: 'gable' | 'shed';
    when?: SelectionWhen;
  };
  /**
   * A gable standing on one long wall of a ridged roof, its own ridge running back into the
   * slope: the front gable of a suburban house, a German Zwerchhaus.
   */
  crossGable?: {
    probability: number;
    /** Width of the gable as a share of the wall it stands on. */
    width: NumberRange;
    when?: SelectionWhen;
  };
}

export interface ArchRoof {
  perWing: boolean;
  ridge: 'long-axis' | 'short-axis';
  overhang: NumberRange;
  complexFootprint: 'flat' | 'wings';
  choices: ArchRoofChoice[];
  /** Roof for footprints the chosen pitched form cannot cover: flat, or slopes up to a deck. */
  fallback: 'flat' | 'hipped';
  /** Ridge of a building with party walls: across the row (`between`) or gable to the street. */
  partyRidge?: 'between' | 'along';
  features?: ArchRoofFeatures;
}

/**
 * What stands over a window: a plain stone `lintel`; a splayed brick or stone `jack` arch; a lintel
 * with a `keystone`; a `cornice` on the wall; a triangular `pediment` or a `segmental` one, or the
 * two `alternating` bay by bay; a `hood` mould that turns down beside the head.
 */
export type ArchWindowHead =
  | 'none'
  | 'lintel'
  | 'jack'
  | 'keystone'
  | 'cornice'
  | 'pediment'
  | 'segmental'
  | 'alternating'
  | 'hood';

export const ARCH_WINDOW_HEADS: readonly ArchWindowHead[] = [
  'none',
  'lintel',
  'jack',
  'keystone',
  'cornice',
  'pediment',
  'segmental',
  'alternating',
  'hood',
];

export type ArchArchShape = 'round' | 'segmental' | 'pointed' | 'horseshoe';

export const ARCH_ARCH_SHAPES: readonly ArchArchShape[] = [
  'round',
  'segmental',
  'pointed',
  'horseshoe',
];

/**
 * The carved and applied ornament of an architectural style, on a building's fronts (its free
 * outer walls of any length; a courtyard's walls and party walls have none). Everything is fitted
 * to the building's own bays, storeys and height, drawn in its own trim or wall material, and
 * bounded per building. A list is a choice made once per building, and a `probability` a share of
 * buildings, so one style is a street of different houses.
 */
export interface ArchOrnament {
  /** What it is made of: the trim (default), or the wall's own stone, a shade lighter. */
  material?: 'trim' | 'wall';
  /** Over the windows of the principal floor (the first above the ground), and of those above. */
  heads?: { principal?: ArchWindowHead[]; upper?: ArchWindowHead[] };
  /** Windows with arched heads, on which floors above the ground. */
  arches?: { floors: 'principal' | 'top' | 'all'; shape: ArchArchShape };
  /**
   * A ground floor of large openings, one to a bay, in place of the style's windows there: arched
   * (`arcade`) or square under a fascia (`shops`).
   */
  ground?: { form: 'arcade' | 'shops'; shape?: ArchArchShape };
  /** Courses of channelled stone over this many storeys from the ground, meters to a course. */
  rustication?: { floors: number; course: number };
  /** Dressed stones up the ends of each front, long and short by turns. */
  quoins?: boolean;
  /** A giant order between the windows: flat pilasters or engaged half-columns. */
  order?: { form: 'pilaster' | 'column'; every: number; from: 'ground' | 'first' };
  /** String courses: over the ground floor, there and under the top floor, or at every floor. */
  belts?: 'ground' | 'ends' | 'all';
  /** The crowning cornice, in place of `bands.cornice`: its height and reach, meters. */
  cornice?: {
    form: 'plain' | 'dentil' | 'modillion' | 'bracket';
    height: number;
    depth: number;
  };
  /** A flat roof's parapet: a balustrade between piers, or panels between them. */
  parapet?: 'balustrade' | 'panels';
  /** A pediment over the middle bays of the longest front. */
  pediment?: { form: 'triangular' | 'segmental'; probability: number };
  /** A columned porch in front of the door, this many storeys high, under a pediment. */
  portico?: { columns: number; depth: number; storeys: number; probability: number };
  /**
   * A shaped gable: over the end of a gabled roof that faces the street (`end`), or standing on
   * the middle of a long front (`centre`).
   */
  gable?: { form: 'stepped' | 'bell' | 'mission'; at: 'end' | 'centre'; probability: number };
  /** Windows in a mansard's steep slope, one to every so many bays. */
  dormers?: { every: number; head: 'pediment' | 'segmental' | 'flat' };
  /** Windows projecting from the wall, stacked up the front, one to every so many bays. */
  oriels?: {
    form: 'box' | 'canted';
    every: number;
    depth: number;
    from: 'ground' | 'first';
    probability: number;
  };
  /**
   * Balconies of iron or stone: running the length of the principal floor, or of that and the
   * top floor (`ends`), and a guard at each other window.
   */
  balconies?: {
    form: 'iron' | 'stone';
    runs: 'none' | 'principal' | 'ends';
    windows: boolean;
    /**
     * Balconies of single flats, one above another at every so many bays, behind a solid parapet
     * or a railing; `awnings` is the share with a blind drawn out over them.
     */
    stacks?: { every: number; depth: number; railing: 'solid' | 'open'; awnings?: number };
  };
  /** Upright piers between the bays, rising past the roof by `crown` meters. */
  piers?: { every: number; depth: number; crown: number; spandrels: boolean };
  /** Shade: shelves over the windows, upright fins, both (`grid`), or a lattice at each window. */
  screens?: { form: 'shelves' | 'fins' | 'grid' | 'lattice'; depth: number };
  /** The frame of the entrance. */
  portal?: 'cornice' | 'pediment' | 'segmental' | 'arch';
  /** A domed turret on a street corner. */
  turret?: { probability: number };
}

/** Metric facade ornament, fitted to actual bays and omitted when facade-bands is dropped. */
export interface ArchFacadeDetails {
  /** Visual ground entrance when no structural interior opening already supplies one. */
  entrance?: { width: number; height: number; style: 'single' | 'double' | 'service' };
  shutters?: boolean;
  /** Colors shutters and the door leaf are painted, one per building; default the trim darkened. */
  paint?: string[];
  /** Trim boards up each outside wall corner. */
  cornerBoards?: boolean;
  balconies?: { depth: number; railing: 'open' | 'solid'; every: number };
  framing?: { style: 'timber' | 'pilasters'; width: number };
  awnings?: { depth: number };
  veranda?: { depth: number; columns: boolean };
  /** A step in front of the entrance under a small canopy, on a seeded share of buildings. */
  porch?: { probability: number; depth: number; canopy: 'none' | 'flat' | 'pitched' };
  /** The ornament of an architectural style; see {@link ArchOrnament}. */
  ornament?: ArchOrnament;
}

export interface ArchFacade {
  bays: { width: NumberRange; cornerMargin: number };
  windows: {
    style: 'punched' | 'ribbon' | 'grid' | 'none';
    width: NumberRange;
    height: NumberRange;
    sill: NumberRange;
    probabilityPerBay: number;
    groundFloor: 'same' | 'storefront' | 'none';
    /** Tints the glass is drawn from; without it any, by window rhythm and wall (glass-tint.ts). */
    glass?: GlassTintName[];
  };
  bands: {
    base: { height: NumberRange };
    floorLines: boolean;
    cornice?: { height: number };
  };
  details?: ArchFacadeDetails;
}

export interface ArchMaterialChoice {
  ref: string;
  weight: number;
  /** Key of `palettes` that tints this choice instead of the part palette. */
  palette?: string;
  /** Meters per texture repeat [u, v] for this choice instead of the part scale. */
  uvScale?: [number, number];
}

export interface ArchMaterialSpec {
  choices: ArchMaterialChoice[];
  /** Key of `palettes` used to tint this part. */
  palette?: string;
  tint: 'multiply' | 'none';
  uv: 'meters' | 'cell';
  /** Meters per texture repeat [u, v] when `uv` is `meters`. */
  uvScale?: [number, number];
  uvOffset: 'cell' | 'meters' | 'none';
  uvMirror: boolean;
}

export interface ArchPaletteEntry {
  color: string;
  weight: number;
  name?: string;
}

export interface ArchPalette {
  entries: ArchPaletteEntry[];
  jitter: { hue: number; saturation: number; lightness: number };
}

export type ArchPropAnchor = 'roof-ridge' | 'roof-flat' | 'roof-edge' | 'wall-any' | 'ground-any';

export interface ArchProp {
  id: string;
  model: string;
  anchor: ArchPropAnchor;
  probability: number;
  count: NumberRange;
  perAreaM2?: number;
  when?: SelectionWhen;
  roof?: ArchRoofType[];
  spacing: number;
  margin: number;
  scale: NumberRange;
  yaw: 'align-wall' | 'random' | 'fixed';
  tintPalette?: string;
  lodTier: number;
}

export interface ArchLodTier {
  minTier: number;
  keep: ArchLodFeature[];
}

/**
 * The street pattern of lots a style invents where no building is mapped. Without it a lot is a
 * house in a yard. A world binding reads it; the generator itself never invents a lot.
 */
export interface ArchLots {
  /** Detached lots fill most of their frontage, close to the street. */
  compact?: boolean;
  /** Share of invented blocks built as rows, fronts wall to wall at the street (0..1). */
  rows?: number;
  /** Buildings to each 16 m of a row frontage. */
  units?: { min: number; max: number };
  /** How far a row front stands behind the street's footway, meters. */
  setback?: NumberRange;
  /** Depth of a row building, meters. */
  depth?: NumberRange;
  /** Storeys of a row building. */
  levels?: NumberRange;
  /** Share of row frontages left open (0..1). */
  gap?: number;
  /**
   * Share of invented houses in yards with a second storey (0..1); a block leans one way by up
   * to 0.15 either side. Default 0.3.
   */
  upper?: number;
}

export interface ArchStyleDoc {
  /** Weighted boundary treatments for inferred residential lots; `none` leaves a yard open. */
  lotFences?: Array<{ kind: 'none' | 'timber' | 'masonry' | 'rail'; weight: number }>;
  /** Weighted resizable plans for vacant lots; never alters a supplied mapped outline. */
  lotPlans?: LotPlanChoice[];
  /** How invented lots are laid out along a street; see {@link ArchLots}. */
  lots?: ArchLots;
  format: 'molen/archstyle@1';
  id: string;
  title: string;
  doc?: string;
  /** Bump to re-roll every building using this style. */
  version: number;
  applicability: ArchApplicability;
  massing: ArchMassing;
  roof: ArchRoof;
  facade: ArchFacade;
  materials: {
    wall: ArchMaterialSpec;
    roof: ArchMaterialSpec;
    /** Replaces `roof` when the style resolves a flat roof (a flat choice or the flat fallback). */
    flatRoof?: ArchMaterialSpec;
    trim: ArchMaterialSpec;
    foundation: ArchMaterialSpec;
    window?: ArchMaterialSpec;
  };
  palettes: Record<string, ArchPalette>;
  props: ArchProp[];
  lod: { tiers: ArchLodTier[] };
}
