/**
 * What a place of worship carries on its roof. A map gives a place of worship its religion; the
 * tower or dome that says so from across a town follows the religion and, for churches, the part
 * of the world. These are the commonest forms, not a survey: a mapped church in Greece gets a dome
 * whether or not that church has one.
 */
import type { BuildingCrown } from '@bendyline/molen-worldgen/kernel';

/** Architectural regions whose churches are domed (the Orthodox and Oriental traditions). */
const DOMED_CHURCHES: ReadonlySet<string> = new Set([
  'library.greece',
  'gr.aegean',
  'library.russia',
  'library.caucasus',
  'library.anatolia',
  'library.levant',
  'library.nile',
  'library.east_africa',
]);

/** Regions whose churches stand beside a bell tower with a low cap rather than under a spire. */
const BELFRY_CHURCHES: ReadonlySet<string> = new Set([
  'library.italy',
  'it.central',
  'it.siena',
  'library.iberia',
  'library.portugal',
  'fr.midi',
  'library.adriatic',
  'library.mexico',
  'library.central_america',
  'library.caribbean',
  'library.colombia',
  'library.andes',
  'library.brazil',
  'library.chile',
  'library.southern_south_america',
  'library.philippines',
  'us.southwest',
]);

/** Smaller than this a church is a chapel, with at most a dome, m². */
const CHAPEL_AREA = 110;

/**
 * The labels a place of worship is drawn under (a POI's use, or the basemap's building kind):
 * the classes a region's `worship` style applies to.
 */
export const WORSHIP_LABELS: ReadonlySet<string> = new Set([
  'place_of_worship',
  'church',
  'chapel',
  'cathedral',
  'mosque',
  'temple',
  'synagogue',
  'shrine',
  'monastery',
]);

/** Whether labels name a place of worship. */
export function isWorship(labels: readonly string[]): boolean {
  return labels.some((label) => WORSHIP_LABELS.has(label));
}

/** Labels of a mosque, whose minaret ends in a cone. */
const MOSQUE_LABELS: ReadonlySet<string> = new Set(['mosque']);
/** Labels of a church, whose tower ends in a spire or a belfry's cap by region. */
const CHURCH_LABELS: ReadonlySet<string> = new Set(['church', 'chapel', 'cathedral']);
/** A spire's height over its stage's width: a Gothic or a Dutch spire is three to four. */
const SPIRE_SLENDERNESS = 3.2;
/** Most of a top stage a spire takes: the stage is the spire and the lantern it stands on. */
const SPIRE_STAGE_SHARE = 0.6;
/** Most of a tower of one piece a spire takes, the shaft below being most of it. */
const SPIRE_TOWER_SHARE = 0.4;
/** A belfry's low pyramid, and a minaret's cone, over the stage's width. */
const BELFRY_CAP = 0.6;
const MINARET_CONE = 1.6;

/**
 * The pointed roof on the top stage of a place of worship's mapped tower, as the share of the
 * stage's height it rises (`BuildingStack.spire`): a spire where the region's churches have
 * them, a belfry's low pyramid where they stand beside a campanile, a minaret's cone. The
 * religion (a POI's, as `worshipCrowns` takes it) decides when there is one, else the building's
 * labels. Undefined where the stage keeps its style's roof: a domed church's tower, a temple's, an
 * unknown faith's. `width` is the stage's (the square root of its plan) and `span` its height,
 * meters; `whole` is a tower of one piece, whose shaft is most of it.
 */
export function towerSpireShare(
  labels: readonly string[],
  religion: string | undefined,
  regionId: string | undefined,
  width: number,
  span: number,
  whole: boolean,
): number | undefined {
  if (!(width > 0) || !(span > 0)) return undefined;
  const mosque =
    religion === 'muslim' ||
    (religion === undefined && labels.some((label) => MOSQUE_LABELS.has(label)));
  const church =
    religion === 'christian' ||
    (religion === undefined && labels.some((label) => CHURCH_LABELS.has(label)));
  let height: number;
  let most: number;
  if (mosque) {
    height = MINARET_CONE * width;
    most = SPIRE_TOWER_SHARE;
  } else if (church) {
    if (regionId !== undefined && DOMED_CHURCHES.has(regionId)) return undefined;
    const belfry = regionId !== undefined && BELFRY_CHURCHES.has(regionId);
    height = (belfry ? BELFRY_CAP : SPIRE_SLENDERNESS) * width;
    most = whole ? SPIRE_TOWER_SHARE : SPIRE_STAGE_SHARE;
  } else return undefined;
  return Math.min(most, height / span);
}

/**
 * Crowns for a place of worship of `religion` (the map's own word: `christian`, `muslim`,
 * `hindu`, ...) in an architectural region, on a footprint of `areaM2`. Empty for traditions
 * whose halls are told by their roof and materials alone, and for an unknown religion.
 */
export function worshipCrowns(
  religion: string | undefined,
  regionId: string | undefined,
  areaM2: number,
): BuildingCrown[] {
  switch (religion) {
    case 'christian': {
      if (regionId !== undefined && DOMED_CHURCHES.has(regionId)) return ['dome'];
      if (areaM2 < CHAPEL_AREA) return [];
      return regionId !== undefined && BELFRY_CHURCHES.has(regionId) ? ['belfry'] : ['spire'];
    }
    case 'muslim':
      return areaM2 < CHAPEL_AREA ? ['minaret'] : ['dome', 'minaret'];
    case 'hindu':
    case 'jain':
      return ['shikhara'];
    case 'sikh':
      return ['dome'];
    default:
      return [];
  }
}
