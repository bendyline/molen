import type { WildlifeChoice } from '@bendyline/molen-ambient/kernel';
import {
  type PlantSeason,
  type ScatterDoc,
  type StyleRule,
  seasonalPlantId,
  seasonalPlantPresets,
  surfaceInMonth,
  type WorldgenBatchInput,
} from '@bendyline/molen-worldgen/kernel';
import { agriculturalPlantPresets } from './agriculture';
import { createEcologyResolver, type EcologyAtlasDoc, type EcologyResolver } from './ecology-atlas';
import { plantCalendar } from './plant-calendar';
import type { RegionResolver, WorldBounds } from './region';
import {
  createRegionalLibrary,
  matchesRegionalProfile,
  type RegionalCatalogDoc,
  type RegionalLibrary,
  type RegionalSelection,
} from './regional-content';
import { createRegionalStyles } from './regional-styles';
import { createRegionalWaters, type RegionalWaterColors } from './regional-waters';
import { alpineTreeline } from './treeline';
import {
  createWildlifeRangeResolver,
  type WildlifeRangeResolver,
  type WildlifeRangesDoc,
} from './wildlife-ranges';

/** Documents cross the worker boundary once; lookup caches and functions stay local. */
export interface RegionalEnvironmentDocs {
  atlas?: EcologyAtlasDoc;
  catalogs: RegionalCatalogDoc[];
  /**
   * Explicit 1..12 calendar month; omission retains neutral leaf-on appearance. It also chooses
   * the ground's season (`surface.seasons`): the straw of a dry summer is drawn only in its months.
   */
  vegetationMonth?: number;
  wildlifeRanges?: WildlifeRangesDoc;
}

export interface RegionalEnvironment {
  readonly docs: RegionalEnvironmentDocs;
  readonly ecology: EcologyResolver | undefined;
  /** False for architecture-only modules: preserve the host's existing scatter and ground. */
  readonly hasEcology: boolean;
  readonly library: RegionalLibrary;
  readonly wildlifeRanges: WildlifeRangeResolver | undefined;
  at(x: number, z: number): RegionalSelection;
  /**
   * Vegetation/ground channel only; avoids unrelated architectural polygon lookups. With a
   * `vegetationMonth` its `surface` is the ground in that month (`ground`), as from `at`.
   */
  scatterAt(x: number, z: number): ScatterDoc | undefined;
  /**
   * The colors of water seen from above at a point: a named water's where one is near (a catalog's
   * `waters`), else the habitat's `surface.water`, `.river` and `.pond`; absent where neither names one.
   */
  waterAt(x: number, z: number): RegionalWaterColors;
  /**
   * A rule set's ground at `z` in this environment's month: its season's colors when one holds
   * there (`surfaceInMonth`, the hemisphere from `z`), else `surface` itself. For callers that
   * select rule sets themselves (`library.select`); `at` and `scatterAt` already apply it.
   */
  ground(surface: ScatterDoc['surface'], z: number): ScatterDoc['surface'];
  agricultureAt(x: number, z: number): RegionalSelection;
  /**
   * The rules of the architectural styles built at a point (a catalog's `styleMixes`): its city's,
   * else its region's. Read ahead of `at(x, z).buildings`; empty where no mix answers.
   */
  stylesAt(x: number, z: number): readonly StyleRule[];
  /**
   * Whether a point is in the middle of a city its catalog lists with a `centre`. The map is not
   * asked: where few of a downtown's buildings are mapped, how built-up it looks says nothing.
   */
  downtownAt(x: number, z: number): boolean;
  modelAt(model: string, x: number, z: number): string;
  seasonAt(z: number): PlantSeason;
  /** Range + potential habitat + observed local context, before actual-surface placement. */
  wildlife(
    x: number,
    z: number,
    context?: { waterDistance?: number; protected?: boolean },
  ): WildlifeChoice[];
  /** Combined document shares one instance/model budget, with pointwise ecological filtering. */
  scatter(bounds: WorldBounds): WorldgenBatchInput['scatterEnvironment'];
}

export function createRegionalEnvironment(
  docs: RegionalEnvironmentDocs,
  metersPerUnit: number,
  regions?: RegionResolver,
): RegionalEnvironment {
  const ecology =
    docs.atlas === undefined ? undefined : createEcologyResolver(docs.atlas, metersPerUnit);
  const wildlifeRanges =
    docs.wildlifeRanges === undefined
      ? undefined
      : createWildlifeRangeResolver(docs.wildlifeRanges, metersPerUnit);
  const source = createRegionalLibrary(docs.catalogs);
  const library = {
    ...source,
    plants: agriculturalPlantPresets(
      docs.vegetationMonth === undefined ? source.plants : seasonalPlantPresets(source.plants),
      source.crops,
    ),
  };
  const seasonAt = plantCalendar(docs.vegetationMonth, metersPerUnit);
  const month = docs.vegetationMonth;
  // South of the equator: the plant calendar's convention (Web Mercator z grows southward).
  const southern = (z: number): boolean => z > 0;
  const ground = (surface: ScatterDoc['surface'], z: number): ScatterDoc['surface'] =>
    surfaceInMonth(surface, month, southern(z));
  // One document per rule set and hemisphere, so a selection's identity holds from call to call.
  const seasonal = new Map<string, ScatterDoc>();
  const inSeason = (doc: ScatterDoc | undefined, z: number): ScatterDoc | undefined => {
    if (doc === undefined || month === undefined || doc.surface.seasons === undefined) return doc;
    const key = `${doc.id}:${southern(z) ? 's' : 'n'}`;
    let found = seasonal.get(key);
    if (found === undefined) {
      const surface = ground(doc.surface, z);
      found = surface === doc.surface ? doc : { ...doc, surface };
      seasonal.set(key, found);
    }
    return found;
  };
  const treelineAt = alpineTreeline(metersPerUnit);
  const modelAt = (model: string, _x: number, z: number): string => {
    const plant = source.plants[model];
    return plant === undefined ? model : seasonalPlantId(plant, seasonAt(z));
  };
  if (
    ecology === undefined &&
    library.profiles.some(
      ({ match }) =>
        match.biomes !== undefined || match.realms !== undefined || match.ecoregions !== undefined,
    )
  )
    throw new Error('Ecological profile selectors require an ecological atlas');
  const hasEcology = library.profiles.some((profile) => profile.scatter !== undefined);
  if (docs.wildlifeRanges !== undefined) {
    const known = new Set(docs.wildlifeRanges.taxa.map((taxon) => taxon.id));
    for (const animal of library.animals.values())
      if (animal.range !== undefined && !known.has(animal.range))
        throw new Error(`Missing wildlife range: ${animal.range}`);
  }
  const cache = new Map<string, RegionalSelection>();
  const selectAt = (x: number, z: number, architectural: boolean): RegionalSelection => {
    const ecoregion = ecology?.resolve(x, z);
    const regionId = architectural ? regions?.resolve(x, z)?.id : undefined;
    // With a month the ground differs by hemisphere (a season's months fall six later south).
    const half = month === undefined ? '' : southern(z) ? ':s' : ':n';
    const key = `${ecoregion?.id ?? '-'}:${regionId ?? '-'}${half}`;
    let selected = cache.get(key);
    if (selected === undefined) {
      selected = library.select({
        ...(ecoregion !== undefined ? { ecoregion } : {}),
        ...(regionId !== undefined ? { regionId } : {}),
      });
      const scatter = inSeason(selected.scatter, z);
      if (scatter !== undefined && scatter !== selected.scatter)
        selected = { ...selected, scatter };
      cache.set(key, selected);
    }
    return selected;
  };
  const scatterRegions = new Set(
    library.profiles.flatMap((profile) =>
      profile.scatter === undefined ? [] : (profile.match.regions ?? []),
    ),
  );
  const shoreUsesRegions = library.profiles.some(
    (profile) => profile.shore !== undefined && profile.match.regions !== undefined,
  );
  const at = (x: number, z: number) => selectAt(x, z, true);
  const scatterAt = (x: number, z: number) => selectAt(x, z, scatterRegions.size > 0).scatter;
  const namedWaterAt = createRegionalWaters([...library.waters.values()], metersPerUnit);
  const waterAt = (x: number, z: number): RegionalWaterColors => {
    const surface = scatterAt(x, z)?.surface;
    return {
      ...(surface?.water !== undefined ? { water: surface.water } : {}),
      ...(surface?.river !== undefined ? { river: surface.river } : {}),
      ...(surface?.pond !== undefined ? { pond: surface.pond } : {}),
      ...namedWaterAt(x, z),
    };
  };
  const styles = createRegionalStyles(library, metersPerUnit);
  const shoreAt = (x: number, z: number) => selectAt(x, z, shoreUsesRegions).shore;
  const agricultureUsesRegions = library.profiles.some(
    (profile) => profile.agriculture !== undefined && profile.match.regions !== undefined,
  );
  return {
    docs,
    ecology,
    hasEcology,
    library,
    wildlifeRanges,
    at,
    scatterAt,
    waterAt,
    agricultureAt: (x, z) => selectAt(x, z, agricultureUsesRegions),
    stylesAt: (x, z) => styles.at(x, z, () => regions?.resolve(x, z)?.id),
    downtownAt: styles.downtown,
    modelAt,
    seasonAt,
    ground,
    wildlife(x, z, context = {}) {
      const population = at(x, z).wildlife;
      const ecoregion = ecology?.resolve(x, z);
      // Uncovered geographic cells do not authorize a generic global fauna fallback.
      if (population === undefined || ecoregion === undefined) return [];
      const regionId = regions?.resolve(x, z)?.id;
      const choices: WildlifeChoice[] = [];
      for (const rule of population.rules) {
        if (
          !matchesRegionalProfile(rule.match, {
            ecoregion,
            ...(regionId !== undefined ? { regionId } : {}),
          }) ||
          (rule.protectedOnly && context.protected !== true) ||
          (rule.nearWater !== undefined &&
            !(context.waterDistance !== undefined && context.waterDistance <= rule.nearWater))
        )
          continue;
        const species = library.animals.get(rule.animal);
        if (species?.inactiveInWinter && seasonAt(z) === 'winter') continue;
        if (
          species === undefined ||
          (species.range !== undefined && wildlifeRanges?.includes(species.range, x, z) !== true)
        )
          continue;
        choices.push({ species, density: rule.density, habitats: rule.habitats });
      }
      return choices;
    },
    scatter(bounds) {
      if (!hasEcology) return undefined;
      const documents = new Map<string, ScatterDoc>();
      const shores = new Set<string>();
      const architecturalRegions = [undefined, ...(regions?.intersecting(bounds) ?? [])];
      const usesRegions = architecturalRegions.some(
        (region) => region !== undefined && scatterRegions.has(region.id),
      );
      for (const ecoregion of ecology?.intersecting(bounds) ?? [undefined]) {
        for (const region of architecturalRegions) {
          const selection = library.select({
            ...(ecoregion !== undefined ? { ecoregion } : {}),
            ...(region !== undefined ? { regionId: region.id } : {}),
          });
          if (selection.scatter !== undefined)
            documents.set(selection.scatter.id, selection.scatter);
          if (selection.shore !== undefined) {
            documents.set(selection.shore.id, selection.shore);
            shores.add(selection.shore.id);
          }
        }
      }
      const owner = new Map<string, string>();
      // Habitats in id order, then shores: a shore's rules come after every habitat's, so they
      // never take a budget the habitats' plants had before, and the ground's colors and the
      // defaults come from a habitat.
      const sources = [...documents.values()].sort(
        (a, b) => Number(shores.has(a.id)) - Number(shores.has(b.id)) || (a.id < b.id ? -1 : 1),
      );
      const first = sources[0];
      const doc: ScatterDoc = {
        format: 'molen/scatter@1',
        id: 'molen.regional.scatter',
        version: 1,
        title: 'Spatially composed regional vegetation',
        // The ground in the environment's month, at the batch's middle (one hemisphere).
        surface:
          first !== undefined
            ? ground(first.surface, (bounds[1] + bounds[3]) / 2)
            : { default: '#929183', colors: {} },
        defaults: first?.defaults ?? {
          avoid: { roads: 5, buildings: 3, water: 1.5 },
          slopeMax: 0.75,
          lod: { keepByTier: [1, 0.45, 0.18, 0.06], maxInstancesPerBatch: 12_000 },
        },
        rules: sources.flatMap((source) =>
          source.rules.map((rule) => {
            // Each source owns its seed/version. Adding or changing an unrelated module cannot
            // rearrange this rule's candidates, even when the two share a tile.
            const id = `${source.id}@${source.version}/${rule.id}`;
            owner.set(id, source.id);
            return {
              ...rule,
              id,
              avoid: { ...source.defaults.avoid, ...rule.avoid },
              slopeMax: rule.slopeMax ?? source.defaults.slopeMax,
              lod: { ...source.defaults.lod, ...rule.lod },
            };
          }),
        ),
      };
      return {
        doc,
        pack: { name: 'molen.ecology', version: '1' },
        acceptsRule: (rule, x, z) => {
          const source = owner.get(rule.id);
          return shores.has(source ?? '')
            ? shoreAt(bounds[0] + x, bounds[1] + z)?.id === source
            : selectAt(bounds[0] + x, bounds[1] + z, usesRegions).scatter?.id === source;
        },
        modelAt: (model, x, z) => modelAt(model, bounds[0] + x, bounds[1] + z),
        // Mountain forest gives out with height: no trees on the glaciers and summits.
        treeline: (_x, z) => treelineAt(bounds[1] + z),
      };
    },
  };
}
