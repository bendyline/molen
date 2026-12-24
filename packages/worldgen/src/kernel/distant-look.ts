/**
 * How a generated building reads from far off: the mean color of its walls (the wall material and
 * its window glass, weighted by how much of the facade the windows cover) and of its roof. Distant
 * stand-ins draw these, so a tower that is mostly blue glass up close does not become a pale box,
 * and a dark membrane roof does not turn white, when it is too far away for its own facade.
 *
 * A pitched look also carries its roof's slopes (`pitch`), and `roofStandIn` gives a box stand-in
 * a roof of that slope on walls of the wall color, so a district of stand-ins keeps the roofs
 * its styles describe: low clay ones in one region, steep ones in another.
 */

import { dmath } from '@bendyline/molen-kernel/determinism';
import type { ArchStyleDoc } from './archstyle-types';
import { gridPane } from './facade';
import { analyzeFootprint, DEFAULT_FOOTPRINT_OPTIONS, type FootprintAnalysis } from './footprint';
import { knownTextureMean, TEXTURED_SURFACE_MEAN } from './material-means';
import {
  type BuildingRecipe,
  type RecipePart,
  resolveBuildingRecipe,
  WHITE_REF,
  WINDOW_GLASS,
} from './recipe';
import type { PackIdentity } from './seed';
import type { BuildingRequest, MaterialSlot, RGB } from './types';

export {
  BUILDING_MATERIAL_MEANS,
  SHARED_MATERIAL_MEANS,
  TEXTURED_SURFACE_MEAN,
  tintHueOnce,
} from './material-means';

/**
 * What a textured pane's reflection of the sky adds to its base color, as albedo: glass is drawn
 * with more reflectance than its color has, and a stand-in has no reflection of its own.
 */
export const GLASS_SHEEN = 0.045;

/** A building's mean colors seen from afar, sRGB-encoded in 0..1 like every procedural color. */
export interface DistantLook {
  /** Walls with their windows: what a stand-in's sides show. */
  wall: RGB;
  /** The roof, or the flat roof's covering. */
  roof: RGB;
  /** The recipe's height above ground, metres: the style's guess where the request named none. */
  height?: number;
  /** Whether the roof is pitched (a stand-in then keeps a gabled roof). */
  pitched?: boolean;
  /** The pitched roof's slopes, which size a stand-in's roof ({@link distantRoofHeight}). */
  pitch?: DistantPitch;
  /**
   * Its windows at night: the share of an upper floor's facade that is window
   * ({@link glazingFraction}), and the bay's width and the storey's height in metres. A plain
   * shell lights its walls from them, so a district far off glows about as its buildings will.
   */
  windows?: DistantWindows;
}

/** A look's windows (see {@link DistantLook.windows}). */
export interface DistantWindows {
  glazing: number;
  bay: number;
  floor: number;
}

/** A pitched roof's proportions: enough to say how high it stands on a plan of any depth. */
export interface DistantPitch {
  type: 'gable' | 'hip' | 'pyramid' | 'gambrel' | 'mansard';
  /** Rise per meter of run. */
  rise: number;
  /** The lower slope's rise per meter of run (gambrel and mansard). */
  lowerRise: number;
  /** The deepest plan a ridge spans, meters (the style's `massing.wings.maxWingSpan`). */
  maxSpan: number;
  /** Whether a deeper plan keeps slopes, up to a deck; without it such a plan is flat. */
  deck: boolean;
}

/** The most a deck roof rises above its eave, meters: a mansard's, then any other form's. */
export const MANSARD_DECK_HEIGHT = 2.4;
export const DECK_ROOF_HEIGHT = 4.6;

/** The slope of a pitched look that names none: about 24 degrees. */
const UNSTATED_PITCH: DistantPitch = {
  type: 'gable',
  rise: 0.45,
  lowerRise: 1.2,
  maxSpan: 14,
  deck: true,
};

/**
 * How high a pitched roof stands above its eave on a plan `depth` meters across its ridge, as
 * `generateBuilding` builds it: the slope times half the depth for a gable, hip or pyramid, the
 * two slopes of a gambrel, a mansard's low steep skirt. A plan too deep for a ridge has slopes up
 * to a deck, or no roof to show (0) where the style leaves such plans flat.
 */
export function distantRoofHeight(pitch: DistantPitch, depth: number): number {
  const half = Math.max(0, depth) / 2;
  const mansard = pitch.type === 'mansard';
  if (depth > pitch.maxSpan) {
    if (!pitch.deck) return 0;
    return mansard
      ? Math.min(Math.max(pitch.lowerRise, 1) * half, MANSARD_DECK_HEIGHT)
      : Math.min(pitch.rise * half, DECK_ROOF_HEIGHT);
  }
  if (mansard) return Math.min(2.2, 0.6 * half * Math.max(pitch.lowerRise, 1));
  if (pitch.type === 'gambrel')
    return 0.55 * half * Math.max(pitch.lowerRise, pitch.rise) + 0.45 * half * pitch.rise;
  return pitch.rise * half;
}

/** The part of a box stand-in that a roof changes (`BoxPlacement`). */
export interface RoofedBox {
  yaw: number;
  sx: number;
  sy: number;
  sz: number;
  roof?: 'gable';
  roofHeight?: number;
  roofColor?: RGB;
}

/** The share of a mapped height a roof may take, as `generateBuilding` reserves it. */
export const MAPPED_ROOF_SHARE = 0.4;

/**
 * Gives the stand-in of a pitched look its roof, in the roof's color, at the look's own slope:
 * the box turns so its longer side carries the ridge, and the roof stands as high as the full
 * building's would on a plan that deep. One shape with a fixed share of the height for its roof
 * drew a two-storey house at 45 degrees and a six-storey block at 60, whatever the style said.
 *
 * `height` is the building's height above its base. A `measured` height is ground to top, roof
 * included, so the walls give the roof its share of it; a guessed one ends at the eave and the
 * roof stands above. A flat look, or a plan with no roof to show (too deep for a ridge, in a
 * style that leaves such plans flat), stays a box with a flat top: it takes the roof's color as
 * `roofColor` with no `roof`, which a batch draws as a cap in that color over its walls.
 */
export function roofStandIn(
  box: RoofedBox,
  look: DistantLook,
  height: number,
  measured: boolean,
): void {
  let roof =
    look.pitched === true
      ? distantRoofHeight(look.pitch ?? UNSTATED_PITCH, Math.min(box.sx, box.sz))
      : 0;
  if (measured) roof = Math.min(roof, Math.max(0, height) * MAPPED_ROOF_SHARE);
  if (!(roof >= 0.1)) {
    box.roofColor = standInTint(look.roof);
    return;
  }
  if (box.sz > box.sx) {
    [box.sx, box.sz] = [box.sz, box.sx];
    box.yaw += Math.PI / 2;
  }
  if (measured) box.sy = Math.max(0.5, box.sy - roof);
  box.roof = 'gable';
  box.roofHeight = roof;
  box.roofColor = standInTint(look.roof);
}

/** Roofs whose stand-in is the gabled box: from above, roofs are what a neighbourhood is. */
export const PITCHED_STAND_IN: ReadonlySet<string> = new Set([
  'gable',
  'hip',
  'half-hip',
  'gablet',
  'pyramid',
  'gambrel',
  'mansard',
]);

function decode(c: number): number {
  return c <= 0.04045 ? c / 12.92 : dmath.pow((c + 0.055) / 1.055, 2.4);
}

function encode(c: number): number {
  return c <= 0.0031308 ? c * 12.92 : 1.055 * dmath.pow(c, 1 / 2.4) - 0.055;
}

/**
 * What a group of generated geometry shows on average up close, as a factor of its vertex color
 * (linear, per channel): the mean of the texture its reference draws (glass with its sheen, over
 * the untinted tone its material divides by), or the flat material's own color for a palette
 * reference (1, and `TEXTURED_SURFACE_MEAN` for glass). Prepared building cells multiply their
 * vertex colors by it (building-cells.ts), so a level drawn in plain vertex color shows each
 * surface as its textured level does: the old flat levels drew every surface at
 * `TEXTURED_SURFACE_MEAN` of its tint, which made walls about a sixth darker and roofs about a
 * quarter lighter than up close, and buildings changed shade as they changed level.
 */
export function surfaceMeanFactor(slot: MaterialSlot, ref: string): [number, number, number] {
  const glass = slot === 'window';
  if (ref.startsWith('palette:')) {
    const flat = glass ? TEXTURED_SURFACE_MEAN : 1;
    return [flat, flat, flat];
  }
  const mean = knownTextureMean(ref);
  if (mean === undefined)
    return [TEXTURED_SURFACE_MEAN, TEXTURED_SURFACE_MEAN, TEXTURED_SURFACE_MEAN];
  if (!glass) return [mean[0], mean[1], mean[2]];
  return [0, 1, 2].map(
    (i) => ((mean[i] as number) + GLASS_SHEEN) / decode(WINDOW_GLASS[i] as number),
  ) as [number, number, number];
}

/**
 * A recipe resolved with `collapseMaterials` draws each textured part it flattened in plain
 * vertex color: give such a part its texture's mean, so it shows as its textured form does. A
 * flattened part used to keep the bare tint, about a quarter too light on walls and twice too
 * light on roofs. Applied after the recipe is resolved, so the glass tone it derives from the
 * wall's tint is the textured recipe's.
 */
export function withFlattenedMeans(recipe: BuildingRecipe): BuildingRecipe {
  let parts: BuildingRecipe['parts'] | undefined;
  for (const key of Object.keys(recipe.parts) as (keyof BuildingRecipe['parts'])[]) {
    const part = recipe.parts[key];
    if (part.flattened === undefined) continue;
    const factor = surfaceMeanFactor(key, part.flattened);
    // The flat material draws glass at the textured mean already (see `surfaceMeanFactor`).
    const drawn = key === 'window' ? TEXTURED_SURFACE_MEAN : 1;
    parts ??= { ...recipe.parts };
    parts[key] = {
      ...part,
      color: [0, 1, 2].map((i) =>
        encode(Math.min(1, (decode(part.color[i] as number) * (factor[i] as number)) / drawn)),
      ) as RGB,
    };
  }
  return parts === undefined ? recipe : { ...recipe, parts };
}

/** Mean linear color of a material reference's texture; neutral when it is not a shared graph. */
function textureMean(ref: string): readonly [number, number, number] {
  return (
    knownTextureMean(ref) ?? [TEXTURED_SURFACE_MEAN, TEXTURED_SURFACE_MEAN, TEXTURED_SURFACE_MEAN]
  );
}

/** A part's mean linear color as it renders up close. */
function partMean(part: RecipePart, glass: boolean): [number, number, number] {
  // Flat colors (palette references) are baked into the vertex color and drawn untextured, glass
  // at the textured mean (see the client's flat materials).
  if (part.ref === WHITE_REF) {
    const scale = glass ? TEXTURED_SURFACE_MEAN : 1;
    return [
      decode(part.color[0]) * scale,
      decode(part.color[1]) * scale,
      decode(part.color[2]) * scale,
    ];
  }
  const mean = textureMean(part.ref);
  // Textured glass draws its texture times its tint: its vertex color (the flat levels' glass
  // tone) over the untinted tone `WINDOW_GLASS` (see `glassTone` and the client's glass).
  if (glass && part.tint !== 'multiply') {
    const tint = (i: 0 | 1 | 2): number => decode(part.color[i]) / decode(WINDOW_GLASS[i]);
    return [
      mean[0] * tint(0) + GLASS_SHEEN,
      mean[1] * tint(1) + GLASS_SHEEN,
      mean[2] * tint(2) + GLASS_SHEEN,
    ];
  }
  return [
    mean[0] * decode(part.color[0]),
    mean[1] * decode(part.color[1]),
    mean[2] * decode(part.color[2]),
  ];
}

/**
 * Share of a typical upper floor's facade that is window, from the recipe's bays, floors and
 * window layout (as `facade.ts` lays them out): grid facades are mostly glass, punched ones
 * mostly wall. Corner margins and the ground floor are left out.
 */
export function glazingFraction(recipe: BuildingRecipe): number {
  const windows = recipe.facade.windows;
  if (windows === undefined || windows.style === 'none') return 0;
  const bay = recipe.bayWidth;
  const floor = recipe.floorHeight;
  if (!(bay > 0) || !(floor > 0)) return 0;
  let width: number;
  let height: number;
  let share = windows.probabilityPerBay;
  if (windows.style === 'grid') {
    ({ width, height } = gridPane(windows, bay, floor));
  } else if (windows.style === 'ribbon') {
    width = bay;
    height = Math.min(windows.height, floor - windows.sill - 0.25);
    share = Math.max(share, 0.5);
  } else {
    width = Math.min(windows.width, bay - 0.4);
    height = Math.min(windows.height, floor - windows.sill - 0.25);
  }
  if (width < 0.4 || height < 0.4) return 0;
  return Math.min(1, Math.max(0, (width / bay) * (height / floor) * share));
}

/** The look of a resolved recipe (see {@link DistantLook}). */
export function recipeDistantLook(recipe: BuildingRecipe): DistantLook {
  const glazing = glazingFraction(recipe);
  const wall = partMean(recipe.parts.wall, false);
  const glass = partMean(recipe.parts.window, true);
  const roof = partMean(recipe.parts.roof, false);
  const mix = (i: 0 | 1 | 2): number => encode((1 - glazing) * wall[i] + glazing * glass[i]);
  const pitched = PITCHED_STAND_IN.has(recipe.roof.type);
  return {
    wall: [mix(0), mix(1), mix(2)],
    roof: [encode(roof[0]), encode(roof[1]), encode(roof[2])],
    height: recipe.minHeight + recipe.totalHeight,
    windows: {
      glazing,
      bay: recipe.bayWidth,
      floor: recipe.floorHeight,
    },
    pitched,
    ...(pitched
      ? {
          pitch: {
            // A half-hip stands as high as the gable it clips, a gablet as the hip it tops.
            type: (recipe.roof.type === 'half-hip'
              ? 'gable'
              : recipe.roof.type === 'gablet'
                ? 'hip'
                : recipe.roof.type) as DistantPitch['type'],
            rise: recipe.roof.rise,
            lowerRise: recipe.roof.lowerRise,
            maxSpan: recipe.maxWingSpan,
            deck: recipe.roof.fallback === 'hipped',
          },
        }
      : {}),
  };
}

/**
 * The look of one building as its style would draw it, without generating it: the same seed,
 * palette picks and window layout as {@link generateBuilding} at full detail.
 */
export function distantBuildingLook(
  style: ArchStyleDoc,
  pack: PackIdentity,
  request: BuildingRequest,
  analysis: FootprintAnalysis = analyzeFootprint(
    request.outline,
    request.holes ?? [],
    DEFAULT_FOOTPRINT_OPTIONS,
  ),
): DistantLook {
  return recipeDistantLook(resolveBuildingRecipe(style, pack, request, analysis, 0));
}

/**
 * A distant look as a tint for a flat material that stands in for textured ones (colored
 * {@link TEXTURED_SURFACE_MEAN}, as box stand-ins are drawn): the color that, multiplied by that
 * mean, shows the look. sRGB-encoded; a very light look may encode above 1.
 */
export function standInTint(color: RGB): RGB {
  return [
    encode(decode(color[0]) / TEXTURED_SURFACE_MEAN),
    encode(decode(color[1]) / TEXTURED_SURFACE_MEAN),
    encode(decode(color[2]) / TEXTURED_SURFACE_MEAN),
  ];
}
