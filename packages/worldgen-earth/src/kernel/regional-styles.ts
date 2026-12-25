/**
 * Which architectural styles are built at a point: a city's own, else its region's.
 *
 * A region's construction family (`RegionalProfile.buildings`) says what its houses are made of,
 * for a country or a coast at a time. The styles of its town centres are of their period and their
 * city, so a catalog places them apart (`RegionalCatalogDoc.styleMixes`): circles on the globe for
 * the cities whose streets differ from their region's, and one mix for a region everywhere else.
 * Each holds the shares its styles have (`tables`), and a plan shared by many mixes says which
 * buildings read which table. Together they are weighted rules like the family's own, read ahead
 * of them; what none of them matches falls through to the family.
 *
 * A style also has a height it was built to (`styleStoreys`). A plan's rules for tall buildings name
 * the storeys they are for, and draw on the styles that reach them: without that, a slim tower in
 * Hong Kong was an arcaded shophouse of thirty floors.
 *
 * Gotchas:
 * - Where circles overlap, the city nearest for its reach answers, so a small old town keeps its
 *   streets inside the circle of the metropolis beside it. A circle drawn round the middle of a
 *   wider one is that city's old centre and answers first: by its reach it never would.
 * - Distance is measured in projected metres corrected for latitude, as `regional-waters.ts` does.
 */
import { dmath } from '@bendyline/molen-kernel/determinism';
import type { StyleRule } from '@bendyline/molen-worldgen/kernel';
import { projectWgs84 } from './projection';
import {
  LOCAL_STYLES,
  type RegionalLibrary,
  type RegionalStyleMix,
  type RegionalStylePlan,
} from './regional-content';

const NONE: readonly StyleRule[] = [];

/**
 * A mix's shares under its plan's conditions, as rules a style is selected by. `styleStoreys` is
 * the most storeys each style was built to.
 */
export function styleMixRules(
  mix: RegionalStyleMix,
  plan: RegionalStylePlan,
  styleStoreys: ReadonlyMap<string, number> = new Map(),
): StyleRule[] {
  const rules: StyleRule[] = [];
  for (const { when, shares, storeys, local } of plan.rules) {
    const weights = new Map<string, number>();
    const add = (style: string, weight: number): void => {
      weights.set(style, (weights.get(style) ?? 0) + weight);
    };
    const own = mix.local[local] ?? [];
    let listed = false;
    for (const [name, share] of Object.entries(shares)) {
      const table = name === LOCAL_STYLES ? { [LOCAL_STYLES]: 1 } : mix.tables[name];
      if (table === undefined) continue;
      listed = true;
      let total = 0;
      for (const weight of Object.values(table)) total += weight;
      for (const [style, weight] of Object.entries(table)) {
        const part = (share * weight) / total;
        if (style !== LOCAL_STYLES) add(style, part);
        else for (const named of own) add(named, part / own.length);
      }
    }
    if (!listed) continue;
    const variants = [...weights]
      .filter(([style]) => storeys === undefined || (styleStoreys.get(style) ?? storeys) >= storeys)
      .map(([style, weight]) => ({ style, weight }));
    let first = variants[0];
    for (const entry of variants)
      if (first === undefined || entry.weight > first.weight) first = entry;
    if (first !== undefined)
      rules.push({ ...(when !== undefined ? { when } : {}), style: first.style, variants });
  }
  return rules;
}

/** The styles of a catalog's places, by world x, z. */
export interface RegionalStyles {
  /** The rules in force at a point; `region` is asked only where no city answers. */
  at(x: number, z: number, region: () => string | undefined): readonly StyleRule[];
  /** Whether a point is within the `centre` of a listed city. */
  downtown(x: number, z: number): boolean;
}

/** Look up a library's style mixes by place. */
export function createRegionalStyles(
  library: Pick<RegionalLibrary, 'styleMixes' | 'stylePlans' | 'styleStoreys'>,
  metersPerUnit: number,
): RegionalStyles {
  if (library.styleMixes.size === 0) return { at: () => NONE, downtown: () => false };
  // A view is in one or two of the hundred: rules are worked out where they are first asked for,
  // and kept, so one place always answers with the same list.
  const known = new Map<RegionalStyleMix, readonly StyleRule[]>();
  const rulesOf = (mix: RegionalStyleMix): readonly StyleRule[] => {
    let rules = known.get(mix);
    if (rules === undefined) {
      const plan = library.stylePlans.get(mix.plan);
      rules = plan === undefined ? NONE : styleMixRules(mix, plan, library.styleStoreys);
      known.set(mix, rules);
    }
    return rules;
  };
  const regional = new Map<string, RegionalStyleMix>();
  const cities: Array<{
    x: number;
    z: number;
    reach: number;
    centre: number;
    mix: RegionalStyleMix;
  }> = [];
  for (const mix of library.styleMixes.values()) {
    for (const region of mix.regions ?? []) regional.set(region, mix);
    for (const { at, reach, centre = 0 } of mix.places ?? []) {
      const [x, z] = projectWgs84(at[0], at[1]);
      const projected = metersPerUnit / dmath.cos((at[1] * dmath.PI) / 180);
      cities.push({
        x: x * metersPerUnit,
        z: z * metersPerUnit,
        reach: reach * projected,
        centre: centre * projected,
        mix,
      });
    }
  }
  const downtowns = cities.filter((city) => city.centre > 0);
  const centres = cities.filter((city) =>
    cities.some((round) => {
      const room = Math.min(city.reach, round.reach - city.reach);
      return (
        Math.abs(city.x - round.x) < room && dmath.hypot(city.x - round.x, city.z - round.z) < room
      );
    }),
  );
  return {
    at(x, z, region) {
      const nearestOf = (circles: typeof cities): RegionalStyleMix | undefined => {
        let best: RegionalStyleMix | undefined;
        let nearest = 1;
        for (const city of circles) {
          const share = dmath.hypot(x - city.x, z - city.z) / city.reach;
          if (share < nearest) {
            nearest = share;
            best = city.mix;
          }
        }
        return best;
      };
      let best = nearestOf(centres) ?? nearestOf(cities);
      if (best === undefined) {
        const id = region();
        if (id !== undefined) best = regional.get(id);
      }
      return best === undefined ? NONE : rulesOf(best);
    },
    downtown: (x, z) => downtowns.some((city) => dmath.hypot(x - city.x, z - city.z) < city.centre),
  };
}
