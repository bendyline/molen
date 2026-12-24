/** Composable regional channels. Content dependencies are explicit and never fetched here. */

import { type WildlifeSpecies, wildlifeSpeciesSchema } from '@bendyline/molen-ambient/kernel';
import { parseIgnoringUnknownKeys } from '@bendyline/molen-schema';
import {
  type PlantPreset,
  plantPresetSchema,
  type ResolvedStylePack,
  type ScatterDoc,
  type ScatterRule,
  type SelectionWhen,
  type StyleRule,
  validateScatter,
} from '@bendyline/molen-worldgen/kernel';
import {
  type AgricultureCrop,
  type AgricultureProfile,
  agricultureCropSchema,
  agricultureProfileSchema,
} from './agriculture-types';
import type { Ecoregion } from './ecology-atlas';

export interface RegionalMatch {
  /** AND between dimensions, OR within each list. Omitted dimensions impose no constraint. */
  biomes?: number[];
  realms?: string[];
  ecoregions?: number[];
  /** Architectural atlas region IDs. Ecology-only profiles normally omit this. */
  regions?: string[];
}

export interface RegionalProfile {
  id: string;
  title: string;
  /** Higher wins, separately in each channel. Equal-priority competing channels are errors. */
  priority: number;
  match: RegionalMatch;
  scatter?: string;
  /**
   * The ground of this profile's region in place of its scatter's own (`ScatterDoc.surface`): a
   * region whose plants are another habitat's and whose ground is not, such as the earth yards of
   * Africa's towns under the rainforest's trees, without a copy of the habitat's rules. The
   * profile's scatter channel selects the scatter with this surface, under an id of its own
   * (`regionalRepaintedScatterId`), so it composes beside the scatter like any other habitat: its
   * plants are the scatter's on seeds of their own, and its colors never stand for the scatter's
   * elsewhere. Requires `scatter`.
   */
  surface?: ScatterDoc['surface'];
  /**
   * Planting rules that differ from the scatter's in this profile's region: each replaces the
   * scatter's rule of the same `id` where it stands, and a new id is added after them. A region
   * with its own trees over a habitat's shrubs, beds and ground cover, without a copy of the rest.
   * Selected like `surface`, under the same id of its own. Requires `scatter`.
   */
  rules?: ScatterRule[];
  /** Ids of the scatter's rules this profile's region does without. Requires `scatter`. */
  omitRules?: string[];
  /**
   * A scatter whose rules apply on top of the habitat's own (`scatter`): what washes up and grows
   * on beaches, the same along most of the world's coasts, kept once instead of in every habitat.
   */
  shore?: string;
  buildings?: StyleRule[];
  wildlife?: string;
  agriculture?: AgricultureProfile;
}

export interface RegionalWildlifePopulation {
  id: string;
  title: string;
  rules: Array<{
    animal: string;
    /** Visual prior per square kilometer, not a census or occurrence estimate. */
    density: number;
    habitats: string[];
    match: RegionalMatch;
    /** Additional gate for animals that need mapped nearby water. */
    nearWater?: number;
    /** Large/rare fauna require explicit conservation habitat; country presence is insufficient. */
    protectedOnly?: boolean;
  }>;
}

/** A named water whose color is not its habitat's: a silty river, a clear lake. */
export interface RegionalWater {
  id: string;
  title: string;
  /** Its course, `[longitude, latitude]`, as coarse as `reach` allows. */
  path: Array<[number, number]>;
  /** Metres to either side of the path within which water is this one's. */
  reach: number;
  /** Open water's color there (a lake, a bay), over the habitat's `surface.water`. */
  water?: string;
  /** Still water's color there (rivers, canals, docks), over the habitat's `surface.river`. */
  river?: string;
}

/** The key of a style table, and of a plan's shares, that stands for the region's own family. */
export const LOCAL_STYLES = 'local';

/**
 * Which buildings read which of a place's style tables: the conditions of `RegionalStyleMix`,
 * written once for every place that shares them.
 */
export interface RegionalStylePlan {
  id: string;
  title: string;
  /** First match wins, as in `RegionalProfile.buildings`. */
  rules: Array<{
    when?: SelectionWhen;
    /**
     * How much of its styles a building draws from each of the mix's `tables`, by name; `local`
     * is the region's own construction family. A rule none of whose tables a mix has is not read.
     */
    shares: Record<string, number>;
    /**
     * Draw only on styles built at least this many storeys high (`RegionalCatalogDoc.styleStoreys`;
     * one with no entry is built to any height). A rule this leaves nothing of is not read.
     */
    storeys?: number;
    /** The entry of the mix's `local` that stands for the region's own family here. */
    local: string;
  }>;
}

/**
 * The architectural styles of a place and their shares, read ahead of the region's own rules
 * (`RegionalProfile.buildings`), so a town's centre is of its periods and the rest falls through
 * to its construction family. Kept apart from the profiles because a city differs from its region
 * without being one: `places` are circles on the globe, `regions` whole architectural regions.
 */
export interface RegionalStyleMix {
  id: string;
  title: string;
  /** Architectural atlas region IDs it answers for. Each region has one mix at most. */
  regions?: string[];
  /**
   * Cities it answers for ahead of any region: `[longitude, latitude]` and meters around it.
   * Within `centre` meters the ground is downtown however few of its buildings the map has
   * (`RegionalEnvironment.downtownAt`).
   */
  places?: Array<{ title: string; at: [number, number]; reach: number; centre?: number }>;
  /** The `RegionalStylePlan` that says which buildings read which table. */
  plan: string;
  /** Weights by archstyle id, per table; `local` is the region's own family. */
  tables: Record<string, Record<string, number>>;
  /** The region's own styles by building type, drawn evenly. */
  local: Record<string, string[]>;
}

export interface RegionalCatalogDoc {
  format: 'molen/regional-catalog@1';
  id: string;
  version: number;
  title: string;
  /** Exact content versions; hosts must supply all required catalogs. */
  requires: Array<{ id: string; version: number }>;
  /** IDs of profiles or scatter documents intentionally replaced from required catalogs. */
  overrides: string[];
  profiles: RegionalProfile[];
  scatters: ScatterDoc[];
  plants?: PlantPreset[];
  animals?: WildlifeSpecies[];
  populations?: RegionalWildlifePopulation[];
  crops?: AgricultureCrop[];
  /** Named waters whose color is not their habitat's (`RegionalEnvironment.waterAt`). */
  waters?: RegionalWater[];
  /** Architectural styles by region and city (`RegionalEnvironment.stylesAt`). */
  styleMixes?: RegionalStyleMix[];
  /** The conditions those mixes share. */
  stylePlans?: RegionalStylePlan[];
  /** The most storeys a style was built to, by archstyle id, for a plan rule's `storeys`. */
  styleStoreys?: Record<string, number>;
  /** Bind architecture to this style-pack identity. Other hosts omit this whole module. */
  stylePack?: string;
}

export interface RegionalContext {
  ecoregion?: Ecoregion;
  regionId?: string;
}

export interface RegionalSelection {
  scatter?: ScatterDoc;
  ecologyProfile?: string;
  shore?: ScatterDoc;
  shoreProfile?: string;
  buildings?: StyleRule[];
  architectureProfile?: string;
  wildlife?: RegionalWildlifePopulation;
  wildlifeProfile?: string;
  agriculture?: AgricultureProfile;
  agricultureProfile?: string;
}

export interface RegionalLibrary {
  readonly catalogs: readonly RegionalCatalogDoc[];
  readonly profiles: readonly RegionalProfile[];
  readonly scatters: ReadonlyMap<string, ScatterDoc>;
  readonly plants: Readonly<Record<string, PlantPreset>>;
  readonly taxa: ReadonlyMap<string, PlantPreset>;
  readonly animals: ReadonlyMap<string, WildlifeSpecies>;
  readonly populations: ReadonlyMap<string, RegionalWildlifePopulation>;
  readonly crops: ReadonlyMap<string, AgricultureCrop>;
  readonly waters: ReadonlyMap<string, RegionalWater>;
  readonly styleMixes: ReadonlyMap<string, RegionalStyleMix>;
  readonly stylePlans: ReadonlyMap<string, RegionalStylePlan>;
  readonly styleStoreys: ReadonlyMap<string, number>;
  select(context: RegionalContext): RegionalSelection;
}

/** Whether a profile changes its scatter's ground or planting for its own region. */
const variesScatter = (profile: RegionalProfile): boolean =>
  profile.surface !== undefined || profile.rules !== undefined || profile.omitRules !== undefined;

/** A scatter's rules as a profile replants them (`RegionalProfile.rules`, `omitRules`). */
function replantedRules(base: ScatterDoc, profile: RegionalProfile): ScatterRule[] {
  const own = new Map((profile.rules ?? []).map((rule) => [rule.id, rule]));
  if (own.size !== (profile.rules?.length ?? 0))
    throw new Error(`Regional profile ${profile.id} changes a rule twice`);
  const omitted = new Set(profile.omitRules);
  for (const id of omitted)
    if (own.has(id) || !base.rules.some((rule) => rule.id === id))
      throw new Error(`Regional profile ${profile.id} omits a rule its scatter lacks: ${id}`);
  const rules = base.rules
    .filter((rule) => !omitted.has(rule.id))
    .map((rule) => {
      const replacement = own.get(rule.id);
      own.delete(rule.id);
      return replacement ?? rule;
    });
  return [...rules, ...own.values()];
}

/**
 * The id a profile's own version of its scatter (`RegionalProfile.surface`, `rules`) is selected
 * under: its scatter's, followed by the last segment of the profile's id.
 */
export function regionalRepaintedScatterId(
  profile: Pick<RegionalProfile, 'id' | 'scatter'>,
): string {
  return `${profile.scatter}.${profile.id.slice(profile.id.lastIndexOf('.') + 1)}`;
}

export function matchesRegionalProfile(match: RegionalMatch, context: RegionalContext): boolean {
  const eco = context.ecoregion;
  return (
    (match.biomes === undefined || (eco !== undefined && match.biomes.includes(eco.biome))) &&
    (match.realms === undefined || (eco !== undefined && match.realms.includes(eco.realm))) &&
    (match.ecoregions === undefined || (eco !== undefined && match.ecoregions.includes(eco.id))) &&
    (match.regions === undefined ||
      (context.regionId !== undefined && match.regions.includes(context.regionId)))
  );
}

function selectorsOverlap(a: RegionalMatch, b: RegionalMatch): boolean {
  const intersects = <T>(x: T[] | undefined, y: T[] | undefined): boolean =>
    x === undefined || y === undefined || x.some((value) => y.includes(value));
  return (
    intersects(a.biomes, b.biomes) &&
    intersects(a.realms, b.realms) &&
    intersects(a.ecoregions, b.ecoregions) &&
    intersects(a.regions, b.regions)
  );
}

/** Resolve in dependency order, independent of pack load order. Reject accidental replacement. */
export function createRegionalLibrary(
  catalogs: readonly RegionalCatalogDoc[],
  stylePack?: Pick<ResolvedStylePack, 'id' | 'archstyles'>,
): RegionalLibrary {
  const byId = new Map<string, RegionalCatalogDoc>();
  for (const doc of catalogs) {
    if (stylePack !== undefined && doc.stylePack !== undefined && doc.stylePack !== stylePack.id)
      continue;
    if (doc.format !== 'molen/regional-catalog@1' || byId.has(doc.id))
      throw new Error(`Invalid or duplicate regional catalog: ${doc.id}`);
    byId.set(doc.id, doc);
  }
  const ordered: RegionalCatalogDoc[] = [];
  const visiting = new Set<string>();
  const visited = new Set<string>();
  const ancestors = new Map<string, Set<string>>();
  const visit = (doc: RegionalCatalogDoc): void => {
    if (visited.has(doc.id)) return;
    if (visiting.has(doc.id)) throw new Error(`Regional dependency cycle: ${doc.id}`);
    visiting.add(doc.id);
    const inherited = new Set<string>();
    for (const dependency of [...doc.requires].sort((a, b) => (a.id < b.id ? -1 : 1))) {
      const required = byId.get(dependency.id);
      if (required === undefined || required.version !== dependency.version)
        throw new Error(
          `Regional catalog ${doc.id} requires ${dependency.id}@${dependency.version}`,
        );
      visit(required);
      inherited.add(required.id);
      for (const ancestor of ancestors.get(required.id) ?? []) inherited.add(ancestor);
    }
    ancestors.set(doc.id, inherited);
    visiting.delete(doc.id);
    visited.add(doc.id);
    ordered.push(doc);
  };
  for (const doc of [...byId.values()].sort((a, b) => (a.id < b.id ? -1 : 1))) visit(doc);
  const owners = new Map<string, string>();
  const profiles = new Map<string, RegionalProfile>();
  const scatters = new Map<string, ScatterDoc>();
  const plants = new Map<string, PlantPreset>();
  const animals = new Map<string, WildlifeSpecies>();
  const populations = new Map<string, RegionalWildlifePopulation>();
  const crops = new Map<string, AgricultureCrop>();
  const waters = new Map<string, RegionalWater>();
  const styleMixes = new Map<string, RegionalStyleMix>();
  const stylePlans = new Map<string, RegionalStylePlan>();
  const styleStoreys = new Map<string, number>();
  for (const doc of ordered) {
    const replaced = new Set<string>();
    const local = new Set<string>();
    const insert = <T extends { id: string }>(value: T, target: Map<string, T>): void => {
      const owner = owners.get(value.id);
      if (local.has(value.id)) throw new Error(`Duplicate regional item: ${value.id}`);
      local.add(value.id);
      if (owner !== undefined) {
        if (
          !doc.overrides.includes(value.id) ||
          !ancestors.get(doc.id)?.has(owner) ||
          !target.has(value.id)
        )
          throw new Error(
            `Regional item ${value.id} needs an explicit dependency and override in ${doc.id}`,
          );
        replaced.add(value.id);
      }
      owners.set(value.id, doc.id);
      target.set(value.id, value);
    };
    for (const scatter of doc.scatters) {
      const errors = validateScatter(scatter).filter((issue) => issue.severity !== 'notice');
      if (errors.length > 0)
        throw new Error(`Invalid regional scatter ${scatter.id}: ${errors[0]?.message}`);
      insert(scatter, scatters);
    }
    for (const profile of doc.profiles) insert(profile, profiles);
    for (const plant of doc.plants ?? [])
      insert(parseIgnoringUnknownKeys(plantPresetSchema, plant), plants);
    for (const animal of doc.animals ?? [])
      insert(parseIgnoringUnknownKeys(wildlifeSpeciesSchema, animal), animals);
    for (const population of doc.populations ?? []) insert(population, populations);
    for (const crop of doc.crops ?? [])
      insert(parseIgnoringUnknownKeys(agricultureCropSchema, crop), crops);
    for (const water of doc.waters ?? []) insert(water, waters);
    for (const mix of doc.styleMixes ?? []) insert(mix, styleMixes);
    for (const plan of doc.stylePlans ?? []) insert(plan, stylePlans);
    // Catalogs come in dependency order: the one that builds on another has the last word.
    for (const [style, storeys] of Object.entries(doc.styleStoreys ?? {}))
      styleStoreys.set(style, storeys);
    for (const override of doc.overrides)
      if (!replaced.has(override)) throw new Error(`Unused regional override: ${override}`);
  }
  const sorted = [...profiles.values()].sort(
    (a, b) => b.priority - a.priority || (a.id < b.id ? -1 : 1),
  );
  const taxa = new Map<string, PlantPreset>();
  const cropAliases = new Map<string, string>();
  for (const crop of crops.values()) {
    for (const alias of crop.aliases) {
      const key = alias.toLowerCase().trim().replace(/[ -]+/g, '_');
      const previous = cropAliases.get(key);
      if (previous && previous !== crop.id) throw new Error(`Ambiguous crop alias: ${alias}`);
      cropAliases.set(key, crop.id);
    }
    for (const model of [crop.model, ...(crop.variants ?? [])]) {
      if (!plants.has(model)) throw new Error(`Missing agricultural plant: ${model}`);
    }
  }
  for (const population of populations.values()) {
    const used = new Set<string>();
    for (const rule of population.rules) {
      if (!animals.has(rule.animal)) throw new Error(`Missing regional animal: ${rule.animal}`);
      if (used.has(rule.animal)) throw new Error(`Duplicate animal in population: ${rule.animal}`);
      used.add(rule.animal);
      if (!Number.isFinite(rule.density) || rule.density < 0 || rule.density > 100)
        throw new Error(`Invalid wildlife density: ${rule.animal}`);
    }
  }
  for (const plant of plants.values()) {
    for (const name of plant.taxa ?? []) {
      const key = name.trim().toLowerCase().replace(/\s+/g, ' ');
      if (taxa.has(key) && taxa.get(key)?.id !== plant.id)
        throw new Error(`Ambiguous mapped plant taxon: ${name}`);
      taxa.set(key, plant);
    }
  }
  // Profiles that repaint or replant their scatter: the scatter under an id of its own, with the
  // profile's surface and rules. Kept with the scatters, so a selection's id finds its document.
  const repainted = new Map<string, ScatterDoc>();
  for (const profile of sorted) {
    if (!variesScatter(profile)) continue;
    const base = profile.scatter !== undefined ? scatters.get(profile.scatter) : undefined;
    if (base === undefined)
      throw new Error(`Regional profile ${profile.id} repaints a missing scatter`);
    const id = regionalRepaintedScatterId(profile);
    if (scatters.has(id)) throw new Error(`Regional repainted scatter ${id} is already defined`);
    const doc: ScatterDoc = {
      ...base,
      id,
      surface: profile.surface ?? base.surface,
      rules: replantedRules(base, profile),
    };
    const errors = validateScatter(doc).filter((issue) => issue.severity !== 'notice');
    if (errors.length > 0)
      throw new Error(`Invalid regional scatter of ${profile.id}: ${errors[0]?.message}`);
    scatters.set(id, doc);
    repainted.set(profile.id, doc);
  }
  const checkStyles = (owner: string, styles: Iterable<string>): void => {
    if (stylePack === undefined) return;
    for (const style of styles)
      if (stylePack.archstyles[style] === undefined)
        throw new Error(`${owner} references missing style: ${style}`);
  };
  const mixed = new Map<string, string>();
  for (const mix of styleMixes.values()) {
    const owner = `Regional style mix ${mix.id}`;
    const plan = stylePlans.get(mix.plan);
    if (plan === undefined) throw new Error(`${owner} references missing plan: ${mix.plan}`);
    for (const { local } of plan.rules)
      if ((mix.local[local]?.length ?? 0) === 0)
        throw new Error(`${owner} has no local styles for: ${local}`);
    checkStyles(owner, Object.values(mix.local).flat());
    for (const table of Object.values(mix.tables))
      checkStyles(
        owner,
        Object.keys(table).filter((style) => style !== LOCAL_STYLES),
      );
    for (const region of mix.regions ?? []) {
      const other = mixed.get(region);
      if (other !== undefined)
        throw new Error(`Region ${region} has two style mixes: ${other} and ${mix.id}`);
      mixed.set(region, mix.id);
    }
  }
  for (let i = 0; i < sorted.length; i++) {
    const profile = sorted[i] as RegionalProfile;
    if (profile.agriculture !== undefined) {
      parseIgnoringUnknownKeys(agricultureProfileSchema, profile.agriculture);
      for (const choice of [...profile.agriculture.crops, ...(profile.agriculture.orchards ?? [])])
        if (!crops.has(choice.crop)) throw new Error(`Missing agricultural crop: ${choice.crop}`);
    }
    if (profile.scatter !== undefined && !scatters.has(profile.scatter))
      throw new Error(`Missing regional scatter: ${profile.scatter}`);
    if (profile.shore !== undefined && !scatters.has(profile.shore))
      throw new Error(`Missing regional shore scatter: ${profile.shore}`);
    if (profile.wildlife !== undefined && !populations.has(profile.wildlife))
      throw new Error(`Missing regional wildlife population: ${profile.wildlife}`);
    checkStyles(
      `Regional profile ${profile.id}`,
      (profile.buildings ?? []).flatMap((rule) => [
        rule.style,
        ...(rule.variants ?? []).map((entry) => entry.style),
      ]),
    );
    for (const other of sorted.slice(i + 1)) {
      if (profile.priority !== other.priority || !selectorsOverlap(profile.match, other.match))
        continue;
      if (
        (profile.scatter !== undefined && other.scatter !== undefined) ||
        (profile.shore !== undefined && other.shore !== undefined) ||
        (profile.buildings !== undefined && other.buildings !== undefined) ||
        (profile.wildlife !== undefined && other.wildlife !== undefined) ||
        (profile.agriculture !== undefined && other.agriculture !== undefined)
      )
        throw new Error(`Ambiguous regional channel: ${profile.id} and ${other.id}`);
    }
  }
  return {
    catalogs: ordered,
    profiles: sorted,
    scatters,
    plants: Object.fromEntries(plants),
    taxa,
    animals,
    populations,
    crops,
    waters,
    styleMixes,
    stylePlans,
    styleStoreys,
    select(context) {
      const selection: RegionalSelection = {};
      for (const profile of sorted) {
        if (!matchesRegionalProfile(profile.match, context)) continue;
        if (selection.scatter === undefined && profile.scatter !== undefined) {
          selection.scatter =
            repainted.get(profile.id) ?? (scatters.get(profile.scatter) as ScatterDoc);
          selection.ecologyProfile = profile.id;
        }
        if (selection.shore === undefined && profile.shore !== undefined) {
          selection.shore = scatters.get(profile.shore) as ScatterDoc;
          selection.shoreProfile = profile.id;
        }
        if (selection.buildings === undefined && profile.buildings !== undefined) {
          selection.buildings = profile.buildings;
          selection.architectureProfile = profile.id;
        }
        if (selection.wildlife === undefined && profile.wildlife !== undefined) {
          selection.wildlife = populations.get(profile.wildlife) as RegionalWildlifePopulation;
          selection.wildlifeProfile = profile.id;
        }
        if (selection.agriculture === undefined && profile.agriculture !== undefined) {
          selection.agriculture = profile.agriculture;
          selection.agricultureProfile = profile.id;
        }
      }
      return selection;
    },
  };
}
