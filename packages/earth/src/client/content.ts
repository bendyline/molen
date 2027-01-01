// The content an Earth view draws from, read out of content packs the host has opened: entity
// types and models (cars, trees), a worldgen style pack (architecture, materials, landmarks),
// the Earth pack (region atlas, business catalog), and the sky pack's star catalog. Molen never
// fetches content on its own: pass opened packs, or use `openPacksFromIndex` with the URL of a
// pack index you host.

import { fleetCatalogSchema } from '@bendyline/molen-ambient/kernel';
import { type AssetProvider, decodeStarCatalog, type SkyStar } from '@bendyline/molen-client';
import type { DioramaDefinition } from '@bendyline/molen-dioramas/client';
import type { TypeChecks, TypeLibrary } from '@bendyline/molen-kernel/content';
import {
  assembleGlyphAtlasPixels,
  type FontLibrary,
  loadFontLibrary,
} from '@bendyline/molen-materials/text';
import {
  createPackSet,
  isDirectoryPackUrl,
  type OpenPackOptions,
  openDirectoryPack,
  openPack,
  type Pack,
  type PackSet,
} from '@bendyline/molen-pack';
import {
  type BlockCache,
  cachingDocumentFetch,
  cachingRangeReader,
  urlRangeReader,
} from '@bendyline/molen-pack/cache';
import type { PackIndex, PackIndexEntry, VehicleData } from '@bendyline/molen-schema';
import { parseIgnoringUnknownKeys } from '@bendyline/molen-schema';
import type { TerrainParkedVehicle } from '@bendyline/molen-terrain/client';
import {
  terrainRoadSignCatalogSchema,
  terrainRoadSignProfilesSchema,
  terrainRouteShieldLibrarySchema,
} from '@bendyline/molen-terrain/kernel';
import {
  type ResolvedStylePack,
  resolveStylePackDocuments,
  stylePackAssetIndex,
} from '@bendyline/molen-worldgen/kernel';
import { createStructureStream } from '@bendyline/molen-worldgen-earth/client';
import {
  checkEcologyAtlas,
  createPlacesContent,
  createPlateLibrary,
  createRegionalLibrary,
  createStructureIndex,
  createWildlifeRangeResolver,
  type EcologyAtlasDoc,
  type PlacesContent,
  type PlacesContentDocs,
  type PlateLibrary,
  type RegionAtlasDoc,
  type RegionalEnvironmentDocs,
  readSiteGradeIndex,
  regionalCatalogSchema,
  type StructureCatalogDoc,
  type StructureDirectory,
  type StructureIndex,
  type WildlifeRangesDoc,
  wildlifeRangesSchema,
} from '@bendyline/molen-worldgen-earth/kernel';
import { createEarthAirports, type EarthAirportIndex, type EarthAirports } from './airports';
import {
  type EarthDioramaSceneCatalog,
  type EarthDioramaSceneLoadOptions,
  readEarthDioramaScenes,
} from './diorama-scenes';
import type { EarthFleetContent } from './fleet';
import { type EarthLandcoverPatches, readEarthLandcoverPatches } from './landcover-patches';
import { type EarthLevelGround, readEarthLevelGround } from './level-ground';
import { withModelArchives } from './model-archives';
import { earthLowMemoryDevice } from './performance';
import {
  type EarthRoadAlignmentDocument,
  type EarthRoadAlignments,
  readEarthRoadAlignments,
} from './road-alignments';
import type { EarthRoadSignContent } from './road-signs';
import { createEarthSiteGradeRegions } from './site-grade-regions';
import {
  type EarthSiteGradeRegions,
  type EarthSiteGrades,
  readEarthSiteGrades,
} from './site-grades';
import { readTypeLibrary } from './type-catalog';
import { type EarthWaterFeatures, readEarthWaterFeatures } from './water-features';

/** Content-pack ids an Earth view looks for. */
export const EARTH_PACK_IDS: {
  readonly entities: 'molen.entities';
  readonly style: 'molen.worldgen.default';
  readonly earth: 'molen.earth';
  readonly sky: 'molen.sky';
  readonly sounds: 'molen.sounds';
  readonly ecology: 'molen.ecology';
  readonly wildlife: 'molen.wildlife';
} = {
  entities: 'molen.entities',
  style: 'molen.worldgen.default',
  earth: 'molen.earth',
  sky: 'molen.sky',
  sounds: 'molen.sounds',
  ecology: 'molen.ecology',
  wildlife: 'molen.wildlife',
};

/** Worldgen style, region atlas and recognizable places, resolved from the packs. */
/** Paints for stand-ins whose painted part is the load: wrapped lumber, and containers. */
const LOAD_PALETTES: Readonly<Record<string, readonly string[]>> = {
  flat: ['#e9e4d6', '#d8c8a2', '#cfd6da', '#b8a27c', '#e2ddcb'],
  well: ['#2f5d8a', '#8c2f2a', '#dcd8c8', '#3d6b4a', '#c9a227', '#6b6f72', '#a4552d'],
};

/**
 * The rolling stock a library stands in yards: every rail vehicle type, freight cars weighted and
 * painted by the consists its locomotives lead (`ambientRole.consist`), freight and yard
 * locomotives at a low weight (passenger locomotives, faster than 40 m/s, stay out), and
 * light-rail cars for light-rail yards.
 */
export function earthRailCars(types: TypeLibrary): TerrainParkedVehicle[] {
  const weights = new Map<string, number>();
  const colors = new Map<string, Set<string>>();
  for (const id of types.idsWith('ambientRole')) {
    // Only types ready with the content: a heavy type (an aircraft) leads no consist.
    if (!types.isLoaded(id)) continue;
    const consist = (
      types.components(id).ambientRole as
        | { consist?: { cars?: { type: string; weight?: number; colors?: string[] }[] } }
        | undefined
    )?.consist;
    for (const car of consist?.cars ?? []) {
      weights.set(car.type, (weights.get(car.type) ?? 0) + (car.weight ?? 1));
      const set = colors.get(car.type) ?? new Set<string>();
      for (const color of car.colors ?? []) set.add(color);
      colors.set(car.type, set);
    }
  }
  const cars: TerrainParkedVehicle[] = [];
  for (const id of types.idsWith('vehicle')) {
    if (!types.isLoaded(id)) continue;
    const spec = types.component<VehicleData>(id, 'vehicle').spec;
    if (spec.rail === undefined) continue;
    const style = spec.bodyStyle;
    const weight =
      style === 'freight-car'
        ? (weights.get(id) ?? 1)
        : style === 'locomotive'
          ? spec.maxSpeed > 40
            ? 0
            : 1
          : style === 'light-rail'
            ? 1
            : 0;
    if (weight <= 0) continue;
    const palette = LOAD_PALETTES[spec.rail.profile ?? ''] ?? [...(colors.get(id) ?? [])];
    cars.push({ id, spec, weight, ...(palette.length ? { colors: palette } : {}) });
  }
  return cars;
}

/**
 * Vehicle types that may stand parked, in type order. Rail vehicles stand on track and
 * player-controllable transit is not a curbside car. With `regional`, seated motor two-wheelers
 * (cycles without pedals ridden from a saddle) and region-only types (an `ambientRole.weight` of
 * 0) join: a fleet profile decides where they appear. Bicycles, kick scooters and boards never
 * park.
 */
export function earthParkedVehicles(types: TypeLibrary, regional: boolean): TerrainParkedVehicle[] {
  const parked: TerrainParkedVehicle[] = [];
  for (const id of types.idsWith('vehicle')) {
    // Stand-ins are drawn from the spec, so only types ready with the content park
    // (`EARTH_HEAVY_TYPE_BYTES`; every stock road vehicle is).
    if (!types.isLoaded(id)) continue;
    const spec = types.component<VehicleData>(id, 'vehicle').spec;
    if (spec.rail !== undefined) continue;
    const role = types.components(id).ambientRole as
      | { role?: string; weight?: number; colors?: string[] }
      | undefined;
    if (role !== undefined && role.role !== 'car') continue;
    const cycle = spec.cycle;
    if (
      cycle !== undefined &&
      (cycle.pedals !== undefined || (cycle.stance ?? 'seated') !== 'seated')
    )
      continue;
    if (!regional && (cycle !== undefined || role?.weight === 0)) continue;
    parked.push({ id, spec, ...(role?.colors ? { colors: role.colors } : {}) });
  }
  return parked;
}

export interface EarthWorldgenContent {
  /** Vehicles that may stand in a car park's stalls; none leaves its decks empty. */
  parkedVehicles?: readonly TerrainParkedVehicle[];
  fonts?: FontLibrary;
  pack: ResolvedStylePack;
  /** Pack id of the style pack, for addressing its assets. */
  styleId: string;
  atlas: RegionAtlasDoc;
  /** Compact ecological geography and composable channels from every opened regional pack. */
  environment?: RegionalEnvironmentDocs;
  places: PlacesContent;
  /** The same places content as plain documents, for the generation worker. */
  placesDocs: PlacesContentDocs;
  /**
   * The glyph atlas pages behind `places.signs` as one image, read on first call: upload it with
   * `createSignAtlasTexture` for the sign material. Present only when signs show mapped names.
   */
  signAtlas?: () => Promise<{ width: number; height: number; data: Uint8Array }>;
  /** Indexed geographic positions for authored landmark models. */
  structures: StructureIndex;
}

export interface EarthContent {
  /** Optional surveyed runway catalog and detailed airport layouts from the Earth pack. */
  airports?: EarthAirports;
  /** Stable rendered water levels and line controls for selected mapped water features. */
  waterFeatures?: EarthWaterFeatures;
  /** Observed, geographically bounded ground cover missing from the native vector tiles. */
  landcoverPatches?: EarthLandcoverPatches;
  /** Surveyed ground under landmarks: read by region as it is needed, or a small pack's list. */
  siteGrades?: EarthSiteGrades | EarthSiteGradeRegions;
  /** Low, flat towns whose elevation data measured their roofs, and the level of their canals. */
  levelGround?: EarthLevelGround;
  /** Source-checked corrections to selected mapped approaches and their landmark origins. */
  roadAlignments?: EarthRoadAlignments | EarthRoadAlignmentDocument;
  /** Shared lettering faces loaded from the Earth pack, if available. */
  fonts?: FontLibrary;
  packs: PackSet;
  /**
   * Entity types merged from every opened pack that provides `types` documents (the entities
   * pack first, then the others in the order they were opened), when any does. A host pack can
   * add its own figure or prop types next to the stock cars and aircraft; one type id declared
   * by two packs is an error naming both.
   */
  types?: TypeLibrary;
  /** Parked-car kinds for street surfaces, in type order. */
  parkedVehicles: TerrainParkedVehicle[];
  /**
   * The kinds a regional fleet may park (`createEarthFleet`): `parkedVehicles` plus seated motor
   * two-wheelers and region-only types (an `ambientRole.weight` of 0, such as the auto-rickshaw),
   * which stand only where a fleet profile weights them.
   */
  fleetParkedVehicles?: TerrainParkedVehicle[];
  /**
   * Rolling stock that stands in rail yards and on sidings (`TerrainSurfaceDetails.railCars`):
   * freight cars weighted and painted as the library's locomotives make up their trains, yard
   * and road locomotives, and light-rail cars.
   */
  railCars: TerrainParkedVehicle[];
  /** Compact regional road mixtures; reading these never loads model geometry. */
  fleet?: EarthFleetContent;
  /** Which boats moor and sail where (the packs' `harbor-fleet` catalogs): `createEarthHarborFleet`. */
  harborFleet?: EarthFleetContent;
  /** Country sign appearances and dedicated country geometry, independent of worldgen. */
  roadSigns?: EarthRoadSignContent;
  /**
   * Number plate designs by region (`molen/vehicle-plates@1`, the Earth pack's `vehicle-plates`):
   * what the plates of cars drawn with full models show. Absent, their holders stay blank.
   */
  plates?: PlateLibrary;
  /** Assets across every pack: entity models by id, style-pack materials and props by path. */
  assets: AssetProvider;
  /** Undefined when no style pack was requested or it failed to load. */
  worldgen?: EarthWorldgenContent;
  /** Why worldgen content is missing when it was requested. */
  worldgenError?: string;
  /** The star catalog, read from the sky pack on first use (empty without one). */
  stars(): Promise<SkyStar[]>;
  /**
   * The diorama scenes of the open packs (those that provide `scenes` with `diorama-bounds`, as
   * the `molen.dioramas` pack does), by the ref an override's `scene.ref` or
   * `view.dioramas.add({ ref })` names them with: each scene's directory name. Scripted and
   * data-only alike; `<pack id>/<name>` also names one. The packs' own demo placements are never
   * placed: a scene plays only where a host puts it.
   */
  dioramaScenes: readonly string[];
  /**
   * The subset of `dioramaScenes` without scripts: what a view mounted with
   * `dioramas: { allowScripts: false }` can play (`view.dioramas.scenes()` there).
   */
  dataDioramaScenes: readonly string[];
  /**
   * Load a scene of the open packs by ref: its manifest (with its scripts read in, when it has
   * any and they are allowed), its bounds and `options.config`. Rejects for an unknown ref, and
   * for a scripted scene with `allowScripts: false`.
   */
  dioramaScene(ref: string, options?: EarthDioramaSceneLoadOptions): Promise<DioramaDefinition>;
}

export interface LoadEarthContentOptions {
  /** Style pack id, or false for plain extrusions (default `molen.worldgen.default`). */
  stylePack?: string | false;
  /**
   * How closely entity type documents are checked (`createTypeLibrary`'s `checks`, default
   * `'full'`). A host serving packs it built and validated itself can pass `'structure'`: the
   * full schema pass over the stock aircraft and vehicle types costs about 0.5 s of main thread
   * before a view can mount, and rejects a field this engine version does not know.
   */
  typeChecks?: TypeChecks;
  /**
   * Reports content left out, such as an entity type that failed its checks (default
   * `console.warn`). A bad type is skipped, with any type that extends it; the rest still load.
   */
  onWarning?: (message: string) => void;
}

/** A pack's `provides.types` documents, read in declaration order (none when it provides none). */
/** A glyph atlas document and where it came from, so its pages can be read beside it. */
interface GlyphAtlasSource {
  pack: Pack;
  path: string;
  doc: unknown;
}

/**
 * What sets mapped names on storefront signs: the Earth pack's sign looks, and the glyph atlases
 * of every open pack (the Earth pack's Latin faces first, then, in the order opened, any a region
 * pack adds for its own scripts). Absent, or unreadable, signs keep their descriptor text. With
 * them, the pack's regional signage and invented advertisers, when it has them.
 */
async function readSignContent(
  earth: Pack,
  opened: readonly Pack[],
  warn: (message: string) => void,
): Promise<
  | { signLooks: unknown; glyphs: GlyphAtlasSource[]; signage?: unknown; advertisers?: unknown }
  | undefined
> {
  const looksPath = earth.manifest.provides['sign-looks']?.[0];
  if (looksPath === undefined) return undefined;
  const signagePath = earth.manifest.provides.signage?.[0];
  const advertisersPath = earth.manifest.provides.advertisers?.[0];
  try {
    const packs = [earth, ...opened.filter((pack) => pack !== earth)];
    const [signLooks, glyphs, signage, advertisers] = await Promise.all([
      earth.readJson(looksPath),
      Promise.all(
        packs.flatMap((pack) =>
          (pack.manifest.provides['glyph-atlas'] ?? []).map(
            async (path): Promise<GlyphAtlasSource> => ({
              pack,
              path,
              doc: await pack.readJson(path),
            }),
          ),
        ),
      ),
      signagePath !== undefined ? earth.readJson(signagePath) : undefined,
      advertisersPath !== undefined ? earth.readJson(advertisersPath) : undefined,
    ]);
    return glyphs.length > 0
      ? {
          signLooks,
          glyphs,
          ...(signage !== undefined ? { signage } : {}),
          ...(advertisers !== undefined ? { advertisers } : {}),
        }
      : undefined;
  } catch (error) {
    warn(`storefront names unavailable: ${(error as Error).message}`);
    return undefined;
  }
}

async function readWorldgen(
  styles: Pack,
  earth: Pack,
  opened: readonly Pack[],
  warn: (message: string) => void,
): Promise<EarthWorldgenContent> {
  const stylepackPath = styles.manifest.provides.stylepack?.[0] ?? 'stylepack.json';
  const landmarkPath = styles.manifest.provides.landmarks?.[0] ?? 'landmarks/catalog.json';
  const structuresPaths = earth.manifest.provides.structures ?? [];
  const landmarkDir = landmarkPath.slice(0, landmarkPath.lastIndexOf('/') + 1);
  const [pack, atlas, catalog, businesses, structures, signs] = await Promise.all([
    styles
      .readJson(stylepackPath)
      // Sidecars stay unread: the landmark streamer reads and checks one when it first draws its
      // landmark (worldgen.ts). Read here, ~5,900 of them were most of a first visit's requests.
      // The pack's content hash names the documents for the view's caches (the resolved pack's
      // `hash` keys generated tiles, in memory, for this session), so they are not hashed again
      // here: about 200 ms of a desktop's page thread before the view could mount.
      .then((root) =>
        resolveStylePackDocuments(root, (path) => styles.readJson(path), {
          assets: 'listed',
          hash: styles.manifest.contentHash,
          // The pack may come from a newer molen: its new fields are ignored, and a style it
          // cannot read is left out, instead of the whole pack (and every building) failing.
          unknownKeys: 'ignore',
          onSkip: warn,
        }),
      ),
    earth.readJson<RegionAtlasDoc>(earth.manifest.provides.atlas?.[0] ?? 'world.atlas.json'),
    styles.readJson<{ models: Record<string, string> }>(landmarkPath),
    earth.readJson(earth.manifest.provides.businesses?.[0] ?? 'businesses/catalog.json'),
    Promise.all(
      structuresPaths.map((path) => earth.readJson<StructureCatalogDoc | StructureDirectory>(path)),
    ),
    readSignContent(earth, opened, warn),
  ]);
  for (const doc of structures)
    if (
      ![
        'molen/structure-placements@1',
        'molen/structure-placement-data@1',
        'molen/structure-placement-index@1',
      ].includes(doc.format)
    )
      throw new Error('invalid structure catalog format');
  const flat = structures.filter(
    (doc): doc is StructureCatalogDoc => doc.format !== 'molen/structure-placement-index@1',
  );
  const directories = structures.filter(
    (doc): doc is StructureDirectory => doc.format === 'molen/structure-placement-index@1',
  );
  if (directories.length > 1)
    throw new Error('Earth pack must provide at most one placement directory');
  for (const doc of flat) createStructureIndex(doc);
  const base = createStructureIndex({
    format: 'molen/structure-placement-data@1',
    title: 'Earth structures',
    entries: flat.flatMap((doc) => doc.entries),
    rules: flat.flatMap((doc) => doc.rules ?? []),
  });
  const directory = directories[0];
  const structureIndex = directory
    ? createStructureStream(directory, (path, signal) => earth.readJson(path, { signal }), base)
    : base;
  const models: Record<string, unknown> = {};
  await Promise.all(
    Object.entries(catalog.models).map(async ([key, path]) => {
      models[key] = await styles.readJson(`${landmarkDir}${path}`);
    }),
  );
  const placesDocs: PlacesContentDocs = {
    landmarks: { catalog, models },
    businesses,
    ...(signs !== undefined
      ? {
          signLooks: signs.signLooks,
          glyphs: signs.glyphs.map((source) => source.doc),
          ...(signs.signage !== undefined ? { signage: signs.signage } : {}),
          ...(signs.advertisers !== undefined ? { advertisers: signs.advertisers } : {}),
        }
      : {}),
  };
  let places: PlacesContent;
  try {
    places = createPlacesContent(placesDocs);
  } catch (error) {
    if (signs === undefined) throw error;
    // A bad signage document costs the regional sign forms and boards; bad looks or glyphs, the
    // names. Neither costs the buildings.
    let recovered: PlacesContent | undefined;
    if (placesDocs.signage !== undefined) {
      delete placesDocs.signage;
      delete placesDocs.advertisers;
      try {
        recovered = createPlacesContent(placesDocs);
        warn(`regional signage unavailable: ${(error as Error).message}`);
      } catch {
        recovered = undefined;
      }
    }
    if (recovered === undefined) {
      warn(`storefront names unavailable: ${(error as Error).message}`);
      delete placesDocs.signLooks;
      delete placesDocs.glyphs;
      recovered = createPlacesContent(placesDocs);
    }
    places = recovered;
  }
  const glyphSet = places.signs?.glyphs;
  let pixels: Promise<{ width: number; height: number; data: Uint8Array }> | undefined;
  return {
    pack,
    styleId: styles.manifest.id,
    atlas,
    places,
    placesDocs,
    ...(glyphSet !== undefined && signs !== undefined
      ? {
          signAtlas: () => {
            pixels ??= assembleGlyphAtlasPixels(glyphSet, (doc, path) => {
              const source = signs.glyphs[doc] as GlyphAtlasSource;
              return source.pack.readBytes(
                source.path.slice(0, source.path.lastIndexOf('/') + 1) + path,
              );
            });
            return pixels;
          },
        }
      : {}),
    structures: structureIndex,
  };
}

async function readRegionalContent(
  opened: readonly Pack[],
  stylePack: ResolvedStylePack,
): Promise<RegionalEnvironmentDocs | undefined> {
  const atlasSources = opened.flatMap((pack) =>
    (pack.manifest.provides['ecology-atlas'] ?? []).map((path) => ({ pack, path })),
  );
  const catalogSources = opened.flatMap((pack) =>
    (pack.manifest.provides['regional-catalog'] ?? []).map((path) => ({ pack, path })),
  );
  const rangeSources = opened.flatMap((pack) =>
    (pack.manifest.provides['wildlife-ranges'] ?? []).map((path) => ({ pack, path })),
  );
  if (rangeSources.length > 1)
    throw new Error('Regional catalogs support at most one wildlife range atlas');
  if (catalogSources.length === 0) return undefined;
  if (atlasSources.length > 1)
    throw new Error('Regional catalogs support at most one ecological atlas');
  const source = atlasSources[0];
  const [atlas, catalogs, wildlifeRanges] = await Promise.all([
    source?.pack.readJson<EcologyAtlasDoc>(source.path),
    Promise.all(
      catalogSources.map(async ({ pack, path }) =>
        parseIgnoringUnknownKeys(regionalCatalogSchema, await pack.readJson(path)),
      ),
    ),
    rangeSources[0]?.pack
      .readJson<WildlifeRangesDoc>(rangeSources[0].path)
      .then((doc) => parseIgnoringUnknownKeys(wildlifeRangesSchema, doc)),
  ]);
  if (atlas !== undefined) checkEcologyAtlas(atlas);
  if (wildlifeRanges !== undefined) createWildlifeRangeResolver(wildlifeRanges);
  const library = createRegionalLibrary(catalogs, stylePack);
  if (
    atlas === undefined &&
    library.profiles.some(
      ({ match }) =>
        match.biomes !== undefined || match.realms !== undefined || match.ecoregions !== undefined,
    )
  )
    throw new Error('Ecological profile selectors require an ecological atlas');
  if (library.catalogs.length === 0) return undefined;
  return {
    ...(atlas !== undefined ? { atlas } : {}),
    ...(wildlifeRanges !== undefined ? { wildlifeRanges } : {}),
    catalogs: [...library.catalogs],
  };
}

/** Country sign appearances from the Earth pack; undefined when it provides no sign catalog. */
async function readRoadSigns(earthPack: Pack): Promise<EarthRoadSignContent | undefined> {
  const provides = earthPack.manifest.provides;
  const signPath = provides['road-signs']?.[0];
  if (signPath === undefined) return undefined;
  const shieldPath = provides['route-shields']?.[0];
  const atlasPath = provides['road-sign-regions']?.[0];
  const [signCatalog, signProfiles, shields, atlas] = await Promise.all([
    earthPack
      .readJson(signPath)
      .then((doc) => parseIgnoringUnknownKeys(terrainRoadSignCatalogSchema, doc)),
    Promise.all(
      (provides['road-sign-profiles'] ?? []).map(
        async (path) =>
          parseIgnoringUnknownKeys(terrainRoadSignProfilesSchema, await earthPack.readJson(path))
            .profiles,
      ),
    ),
    shieldPath === undefined
      ? undefined
      : earthPack
          .readJson(shieldPath)
          .then((doc) => parseIgnoringUnknownKeys(terrainRouteShieldLibrarySchema, doc)),
    atlasPath === undefined ? undefined : earthPack.readJson<RegionAtlasDoc>(atlasPath),
  ]);
  return {
    catalog: parseIgnoringUnknownKeys(terrainRoadSignCatalogSchema, {
      ...signCatalog,
      profiles: [...signCatalog.profiles, ...signProfiles.flat()],
    }),
    ...(shields ? { shields } : {}),
    ...(atlas ? { atlas } : {}),
  };
}

/** A core pack's decoded-bytes cache on a low-memory device (`OpenPacksFromIndexOptions`). */
const LOW_MEMORY_PACK_CACHE_BYTES = 2 * 1024 * 1024;

export interface OpenPacksFromIndexOptions {
  /**
   * Keep pack bytes in this cache (`createBlockCache` from `@bendyline/molen-pack/cache`): the
   * index is revalidated instead of refetched, and a pack read before opens from cached bytes.
   * Pass the same cache to `mountEarthView` so terrain shares its budget.
   */
  byteCache?: BlockCache;
  /** With `byteCache`: packs at most this size are fetched whole on first use (default 4 MiB). */
  wholeBelow?: number;
  /**
   * Decoded bytes each core pack keeps for repeated reads (molen-pack's `maxCacheBytes`; default
   * 16 MiB, or 2 MiB on a low-memory device, `earthLowMemoryDevice()`). The content is parsed once
   * at load, so on a phone those bytes (tens of megabytes across the core packs) mostly duplicated
   * documents already read. Model archives keep their own 4 MiB.
   */
  maxCacheBytes?: number;
  /**
   * Hears what was left out (default `console.warn`): a pack that would not open, while others
   * did, and manifest keys this molen does not know (molen-pack's `unknownKeys: 'ignore'`).
   */
  onWarning?: (message: string) => void;
}

/**
 * Open the packs with the given ids from a `molen/pack-index@1` document at `indexUrl`, in
 * parallel and hash-checked. Ids the index does not list are skipped. The supplied fetch
 * handles the index, archive opening and later asset range requests. `ids` defaults to the
 * stock Earth packs; append a host pack's id to open it too, and `loadEarthContent` merges the
 * entity types it provides.
 *
 * A pack that fails to open (a network error, a newer manifest format) is left out and reported
 * to `options.onWarning`, and the rest open: `loadEarthContent` turns off what a missing pack
 * provides. Only when every listed pack fails does this throw, with the first failure.
 */
export async function openPacksFromIndex(
  indexUrl: string | URL,
  ids: readonly string[] = Object.values(EARTH_PACK_IDS),
  fetchImpl: typeof fetch = fetch,
  options: OpenPacksFromIndexOptions = {},
): Promise<Pack[]> {
  const url = new URL(indexUrl, typeof document === 'undefined' ? undefined : document.baseURI);
  const warn = options.onWarning ?? ((message: string) => console.warn(`[molen-earth] ${message}`));
  const cache = options.byteCache;
  const response = await (cache !== undefined
    ? cachingDocumentFetch(cache.store, fetchImpl)
    : fetchImpl)(url);
  if (!response.ok) throw new Error(`content packs: HTTP ${response.status} for ${url}`);
  const index = (await response.json()) as PackIndex;
  /** One pack file: through the cache by content and file name when there is one. */
  const open = (
    entry: PackIndexEntry,
    extra: OpenPackOptions & { signal?: AbortSignal },
  ): Promise<Pack> => {
    const fileUrl = new URL(entry.file, url).href;
    if (isDirectoryPackUrl(fileUrl)) {
      // An unzipped pack: a small manifest, then one request per file. Cached files are keyed by
      // content, so a file shared by several packs or versions is stored once.
      const { mode: _mode, ...rest } = extra;
      return openDirectoryPack(fileUrl, {
        fetch: cache === undefined ? fetchImpl : cachingDocumentFetch(cache.store, fetchImpl),
        ...rest,
        ...(cache !== undefined
          ? {
              fileReader: (fileHref: string, file: { size: number; sha256: string }) =>
                cachingRangeReader(
                  urlRangeReader(fileHref, {
                    size: file.size,
                    fetch: fetchImpl,
                    ...(rest.signal !== undefined ? { signal: rest.signal } : {}),
                  }),
                  cache,
                  { key: `file:${file.sha256}`, url: fileHref, size: file.size },
                  // A loose file is always read whole: in one compressible request (type JSON
                  // crosses the network at a twentieth of its size).
                  {
                    wholeFile: true,
                    ...(options.wholeBelow !== undefined ? { wholeBelow: options.wholeBelow } : {}),
                  },
                ),
            }
          : {}),
      });
    }
    if (cache === undefined) {
      return openPack(fileUrl, { fetch: fetchImpl, sizeHint: entry.size, ...extra });
    }
    const reader = urlRangeReader(fileUrl, {
      size: entry.size,
      fetch: fetchImpl,
      ...(extra.signal !== undefined ? { signal: extra.signal } : {}),
    });
    return openPack(
      cachingRangeReader(
        reader,
        cache,
        // The content hash names what the pack holds; the file and size pin its zip layout.
        {
          key: `pack:${entry.contentHash}:${entry.file}:${entry.size}`,
          url: fileUrl,
          size: entry.size,
        },
        options.wholeBelow !== undefined ? { wholeBelow: options.wholeBelow } : {},
      ),
      { label: fileUrl, ...extra },
    );
  };
  const coreCacheBytes =
    options.maxCacheBytes ?? (earthLowMemoryDevice() ? LOW_MEMORY_PACK_CACHE_BYTES : undefined);
  const opened = await Promise.allSettled(
    ids.map(async (id) => {
      const entry = index.packs[id];
      if (entry === undefined) return undefined;
      const core = await open(entry, {
        expect: { contentHash: entry.contentHash },
        onNotice: warn,
        ...(coreCacheBytes !== undefined ? { maxCacheBytes: coreCacheBytes } : {}),
      });
      try {
        return await withModelArchives(core, (archiveId, contentHash, signal) => {
          const archive = index.packs[archiveId];
          if (!archive || archive.contentHash !== contentHash)
            throw new Error(`Missing or stale model archive in index: ${archiveId}`);
          return open(archive, {
            mode: 'range',
            expect: { contentHash },
            integrity: 'sha256',
            maxCacheBytes: 4 * 1024 * 1024,
            signal,
          });
        });
      } catch (error) {
        core.close();
        throw error;
      }
    }),
  );
  const packs = opened.flatMap((result) =>
    result.status === 'fulfilled' && result.value ? [result.value] : [],
  );
  const failures = opened.flatMap((result, index) =>
    result.status === 'rejected' ? [{ id: ids[index] as string, reason: result.reason }] : [],
  );
  // One pack that will not open (a newer format, a network error) no longer takes the others
  // with it: an engine meeting packs a newer molen built drew plain boxes over one manifest.
  if (failures.length > 0 && packs.length === 0) throw (failures[0] as { reason: unknown }).reason;
  for (const { id, reason } of failures)
    warn(`pack "${id}" left out: ${reason instanceof Error ? reason.message : String(reason)}`);
  return packs;
}

/** Read what an Earth view needs from opened packs. Missing packs turn features off, not errors. */
export async function loadEarthContent(
  opened: readonly Pack[],
  options: LoadEarthContentOptions = {},
): Promise<EarthContent> {
  const byId = new Map(opened.map((pack) => [pack.manifest.id, pack]));
  const packs = createPackSet([...opened]);
  const warn = options.onWarning ?? ((message: string) => console.warn(`[molen-earth] ${message}`));
  const earthPack = byId.get(EARTH_PACK_IDS.earth);
  // Every kind of content is read at once, so the entity types (the largest documents, often
  // fetched over the network) do not hold up the fonts, the style pack and the catalogs.
  // Entity types come from every pack: the entities pack first, so the stock cars and aircraft
  // keep their document order, then host packs in the order they were opened.
  const entities = byId.get(EARTH_PACK_IDS.entities);
  const typesRead = readTypeLibrary(
    [
      ...(entities === undefined ? [] : [entities]),
      ...opened.filter((pack) => pack.manifest.id !== EARTH_PACK_IDS.entities),
    ],
    options.typeChecks ?? 'full',
    warn,
  );
  const fontPath = earthPack?.manifest.provides.fonts?.[0];
  const fontsRead =
    earthPack && fontPath
      ? earthPack
          .readJson(fontPath)
          .then((catalog) =>
            loadFontLibrary(catalog, (path) =>
              earthPack.readJson(fontPath.slice(0, fontPath.lastIndexOf('/') + 1) + path),
            ),
          )
      : Promise.resolve(undefined);
  const styleId =
    options.stylePack === false ? undefined : (options.stylePack ?? EARTH_PACK_IDS.style);
  const worldgenRead = (async (): Promise<{
    worldgen?: EarthWorldgenContent;
    worldgenError?: string;
  }> => {
    if (styleId === undefined) return {};
    // A missing or broken style pack turns worldgen off; terrain and cars still render.
    try {
      const styles = byId.get(styleId);
      if (styles === undefined) throw new Error(`style pack "${styleId}" is not open`);
      if (earthPack === undefined) throw new Error(`the ${EARTH_PACK_IDS.earth} pack is not open`);
      const worldgen = await readWorldgen(styles, earthPack, opened, warn);
      try {
        const environment = await readRegionalContent(opened, worldgen.pack);
        if (environment !== undefined) worldgen.environment = environment;
      } catch (error) {
        worldgen.structures.dispose?.();
        throw error;
      }
      return { worldgen };
    } catch (error) {
      return { worldgenError: `Style pack "${styleId}" unavailable: ${(error as Error).message}` };
    }
  })();
  const readFleets = (role: string) =>
    Promise.all(
      opened.flatMap((pack) =>
        (pack.manifest.provides[role] ?? []).map(async (path) =>
          parseIgnoringUnknownKeys(fleetCatalogSchema, await pack.readJson(path)),
        ),
      ),
    );
  const fleetRead = Promise.all([readFleets('fleet'), readFleets('harbor-fleet')]);
  const airportPath = earthPack?.manifest.provides.airports?.[0];
  const airportsRead =
    earthPack && airportPath
      ? earthPack
          .readJson<EarthAirportIndex>(airportPath)
          .then((index) => createEarthAirports(index, (path) => earthPack.readJson(path)))
      : Promise.resolve(undefined);
  const roadSignsRead = earthPack ? readRoadSigns(earthPack) : Promise.resolve(undefined);
  const waterPath = earthPack?.manifest.provides['water-features']?.[0];
  const waterFeaturesRead =
    earthPack && waterPath
      ? earthPack.readJson(waterPath).then(readEarthWaterFeatures)
      : Promise.resolve(undefined);
  const landcoverPath = earthPack?.manifest.provides['landcover-patches']?.[0];
  const landcoverRead =
    earthPack && landcoverPath
      ? earthPack.readJson(landcoverPath).then(readEarthLandcoverPatches)
      : Promise.resolve(undefined);
  // By region, or one list of them all: a role of its own, which an older engine skips.
  const gradeIndexPath = earthPack?.manifest.provides['site-grade-regions']?.[0];
  const gradePath = earthPack?.manifest.provides['site-grades']?.[0];
  const siteGradesRead: Promise<EarthContent['siteGrades']> =
    earthPack && gradeIndexPath
      ? earthPack
          .readJson(gradeIndexPath)
          .then((index) =>
            createEarthSiteGradeRegions(
              readSiteGradeIndex(index),
              (path) => earthPack.readJson(path),
              { onWarning: warn },
            ),
          )
      : earthPack && gradePath
        ? earthPack.readJson(gradePath).then(readEarthSiteGrades)
        : Promise.resolve(undefined);
  const levelPath = earthPack?.manifest.provides['level-ground']?.[0];
  const levelGroundRead =
    earthPack && levelPath
      ? earthPack.readJson(levelPath).then(readEarthLevelGround)
      : Promise.resolve(undefined);
  const alignmentsPath = earthPack?.manifest.provides['road-alignments']?.[0];
  const roadAlignmentsRead =
    earthPack && alignmentsPath
      ? earthPack.readJson(alignmentsPath).then(readEarthRoadAlignments)
      : Promise.resolve(undefined);
  const platesPath = earthPack?.manifest.provides['vehicle-plates']?.[0];
  const platesRead =
    earthPack && platesPath
      ? earthPack.readJson(platesPath).then(createPlateLibrary)
      : Promise.resolve(undefined);
  // Never rejects: a scene that cannot be read is left out with a warning.
  const dioramaScenesRead: Promise<EarthDioramaSceneCatalog> = readEarthDioramaScenes(opened, warn);
  const [
    typesResult,
    fontsResult,
    worldgenResult,
    fleetResult,
    airportsResult,
    roadSignsResult,
    waterFeaturesResult,
    landcoverResult,
    siteGradesResult,
    levelGroundResult,
    roadAlignmentsResult,
    platesResult,
  ] = await Promise.allSettled([
    typesRead,
    fontsRead,
    worldgenRead,
    fleetRead,
    airportsRead,
    roadSignsRead,
    waterFeaturesRead,
    landcoverRead,
    siteGradesRead,
    levelGroundRead,
    roadAlignmentsRead,
    platesRead,
  ]);
  const settled = [
    typesResult,
    fontsResult,
    worldgenResult,
    fleetResult,
    airportsResult,
    roadSignsResult,
    waterFeaturesResult,
    landcoverResult,
    siteGradesResult,
    levelGroundResult,
    roadAlignmentsResult,
    platesResult,
  ];
  const failed = settled.find((result) => result.status === 'rejected');
  if (failed !== undefined) {
    // The reads that did finish are dropped with the failure; a streamed structure index would
    // otherwise keep its requests alive.
    if (worldgenResult.status === 'fulfilled')
      worldgenResult.value.worldgen?.structures.dispose?.();
    throw (failed as PromiseRejectedResult).reason;
  }
  const value = <T>(result: PromiseSettledResult<T>): T =>
    (result as PromiseFulfilledResult<T>).value;
  const types = value(typesResult);
  const fonts = value(fontsResult);
  const { worldgen, worldgenError } = value(worldgenResult);
  if (worldgen !== undefined && fonts) worldgen.fonts = fonts;
  const [fleetCatalogs, harborCatalogs] = value(fleetResult);
  const airports = value(airportsResult);
  const roadSigns = value(roadSignsResult);
  const waterFeatures = value(waterFeaturesResult);
  const landcoverPatches = value(landcoverResult);
  const siteGrades = value(siteGradesResult);
  const levelGround = value(levelGroundResult);
  const roadAlignments = value(roadAlignmentsResult);
  const plates = value(platesResult);
  const styleIndex =
    worldgen === undefined ? {} : stylePackAssetIndex(worldgen.pack, `pack:${worldgen.styleId}/`);
  const closePacks = packs.close.bind(packs);
  packs.close = () => {
    worldgen?.structures.dispose?.();
    closePacks();
  };
  let stars: Promise<SkyStar[]> | undefined;
  const fleetAtlas =
    fleetCatalogs.length + harborCatalogs.length && earthPack
      ? (worldgen?.atlas ??
        (await earthPack.readJson<RegionAtlasDoc>(
          earthPack.manifest.provides.atlas?.[0] ?? 'world.atlas.json',
        )))
      : undefined;
  const fleetParkedVehicles: TerrainParkedVehicle[] =
    types !== undefined ? earthParkedVehicles(types, true) : [];
  const parkedVehicles: TerrainParkedVehicle[] =
    types !== undefined ? earthParkedVehicles(types, false) : [];
  const railCars = types !== undefined ? earthRailCars(types) : [];
  const dioramaCatalog = await dioramaScenesRead;
  return {
    packs,
    dioramaScenes: dioramaCatalog.refs,
    dataDioramaScenes: dioramaCatalog.dataRefs,
    dioramaScene: (ref, options) => dioramaCatalog.load(ref, options),
    ...(airports ? { airports } : {}),
    ...(waterFeatures ? { waterFeatures } : {}),
    ...(landcoverPatches ? { landcoverPatches } : {}),
    ...(siteGrades ? { siteGrades } : {}),
    ...(levelGround ? { levelGround } : {}),
    ...(roadAlignments ? { roadAlignments } : {}),
    ...(fonts ? { fonts } : {}),
    ...(roadSigns ? { roadSigns } : {}),
    ...(plates ? { plates } : {}),
    ...(types !== undefined ? { types } : {}),
    ...(fleetCatalogs.length
      ? { fleet: { catalogs: fleetCatalogs, ...(fleetAtlas ? { atlas: fleetAtlas } : {}) } }
      : {}),
    ...(harborCatalogs.length
      ? { harborFleet: { catalogs: harborCatalogs, ...(fleetAtlas ? { atlas: fleetAtlas } : {}) } }
      : {}),
    parkedVehicles,
    fleetParkedVehicles,
    railCars,
    assets: {
      load: (ref, options) => packs.readBytes(styleIndex[ref] ?? ref, options),
      loadText: (ref, options) => packs.readText(styleIndex[ref] ?? ref, options),
    },
    ...(worldgen !== undefined ? { worldgen: { ...worldgen, parkedVehicles } } : {}),
    ...(worldgenError !== undefined ? { worldgenError } : {}),
    stars: () => {
      const sky = byId.get(EARTH_PACK_IDS.sky);
      stars ??=
        sky === undefined
          ? Promise.resolve([])
          : sky.readBytes('stars.bin').then((bytes) => decodeStarCatalog(bytes));
      return stars;
    },
  };
}
