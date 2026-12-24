/**
 * Wall tints from wall colors.
 *
 * A family names the color a wall is. What is drawn is that color times its material graph, and the
 * graphs of adobe, brick and render are not white: they carry clay's and lime's own hue, so until
 * December 2026 it counted twice. Tan adobe drew orange (b* 33 for a palette of 23), red-brown brick
 * a deep red, cream render yellow; San Antonio de Pichincha, a town of white and grey walls, was a
 * street of orange ones. So a wall's tint is its color with the graph's hue taken back out. Its
 * lightness is left alone: every palette was chosen at the lightness it is drawn with.
 *
 * Stone is not here. Its palettes are near-neutral greys that let the graph's own color through
 * (architecture-families.mjs, "Colors"), and painted boards are drawn on white graphs.
 *
 * Related Files:
 * - build-architecture.mjs: tints every regional wall through this
 * - roof-tones.mjs: the same for roofs, measured from above
 * - packages/worldgen/src/kernel/material-means.ts: the graphs' measured means, copied here for the
 *   few materials this reads (packages/worldgen-earth/test/regional-tones.test.ts keeps them equal)
 */
import { hexFromLinear, linearFromHex } from './lab.mjs';

/** Mean linear color of the graphs whose own hue a palette already has. */
export const WALL_GRAPHS = {
  brick: [0.62, 0.55, 0.51],
  brick_flemish: [0.71, 0.64, 0.57],
  brick_longformat: [0.72, 0.65, 0.56],
  brick_stack: [0.73, 0.66, 0.59],
  earth_adobe: [0.68, 0.58, 0.41],
  earth_rammed: [0.73, 0.64, 0.47],
  plaster_lime: [0.86, 0.83, 0.73],
  stucco: [0.81, 0.77, 0.69],
};

const luminance = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/** The tint that draws a wall of `hex` over `material`; weighted `[color, weight]` pairs too. */
export function wallTint(color, material) {
  if (Array.isArray(color)) return [wallTint(color[0], material), ...color.slice(1)];
  const mean = WALL_GRAPHS[material];
  if (mean === undefined) return color;
  const level = luminance(mean);
  const own = linearFromHex(color);
  const tint = own.map((value, channel) => (value * level) / mean[channel]);
  // A pale wall's blue would pass white: bring it back in without turning the hue.
  const most = Math.max(...tint);
  return hexFromLinear(most > 1 ? tint.map((value) => value / most) : tint);
}

export const wallTints = (colors, material) => colors.map((color) => wallTint(color, material));
