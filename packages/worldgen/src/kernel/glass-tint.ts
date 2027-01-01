/**
 * Glass tints: a building's glass is one of a few muted architectural tints (blue-grey,
 * green-grey, bronze, silver) drawn per building, so a skyline shows more than one glass.
 *
 * A tint is a tone like `WINDOW_GLASS` (recipe.ts): the sRGB color a pane shows on flat levels,
 * where it is drawn at `TEXTURED_SURFACE_MEAN`. Every tone is brought to `WINDOW_GLASS`'s
 * luminance after its pick and jitter, so a tinted tower holds its value as the untinted one does
 * (a tint moves hue, not value). Up close,
 * the client's building glass multiplies the pane's texture by the tone over `WINDOW_GLASS` (in
 * linear light), read from the vertex color, and `distant-look.ts` folds the same factor into a
 * stand-in's mean: near pane, flat level and stand-in agree at every distance.
 *
 * Curtain walls (`grid` and `ribbon` windows) draw from all four tints, bronze more often on
 * warm walls and blue or green-grey on cool ones; punched and other windows keep to blue-grey
 * and silver. Each pick is jittered a little, luminance kept. The draw has its own seed stream
 * (`glass`), so adding tints reshuffled no other aspect of a building.
 *
 * Related files: recipe.ts (`resolveBuildingRecipe` stores the tone as the window part color),
 * distant-look.ts (`partMean`), client/materials.ts (`generatedMaterialFor`, the tinted glass).
 */

import { dmath } from '@bendyline/molen-kernel/determinism';
import { pickWeighted, unit01 } from './seed';
import type { RGB } from './types';

/** The named tints, sRGB tones for flat levels. Blue-grey is `WINDOW_GLASS` itself. */
export const GLASS_TINTS: Readonly<Record<GlassTintName, readonly [number, number, number]>> = {
  'blue-grey': [0.5, 0.6, 0.71],
  'green-grey': [0.49, 0.62, 0.62],
  bronze: [0.64, 0.59, 0.52],
  silver: [0.58, 0.6, 0.63],
};

export type GlassTintName = 'blue-grey' | 'green-grey' | 'bronze' | 'silver';

const NAMES: readonly GlassTintName[] = ['blue-grey', 'green-grey', 'bronze', 'silver'];
/** Relative channel jitter of a pick, before its luminance is restored. */
const JITTER = 0.05;

function decode(c: number): number {
  return c <= 0.04045 ? c / 12.92 : dmath.pow((c + 0.055) / 1.055, 2.4);
}

function encode(c: number): number {
  const v = c < 0 ? 0 : c > 1 ? 1 : c;
  return v <= 0.0031308 ? v * 12.92 : 1.055 * dmath.pow(v, 1 / 2.4) - 0.055;
}

/** Relative luminance of an sRGB color, in linear light. */
export function glassLuminance(tone: readonly [number, number, number]): number {
  return 0.2126 * decode(tone[0]) + 0.7152 * decode(tone[1]) + 0.0722 * decode(tone[2]);
}

/** Weights of the tints for a window style and wall color. */
function tintWeights(windowStyle: string, wall: RGB): number[] {
  if (windowStyle !== 'grid' && windowStyle !== 'ribbon') return [0.6, 0, 0, 0.4];
  const weights = [0.36, 0.2, 0.2, 0.24];
  const warmth = wall[0] - wall[2];
  if (warmth > 0.06) weights[2] = (weights[2] as number) * 1.8;
  else if (warmth < -0.03) {
    weights[0] = (weights[0] as number) * 1.3;
    weights[1] = (weights[1] as number) * 1.3;
  }
  return weights;
}

/**
 * This building's glass tone (sRGB, 0..1): a tint picked by window style and wall warmth, or
 * evenly from a style's own `choices`, then jittered with its luminance kept. `seed` is the
 * building's `glass` aspect seed.
 */
export function glassTone(
  windowStyle: string,
  wall: RGB,
  seed: number,
  choices?: readonly GlassTintName[],
): RGB {
  const weights = choices?.length
    ? NAMES.map((tint) => (choices.includes(tint) ? 1 : 0))
    : tintWeights(windowStyle, wall);
  const name = NAMES[pickWeighted(unit01(seed, 0), weights)] ?? 'blue-grey';
  const base = GLASS_TINTS[name];
  const linear = [0, 1, 2].map(
    (i) => decode(base[i] as number) * (1 + JITTER * (unit01(seed, i + 1) * 2 - 1)),
  ) as [number, number, number];
  // Every tone is drawn at the untinted glass's luminance: a tint changes hue, never value.
  const target = glassLuminance(GLASS_TINTS['blue-grey']);
  const actual = 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  const scale = actual > 0 ? target / actual : 1;
  return [encode(linear[0] * scale), encode(linear[1] * scale), encode(linear[2] * scale)];
}
