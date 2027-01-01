/**
 * The color of a road's mown verge (molen-terrain's roadsides.ts) in a palette that does not name
 * one, and whether grass grows there. One answer for the painter, the tufts on it and the wheels.
 *
 * Grass that is cut two or three times a year and never watered is paler and yellower than a lawn,
 * so a region's `grass` leans toward straw. Dry regions' grass is straw already and hardly moves.
 */
import { TERRAIN_VERGE_CLASS } from '@bendyline/molen-terrain/kernel';

/** Cut, sun-dried grass, and how far a verge leans to it. */
const STRAW = [0x8c, 0x85, 0x70] as const;
const STRAW_SHARE = 0.25;
/**
 * How far red may lead green in a region's `grass` (of 255, as encoded) for its verges to grow any:
 * the straw of a dry summer or a savanna does by up to 3, the sand that stands for grass in a
 * desert by 5 and more.
 */
const RED_LEAD = 4;

function channels(color: string | undefined): [number, number, number] | undefined {
  if (color === undefined || !/^#[0-9a-f]{6}$/i.test(color)) return undefined;
  const value = Number.parseInt(color.slice(1), 16);
  return [value >> 16, (value >> 8) & 0xff, value & 0xff];
}

/** `colors` with the region's verge among them, by its `grass`, unless it names its own. */
export function withVergeGround(colors: Readonly<Record<string, string>>): Record<string, string> {
  const grass = channels(colors.grass);
  if (colors[TERRAIN_VERGE_CLASS] !== undefined || grass === undefined) return { ...colors };
  const mixed = grass.map((value, i) =>
    Math.round(value + ((STRAW[i] as number) - value) * STRAW_SHARE)
      .toString(16)
      .padStart(2, '0'),
  );
  return { ...colors, [TERRAIN_VERGE_CLASS]: `#${mixed.join('')}` };
}

/** Whether a verge under this palette is grass, and not the bare ground beside a desert road. */
export function vergeGrows(colors: Readonly<Record<string, string>> | undefined): boolean {
  const color = channels(colors?.grass ?? colors?.[TERRAIN_VERGE_CLASS]);
  return color === undefined || color[0] - color[1] <= RED_LEAD;
}
