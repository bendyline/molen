/**
 * Recipe resolution: sample every look choice of one building from its style and seed. Each
 * aspect (massing, roof, materials, palettes, props) draws from its own named stream, so editing
 * one section of a style never reshuffles another.
 */

import { dmath } from '@bendyline/molen-kernel/determinism';
import type {
  ArchFacadeDetails,
  ArchLodFeature,
  ArchMaterialSpec,
  ArchPalette,
  ArchPropAnchor,
  ArchRoofChoice,
  ArchRoofType,
  ArchStyleDoc,
} from './archstyle-types';
import type { FacadeBands, FacadeWindows } from './facade';
import type { FootprintAnalysis } from './footprint';
import { glassTone } from './glass-tint';
import { tintToShow } from './material-means';
import { materialKey } from './mesh-buffers';
import { type BuildingMetrics, matchesWhen } from './rules';
import { parseColor, parseMaterialRef } from './schema-common';
import {
  aspectSeed,
  buildingSeedString,
  type PackIdentity,
  pickWeighted,
  sampleRange,
  unit01,
} from './seed';
import type { BuildingRequest, KnownSurface, MaterialSlot, RGB } from './types';

/** The one palette reference every flat-colored part collapses onto (color lives in vertices). */
export const WHITE_REF: string = 'palette:#ffffff';

/**
 * Tallest parapet drawn, meters, whatever the style asks for: low enough that a walker who lands
 * on a flat roof (bailing out of an aircraft, say) can jump onto it and over. The walk
 * controller's jump clears about 1.1 m; this keeps a margin below that, and
 * `examples/world-explorer/src/walk-parapets.test.ts` checks the two still agree.
 */
export const MAX_PARAPET_HEIGHT: number = 0.9;

/**
 * Largest opening in a tower's stage, meters: a bell tower is lit by a few small windows to a
 * tier, where its style's hall would have lights as tall as the wall.
 */
const TOWER_OPENING = { width: 1.1, height: 2.6 };
/** A spire's eaves: it stands on its stage's walls with little more than a drip edge, meters. */
const SPIRE_OVERHANG = 0.15;

/**
 * Pitches of a known roof its style has none of, degrees (a gambrel's and a mansard's lower slope
 * second): ordinary ones, since a map that names a form does not say how steep it is.
 */
const KNOWN_PITCH: Readonly<Record<Exclude<ArchRoofType, 'flat'>, readonly [number, number?]>> = {
  gable: [34],
  hip: [30],
  'half-hip': [42],
  gablet: [32],
  pyramid: [36],
  shed: [10],
  mansard: [22, 70],
  gambrel: [26, 62],
};
/** The forms that keep a region's pitch: a hipped roof beside gables is as steep as they are. */
const RIDGED: ReadonlySet<ArchRoofType> = new Set(['gable', 'hip', 'half-hip', 'gablet']);

/** The roof a building is known to have, in its style's own terms where the style has them. */
function knownRoof(style: ArchStyleDoc, type: ArchRoofType): ArchRoofChoice {
  const own = style.roof.choices.find((choice) => choice.type === type && choice.weight > 0);
  if (own !== undefined) return own;
  if (type === 'flat') return { type, weight: 1 };
  const [pitch, lower] = KNOWN_PITCH[type];
  const like = RIDGED.has(type)
    ? style.roof.choices.find((choice) => RIDGED.has(choice.type) && choice.pitchDeg !== undefined)
    : undefined;
  return {
    type,
    weight: 1,
    pitchDeg: like?.pitchDeg ?? { min: pitch - 3, max: pitch + 3 },
    ...(lower !== undefined ? { lowerPitchDeg: { min: lower - 3, max: lower + 3 } } : {}),
  };
}

/** A part's materials with the one a building is known to have in place of the style's. */
function knownSpec(spec: ArchMaterialSpec, known: KnownSurface | undefined): ArchMaterialSpec {
  if (known?.material === undefined) return spec;
  // The style's own choice of that material keeps its scale and its colors.
  const own = spec.choices.find((choice) => choice.ref === known.material);
  return {
    ...spec,
    choices: [
      {
        ...own,
        ref: known.material,
        weight: 1,
        ...(known.uvScale !== undefined ? { uvScale: known.uvScale } : {}),
      },
    ],
  };
}

export interface RecipeOptions {
  /** Replace every textured material by vertex colors (draw-call budgets). */
  collapseMaterials?: boolean;
  /**
   * With `collapseMaterials`, the material groups (`materialKey` of a part's slot and reference)
   * that stay textured all the same: the ones a batch already draws, which cost it no group.
   */
  keepMaterials?: ReadonlySet<string>;
}

export interface RecipePart {
  /** Material reference; palette refs are baked into `color` and become WHITE_REF. */
  ref: string;
  color: RGB;
  /**
   * The textured reference a part drawn flat stands for (`collapseMaterials`): `ref` is then
   * WHITE_REF, and `withFlattenedMeans` (distant-look.ts) gives `color` that texture's mean.
   */
  flattened?: string;
  tint: 'multiply' | 'none';
  uv: 'meters' | 'cell';
  uvScale: [number, number] | undefined;
  offsetU: number;
  offsetV: number;
  mirror: boolean;
}

export interface RecipeRoof {
  type: ArchRoofType;
  /** Rise per meter of run. */
  rise: number;
  lowerRise: number;
  overhang: number;
  ridge: 'long-axis' | 'short-axis';
  perWing: boolean;
  complexFootprint: 'flat' | 'wings';
  parapet?: { height: number; thickness: number; of?: 'trim' | 'wall' };
  shedDirection: 1 | -1;
  shedDownhill: boolean;
  dormers?: { perRidgeMeters: number; style: 'gable' | 'shed' };
  /**
   * A cross gable: its width as a share of the wall, where along the wall it stands (0..1 of the
   * room left for it) and which long wall carries it.
   */
  crossGable?: { width: number; at: number; side: 1 | -1 };
  /** What covers a footprint the pitched form cannot: a flat roof, or slopes up to a deck. */
  fallback: 'flat' | 'hipped';
  /** The footprint is wider than a ridge spans (`massing.wings.maxWingSpan`). */
  wide: boolean;
  /** Ridge direction for a building with party walls; see the archstyle's `roof.partyRidge`. */
  partyRidge?: 'between' | 'along';
}

export interface RecipeProp {
  id: string;
  model: string;
  anchor: ArchPropAnchor;
  count: number;
  scale: number;
  roof?: ArchRoofType[];
  spacing: number;
  margin: number;
  yaw: 'align-wall' | 'random' | 'fixed';
  lodTier: number;
  /** Instance tint from `tintPalette`; white without one. */
  color: RGB;
}

export interface BuildingRecipe {
  styleId: string;
  styleVersion: number;
  seed: string;
  floors: number;
  floorHeight: number;
  groundFloorHeight: number;
  /** Wall height above the platform, meters. */
  totalHeight: number;
  heightSource: 'height' | 'levels' | 'fallback';
  minHeight: number;
  groundFit: 'platform-average' | 'platform-max' | 'platform-min';
  foundationHeight: number;
  exposeFoundation: boolean;
  wingSplit: boolean;
  maxWingSpan: number;
  minWingArea: number;
  secondaryHeightScale: number;
  /** The style's `massing.setbacks`, lowest first (see tower-tops.ts). */
  setbacks: Array<{ aboveHeight: number; inset: number }>;
  roof: RecipeRoof;
  bayWidth: number;
  cornerMargin: number;
  parts: {
    wall: RecipePart;
    roof: RecipePart;
    trim: RecipePart;
    foundation: RecipePart;
    window: RecipePart;
  };
  facade: {
    windows: FacadeWindows | undefined;
    bands: FacadeBands | undefined;
    details?: ArchFacadeDetails;
    /** This building's pick from the style's `details.paint`, for shutters and the door leaf. */
    paint?: RGB;
  };
  lodKeep: ArchLodFeature[];
  /** Beyond the last declared tier: render as a tinted box. */
  box: boolean;
  props: RecipeProp[];
}

/**
 * sRGB tone of untinted window glass on flat (texture-less) levels, which draw it at
 * `TEXTURED_SURFACE_MEAN`: the blue-grey a textured pane shows on screen, the sky it reflects
 * included, a little darker so distant facades keep legible rows of windows. A tone of the pane's
 * base color alone drew mid-distance towers black, over twice as dark as the same glass up close.
 */
export const WINDOW_GLASS: readonly [number, number, number] = [0.5, 0.6, 0.71];

function clamp(value: number, lo: number, hi: number): number {
  return value < lo ? lo : value > hi ? hi : value;
}

function rgbToHsl(rgb: RGB): [number, number, number] {
  const [r, g, b] = rgb;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h / 6, s, l];
}

function hueToChannel(p: number, q: number, t: number): number {
  let x = t;
  if (x < 0) x += 1;
  if (x > 1) x -= 1;
  if (x < 1 / 6) return p + (q - p) * 6 * x;
  if (x < 1 / 2) return q;
  if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
  return p;
}

export function hslToRgb(h: number, s: number, l: number): RGB {
  if (s <= 0) return [l, l, l];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [hueToChannel(p, q, h + 1 / 3), hueToChannel(p, q, h), hueToChannel(p, q, h - 1 / 3)];
}

/** Weighted palette entry plus HSL jitter, all from one stream. */
export function samplePalette(palette: ArchPalette, seed: number, choiceSeed: number = seed): RGB {
  const index = pickWeighted(
    unit01(choiceSeed, 0),
    palette.entries.map((entry) => entry.weight),
  );
  const entry = palette.entries[index] ?? palette.entries[0];
  if (entry === undefined) return [1, 1, 1];
  const [h, s, l] = rgbToHsl(parseColor(entry.color));
  const jitter = palette.jitter;
  const hue = (((h + (unit01(seed, 1) * 2 - 1) * jitter.hue) % 1) + 1) % 1;
  const saturation = clamp(s + (unit01(seed, 2) * 2 - 1) * jitter.saturation, 0, 1);
  const lightness = clamp(l + (unit01(seed, 3) * 2 - 1) * jitter.lightness, 0, 1);
  return hslToRgb(hue, saturation, lightness);
}

/** Metrics a rule engine evaluates for one request + analysis. */
export function buildingMetrics(
  request: BuildingRequest,
  analysis: FootprintAnalysis,
): BuildingMetrics {
  return {
    labels: request.labels,
    ...(request.context !== undefined ? { context: request.context } : {}),
    ...(request.setting !== undefined ? { setting: request.setting } : {}),
    areaM2: analysis.area,
    perimeterM: analysis.perimeter,
    vertexCount: analysis.vertexCount,
    hasHoles: analysis.holes.length > 0,
    elongation: analysis.elongation,
    rectangularity: analysis.rectangularity,
    ...(request.height !== undefined ? { height: request.height } : {}),
    ...(request.levels !== undefined ? { levels: request.levels } : {}),
    wings: analysis.wings.length,
  };
}

function resolvePart(
  spec: ArchMaterialSpec,
  style: ArchStyleDoc,
  seed: string,
  part: string,
  /** Whether a textured reference is drawn as its vertex color instead. */
  flat: (ref: string) => boolean,
  /** The building's glass tone (`glassTone`), for the window part: else `WINDOW_GLASS`. */
  glass: readonly [number, number, number] = WINDOW_GLASS,
  construction = seed,
): RecipePart {
  const materialSeed = aspectSeed(seed, `material:${part}`);
  const choice =
    spec.choices[
      pickWeighted(
        unit01(
          construction === seed ? materialSeed : aspectSeed(construction, `material:${part}`),
          0,
        ),
        spec.choices.map((c) => c.weight),
      )
    ];
  const ref = choice?.ref ?? spec.choices[0]?.ref ?? 'palette:#cccccc';
  const paletteKey = choice?.palette ?? spec.palette;
  const palette = paletteKey !== undefined ? style.palettes[paletteKey] : undefined;
  const color: RGB =
    spec.tint === 'multiply' && palette !== undefined
      ? samplePalette(
          palette,
          aspectSeed(seed, `palette:${paletteKey}`),
          construction === seed ? undefined : aspectSeed(construction, `palette:${paletteKey}`),
        )
      : [1, 1, 1];
  const uvScale = choice?.uvScale ?? spec.uvScale;
  const scaleU = uvScale?.[0] ?? 4;
  let offsetU = 0;
  if (spec.uvOffset === 'meters') offsetU = unit01(materialSeed, 1) * scaleU;
  else if (spec.uvOffset === 'cell') offsetU = Math.floor(unit01(materialSeed, 1) * 4);
  // Flat colors never need their own mesh group: bake the hex into the vertex tint.
  const parsed = parseMaterialRef(ref);
  let finalRef = ref;
  let finalColor = color;
  let flattened: string | undefined;
  if (parsed?.kind === 'palette') {
    const hex = parseColor(parsed.ref);
    finalColor = [color[0] * hex[0], color[1] * hex[1], color[2] * hex[2]];
    finalRef = WHITE_REF;
  } else if (flat(ref)) {
    finalRef = WHITE_REF;
    flattened = ref;
    // Untinted glass gets its color from the texture; white would look like filled-in windows.
    if (part === 'window')
      finalColor = [glass[0] * color[0], glass[1] * color[1], glass[2] * color[2]];
  } else if (part === 'window' && spec.tint !== 'multiply') {
    // Textured glass carries the glass tone in its vertex color: the flat levels draw it, and
    // the client's building glass multiplies its texture by it over `WINDOW_GLASS` (the tint).
    finalColor = [glass[0], glass[1], glass[2]];
  }
  return {
    ref: finalRef,
    color: finalColor,
    ...(flattened !== undefined ? { flattened } : {}),
    tint: spec.tint,
    uv: spec.uv,
    uvScale: uvScale !== undefined ? [uvScale[0], uvScale[1]] : undefined,
    offsetU,
    offsetV: 0,
    mirror: spec.uvMirror && unit01(materialSeed, 2) < 0.5,
  };
}

/**
 * One building's facade rhythm, from streams 5 and 6 of its facade seed (so no earlier draw
 * moves). A grid facade is a curtain wall of thin mullions, or stands its panes between broad
 * piers, or runs them in bands over deep spandrels; each keeps close to the curtain wall's share
 * of glass, so a street's value holds while its rhythm changes. A ribbon's spandrel deepens by
 * up to a seventh of its window height. Punched and other windows keep the style's own sizes.
 */
function facadeRhythm(
  windows: FacadeWindows,
  bayWidth: number,
  floorHeight: number,
  facadeSeed: number,
): void {
  const pick = unit01(facadeSeed, 5);
  const amount = unit01(facadeSeed, 6);
  if (windows.style === 'grid') {
    const rhythm = pickWeighted(pick, [0.45, 0.3, 0.25]);
    if (rhythm === 1) {
      windows.pier = Math.min(bayWidth * 0.3, sampleRange({ min: 0.5, max: 0.68 }, amount));
      windows.spandrel = Math.min(floorHeight * 0.35, 0.42);
    } else if (rhythm === 2) {
      windows.pier = Math.min(bayWidth * 0.3, 0.14);
      windows.spandrel = Math.min(
        floorHeight * 0.35,
        sampleRange({ min: 0.85, max: 1.05 }, amount),
      );
    }
  } else if (windows.style === 'ribbon') {
    windows.height = Math.max(1.2, windows.height * (0.86 + 0.14 * amount));
  }
}

function degreesToRise(degrees: number): number {
  return dmath.tan((clamp(degrees, 5, 75) * dmath.PI) / 180);
}

const DEFAULT_WINDOW_PART: RecipePart = {
  ref: WHITE_REF,
  color: [...WINDOW_GLASS],
  tint: 'none',
  uv: 'cell',
  uvScale: undefined,
  offsetU: 0,
  offsetV: 0,
  mirror: false,
};

export function resolveBuildingRecipe(
  style: ArchStyleDoc,
  pack: PackIdentity,
  request: BuildingRequest,
  analysis: FootprintAnalysis,
  tier: number,
  options: RecipeOptions = {},
): BuildingRecipe {
  const collapse = options.collapseMaterials === true;
  const seed = buildingSeedString(pack, { id: style.id, version: style.version }, request.identity);
  const metrics = buildingMetrics(request, analysis);
  const massingSeed = aspectSeed(seed, 'massing');
  const floorHeight = sampleRange(style.massing.floorHeight, unit01(massingSeed, 0));
  const groundFloorHeight =
    style.massing.groundFloorHeight !== undefined
      ? sampleRange(style.massing.groundFloorHeight, unit01(massingSeed, 1))
      : floorHeight;
  const minHeight = style.massing.respectMinHeight ? Math.max(0, request.minHeight ?? 0) : 0;
  let floors: number;
  let totalHeight: number;
  let heightSource: BuildingRecipe['heightSource'];
  if (request.height !== undefined) {
    totalHeight = Math.max(0.1, request.height - minHeight);
    floors =
      request.levels !== undefined
        ? Math.max(1, Math.round(request.levels))
        : Math.max(1, 1 + Math.round((totalHeight - groundFloorHeight) / floorHeight));
    heightSource = 'height';
  } else if (request.levels !== undefined) {
    floors = Math.max(1, Math.round(request.levels));
    totalHeight = groundFloorHeight + (floors - 1) * floorHeight;
    heightSource = 'levels';
  } else {
    heightSource = 'fallback';
    const rule = style.massing.heightFallback.find((entry) => matchesWhen(entry.when, metrics));
    if (rule?.height !== undefined) {
      totalHeight = clamp(sampleRange(rule.height, unit01(massingSeed, 2)), 2.2, 600);
      floors = Math.max(1, 1 + Math.round((totalHeight - groundFloorHeight) / floorHeight));
    } else {
      const levels = rule?.levels ?? { min: 1, max: 1 };
      floors = Math.max(1, Math.round(sampleRange(levels, unit01(massingSeed, 2))));
      // A guess stays within what the caller says its surroundings justify. A hall's fallback
      // (`height`, above) is one tall room and is not storeys to count.
      if (request.fallbackLevelsMax !== undefined)
        floors = Math.max(1, Math.min(floors, Math.round(request.fallbackLevelsMax)));
      totalHeight = groundFloorHeight + (floors - 1) * floorHeight;
    }
  }
  const foundationHeight = sampleRange(style.massing.foundation.height, unit01(massingSeed, 3));
  const secondaryHeightScale = clamp(
    sampleRange(style.massing.wings.secondaryHeightScale, unit01(massingSeed, 4)),
    0.1,
    1,
  );

  // A street shares building stock. Still check roof eligibility per outline, and keep
  // the building's own tint jitter, openings, floor heights, door paint and props.
  const construction =
    request.streetIdentity === undefined
      ? seed
      : buildingSeedString(pack, style, request.streetIdentity);
  const roofSeed = aspectSeed(construction, 'roof');
  const widest = analysis.wings.reduce(
    (best, wing) => Math.max(best, Math.min(wing.u1 - wing.u0, wing.v1 - wing.v0)),
    analysis.rectilinear ? 0 : Math.min(analysis.width, analysis.depth),
  );
  const pitchedAllowed = widest <= style.massing.wings.maxWingSpan;
  // Roof rules see resolved floors, including height-derived and fallback estimates.
  const roofMetrics: BuildingMetrics = {
    ...metrics,
    levels: floors,
  };
  // A style with the hipped fallback keeps its pitched choice on a plan too wide for a ridge: the
  // building takes slopes up to a deck instead of going flat.
  const hippedFallback = style.roof.fallback === 'hipped';
  const eligible = style.roof.choices.filter(
    (choice) =>
      choice.weight > 0 &&
      (choice.type === 'flat' || pitchedAllowed || hippedFallback) &&
      matchesWhen(choice.when, roofMetrics),
  );
  // A stage another stands on keeps a plain deck under it, and a tower's top stage its spire,
  // whatever roofs the style builds: neither is a choice among them.
  const capped = request.stack?.capped === true;
  const spire = capped ? undefined : request.stack?.spire;
  const chosen =
    eligible[
      pickWeighted(
        unit01(roofSeed, 0),
        eligible.map((entry) => entry.weight),
      )
    ] ?? style.roof.choices.find((entry) => entry.type === 'flat');
  const roofType = capped || spire !== undefined ? undefined : request.appearance?.roofType;
  const choice =
    roofType !== undefined
      ? knownRoof(style, roofType)
      : capped || spire !== undefined
        ? undefined
        : chosen;
  const knownPitched = roofType !== undefined && roofType !== 'flat';
  const type: ArchRoofType = spire !== undefined ? 'pyramid' : (choice?.type ?? 'flat');
  // A spire's tip is the stage's top: its rise is a share of the height over half the plan.
  const rise =
    spire !== undefined
      ? (clamp(spire, 0, 0.9) * totalHeight) /
        Math.max(0.5, Math.min(analysis.width, analysis.depth) / 2)
      : choice?.pitchDeg !== undefined
        ? degreesToRise(sampleRange(choice.pitchDeg, unit01(roofSeed, 1)))
        : 0;
  const lowerRise =
    choice?.lowerPitchDeg !== undefined
      ? degreesToRise(sampleRange(choice.lowerPitchDeg, unit01(roofSeed, 2)))
      : Math.max(rise * 2.4, 1.2);
  const overhang =
    spire !== undefined
      ? SPIRE_OVERHANG
      : sampleRange(choice?.overhang ?? style.roof.overhang, unit01(roofSeed, 3));
  const parapet =
    choice?.parapet !== undefined
      ? {
          height: Math.min(
            MAX_PARAPET_HEIGHT,
            sampleRange(choice.parapet.height, unit01(roofSeed, 4)),
          ),
          thickness: choice.parapet.thickness,
          ...(choice.parapet.of !== undefined ? { of: choice.parapet.of } : {}),
        }
      : undefined;
  const roof: RecipeRoof = {
    type,
    rise,
    lowerRise,
    overhang,
    ridge: choice?.ridge ?? style.roof.ridge,
    perWing: style.roof.perWing,
    complexFootprint: knownPitched ? 'wings' : style.roof.complexFootprint,
    ...(parapet !== undefined ? { parapet } : {}),
    shedDirection: unit01(roofSeed, 5) < 0.5 ? 1 : -1,
    shedDownhill: choice?.shedDirection === 'downhill',
    fallback: knownPitched ? 'hipped' : style.roof.fallback,
    wide: !pitchedAllowed,
    ...(style.roof.partyRidge !== undefined ? { partyRidge: style.roof.partyRidge } : {}),
  };
  const dormers = style.roof.features?.dormers;
  if (
    dormers !== undefined &&
    matchesWhen(dormers.when, roofMetrics) &&
    unit01(aspectSeed(seed, 'roof:dormers'), 0) < dormers.probability
  )
    roof.dormers = { perRidgeMeters: dormers.perRidgeMeters, style: dormers.style };
  const crossGable = style.roof.features?.crossGable;
  const crossSeed = aspectSeed(seed, 'roof:crossGable');
  if (
    crossGable !== undefined &&
    matchesWhen(crossGable.when, roofMetrics) &&
    unit01(crossSeed, 0) < crossGable.probability
  )
    roof.crossGable = {
      width: clamp(sampleRange(crossGable.width, unit01(crossSeed, 1)), 0.2, 0.6),
      // A third of the way along more often than dead centre: an asymmetric front.
      at: [0.5, 0.22, 0.78][Math.floor(unit01(crossSeed, 2) * 3)] ?? 0.5,
      side: unit01(crossSeed, 3) < 0.5 ? 1 : -1,
    };

  const facadeSeed = aspectSeed(seed, 'facade');
  const bayWidth = sampleRange(
    style.facade.bays.width,
    unit01(construction === seed ? facadeSeed : aspectSeed(construction, 'facade'), 0),
  );
  const windowSpec = style.facade.windows;
  // A tower's stage is lit by small punched openings, whatever its style glazes a hall or a block
  // with, and has no shopfront.
  const tower = request.stack?.tower === true;
  const width = sampleRange(windowSpec.width, unit01(facadeSeed, 1));
  const height = sampleRange(windowSpec.height, unit01(facadeSeed, 2));
  const windows: FacadeWindows | undefined =
    windowSpec.style === 'none' && (tower || windowSpec.groundFloor !== 'storefront')
      ? undefined
      : {
          style: tower ? 'punched' : windowSpec.style,
          width: tower ? Math.min(width, TOWER_OPENING.width) : width,
          height: tower ? Math.min(height, TOWER_OPENING.height) : height,
          sill: sampleRange(windowSpec.sill, unit01(facadeSeed, 3)),
          probabilityPerBay: windowSpec.probabilityPerBay,
          groundFloor:
            tower && windowSpec.groundFloor === 'storefront' ? 'same' : windowSpec.groundFloor,
        };
  if (windows !== undefined) facadeRhythm(windows, bayWidth, floorHeight, facadeSeed);
  const bandSpec = style.facade.bands;
  // A plinth is where a wall meets the ground: a part raised off it (a tower's stage on the one
  // below, a bridge) starts without one.
  const baseHeight = minHeight > 0 ? 0 : sampleRange(bandSpec.base.height, unit01(facadeSeed, 4));
  const corniceHeight = bandSpec.cornice?.height ?? 0;
  const bands: FacadeBands | undefined =
    baseHeight > 0 || bandSpec.floorLines || corniceHeight > 0
      ? { baseHeight, floorLines: bandSpec.floorLines, corniceHeight }
      : undefined;

  const paints = style.facade.details?.paint;
  const paint =
    paints !== undefined && paints.length > 0
      ? parseColor(
          paints[
            Math.min(
              paints.length - 1,
              Math.floor(unit01(aspectSeed(seed, 'paint'), 0) * paints.length),
            )
          ] as string,
        )
      : undefined;

  const flatRoof = type === 'flat' ? style.materials.flatRoof : undefined;
  const keep = options.keepMaterials;
  const flat =
    (slot: MaterialSlot) =>
    (ref: string): boolean =>
      collapse && keep?.has(materialKey(slot, ref)) !== true;
  // Buildings of one material identity draw every material and tint from it: one brick for all
  // of a tower's stages. Otherwise the street shares the choice and the building keeps its tint.
  const finish =
    request.materialIdentity === undefined
      ? seed
      : buildingSeedString(
          pack,
          { id: style.id, version: style.version },
          request.materialIdentity,
        );
  const stock = request.materialIdentity === undefined ? construction : finish;
  const known = request.appearance?.known;
  const wall = resolvePart(
    knownSpec(style.materials.wall, known?.wall),
    style,
    finish,
    'wall',
    flat('wall'),
    undefined,
    stock,
  );
  const glass = glassTone(
    windows?.style ?? windowSpec.style,
    wall.color,
    aspectSeed(finish, 'glass'),
    windowSpec.glass,
  );
  const parts: BuildingRecipe['parts'] = {
    wall,
    roof: resolvePart(
      knownSpec(flatRoof ?? style.materials.roof, known?.roof),
      style,
      finish,
      flatRoof !== undefined ? 'flatRoof' : 'roof',
      flat('roof'),
      undefined,
      stock,
    ),
    trim: resolvePart(style.materials.trim, style, finish, 'trim', flat('trim'), undefined, stock),
    foundation: resolvePart(
      style.materials.foundation,
      style,
      finish,
      'foundation',
      flat('foundation'),
    ),
    window:
      style.materials.window !== undefined
        ? resolvePart(style.materials.window, style, finish, 'window', flat('window'), glass)
        : { ...DEFAULT_WINDOW_PART, color: [glass[0], glass[1], glass[2]] },
  };

  for (const slot of ['wall', 'roof'] as const) {
    const color = known?.[slot]?.color;
    if (color === undefined) continue;
    const part = parts[slot];
    parts[slot] = { ...part, color: tintToShow(parseColor(color), part.flattened ?? part.ref) };
  }
  for (const slot of ['wall', 'trim'] as const) {
    const color = request.appearance?.[slot];
    if (color !== undefined) parts[slot] = { ...parts[slot], color: parseColor(color) };
  }

  const tiers = style.lod.tiers;
  const lastTier = tiers[tiers.length - 1];
  const activeTier = tiers.filter((entry) => entry.minTier <= tier).at(-1) ?? tiers[0];
  const box = lastTier !== undefined && tier > lastTier.minTier;
  const lodKeep = activeTier?.keep ?? [];

  const props: RecipeProp[] = [];
  const metricsWithWings: BuildingMetrics = { ...metrics, wings: analysis.wings.length };
  for (const prop of style.props) {
    const propSeed = aspectSeed(seed, `props:${prop.id}`);
    if (unit01(propSeed, 0) >= prop.probability) continue;
    if (!matchesWhen(prop.when, metricsWithWings)) continue;
    if (prop.roof !== undefined && !prop.roof.includes(type)) continue;
    const count =
      prop.perAreaM2 !== undefined
        ? clamp(Math.round(analysis.area / prop.perAreaM2), prop.count.min, prop.count.max)
        : Math.round(sampleRange(prop.count, unit01(propSeed, 1)));
    if (count <= 0) continue;
    const tintPalette =
      prop.tintPalette !== undefined ? style.palettes[prop.tintPalette] : undefined;
    const color: RGB =
      tintPalette !== undefined
        ? samplePalette(tintPalette, aspectSeed(seed, `palette:${prop.tintPalette}`))
        : [1, 1, 1];
    props.push({
      id: prop.id,
      model: prop.model,
      anchor: prop.anchor,
      count,
      scale: sampleRange(prop.scale, unit01(propSeed, 2)),
      ...(prop.roof !== undefined ? { roof: prop.roof } : {}),
      spacing: prop.spacing,
      margin: prop.margin,
      yaw: prop.yaw,
      lodTier: prop.lodTier,
      color,
    });
  }

  return {
    styleId: style.id,
    styleVersion: style.version,
    seed,
    floors,
    floorHeight,
    groundFloorHeight,
    totalHeight,
    heightSource,
    minHeight,
    groundFit: style.massing.groundFit,
    foundationHeight,
    exposeFoundation: style.massing.foundation.exposeOnSlope,
    wingSplit: style.massing.wings.split === 'rectangles',
    maxWingSpan: style.massing.wings.maxWingSpan,
    minWingArea: style.massing.wings.minWingArea,
    secondaryHeightScale,
    setbacks: style.massing.setbacks.map(({ aboveHeight, inset }) => ({ aboveHeight, inset })),
    roof,
    bayWidth,
    cornerMargin: style.facade.bays.cornerMargin,
    parts,
    facade: {
      windows,
      bands,
      ...(style.facade.details ? { details: style.facade.details } : {}),
      ...(paint !== undefined ? { paint } : {}),
    },
    lodKeep: [...lodKeep],
    box,
    props,
  };
}

/** Props of a recipe whose tier is still visible at `tier`. */
export function visibleProps(recipe: BuildingRecipe, tier: number): RecipeProp[] {
  if (!recipe.lodKeep.includes('props')) return [];
  return recipe.props.filter((prop) => prop.lodTier >= tier);
}
