/**
 * How dark each shared material graph's texture is: tints multiply it, so what a surface shows is
 * its tint times this. Distant looks (distant-look.ts) read it to stand in for a textured wall, and
 * a recipe divides it out of a color a building is known to be (`BuildingAppearance.known`).
 */

import { dmath } from '@bendyline/molen-kernel/determinism';
import type { RGB } from './types';

/**
 * Mean linear base color of the shared tinted material graphs (siding, shingle, brick, render,
 * concrete, membrane: 0.52–0.77, most near 0.65). A flat stand-in for a textured surface
 * multiplies by it, so a building keeps its brightness when its textures finish loading or its
 * level of detail changes; untinted it renders about 1.5 times brighter than up close.
 */
export const TEXTURED_SURFACE_MEAN = 0.65;

const SHARED_MATERIAL_PREFIX = 'matgraph:molen.worldgen.material.';

/**
 * Mean linear base color of each shared material graph (`content/worldgen/materials`), measured
 * from its bake at its authored size. Tints multiply these, so a surface's mean is its tint times
 * this. A graph that is reworked or recolored needs its row measured again; the materials test
 * bakes each one and fails when a row no longer matches its graph.
 */
export const SHARED_MATERIAL_MEANS: Readonly<Record<string, readonly [number, number, number]>> = {
  bamboo: [0.63, 0.6, 0.44],
  brick: [0.62, 0.55, 0.51],
  brick_flemish: [0.71, 0.64, 0.57],
  brick_glazed: [0.83, 0.83, 0.81],
  brick_longformat: [0.72, 0.65, 0.56],
  brick_stack: [0.73, 0.66, 0.59],
  clay_fired: [0.91, 0.91, 0.91],
  concrete_boardformed: [0.71, 0.71, 0.66],
  concrete_panel: [0.67, 0.67, 0.66],
  concrete_plain: [0.71, 0.71, 0.68],
  earth_adobe: [0.68, 0.58, 0.41],
  earth_rammed: [0.73, 0.64, 0.47],
  etfe_film: [0.97, 0.97, 0.97],
  fabric_canvas: [0.92, 0.92, 0.92],
  glass_frit_triangular: [0.84, 0.85, 0.85],
  gravel: [0.69, 0.68, 0.63],
  membrane: [0.4, 0.4, 0.39],
  metal_asanoha: [0.85, 0.85, 0.85],
  metal_bronze_cast: [0.8, 0.81, 0.77],
  metal_copper: [0.64, 0.68, 0.62],
  metal_corrugated: [0.68, 0.71, 0.71],
  metal_expanded_diamond: [0.96, 0.96, 0.96],
  metal_painted: [0.91, 0.91, 0.91],
  metal_perforated_round: [0.96, 0.96, 0.96],
  metal_perforated_round_open: [0.96, 0.96, 0.96],
  metal_perforated_square: [0.96, 0.96, 0.96],
  metal_rosette_screen: [0.85, 0.85, 0.85],
  metal_stainless: [0.82, 0.82, 0.82],
  metal_stainless_beadblasted: [0.83, 0.83, 0.83],
  metal_stainless_polished: [0.88, 0.88, 0.88],
  metal_standing_seam: [0.72, 0.75, 0.76],
  plaster_lime: [0.86, 0.83, 0.73],
  plaster_tadelakt: [0.82, 0.77, 0.66],
  shingle_asphalt: [0.61, 0.61, 0.61],
  shingle_cedar: [0.65, 0.6, 0.48],
  siding_lap: [0.71, 0.71, 0.71],
  siding_shingle: [0.52, 0.52, 0.52],
  slate: [0.59, 0.63, 0.65],
  stone: [0.53, 0.5, 0.46],
  stone_ashlar: [0.69, 0.66, 0.6],
  stone_basalt: [0.54, 0.56, 0.54],
  stone_basalt_raw: [0.91, 0.91, 0.91],
  stone_checker_fine: [0.57, 0.6, 0.57],
  stone_drywall: [0.65, 0.63, 0.56],
  stone_granite: [0.7, 0.7, 0.7],
  stone_limestone: [0.75, 0.71, 0.62],
  stone_limestone_raw: [0.89, 0.89, 0.89],
  stone_limestone_weathered: [0.45, 0.45, 0.38],
  stone_marble: [0.92, 0.92, 0.92],
  stone_sandstone: [0.69, 0.6, 0.47],
  stone_sandstone_raw: [0.79, 0.79, 0.79],
  stone_travertine: [0.91, 0.91, 0.91],
  storefront: [0.08, 0.13, 0.18],
  stucco: [0.81, 0.77, 0.69],
  terracotta_screen: [0.63, 0.55, 0.45],
  thatch: [0.57, 0.52, 0.38],
  tile_ceramic: [0.56, 0.55, 0.53],
  tile_flat: [0.75, 0.68, 0.59],
  tile_glazed: [0.67, 0.7, 0.66],
  tile_mosaic: [0.73, 0.76, 0.71],
  window_grid: [0.13, 0.17, 0.22],
  window_grid_emerald: [0.05, 0.17, 0.1],
  window_grid_gold: [0.38, 0.26, 0.08],
  window_punched: [0.32, 0.34, 0.36],
  window_sliding: [0.25, 0.28, 0.31],
  wood_board_batten: [0.68, 0.64, 0.58],
  wood_log: [0.64, 0.57, 0.44],
  wood_painted_lap: [0.91, 0.91, 0.91],
  wood_painted_shingle: [0.84, 0.84, 0.84],
  wood_plain: [0.82, 0.82, 0.82],
  wood_shou_sugi_ban: [0.63, 0.63, 0.59],
  wood_vertical: [0.72, 0.69, 0.6],
  wood_weatherboard: [0.61, 0.61, 0.56],
};

/**
 * The same for the graphs only generated buildings draw (coursed rubble, half-timbering, barrel
 * and pan roofing, regional windows). They are kept apart from the shared rows because the
 * landmark detail levels hash that table: a row added there marks every landmark's levels stale
 * for a graph no landmark binds. A model that comes to bind one of these moves its row across.
 */
export const BUILDING_MATERIAL_MEANS: Readonly<Record<string, readonly [number, number, number]>> =
  {
    masonry_rubble: [0.67, 0.64, 0.58],
    membrane_coated: [0.79, 0.79, 0.78],
    tile_barrel: [0.56, 0.54, 0.5],
    tile_pantile: [0.55, 0.53, 0.48],
    timber_frame: [0.64, 0.6, 0.54],
    window_casement: [0.28, 0.3, 0.32],
    window_louvre: [0.33, 0.35, 0.35],
    window_sash: [0.29, 0.32, 0.34],
  };

/** Mean linear color of a shared material graph's texture, when the tables know it. */
export function knownTextureMean(ref: string): readonly [number, number, number] | undefined {
  if (!ref.startsWith(SHARED_MATERIAL_PREFIX)) return undefined;
  const name = ref.slice(SHARED_MATERIAL_PREFIX.length);
  return SHARED_MATERIAL_MEANS[name] ?? BUILDING_MATERIAL_MEANS[name];
}

/** Linear luminance (Rec. 709). */
function luminance(c: readonly [number, number, number]): number {
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

/**
 * A linear tint for a landmark's surface that keeps its texture from tinting it a second time.
 *
 * Whoever models a landmark gives its walls the color they have in photographs, and the texture
 * they pick to go with it has often been given that color too: a limestone wall tinted limestone,
 * on a graph that is itself tan. Multiplied, the hue counts twice. Over the 5,956 landmarks of
 * December 2026 the tints' median yellowness was right for the stone (b* 11 on limestone, 16 on
 * sandstone, 22 on adobe) and the walls drew at 15, 22 and 28; on the graphs that carry no hue of
 * their own they drew as tinted.
 *
 * So the surface shows the stronger of the two hues rather than their product. Channel by channel,
 * where tint and texture lean the same way the stronger lean stands; where they lean apart, or one
 * of them is gray, they multiply as before (a white tint still shows the texture's own color, and a
 * tint picked to cancel it still does). The surface stays as bright as the plain product.
 */
export function tintHueOnce(
  tint: readonly [number, number, number],
  mean: readonly [number, number, number],
): [number, number, number] {
  const tintLight = luminance(tint);
  const meanLight = luminance(mean);
  if (!(tintLight > 0) || !(meanLight > 0)) return [tint[0], tint[1], tint[2]];
  const once = (value: number, texture: number): number => {
    const tintLean = value / tintLight - 1;
    const textureLean = texture / meanLight - 1;
    if (tintLean * textureLean <= 0) return value;
    return Math.abs(tintLean) >= Math.abs(textureLean) ? value / (1 + textureLean) : tintLight;
  };
  const r = once(tint[0], mean[0]);
  const g = once(tint[1], mean[1]);
  const b = once(tint[2], mean[2]);
  const drawn = luminance([r * mean[0], g * mean[1], b * mean[2]]);
  const plain = luminance([tint[0] * mean[0], tint[1] * mean[1], tint[2] * mean[2]]);
  const scale = plain / drawn;
  return [r * scale, g * scale, b * scale];
}

function decode(c: number): number {
  return c <= 0.04045 ? c / 12.92 : dmath.pow((c + 0.055) / 1.055, 2.4);
}

function encode(c: number): number {
  return c <= 0.0031308 ? c * 12.92 : 1.055 * dmath.pow(c, 1 / 2.4) - 0.055;
}

/**
 * The tint that shows `color` on a material's texture, sRGB-encoded: a dark texture can show
 * nothing lighter than itself, so a light color on one comes out as light as it gets.
 */
export function tintToShow(color: RGB, ref: string): RGB {
  const mean = knownTextureMean(ref);
  if (mean === undefined) return color;
  const tint = (i: 0 | 1 | 2): number => encode(Math.min(1, decode(color[i]) / mean[i]));
  return [tint(0), tint(1), tint(2)];
}
