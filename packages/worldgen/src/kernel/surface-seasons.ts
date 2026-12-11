/**
 * A region's ground in a given month: `surface.seasons` applied to its `colors`.
 *
 * A scatter rule set's `surface` names the ground's colors in the growing season. Some regions'
 * ground changes for part of the year in a way a palette cannot leave out: where summers are dry
 * (Köppen's Cs climates: the Pacific Northwest's lowlands, California, the Mediterranean, the
 * Cape, central Chile, southwest Australia), unwatered grass cures to straw from about July to
 * September and greens again with the autumn rains. A season lists the months and the labels'
 * colors meanwhile; months are the northern calendar's and fall six months later south of the
 * equator, as in the real-world binding's plant calendar.
 *
 * Hosts pass the month they draw (the real-world view's `vegetationMonth`). Without one nothing
 * changes: the ground keeps the green of `colors`, leaf-on, as hosts have always drawn it.
 */
import type { ScatterDoc, ScatterSurfaceSeason } from './scatter-types';

type Surface = ScatterDoc['surface'];

/** The calendar month in the hemisphere's own year: `month` north of the equator, six on south. */
export function hemisphereMonth(month: number, southern: boolean): number {
  return southern ? ((month + 5) % 12) + 1 : month;
}

/** The season of `surface` that holds in `month` (1..12, northern calendar), if any. */
export function surfaceSeason(
  surface: Pick<Surface, 'seasons'>,
  month: number,
  southern: boolean,
): ScatterSurfaceSeason | undefined {
  const local = hemisphereMonth(month, southern);
  return surface.seasons?.find((season) => season.months.includes(local));
}

/**
 * `surface` as it is in `month` (1..12 in the northern calendar; `southern` for ground south of
 * the equator): the season holding then lays its colors over `colors` (its `open_ground` over
 * `default` too) and adds its labels to `fixed`, since a season is what the ground is made of then
 * and a host palette written for the growing season must not paint it green again. Returns
 * `surface` itself when no month is given or no season holds, so callers may compare identity.
 */
export function surfaceInMonth(
  surface: Surface,
  month: number | undefined,
  southern: boolean,
): Surface {
  if (month === undefined) return surface;
  const season = surfaceSeason(surface, month, southern);
  if (season === undefined) return surface;
  const labels = Object.keys(season.colors);
  const open = season.colors.open_ground;
  return {
    ...surface,
    ...(open !== undefined ? { default: open } : {}),
    colors: { ...surface.colors, ...season.colors },
    fixed: [...new Set([...(surface.fixed ?? []), ...labels])],
  };
}
