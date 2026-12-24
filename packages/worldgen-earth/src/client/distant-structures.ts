/**
 * Which landmarks a distant tile draws. A coarse tile covers kilometres, so it takes only a few
 * models, each at its skyline level; the mapped blocks of the rest stand in for them.
 *
 * What a host placed comes first, then the catalogue's landmarks, then what map categories
 * matched (a wind farm must not leave out the castle beside it). Within each the largest win, by
 * the longest side of the model as placed: a tower's height, a bridge's length. By area a wide
 * podium outranked the Chrysler Building, and in catalogue order a 5 m kiosk of Topkapı Palace
 * outranked the Süleymaniye Mosque.
 */
import type { StructureModelSource } from '@bendyline/molen-worldgen/client';
import { MAP_OVERRIDE_STRUCTURE_SOURCE } from '../kernel/map-override-structures';
import type { StructurePlacement } from '../kernel/structure-index';
import { MAP_RULE_STRUCTURE_PREFIX } from '../kernel/structure-matching';

/** Keeps a tile kilometres across from asking for every model on it. */
export const DISTANT_STRUCTURE_LIMIT = 8;

function rank(entry: StructurePlacement): number {
  if (entry.source === MAP_OVERRIDE_STRUCTURE_SOURCE) return 0;
  return entry.id.startsWith(MAP_RULE_STRUCTURE_PREFIX) ? 2 : 1;
}

/**
 * At most `limit` of `structures`, in the order they were given. A source that cannot tell a
 * model's size before loading it leaves the given order to decide.
 */
export async function distantStructures(
  structures: readonly StructurePlacement[],
  models: Pick<StructureModelSource, 'size'> | undefined,
  limit: number = DISTANT_STRUCTURE_LIMIT,
): Promise<readonly StructurePlacement[]> {
  if (structures.length <= limit) return structures;
  const ranked = await Promise.all(
    structures.map(async (entry, index) => {
      // An unreadable model ranks last; placing it would fail and say why.
      const size = await models?.size?.(entry.asset).catch(() => undefined);
      const scale = entry.scale ?? [1, 1, 1];
      const longest = size ? Math.max(...size.map((side, i) => side * (scale[i] as number))) : 0;
      return { entry, index, rank: rank(entry), longest };
    }),
  );
  return ranked
    .sort((a, b) => a.rank - b.rank || b.longest - a.longest || a.index - b.index)
    .slice(0, limit)
    .sort((a, b) => a.index - b.index)
    .map(({ entry }) => entry);
}
