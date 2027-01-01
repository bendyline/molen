/**
 * Wires terrain-package sidecars into classification, hydrology, and human-feature layers.
 * Classification and human features share the building-detail source so vegetation uses the
 * same complete homes, mapped trees, and exclusions as building rendering. The detail source
 * bounds descendant reads and retains coarse footprints where coverage is absent; hydrology
 * stays independent of those reads. Related: package-client.ts and semantic-building-detail.ts.
 */

import type { SceneAdmission } from '@bendyline/molen-client';
import { createAgricultureTileEnricher } from './agriculture-client';
import { withoutTerrainBridgeOutlines } from './bridge-outlines';
import { withPlausibleTerrainBuildingHeights } from './building-heights';
import { createBuiltUpTileEnricher } from './built-up-client';
import { createCanopyTileEnricher } from './canopy-client';
import { createClassifiedCoverTileEnricher } from './classified-cover';
import { createCoverTileEnricher, createDryBedTileEnricher } from './cover-client';
import {
  createTerrainDetailRefresh,
  type TerrainDetailRefresh,
  type TerrainDetailRefreshOptions,
} from './detail-refresh';
import type { TerrainGroundCorrection } from './ground-caps';
import { createGroundToneTileEnricher } from './ground-tone-client';
import {
  createProtomapsTerrainMvtDecoder,
  PROTOMAPS_CLASSIFIED_LANDCOVER_MAX_LEVEL,
} from './mvt-semantic-decoder';
import {
  createTerrainPackageCombinedSemanticSource,
  type OpenTerrainPackageSemantics,
  type OpenTerrainPackageSemanticsOptions,
  openTerrainPackageSemantics,
  scaledTileCache,
  type TerrainPackageSemanticSource,
  terrainPackageArchiveSourceLocation,
  terrainPyramidDescriptorFromPackage,
} from './package-client';
import type { TerrainPackageDescriptor, TerrainPackageFrame } from './package-types';
import type { TerrainPyramidHeightSource, TerrainPyramidTileLayer } from './pyramid-stream';
import { type TerrainPyramidTileAddress, terrainPyramidTileSize } from './pyramid-types';
import { withTerrainRiversides } from './riversides';
import {
  createTerrainRoadGrading,
  type TerrainRoadGrading,
  type TerrainRoadGroundCorrection,
  withTerrainRoadGrading,
} from './road-grading';
import { breathe } from './road-separation';
import { type TerrainRoadsideWidths, withTerrainRoadsides } from './roadsides';
import {
  createBuildingDetailTerrainSemanticSource,
  TERRAIN_BUILDING_DETAIL_MAX_DEPTH,
} from './semantic-building-detail';
import {
  createDefaultTerrainSemanticRenderer,
  createTerrainSemanticPyramidLayer,
  type TerrainSemanticMeshOptions,
  type TerrainSemanticTileRenderer,
} from './semantic-client';
import {
  createTerrainSemanticDecoderWorker,
  type TerrainSemanticDecoderWorker,
} from './semantic-decoder-worker';
import { createOverzoomTerrainSemanticSource } from './semantic-overzoom';
import { composeTerrainSemanticTile } from './semantic-packet';
import { createRoadDetailTerrainSemanticSource } from './semantic-road-detail';
import type { TerrainSemanticTile, TerrainWaterFeature } from './semantic-types';
import { withTerrainRoadSettings, withTerrainStreetsFittedSliced } from './street-fit';
import type { TerrainStreetWidths } from './street-widths';
import { withTerrainTrails } from './trails';
import type { TerrainTunnelPortalResolver } from './tunnel-portal';
import { withTerrainTunnels } from './tunnels';
import { withTerrainUnderpasses } from './underpasses';
import {
  createTerrainWaterStages,
  type TerrainInlandSea,
  type TerrainWaterStages,
} from './water-stages';

export interface TerrainPackageSemanticLayerStyle {
  id?: string;
  visible?: boolean;
  minLevel?: number;
  maxLevel?: number;
  renderer?: TerrainSemanticTileRenderer;
  mesh?: TerrainSemanticMeshOptions;
}

export interface CreateTerrainPackageSemanticLayersOptions
  extends OpenTerrainPackageSemanticsOptions {
  /**
   * Decode tiles as admission jobs (usually the renderer's queue, as the stream's `admission`).
   * A tile's decode runs on the main thread as its bytes arrive, and several arriving together
   * stacked into one late frame. For a decoder that only posts the bytes to a worker, leave it
   * out (`createProfiledTerrainPackageSemanticLayers` does when given a `decoderWorker`).
   */
  admission?: SceneAdmission;
  landcoverLayer?: TerrainPackageSemanticLayerStyle;
  waterLayer?: TerrainPackageSemanticLayerStyle;
  featuresLayer?: TerrainPackageSemanticLayerStyle;
  /**
   * Edit native decoded features before overzoom, grading and rendering consume them.
   * Detail streets get a separate roads-only call with their level as sourceMaxLevel.
   */
  transformFeatures?: (
    tile: TerrainSemanticTile,
    address: TerrainPyramidTileAddress,
    sourceMaxLevel: number,
  ) => TerrainSemanticTile;
  /** Render inferred underground corridors in the finest feature levels. Share the stream's elevation source. */
  tunnels?: {
    /** Call updateTerrainTunnelFittings to draw nearby tunnel decoration. */
    deferFittings?: boolean;
    heights: TerrainPyramidHeightSource;
    minLevel?: number;
    correctReferenceGround?: TerrainRoadGroundCorrection;
    portalAt?: TerrainTunnelPortalResolver;
  };
  /**
   * Grade roads with their neighboring tiles: bridges clear what they cross and meet at tile
   * edges, and (with the returned `roadGrading.transformHeightfield` on the stream) the ground
   * is leveled under every road. `heights` is the stream's elevation source; `earthworks: false`
   * keeps the bridge grading only. Off by default.
   */
  roadGrading?: {
    heights: TerrainPyramidHeightSource;
    earthworks?: boolean;
    correctReferenceGround?: TerrainRoadGroundCorrection;
    /** Coarsest rendered grid (meters between vertices) whose ground is leveled (default 28). */
    maxSpacing?: number;
    /** `host` when the host draws monorail guideways itself (see `TerrainRoadGradingOptions`). */
    monorails?: 'bridge' | 'host';
  };
  /**
   * Stage standing water: each lake, pond and lagoon at one level in every tile that draws it,
   * read from the whole body rather than each tile's piece, and with the returned
   * `waterStages.transformHeightfield` on the stream, the ground under it brought down to that
   * level (see water-stages.ts). Road grading and tunnels then read that ground too: the staging's
   * `correctReferenceGround` goes before theirs. `heights` is the stream's elevation source;
   * `exclude` names water the host stages itself. Off by default.
   */
  waterStages?: {
    heights?: TerrainPyramidHeightSource;
    seaLevel?: number;
    /** Seas mapped as the ocean that stand at a level of their own (the Caspian). */
    inlandSeas?: readonly TerrainInlandSea[];
    exclude?: (feature: TerrainWaterFeature) => boolean;
  };
  /**
   * Serve terrain levels finer than a sidecar's last level from that level's tiles, rescaled and
   * clipped (default true). Without it the finest terrain tiles near the camera have no water,
   * roads or buildings whenever the vector archive stops short of the terrain.
   */
  overzoom?: boolean;
  /**
   * Compose classification and built-feature tiles' buildings and places from `features.buildingDetail`
   * sidecar, when it declares one (default on). `maxDepth` bounds how many levels coarser than the
   * detail level a tile may be (default 2, i.e. 16 detail tiles per composed tile); `false` keeps
   * every tile's own, generalized footprints.
   */
  buildingDetail?: false | { maxDepth?: number };
  /**
   * Give tiles at the `features.buildingDetail` level, or finer, that level's roads (default true,
   * with building detail on): every street a basemap keeps only at its last zoom, for drawing,
   * grading, tunnels and every other reader alike. Coarser tiles keep their own roads. It only
   * takes effect where the package's pyramid reaches the detail level. See
   * semantic-road-detail.ts.
   */
  roadDetail?: boolean;
  /**
   * A building- or road-detail tile could not be read: the tiles over it were built without it
   * (their own buildings and roads there) until they are built again (`detailRefresh`). Called
   * for every such tile, an outage's many alike; for reporting.
   */
  onDetailMissing?: (address: TerrainPyramidTileAddress, error: unknown) => void;
  /**
   * Build tiles that missed detail again, through every stream these layers are passed to
   * (default on, with building or road detail: see detail-refresh.ts). The options tune its waits;
   * `false` leaves the tiles as they were built, for a host that drives
   * `createTerrainDetailRefresh` itself.
   */
  detailRefresh?: false | Pick<TerrainDetailRefreshOptions, 'delayMs' | 'maxDelayMs' | 'maxRounds'>;
  /**
   * Fit streets the map gives no width to between the footprints that line them, cutting back
   * the odd footprint still standing in one (default true; see street-fit.ts). A basemap without
   * widths draws every street of a class alike, and a town of narrower streets (Singaraja, Bali:
   * a trunk road between walls 13 m apart drawn 12 m wide with sidewalks) then had its houses
   * standing in the road. The footprints also widen the streets that have the room for more than
   * their class width, from a table of surveyed streets (street-widths.ts): `{ widths }` names
   * the table for a tile by the world position of its middle, since streets are wider in some
   * countries than others (default `TERRAIN_STREET_WIDTHS` everywhere). `false` draws every
   * street at its class width, footprints as mapped.
   */
  streetFit?: boolean | TerrainStreetFitOptions;
  /**
   * Cut a mown verge out of the fields and woods beside country roads, on the finest two levels of
   * the land-classification layer (default true; see roadsides.ts): land cover of class `verge`,
   * which the ground, its grass, its plants and its wheels all read. `{ widths }` names the table
   * for a tile by the world position of its middle (default `TERRAIN_ROADSIDES` everywhere).
   */
  roadsides?: boolean | TerrainRoadsideOptions;
  /**
   * Leave a rough strip of grass and scrub between the fields and the rivers, canals, ditches and
   * lakes on those levels (default true; see riversides.ts): land cover of class `riverbank`.
   */
  riversides?: boolean;
  /**
   * The frame the tiles are drawn in, as given to the stream (`TerrainPackageStreamOptions.frame`).
   * What is measured on a tile before it reaches a renderer (trails, underpasses, detail streets)
   * is measured in its meters; without it a projected-Earth package's lengths read 1 / cos(latitude)
   * too long. Renderers read the stream's own.
   */
  frame?: TerrainPackageFrame;
  /** Carry broad landcover and bounded building massing into distant terrain tiles.
   * Custom renderers must bound their work at these coarser levels. Default false. */
  distantCoverage?: boolean;
  /**
   * Give land-classification tiles finer than the sidecar's imagery classification that
   * classification beneath their own land use, so ground nobody mapped is still scrub, forest or
   * grassland where the coarse tiles say so (classified-cover.ts). On by default for
   * `protomaps-basemap@1` land cover, from `PROTOMAPS_CLASSIFIED_LANDCOVER_MAX_LEVEL`; `level`
   * names another sidecar's classified level, `classes` what comes down, `false` turns it off.
   * Human-feature tiles never get it: building infill would read a kilometer-scale polygon over a
   * village as ground to keep clear.
   */
  classifiedCover?: false | { level?: number; classes?: readonly string[] };
}

export interface TerrainPackageSemanticLayers {
  package: TerrainPackageDescriptor;
  semantics: OpenTerrainPackageSemantics;
  layers: TerrainPyramidTileLayer[];
  /**
   * Present when `roadGrading` was asked for and the package has roads: pass its
   * `transformHeightfield` to the terrain stream to level the ground for them.
   */
  roadGrading?: TerrainRoadGrading;
  /**
   * Present when `waterStages` was asked for and the package has water: pass its
   * `transformHeightfield` to the terrain stream, before road grading, to level the ground under
   * staged water.
   */
  waterStages?: TerrainWaterStages;
  /**
   * The feature tiles at the levels the layers read, decoded once and shared (the tiles road
   * grading and tunnels read, before water staging and building detail join them), for a layer
   * renderer that reads a tile's neighbours: `createTile` is handed the tile alone. Present when
   * the package has feature tiles.
   */
  featureTiles?: TerrainPackageSemanticSource;
  /**
   * The coarsest level whose tiles read building or road detail, when either is on: a tile
   * `onDetailMissing` names is built into tiles at this level and finer.
   */
  detailMinLevel?: number;
  /**
   * What builds tiles that missed detail again (`detailRefresh`), when detail is on: its
   * `pending()` counts the groups waiting. The layers attach their streams to it themselves.
   */
  detailRefresh?: TerrainDetailRefresh;
}

export type CreateProfiledTerrainPackageSemanticLayersOptions = Omit<
  CreateTerrainPackageSemanticLayersOptions,
  'decoder'
> & {
  /**
   * A worker running `installTerrainSemanticDecoderWorker`: tiles decode there rather than on
   * the main thread, where a town tile took 10-18 ms of a frame. The host owns and ends it.
   * Decodes then go straight to the worker, whatever `admission` says: queued as admission jobs
   * they waited behind the frame's uploads (a median 3.4 s, up to 11 s, in a city) while the
   * worker sat idle, and every layer built from them waited too.
   */
  decoderWorker?: TerrainSemanticDecoderWorker;
};

/** How the streets of a package are fitted to their frontages. */
export interface TerrainStreetFitOptions {
  /** The width table of the tile whose middle is at (x, z), in world units. */
  widths?: (x: number, z: number) => TerrainStreetWidths;
}

/** How the ground beside a package's roads is laid out. */
export interface TerrainRoadsideOptions {
  /** The verge table of the tile whose middle is at (x, z), in world units. */
  widths?: (x: number, z: number) => TerrainRoadsideWidths;
}

/** Levels, from the finest, whose land has verges and banks: on coarser ones a strip is under two pixels. */
const SIDE_LEVELS = 2;

interface SideGroundOptions {
  /** The coarsest level it does this on. */
  minLevel: number;
  roadsides: TerrainRoadsideOptions | undefined;
  riversides: boolean;
  /** How the human-features layer fits its roads, so a verge starts where its asphalt ends. */
  streetFit: TerrainStreetFitOptions | undefined;
}

/**
 * Cut what lies beside water and roads (riversides.ts, roadsides.ts) out of each tile's land before
 * `renderer` draws it.
 */
function withSideGround(
  renderer: TerrainSemanticTileRenderer,
  { minLevel, roadsides, riversides, streetFit }: SideGroundOptions,
): TerrainSemanticTileRenderer {
  return {
    createEmptyTile: (context) => renderer.createEmptyTile?.(context),
    async createTile(tile, context) {
      if (context.address.level < minLevel) return renderer.createTile(tile, context);
      // The stream's own frame: the package's alone is in projected units, not meters.
      const {
        tileSize,
        origin: [x, z],
        signal,
      } = context;
      let ground = tile;
      // Each part is a task of its own, so the page draws between them: a town's take 2 to 5 ms.
      if (riversides && tile.water.length > 0) {
        await breathe();
        if (!signal.aborted) ground = withTerrainRiversides(ground, { tileSize });
      }
      if (roadsides !== undefined && tile.transportation.length > 0) {
        await breathe();
        if (!signal.aborted) {
          const middle = [x + tileSize / 2, z + tileSize / 2] as const;
          if (streetFit !== undefined)
            ground = withTerrainRoadSettings(ground, tileSize, streetFit.widths?.(...middle));
          ground = withTerrainRoadsides(
            ground,
            {
              tileSize,
              heightAt: (u, v) => context.heightfield.sampleHeight(x + u, z + v),
            },
            roadsides.widths?.(...middle),
          );
        }
      }
      if (ground !== tile) await breathe();
      return renderer.createTile(ground, context);
    },
    disposeTile: (object) => renderer.disposeTile?.(object),
  };
}

/**
 * Fit each tile's streets between the footprints that line them (street-fit.ts) before
 * `renderer` draws it, in slices that leave the page its frames.
 */
function withTerrainStreetFit(
  renderer: TerrainSemanticTileRenderer,
  { widths }: TerrainStreetFitOptions,
): TerrainSemanticTileRenderer {
  return {
    createEmptyTile: (context) => renderer.createEmptyTile?.(context),
    async createTile(tile, context) {
      const {
        tileSize: size,
        origin: [x, z],
      } = context;
      const fitted = await withTerrainStreetsFittedSliced(tile, size, {
        signal: context.signal,
        ...(widths ? { widths: widths(x + size / 2, z + size / 2) } : {}),
      });
      return renderer.createTile(fitted, context);
    },
    disposeTile: (object) => renderer.disposeTile?.(object),
  };
}

/**
 * One ground correction from two: `first`'s answer, then `then`'s over it. Water staging goes
 * first (it only lowers the ground), so a host's authoritative grades stand over it.
 */
function composeGroundCorrections(
  first: TerrainRoadGroundCorrection | undefined,
  then: TerrainRoadGroundCorrection | undefined,
): TerrainRoadGroundCorrection | undefined {
  if (!first || !then) return first ?? then;
  const over = (
    a: TerrainGroundCorrection | undefined,
    b: TerrainGroundCorrection | undefined,
  ): TerrainGroundCorrection | undefined =>
    a && b ? (x, z, elevation) => b(x, z, a(x, z, elevation)) : (a ?? b);
  return (pyramid, bounds, read) => {
    const a = first(pyramid, bounds, read);
    const b = then(pyramid, bounds, read);
    return a instanceof Promise || b instanceof Promise
      ? Promise.all([a, b]).then(([a, b]) => over(a, b))
      : over(a, b);
  };
}

function defaultMinimumLevel(minLevel: number, maxLevel: number, detailLevels: number): number {
  return Math.max(minLevel, maxLevel - detailLevels + 1);
}

/**
 * Open declared sidecars and create conservative, detail-bounded adaptive layers.
 *
 * The defaults decorate the finest three landcover levels and finest two built-feature levels
 * that the layers reach: with overzoom, the package's finest terrain levels, not the sidecar's.
 * A package deeper than its vector archive would otherwise generate trees and buildings for
 * tiles many kilometres across (zoom 11 to 13 over a zoom-15 package).
 * Hydrology spans every available sidecar level so distant lakes retain mapped shorelines.
 * A caller can override bounds or replace a renderer without changing package/archive code.
 */
export async function createTerrainPackageSemanticLayers(
  pkg: TerrainPackageDescriptor,
  options: CreateTerrainPackageSemanticLayersOptions,
): Promise<TerrainPackageSemanticLayers> {
  const {
    landcoverLayer,
    waterLayer,
    featuresLayer,
    transformFeatures,
    tunnels,
    roadGrading,
    waterStages,
    overzoom = true,
    buildingDetail,
    roadDetail = true,
    streetFit = true,
    roadsides = true,
    riversides = true,
    frame,
    admission,
    distantCoverage = false,
    classifiedCover,
    onDetailMissing,
    detailRefresh: refreshOptions,
    ...unadmitted
  } = options;
  // Misses go to the host and to the rebuilds, which exist once the coarsest detail level is
  // known (below); nothing is built, so nothing missed, before a stream holds the layers.
  let refresher: TerrainDetailRefresh | undefined;
  const missed = (address: TerrainPyramidTileAddress, error: unknown): void => {
    refresher?.missed(address);
    onDetailMissing?.(address, error);
  };
  const decodedTileCache = options.decodedTileCache;
  const openOptions: OpenTerrainPackageSemanticsOptions =
    admission === undefined
      ? unadmitted
      : {
          ...unadmitted,
          decoder: {
            decode: async (data, context) =>
              admission.run(() => unadmitted.decoder.decode(data, context), {
                label: 'semantic-decode',
                bytes: data.byteLength,
              }),
          },
        };
  const semantics = await openTerrainPackageSemantics(pkg, openOptions);
  const tilePyramid = terrainPyramidDescriptorFromPackage(pkg, frame ? { frame } : {});
  const layers: TerrainPyramidTileLayer[] = [];
  let grading: TerrainRoadGrading | undefined;
  let landcoverSource = semantics.landcover?.source;
  let featuresSource = semantics.features?.source;
  if (
    semantics.landcover !== undefined &&
    semantics.features !== undefined &&
    semantics.landcover.archive === semantics.features.archive &&
    pkg.landcover?.encoding === 'mvt' &&
    pkg.features?.encoding === 'mvt' &&
    terrainPackageArchiveSourceLocation(pkg.landcover.source) ===
      terrainPackageArchiveSourceLocation(pkg.features.source)
  ) {
    const sharedMinLevel = Math.max(semantics.landcover.minLevel, semantics.features.minLevel);
    const sharedMaxLevel = Math.min(semantics.landcover.maxLevel, semantics.features.maxLevel);
    if (sharedMinLevel <= sharedMaxLevel) {
      const shared = createTerrainPackageCombinedSemanticSource(
        pkg,
        semantics.landcover.archive,
        openOptions.decoder,
        { minLevel: sharedMinLevel, maxLevel: sharedMaxLevel },
      );
      const route = (primary: TerrainPackageSemanticSource): TerrainPackageSemanticSource => ({
        load: (address, signal) =>
          address.level >= sharedMinLevel && address.level <= sharedMaxLevel
            ? shared.load(address, signal)
            : primary.load(address, signal),
      });
      landcoverSource = route(semantics.landcover.source);
      featuresSource = route(semantics.features.source);
    }
  }
  // A land-cover grid says where a mapped river's bed is dry: taken out of its water before
  // anything reads it, on the tile the land cover reads too where one archive carries both.
  if (
    pkg.cover &&
    classifiedCover !== false &&
    featuresSource !== undefined &&
    pkg.features?.layers.includes('water') === true &&
    pkg.coordinateSpace.kind === 'geospatial' &&
    pkg.tileMatrix.scheme === 'xyz'
  ) {
    const withDryBeds = createDryBedTileEnricher(pkg.cover, options.baseUrl);
    featuresSource = withDryBeds(featuresSource);
    if (landcoverSource !== undefined) landcoverSource = withDryBeds(landcoverSource);
  }
  const editNative = (
    source: TerrainPackageSemanticSource,
    sourceMaxLevel: number,
  ): TerrainPackageSemanticSource => {
    if (!transformFeatures) return source;
    return {
      async load(address, signal) {
        const tile = await source.load(address, signal);
        return tile && !signal.aborted ? transformFeatures(tile, address, sourceMaxLevel) : tile;
      },
    };
  };
  if (featuresSource && semantics.features) {
    featuresSource = editNative(featuresSource, semantics.features.maxLevel);
  }
  // A street mapped as a tunnel only where it passes beneath bridges is the street under them,
  // for every reader of the road tiles alike: the grading, the bores, the painter, traffic.
  if (featuresSource !== undefined) {
    const tiled = featuresSource;
    // One answer per input tile: its readers ask for it again and again (neighbours' grading,
    // bores completing their routes), and some keep what they derived by the tile they were given.
    const opened = new WeakMap<TerrainSemanticTile, TerrainSemanticTile>();
    featuresSource = {
      load: async (address, signal) => {
        const tile = await tiled.load(address, signal);
        if (tile === undefined) return undefined;
        let result = opened.get(tile);
        if (result === undefined) {
          result = withTerrainUnderpasses(tile, terrainPyramidTileSize(tilePyramid, address.level));
          opened.set(tile, result);
        }
        return result;
      },
    };
  }
  // Layers may reach past a sidecar's last level; those tiles overzoom its finest tiles. Nor does
  // every sidecar hold all its levels everywhere: an archive cut to an area has coarse tiles that
  // reach past its edge and no finer ones there. A tile it lacks is drawn from the nearest coarser
  // one (as elevation is), so refining never takes away what the coarser tile showed.
  const packageMaxLevel = pkg.tileMatrix.maxLevel;
  const reach = (sidecarMax: number): number => (overzoom ? packageMaxLevel : sidecarMax);
  if (overzoom && landcoverSource !== undefined && semantics.landcover !== undefined) {
    landcoverSource = createOverzoomTerrainSemanticSource(
      landcoverSource,
      semantics.landcover.maxLevel,
      {
        minLevel: semantics.landcover.minLevel,
        cacheSize: scaledTileCache(32, decodedTileCache),
      },
    );
  }
  if (overzoom && featuresSource !== undefined && semantics.features !== undefined) {
    featuresSource = createOverzoomTerrainSemanticSource(
      featuresSource,
      semantics.features.maxLevel,
      {
        minLevel: semantics.features.minLevel,
        cacheSize: scaledTileCache(32, decodedTileCache),
      },
    );
  }
  // The feature tiles before the detail streets join the finest of them: water staging levels a
  // terrain tile's ground from these, which never wait for the streets' own archive, and reads each
  // body's outline from them at the sidecar's own levels, with the same tiles standing in for ones
  // it lacks (each tile of a lake past the sidecar's edge otherwise took a level of its own).
  const groundFeatures = featuresSource;
  // Tiles at the building-detail level or finer take their roads from it (the streets a basemap
  // keeps only at its last zoom), for every reader of the plain road tiles alike: grading, tunnels,
  // building detail and the layers. See semantic-road-detail.ts.
  let detailMinLevel: number | undefined;
  const detailStreets = semantics.buildingDetail?.streets;
  if (
    featuresSource !== undefined &&
    semantics.buildingDetail !== undefined &&
    detailStreets !== undefined &&
    buildingDetail !== false &&
    roadDetail &&
    semantics.buildingDetail.level <= packageMaxLevel
  ) {
    const level = semantics.buildingDetail.level;
    featuresSource = createRoadDetailTerrainSemanticSource(
      featuresSource,
      editNative(detailStreets, level),
      {
        level,
        tileSize: terrainPyramidTileSize(tilePyramid, level),
        cacheSize: scaledTileCache(48, decodedTileCache),
        onMissing: missed,
      },
    );
    detailMinLevel = level;
  }
  // Standing water is staged on the tiles the water and feature layers read (and the harbors and
  // wildlife that observe them), so they draw one level; road grading and tunnels read the
  // unstaged tiles and never wait for it.
  const unstagedFeatures = featuresSource;
  let staging: TerrainWaterStages | undefined;
  if (
    waterStages !== undefined &&
    featuresSource !== undefined &&
    groundFeatures !== undefined &&
    semantics.features !== undefined &&
    pkg.features?.layers.includes('water') === true
  ) {
    staging = createTerrainWaterStages({
      // Whole feature tiles, decoded once for every reader that holds them: a separate decode of
      // their water alone was work the decoder worker, a city's bottleneck, did twice.
      native: groundFeatures,
      tiles: featuresSource,
      ground: groundFeatures,
      pyramid: terrainPyramidDescriptorFromPackage(pkg),
      sourceMinLevel: semantics.features.minLevel,
      sourceMaxLevel: semantics.features.maxLevel,
      ...(decodedTileCache !== undefined ? { cacheScale: decodedTileCache } : {}),
      ...waterStages,
    });
    featuresSource = staging.source;
  }
  // Share the detail reader across vegetation and buildings. Classification needs complete
  // homes for yard canopy and footprint exclusions, even if its coarse tile already has POIs.
  // Keep the unenhanced feature source for hydrology and tunnel topology.
  const detailedFeatures =
    featuresSource !== undefined &&
    semantics.buildingDetail !== undefined &&
    buildingDetail !== false
      ? createBuildingDetailTerrainSemanticSource(featuresSource, semantics.buildingDetail.source, {
          level: semantics.buildingDetail.level,
          ...(buildingDetail?.maxDepth !== undefined ? { maxDepth: buildingDetail.maxDepth } : {}),
          cacheSize: scaledTileCache(48, decodedTileCache),
          cacheBuildings: scaledTileCache(160_000, decodedTileCache),
          onMissing: missed,
        })
      : featuresSource;
  if (
    detailedFeatures !== featuresSource &&
    semantics.buildingDetail !== undefined &&
    buildingDetail !== false
  )
    detailMinLevel = Math.min(
      detailMinLevel ?? Number.POSITIVE_INFINITY,
      Math.max(
        0,
        semantics.buildingDetail.level -
          (buildingDetail?.maxDepth ?? TERRAIN_BUILDING_DETAIL_MAX_DEPTH),
      ),
    );
  // Enrich the completed joins, so retrieved cells cannot hide a separate mapped land-use
  // archive. Share the cache between visual layers and leave hydrology reads independent.
  const geospatialXyz =
    pkg.coordinateSpace.kind === 'geospatial' && pkg.tileMatrix.scheme === 'xyz';
  const enrichAgriculture =
    pkg.agriculture && geospatialXyz
      ? createAgricultureTileEnricher(pkg.agriculture, options.baseUrl)
      : (source: TerrainPackageSemanticSource) => source;
  // Built-up evidence rides on the same tiles, so the classification and the human features
  // agree on where buildings may be invented (built-up-grid.ts).
  const enrichBuiltUp =
    pkg.builtUp && geospatialXyz
      ? createBuiltUpTileEnricher(pkg.builtUp, options.baseUrl)
      : (source: TerrainPackageSemanticSource) => source;
  // Canopy evidence rides on the same tiles too, after the built-up grid, so street trees read
  // one tile whichever layer plants them (canopy-grid.ts).
  const enrichCanopy =
    pkg.canopy && geospatialXyz
      ? createCanopyTileEnricher(pkg.canopy, options.baseUrl)
      : (source: TerrainPackageSemanticSource) => source;
  const enrichEvidence = (source: TerrainPackageSemanticSource): TerrainPackageSemanticSource =>
    enrichCanopy(enrichBuiltUp(source));
  // The ground's own color, for the layer that paints it (ground-tone-grid.ts).
  const enrichGroundTone =
    pkg.groundTone && geospatialXyz
      ? createGroundToneTileEnricher(pkg.groundTone, options.baseUrl)
      : (source: TerrainPackageSemanticSource) => source;
  // A bridge's mapped outline arrives as paved land (Protomaps files `man_made=bridge` as a
  // pedestrian area) and was paved on the ground under the deck. Dropped from the joined tiles
  // both visual layers read, so land colors, paved areas and scatter all go without it. A
  // building height nothing built could have (a house near Pecatu mapped with 211 storeys) is
  // set aside on the same tiles, so the building is drawn as tall as an unmeasured one. And a
  // hiking trail, which a basemap files with a town's paved walks, is told by the ground it
  // crosses (trails.ts), so the painter and everything that keeps off a path read one answer.
  const prepare = (source: TerrainPackageSemanticSource): TerrainPackageSemanticSource =>
    enrichAgriculture({
      load: async (address, signal) => {
        const tile = await source.load(address, signal);
        if (tile === undefined) return undefined;
        const size = terrainPyramidTileSize(tilePyramid, address.level);
        return withTerrainTrails(
          withPlausibleTerrainBuildingHeights(withoutTerrainBridgeOutlines(tile, size), size),
          size,
        );
      },
    });
  const enrich = (source: TerrainPackageSemanticSource): TerrainPackageSemanticSource =>
    enrichEvidence(prepare(source));
  // Imagery-classified cover goes beneath everything else a classification tile holds, retrieved
  // agriculture cells included (they are finer evidence), so it is joined after them.
  const classifiedLevel =
    classifiedCover === false || semantics.landcover === undefined
      ? undefined
      : (classifiedCover?.level ??
        (pkg.landcover?.encoding === 'mvt' && pkg.landcover.profile === 'protomaps-basemap@1'
          ? PROTOMAPS_CLASSIFIED_LANDCOVER_MAX_LEVEL
          : undefined));
  const enrichClassified =
    classifiedLevel !== undefined &&
    semantics.landcover !== undefined &&
    classifiedLevel >= semantics.landcover.minLevel &&
    classifiedLevel <= semantics.landcover.maxLevel
      ? createClassifiedCoverTileEnricher<TerrainPackageSemanticSource>(
          semantics.landcover.source,
          {
            level: classifiedLevel,
            cacheSize: scaledTileCache(16, decodedTileCache),
            ...(classifiedCover !== false && classifiedCover?.classes !== undefined
              ? { classes: classifiedCover.classes }
              : {}),
          },
        )
      : (source: TerrainPackageSemanticSource) => source;
  // A finer classification, where the package ships one, goes beneath the same tiles first: a tile
  // it names holds classified cover of its own, and the coarse one leaves it alone (cover-grid.ts).
  const enrichCover =
    pkg.cover && geospatialXyz && classifiedCover !== false
      ? createCoverTileEnricher(pkg.cover, options.baseUrl)
      : (source: TerrainPackageSemanticSource) => source;
  if (semantics.landcover !== undefined) {
    const style = landcoverLayer ?? {};
    const landSource = landcoverSource as TerrainPackageSemanticSource;
    const featureSource = detailedFeatures;
    const classificationSource: TerrainPackageSemanticSource = {
      async load(address, signal) {
        const tile = await landSource.load(address, signal);
        if (
          !tile ||
          !featureSource ||
          !semantics.features ||
          address.level < semantics.features.minLevel ||
          address.level > reach(semantics.features.maxLevel)
        )
          return tile;
        const features = await featureSource.load(address, signal);
        return features ? composeTerrainSemanticTile(features, tile, { pois: true }) : tile;
      },
    };
    const renderer =
      style.renderer ??
      createDefaultTerrainSemanticRenderer({
        ...style.mesh,
        renderWater: false,
        renderTransportation: false,
        renderBuildings: false,
      });
    layers.push(
      createTerrainSemanticPyramidLayer({
        id: style.id ?? 'land-classification',
        category: 'classification',
        source: enrichGroundTone(
          enrichEvidence(enrichClassified(enrichCover(prepare(classificationSource)))),
        ),
        renderer:
          roadsides || riversides
            ? withSideGround(renderer, {
                minLevel: reach(semantics.landcover.maxLevel) - SIDE_LEVELS + 1,
                roadsides: roadsides === true ? {} : roadsides || undefined,
                riversides,
                streetFit: streetFit === true ? {} : streetFit || undefined,
              })
            : renderer,
        visible: style.visible ?? false,
        minLevel:
          style.minLevel ??
          (distantCoverage
            ? semantics.landcover.minLevel
            : defaultMinimumLevel(
                semantics.landcover.minLevel,
                reach(semantics.landcover.maxLevel),
                3,
              )),
        maxLevel: style.maxLevel ?? reach(semantics.landcover.maxLevel),
      }),
    );
  }
  if (semantics.features !== undefined) {
    if (pkg.features?.layers.includes('water') === true) {
      const style = waterLayer ?? {};
      layers.push(
        createTerrainSemanticPyramidLayer({
          id: style.id ?? 'water-features',
          category: 'hydrology',
          source: featuresSource as TerrainPackageSemanticSource,
          renderer:
            style.renderer ??
            createDefaultTerrainSemanticRenderer({
              ...style.mesh,
              renderLandcover: false,
              renderTransportation: false,
              renderBuildings: false,
            }),
          visible: style.visible ?? false,
          minLevel: style.minLevel ?? semantics.features.minLevel,
          maxLevel: style.maxLevel ?? reach(semantics.features.maxLevel),
        }),
      );
    }
  }
  if (
    semantics.features !== undefined &&
    pkg.features?.layers.some(
      (layer) => layer === 'transportation' || layer === 'building' || layer === 'poi',
    ) === true
  ) {
    const style = featuresLayer ?? {};
    const featureSource = detailedFeatures as TerrainPackageSemanticSource;
    const landSource = landcoverSource;
    // Surface areas often live in a separate land-use sidecar. Join them for Human mode,
    // retaining already-combined source tiles and leaving hydrology reads independent.
    const surfaceSource: TerrainPackageSemanticSource = {
      async load(address, signal) {
        const tile = await featureSource.load(address, signal);
        if (
          !tile ||
          tile.landcover.length ||
          !landSource ||
          !semantics.landcover ||
          address.level < semantics.landcover.minLevel ||
          address.level > reach(semantics.landcover.maxLevel)
        )
          return tile;
        const land = await landSource.load(address, signal);
        return land ? composeTerrainSemanticTile(tile, land) : tile;
      },
    };
    const inner =
      style.renderer ??
      createDefaultTerrainSemanticRenderer({
        ...style.mesh,
        renderLandcover: false,
        renderWater: false,
      });
    // Roads are detailed on the finest two levels the layer reaches; the ground is graded for
    // them there, wherever the layer itself starts.
    const detailLevel = defaultMinimumLevel(
      semantics.features.minLevel,
      reach(semantics.features.maxLevel),
      2,
    );
    // Roads and bores beside a filled lake read the ground its staging leveled, not the fill.
    const roadGround = composeGroundCorrections(
      staging?.correctReferenceGround,
      roadGrading?.correctReferenceGround,
    );
    if (roadGrading && pkg.features?.layers.includes('transportation') === true)
      grading = createTerrainRoadGrading({
        ...(decodedTileCache !== undefined ? { cacheScale: decodedTileCache } : {}),
        ...roadGrading,
        ...(roadGround ? { correctReferenceGround: roadGround } : {}),
        // Staging's bank caps, worked out between frames before the grading asks for them.
        ...(staging ? { prepareReferenceGround: staging.prepareReferenceGround } : {}),
        // The plain road tiles, shared with every other reader of this sidecar.
        features: unstagedFeatures as TerrainPackageSemanticSource,
        minLevel: detailLevel,
      });
    const boreGround = composeGroundCorrections(
      staging?.correctReferenceGround,
      tunnels?.correctReferenceGround,
    );
    // Bores begin at the floors of the cuttings the grading dug down to their portals.
    const bored = tunnels
      ? withTerrainTunnels(
          inner,
          unstagedFeatures as TerrainPackageSemanticSource,
          tunnels.heights,
          tunnels.minLevel ?? semantics.features.maxLevel,
          {
            ...(grading ? { portals: grading } : {}),
            ...(boreGround ? { correctReferenceGround: boreGround } : {}),
            ...(tunnels.deferFittings ? { deferFittings: true } : {}),
            ...(tunnels.portalAt ? { portalAt: tunnels.portalAt } : {}),
          },
        )
      : inner;
    // Streets with no mapped width are fitted between the footprints that line them
    // (street-fit.ts), so a trunk road through a town of narrow streets is not drawn through its
    // front rooms. Fitted after grading, which keeps solving the plain road tiles it caches and
    // blends between neighbours (it grades a tile of other roads on its own), so the bores, the
    // painter, traffic and worldgen all read the fitted streets.
    const fitted = streetFit
      ? withTerrainStreetFit(bored, streetFit === true ? {} : streetFit)
      : bored;
    layers.push(
      createTerrainSemanticPyramidLayer({
        id: style.id ?? 'human-features',
        category: 'human-feature',
        source: enrich(surfaceSource),
        renderer: grading ? withTerrainRoadGrading(fitted, grading) : fitted,
        visible: style.visible ?? false,
        minLevel: style.minLevel ?? (distantCoverage ? semantics.features.minLevel : detailLevel),
        maxLevel: style.maxLevel ?? reach(semantics.features.maxLevel),
      }),
    );
  }
  // Tiles that missed detail are built again through whichever streams hold these layers.
  if (detailMinLevel !== undefined && refreshOptions !== false) {
    const rebuilds = createTerrainDetailRefresh({ ...refreshOptions, minLevel: detailMinLevel });
    refresher = rebuilds;
    for (const layer of layers) layer.attach = (host) => rebuilds.attach(host);
  }
  return {
    package: pkg,
    semantics,
    layers,
    ...(grading ? { roadGrading: grading } : {}),
    ...(staging ? { waterStages: staging } : {}),
    ...(unstagedFeatures !== undefined ? { featureTiles: unstagedFeatures } : {}),
    ...(detailMinLevel !== undefined ? { detailMinLevel } : {}),
    ...(refresher !== undefined ? { detailRefresh: refresher } : {}),
  };
}

/** Select a built-in decoder only from an explicit package profile declaration. */
export async function createProfiledTerrainPackageSemanticLayers(
  pkg: TerrainPackageDescriptor,
  options: CreateProfiledTerrainPackageSemanticLayersOptions = {},
): Promise<TerrainPackageSemanticLayers> {
  const declared = [pkg.landcover, pkg.features].filter((section) => section !== undefined);
  if (
    declared.some(
      (section) => section.encoding !== 'mvt' || section.profile !== 'protomaps-basemap@1',
    )
  ) {
    throw new Error(
      'terrain package semantic sidecars need a supported profile or an explicit decoder',
    );
  }
  const { decoderWorker, admission, ...rest } = options;
  return createTerrainPackageSemanticLayers(pkg, {
    ...rest,
    ...(decoderWorker === undefined && admission !== undefined ? { admission } : {}),
    decoder:
      decoderWorker !== undefined
        ? createTerrainSemanticDecoderWorker(decoderWorker)
        : createProtomapsTerrainMvtDecoder(),
  });
}
