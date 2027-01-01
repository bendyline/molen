/**
 * Terrain tile renderers that put the worldgen core behind the terrain streamer. Roads and the
 * land surface stay with the default terrain adapter; buildings, roof props, and scatter come
 * from a `WorldgenGenerator` (in-thread by default, a worker bridge when given, either one
 * optionally fronted by a tile cache).
 */

import { RENDER_SOLIDS, type RenderSolids } from '@bendyline/molen-client/instancing';
import { hashJson } from '@bendyline/molen-kernel/determinism';
import type { JsonValue, SnowCoverData } from '@bendyline/molen-schema';
import {
  createTerrainSemanticObject,
  createTerrainSemanticObjectSliced,
  deriveTerrainSemanticTilePacket,
  disposeTerrainSemanticObject,
  isTerrainGroundMaterial,
  keepTerrainSemanticTile,
  sampleTerrainGroundTone,
  sampleTerrainTunnel,
  setTerrainGroundCrownReach,
  setTerrainGroundCutouts,
  setTerrainSurfacePassages,
  setTerrainWaterCutout,
  TERRAIN_COVERS_GROUND,
  type TerrainBuildingWalls,
  type TerrainGroundTone,
  type TerrainLandcoverGenerator,
  type TerrainPyramidTileLayerContext,
  type TerrainSemanticMeshOptions,
  type TerrainSemanticPolygon,
  type TerrainSemanticTile,
  type TerrainSemanticTileRenderer,
  type TerrainSemanticTileSource,
  type TerrainStreetLight,
  type TerrainTransportationFeature,
  tagTerrainObject,
  terrainGroundToneShare,
  terrainGroundTurfColor,
  terrainLandcoverColor,
  terrainPyramidStreamRoot,
  terrainRootOffset,
  terrainSemanticTileContentHash,
  terrainWaterStageOf,
  terrainWaterSurfaceHeight,
  updateTerrainStreetLights,
} from '@bendyline/molen-terrain/client';
import {
  isAeroway,
  pointInPolygon,
  polygonBounds,
  renderedGroundSampler,
  type TerrainBuildingFeature,
  terrainPyramidTileCount,
  terrainPyramidTileOrigin,
  transportKind,
  transportWidth,
  wgs84ToWorld,
  worldToWgs84,
} from '@bendyline/molen-terrain/kernel';
import {
  type BuildingMaterialDecorator,
  buffersToObject3D,
  buildingBoxGeometry,
  createBuildingCellLod,
  createBuildingDetailLod,
  createGroundOpeningGuard,
  createInstancedPlacementLod,
  createInstancedPlacements,
  createModelNightExtras,
  createNearPlacements,
  createSignMeshObject,
  createStand,
  createTurf,
  createVertexColorMaterialSet,
  disposeWorldgenObject,
  type GroundOpenings,
  type InteriorDoorQuery,
  type InteriorDoorState,
  type InteriorElevatorStop,
  type InteriorSiteDoor,
  InteriorStreamer,
  type InteriorStreamingOptions,
  type InteriorStreamingStats,
  interiorPublished,
  type ModelLibrary,
  type NearPlacementModel,
  type NearPlacementOptions,
  type NightShellWalls,
  nearPlacementReach,
  nightShellShare,
  PlacementSetGroup,
  type PreparedModel,
  prepareStand,
  type ScreenSpaceLodPolicy,
  type StructureModelSource,
  TEXTURED_SURFACE_MEAN,
  TURF_TUFT_MODEL,
  type TurfOptions,
  type WorldgenMaterialSet,
} from '@bendyline/molen-worldgen/client';
import {
  type DistantLook,
  type InteriorSite,
  type NearPlacements,
  NIGHT_ROWS,
  PLACEMENT_STRIDE,
  type PlacementSet,
  type ResolvedStylePack,
  type ScatterDoc,
  type StandSet,
  type TurfCover,
  type WorldgenBudgets,
} from '@bendyline/molen-worldgen/kernel';
import * as THREE from 'three';
import { prepareAgricultureTile } from '../kernel/agriculture';
import { buildingNightRow, buildingUseOf } from '../kernel/building-use';
import { coarseBuildingTile } from '../kernel/coarse-buildings';
import {
  type ContainerFence,
  type ContainerQuay,
  type ContainerYardsAround,
  containerYardsAround,
  mayHoldContainerYard,
  tileQuays,
  tileYardFences,
} from '../kernel/container-yards';
import { distantBuildingLooks } from '../kernel/distant-looks';
import { withDistrictLevels } from '../kernel/district-heights';
import { EARTH_WATER_OFFSET, floatingWaterSurfaces } from '../kernel/floating-homes';
import { buildingLabels, isLandcoverDesignation } from '../kernel/labels';
import { LAND_SITE_COLORS, prepareLandSites } from '../kernel/land-sites';
import { isMapOverrideFeature, MAP_OVERRIDE_TAG } from '../kernel/map-override-tags';
import type { PlacesContent } from '../kernel/places';
import type { RegionResolver } from '../kernel/region';
import { regionScatterId } from '../kernel/region';
import type { RegionAtlasDoc } from '../kernel/region-atlas-types';
import type { RegionalEnvironment } from '../kernel/regional-environment';
import type { SemanticAdapterOptions, TileGeometry } from '../kernel/semantic-adapter';
import { isStructureViewingDate } from '../kernel/structure-date';
import type { StructureIndex, StructurePlacement } from '../kernel/structure-index';
import { matchMapStructures, orientMappedStructures } from '../kernel/structure-matching';
import {
  type WorldgenQualityPreset,
  worldgenBuildingCellSize,
  worldgenTileBudgetForQuality,
} from '../kernel/tile-budgets';
import type { WorldgenTileOutput } from '../kernel/tile-generate';
import { withVergeGround } from '../kernel/verge-ground';
import {
  createTileBuildingIndex,
  type TileBuildingIndex,
  tileBuildingDistance,
  tileBuildingOutlines,
  tileBuildingParts,
  tileBuildingsNear,
} from './building-index';
import { type WorldgenTileCache, worldgenTileCacheKey } from './cache';
import { distantStructures } from './distant-structures';
import { createInThreadWorldgenGenerator, withWorldgenTileCache } from './generators';
import { createPropLampObject, placedPropLamps, setPropLampGlow } from './prop-lamps';
import {
  type BuildingCutoutMask,
  structureBuildingCutoutMask,
  structureGroundMask,
  type WholeBuildingCutout,
  withoutBuildingCutouts,
} from './structure-building-cutout';
import {
  resolveStructureElevation,
  type StructureTerrainSampler,
  structureLevel,
} from './structure-elevation';
import {
  clipStructureGroundOutlines,
  clipStructureObject,
  footprintCovers,
  footprintOverlapsTile,
  polygonWithin,
  type StructureFootprint,
  structureFootprint,
  withoutLandmarkFootbridges,
  withoutStructureRoads,
} from './structure-geometry';
import { LANDMARK_GROUND_REACH, structureGround } from './structure-ground';
import { structureNeighborBuildings, withNeighborBuildings } from './structure-neighbor-buildings';
import type { WorldgenGenerateRequest, WorldgenGenerator } from './worker-bridge';

/**
 * A generalized footprint under a landmark's anchor is the landmark's own when neither side
 * exceeds the landmark's placed extent by more than this ratio plus slack (world units): room
 * for a source outline a little wider than the model, never a merged city block.
 */
const FOOTPRINT_SIZE_RATIO = 1.6;
/** Share of the plant scatter a compact scene keeps (see `compact`). */
const COMPACT_SCATTER_KEEP = 0.5;
/**
 * How far balanced quality draws each level of a closed wood, against high's. At high's distances the
 * Amazon seen from 600 m took 11.5 ms of an M4 Max's GPU at 1080p, where its single trees had taken 6.5
 * (60 m, 160 m and 2.7 km cost about what they had). At this reach that view draws 4.9 million triangles,
 * as its single trees did; at high's distances it drew 9.2.
 */
const BALANCED_STAND_REACH = 0.62;

/**
 * Balanced quality's turf: two thirds of High's reach and six tenths of its tufts, about a third
 * of the triangles on an open lawn.
 */
const BALANCED_TURF: TurfOptions = { full: 18, radius: 44, plain: 18, density: 0.6 };
/** Meters the draped land cover lies above the drawn ground where a host does not say. */
const LANDCOVER_LIFT = 0.18;
/** Meters past a tunnel way's side within which plants ask whether a bore opened the ground. */
const TUNNEL_OPENING_MARGIN = 3;
/** Names of a tile's stand-in objects, by their box model (see worldgen's instanced-box.ts). */
const STAND_IN_NAMES: Readonly<Record<string, string>> = {
  'builtin:box': 'boxes',
  'builtin:box.containers': 'container-stacks',
  'builtin:box.walls': 'box-walls',
  'builtin:roof.gable': 'box-roofs',
  'builtin:roof.flat': 'flat-roofs',
};

/**
 * Where a tile's tunnels may open the ground its plants stand on (`GroundOpenings`), in the frame
 * of `anchor` (the tile's plant group: x/z tile-local, y absolute). The map's ground cover runs
 * on over a tunnel, as the hill over a bore grows grass and trees. But where a bore lies under
 * less than its roof's depth of ground (its portals' mouths, an open cutting), the human-feature
 * layer's bore (`withTerrainTunnels`) cuts the drawn ground away, and a plant stood on that
 * ground's height stood in the bore. So near a tunnel way of the tile's map, a plant asks the
 * bores round its terrain stream whether its root lies within one, as a walker does. The answers
 * change when the tile's other layers (the bores' among them) are shown, hidden or replaced:
 * `version` follows those. Undefined when the tile maps no tunnel.
 */
function tunnelGroundOpenings(
  transportation: readonly TerrainTransportationFeature[],
  tileSize: number,
  anchor: () => THREE.Object3D | undefined,
): GroundOpenings | undefined {
  // Each tunnel segment's bounds, widened by its half width and the margin: minX, minZ, maxX, maxZ.
  const bounds: number[] = [];
  for (const feature of transportation) {
    if (feature.tunnel !== true) continue;
    const reach = transportWidth(feature) / 2 + TUNNEL_OPENING_MARGIN;
    for (const line of feature.lines)
      for (let i = 1; i < line.length; i++) {
        const [au, av] = line[i - 1] as readonly [number, number],
          [bu, bv] = line[i] as readonly [number, number];
        bounds.push(
          Math.min(au, bu) * tileSize - reach,
          Math.min(av, bv) * tileSize - reach,
          Math.max(au, bu) * tileSize + reach,
          Math.max(av, bv) * tileSize + reach,
        );
      }
  }
  if (bounds.length === 0) return undefined;
  return {
    near(x0, z0, x1, z1) {
      for (let i = 0; i < bounds.length; i += 4)
        if (
          (bounds[i] as number) <= x1 &&
          (bounds[i + 2] as number) >= x0 &&
          (bounds[i + 1] as number) <= z1 &&
          (bounds[i + 3] as number) >= z0
        )
          return true;
      return false;
    },
    at(x, y, z) {
      const object = anchor();
      const root = object !== undefined ? terrainPyramidStreamRoot(object) : undefined;
      if (object === undefined || root === undefined) return false;
      const offset = terrainRootOffset(object, root);
      return (
        offset !== null &&
        sampleTerrainTunnel(root, x + offset.x, y + offset.y, z + offset.z) !== undefined
      );
    },
    version() {
      const object = anchor();
      const root = object !== undefined ? terrainPyramidStreamRoot(object) : undefined;
      if (object === undefined || root === undefined) return 0;
      // The tile's group (the stream's child) and this layer's object in it.
      let layer = object;
      while (layer.parent !== null && layer.parent.parent !== root) layer = layer.parent;
      const tile = layer.parent;
      if (tile === null) return 0;
      let version = 1;
      for (const child of tile.children)
        if (child !== layer && child.visible) version = (Math.imul(version, 31) + child.id) | 0;
      return version;
    },
  };
}
/**
 * Meters a viewer on the ground moves before the buildings round them are chosen again. A tile's
 * detail budget reaches past 100 m in a dense suburb (148 buildings of a Seattle tile's 1,091,
 * the farthest at the 140 m focus radius), so at the step's end the houses ahead are still the
 * detailed ones.
 */
const FOCUS_STEP = 36;
/** A tile's buildings are chosen round the viewer while they stand within this of it, meters. */
const FOCUS_REACH = 90;
/**
 * Faster than this the viewer is not walking, m/s: the buildings are chosen for a driver, round a
 * point ahead of them and at longer steps (see refocus).
 */
const FOCUS_WALK_SPEED = 10;
/** Faster than this (a motorway, an aircraft low over the roofs) nothing is chosen at all, m/s. */
const FOCUS_MAX_SPEED = 34;
/**
 * A driver's buildings are chosen round where they will be this many seconds on, so the detail
 * lies along the street ahead rather than round a car that has left by the time it arrives. Held
 * to `FOCUS_LEAD_MAX` meters: the focus radius is 140 m, and the driver stays inside it.
 */
const FOCUS_LEAD_SECONDS = 4;
const FOCUS_LEAD_MAX = 100;
/**
 * Seconds of travel between a driver's choices: at 50 km/h a step of 85 m, which leaves 115 m of
 * chosen street ahead when the next is made. Each choice builds the tiles at the focus again
 * (0.8-3 s of a worker for a tile a kilometer across) and uploads them, so a driver's tiles are
 * rebuilt every few seconds whatever the speed, not every 36 m. At five seconds, a drive at
 * 15 m/s showed half as many frames again over 33 ms as one with nothing chosen.
 */
const FOCUS_STEP_SECONDS = 6;
/**
 * A driver's choice rebuilds only the tiles this near the focus, meters: the one it is in, and a
 * neighbour once the focus is at its edge. A walker's reach is `FOCUS_REACH`; at a driver's pace
 * a tile 90 m off is rebuilt for a handful of houses and replaced again a few seconds on.
 */
const FOCUS_DRIVE_REACH = 40;
/**
 * Meters above the ground within which a viewer is down among the buildings: a walker's eye, a
 * third-person camera behind them, a drone at a house's height; not a camera above the roofs.
 */
const FOCUS_GROUND_REACH = 25;
const FOOTPRINT_SLACK = 12;
/**
 * Meters from a footprint-replacing landmark's anchor within which a mapped footbridge may be
 * the landmark's own, so a tile's roads wait for the model before they are painted. Farther
 * footbridges, and tiles with none, paint without waiting.
 */
const FOOTBRIDGE_REACH = 250;
/**
 * Distant shells take a roof and a wall each, so a city seen from an airplane is not one beige
 * block. Each takes its own style's colors where a style is found (see distantBuildingLooks);
 * these are the fallback. Weights follow matched orthophoto reviews of Seattle, Bellevue, Sydney
 * and Yuma: pale membranes and grey decks lead, with dark shingle, gravel and a little tile.
 */
const DISTANT_BUILDING_COLORS: {
  roofs: ReadonlyArray<readonly [string, number]>;
  walls: ReadonlyArray<readonly [string, number]>;
} = {
  roofs: [
    ['#eaeae6', 7],
    ['#d4d5d1', 4],
    ['#b8b9b5', 3],
    ['#929496', 2],
    ['#6c6f73', 1.5],
    ['#aca08c', 1],
    ['#8b6c5b', 0.5],
  ],
  walls: [
    ['#d2cec5', 5],
    ['#b8bfc4', 4],
    ['#ddd6c6', 3],
    ['#9eacb8', 3],
    ['#8f9397', 2],
    ['#ae8b78', 1],
  ],
};

/**
 * Glass share of a distant shell whose look names none (a building no style takes): about what
 * a style of punched windows gives its upper floors.
 */
const SHELL_GLAZING = 0.2;

/**
 * Each distant shell's windows at night (worldgen's `NightWindowLighting.createShellGeometry`):
 * lit by its look's glass share, in its style's bays and storeys, on the night row its use
 * names, as the building that replaces it is.
 */
export function shellNightWalls(
  walls: readonly TerrainBuildingWalls[],
  lookOf: (feature: TerrainBuildingFeature, polygonIndex: number) => DistantLook | undefined,
): NightShellWalls[] {
  // A coarse feature is often hundreds of merged footprints, met one after another.
  let last: TerrainBuildingFeature | undefined;
  let row = 0;
  return walls.map(({ feature, polygonIndex, start, count }) => {
    if (feature !== last) {
      last = feature;
      row = Math.max(
        0,
        NIGHT_ROWS.indexOf(buildingNightRow(buildingUseOf(buildingLabels(feature)))),
      );
    }
    const windows = lookOf(feature, polygonIndex)?.windows;
    return {
      start,
      count,
      row,
      share: nightShellShare(windows?.glazing ?? SHELL_GLAZING),
      ...(windows !== undefined ? { bay: windows.bay, floor: windows.floor } : {}),
    };
  });
}

export interface WorldgenRendererOptions {
  /** Bounded coarse building silhouettes below the detailed generation range. Opt-in. */
  distantBuildings?: boolean;
  /** Opt-in synthetic homes; seed/density are forwarded to either generation path and cache. */
  buildingInfill?: SemanticAdapterOptions['buildingInfill'];
  /**
   * Trees along built-up streets, species from the regional `environment` (worldgen-earth's
   * street-trees.ts). Default true; false leaves them out (an A/B, or a host's own planting).
   */
  streetTrees?: boolean;
  /**
   * The feature tiles at every level, as the host's feature layers read them (terrain's
   * `TerrainPackageSemanticLayers.featureTiles`), for what a finest tile reads of the eight
   * around it: the quays and fences of a container yard across a tile edge (worldgen-earth's
   * container-yards.ts). Read only for a tile that may hold yard (`mayHoldContainerYard`); without
   * it a terminal stops at the tile edge beyond its quay. `setNeighbourTiles` sets it later.
   */
  neighbourTiles?: TerrainSemanticTileSource;
  atlas?: RegionAtlasDoc;
  regions?: RegionResolver;
  /** Must match a supplied worker's environment; content participates in tile cache keys. */
  environment?: RegionalEnvironment;
  /**
   * Landmarks and business identities for mapped places; without them businesses are not
   * recognized and street furniture is not placed. With a worker `generator`, pass the worker the
   * same content; tile cache keys include its hashes.
   */
  places?: PlacesContent;
  /** Authored geographic structures, indexed by geohash for tile lookup. */
  structures?: StructureIndex;
  /** Explicit YYYY-MM-DD date for archival landmarks; omitted keeps them unloaded. */
  viewingDate?: string;
  /** Placement ID of the proposal to display at its planned location. */
  structureProposal?: string;
  /** Fine or cross-tile ground samples; undefined coverage leaves the procedural fallback. */
  sampleStructureTerrain?: StructureTerrainSampler;
  materials?: WorldgenMaterialSet;
  /**
   * Detail for the building materials this layer creates itself (its default and distant-level
   * sets), e.g. `createBuildingWeatheringAsync`; pass the same one to a supplied `materials` set.
   */
  materialDecorator?: BuildingMaterialDecorator;
  /** Prepared prop models; without it the classification layer keeps the default tree cones. */
  models?: ModelLibrary;
  /**
   * Material for storefront signs that show mapped names (`places.signs`), usually
   * `createSignMaterialAsync` from `@bendyline/molen-worldgen/client` over the places' glyph
   * atlas, for the renderer's backend. Caller-owned. Without it, places that set names generate
   * signs nothing draws: pass places built with `signNames: 'generic'` instead.
   */
  signMaterial?: THREE.Material;
  /**
   * Material for points of glow at night, usually `createNightGlowMaterialAsync` from
   * `@bendyline/molen-client` over the renderer's `night` uniforms, for its backend. Caller-owned.
   * Landmarks' authored glows (`StructurePlacement.night.glows`) need it; beams and lit surfaces
   * draw with the material set's night windows.
   */
  nightGlowMaterial?: THREE.Material;
  /** Streamed geographic models; defaults to `models` when no separate library is supplied. */
  structureModels?: ModelLibrary;
  /** Full glTF hierarchy and PBR materials for authored structures; preferred over flattened props. */
  structureObjects?: StructureModelSource;
  quality?: WorldgenQualityPreset;
  /**
   * A compact scene for renderers without the WebGPU path's draw optimizations, such as WebGL:
   * High's building geometry at its compact budget (under half) and half the plant scatter.
   */
  compact?: boolean;
  budgets?: Partial<WorldgenBudgets>;
  /** cos(center latitude) factor of the terrain package (1 for local packages). */
  metersPerUnit?: number;
  /** Shared surface styles/controller for roads, parking areas, markings and fixtures. */
  roads?: TerrainSemanticMeshOptions;
  /** Options forwarded to the default land surface (colors default to the scatter surface colors). */
  landcover?: TerrainSemanticMeshOptions;
  /**
   * Host land colors for the listed RESOLVE biomes (the ecology atlas's `biome` numbers), used in
   * place of `landcover.landcoverColors` on ground of those biomes; the first entry naming a biome
   * wins. A host whose palette paints wild ground green can leave deserts (13) their regional
   * tans and keep its city colors there.
   */
  landcoverColorsByBiome?: ReadonlyArray<{
    biomes: readonly number[];
    colors: Readonly<Record<string, string>>;
  }>;
  /** Optional worker-backed land-cover surface draping. Caller owns its lifetime. */
  landcoverGenerator?: TerrainLandcoverGenerator;
  /** Camera-distance vegetation LOD and spatial culling (default true). */
  propLod?: boolean;
  /**
   * How the plants on the ground's painted crowns (the scatter's `crowns` rules) stand around the
   * view camera: every one within `full` meters, thinning out to `radius` (see
   * `NearPlacementOptions`). Defaults suit a camera at eye or car height; `false` draws none, which
   * leaves the painted crowns to fade to bare ground as the camera reaches them.
   */
  nearPlants?: NearPlacementOptions | false;
  /**
   * Whether closed woods whose scatter rule has a `stand` are drawn from it: the same crowns at every
   * distance (see worldgen's client/stands.ts). Default true where the models' material can; `false`
   * draws them as single trees, as it does on WebGPU.
   */
  stands?: boolean;
  /**
   * How tufts of grass stand around the view camera on the ground that grows it (lawns, meadows,
   * verges, airfields): every one within `full` meters, thinning out to `radius` (see
   * `TurfOptions`). Balanced quality draws them over a shorter reach and thinner unless this says
   * otherwise, and Economy not at all; `false` draws none. Needs `models`.
   */
  turf?: TurfOptions | false;
  /** The snow lying on the ground now, if any: grass sinks into it (see `TurfSource.snowCover`). */
  snowCover?: () => SnowCoverData | undefined;
  /**
   * Real openings and bounded lazy interiors, including residential upstairs (opt in). They are
   * laid out by the style pack's interior catalog; a pack without one generates no interiors.
   */
  interiors?: boolean | Omit<InteriorStreamingOptions, 'catalog'>;
  /**
   * Once the position passed to `updateInteriors` or `focusViewer` is down among the buildings
   * (near the ground, or among registered interiors) and moving no faster than a car in town,
   * regenerate the finest tiles round it with their buildings queued nearest first, so the ones
   * a walker can reach, or a driver is coming to, are the detailed (with `interiors`, enterable)
   * ones (default true). A tile is replaced some seconds after the viewer arrives: turn it off
   * where a frame must not change under a still camera, as in a render test.
   */
  viewerFocus?: boolean;
  /** Shared screen-space policy for resident building and vegetation LODs. */
  lodPolicy?: ScreenSpaceLodPolicy;
  /** Buildings generated between cooperative yields (default 48, in-thread only). */
  yieldEveryBuildings?: number;
  /** Where tiles are generated (default: on this thread); e.g. `createWorldgenWorkerBridge`. */
  generator?: WorldgenGenerator;
  /** CPU-side cache of generated tiles keyed by pack, atlas, quality, and address. */
  cache?: WorldgenTileCache;
  /**
   * Prepare replacement architecture before a resident quality change becomes visible. `parent`
   * is the layer object the replacement will join.
   */
  prepareObject?: (
    object: THREE.Object3D,
    signal: AbortSignal,
    parent?: THREE.Object3D,
  ) => Promise<void>;
  onTileStats?: (output: WorldgenTileOutput, generateMs: number) => void;
}

export interface WorldgenRenderStats {
  tiles: number;
  buildings: number;
  boxes: number;
  props: number;
  skippedByOwnership: number;
  geometryBytes: number;
  generateMs: { last: number; mean: number; max: number };
  cache?: { hits: number; misses: number; size: number; bytes: number };
  interiors?: InteriorStreamingStats;
}

/** A mapped building or placed landmark near a point: see `WorldgenSemanticRenderers.buildingsNear`. */
export interface WorldgenBuildingHit {
  kind: 'building' | 'landmark';
  /** The map feature's id, or the landmark placement's. */
  id: string;
  name?: string;
  /** What the map says it is: a building's finer class when it has one. */
  class?: string;
  /** World X/Z outer rings, one per mapped piece; a landmark's is its extent as a rectangle. */
  outlines: [number, number][][];
  /** World X/Z `[minX, minZ, maxX, maxZ]`. */
  bounds: [number, number, number, number];
  /** What the map says, in world units; absent where it says nothing, and for a landmark. */
  height?: number;
  levels?: number;
  /**
   * World Y of the highest point worldgen drew there, mapped height or not: the roof of the
   * building or of its highest part once generated, the top of a landmark's model.
   */
  top?: number;
  /** World units from the point to its outline; 0 inside. */
  distance: number;
  /** For a building a host placed: the id of the map override it came with. */
  override?: string;
  /** For a landmark: where it is anchored, `[longitude, latitude]`. */
  anchor?: [number, number];
  /**
   * Plan area in world units squared: a footprint's polygons less their holes (every piece of
   * one cut by a tile edge), a landmark's extent.
   */
  area?: number;
  /** The map tags the feature kept (`building`, `building:use`, `aeroway`…), without `molen:` ones. */
  tags?: Readonly<Record<string, string>>;
  /** What worldgen argued the building is for (`station`, `mall`, `hotel`…), once generated. */
  use?: string;
  /**
   * The land it stands on, as worldgen read the map's land cover for it (`aerodrome`,
   * `residential`, `commercial`, `industrial`…: its `BuildingRequest.context`), once generated.
   */
  land?: string;
  /** Present when a walker can go in: the building's registered interior. */
  interior?: WorldgenBuildingInterior;
}

/** The interior of a building a walker can enter: see `WorldgenBuildingHit.interior`. */
export interface WorldgenBuildingInterior {
  /** Its site identity, as `interiorAt` reports it. */
  identity: string;
  /** The interior catalog profile its rooms are laid out by. */
  profile: string;
  /** Its rooms are built and in the scene. */
  loaded: boolean;
  /** Its doors, world coordinates; empty when it has only open doorways. */
  doors: InteriorSiteDoor[];
}

/**
 * What a tile's generation recorded about one mapped building (its base identity, `f:<id>`): the
 * identities of its pieces with a use or rooms (`f:<id>|poly:1`, `f:<id>|remainder:0`), the use
 * argued for it, the land it stands on and the world Y its highest piece reaches.
 */
interface RecordedBuilding {
  identities?: string[];
  use?: string;
  land?: string;
  top: number;
}

/**
 * An object a tile placed that a visitor finds again while it is on show (a tile's lit signs, its
 * lamps): held weakly, so the record never keeps a tile the stream has let go.
 */
interface TrackedObject {
  readonly ref: WeakRef<THREE.Object3D>;
  /** Whether a visit has found it in a scene. */
  seen: boolean;
  /** When it was made, `performance.now()`. */
  readonly made: number;
}
/** Fewest tracked objects a set holds before it is gone through as it grows. */
const TRACKED_SWEEP = 64;

/** What `WorldgenSemanticRenderers.buildingsNear` keeps and how it orders them. */
export interface WorldgenBuildingQuery {
  /**
   * Keep buildings whose class, use or a tag value is one of these (case-insensitive), or whose
   * tag is `key=value` exactly. Landmarks match by their title.
   */
  match?: readonly string[];
  /** Keep buildings of at least this plan area, world units squared. */
  minArea?: number;
  /** `true` keeps buildings a walker can enter; `false` those they cannot. */
  enterable?: boolean;
  /** Nearest first (default), or largest plan area first. */
  sort?: 'distance' | 'area';
  /** At most this many (default all). */
  limit?: number;
  /** Only tiles at this pyramid level or finer (coarser ones hold generalized footprints). */
  minLevel?: number;
}

/** Where a placed landmark's model stands: see `WorldgenSemanticRenderers.structureFrames`. */
export interface WorldgenStructureFrame {
  /** The placement as it was placed (a mapped orientation may have turned it). */
  entry: StructurePlacement;
  /** The model origin in metric world units: anchor X, resolved elevation, anchor Z. */
  position: [number, number, number];
  /** Rotation about +Y, radians: native model (x, z) to world as three.js `rotation.y`. */
  heading: number;
  scale: [number, number, number];
  /** The drawn landmark level (`skyline` to `closeup`), for a model streamed by detail level. */
  lod?: string;
  /** Whether it is drawn now: neither it nor a tile above it is hidden. */
  drawn: boolean;
  /** World units from the query point to the anchor, horizontally. */
  distance: number;
}

export interface WorldgenSemanticRenderers {
  classification: TerrainSemanticTileRenderer;
  humanFeatures: TerrainSemanticTileRenderer;
  stats(): WorldgenRenderStats;
  /**
   * Placed landmarks anchored within `radius` world units of a point, nearest first, one per
   * placement, from the detailed tiles in memory. Where two tiles hold one (a level change), the
   * drawn copy on the finer tile is reported. Cheap enough for a few calls a second.
   */
  structureFrames(x: number, z: number, radius: number): WorldgenStructureFrame[];
  /**
   * The land-cover colors of the region at a world point, by label, as its ground is painted:
   * the region's in its month with the host's palette over them (`regionalLandColors`). Undefined
   * without regional ecology there. For what stands on the ground outside the land cover, such as
   * a river's banks.
   */
  landColorsAt(x: number, z: number): Readonly<Record<string, string>> | undefined;
  /**
   * Stop drawing a placed landmark everywhere it is placed (every tile and level, and copies placed
   * later), or draw it again: a scene that stands in its place (`StructurePlacement.scene`) is
   * drawing it. A hidden landmark is not walk collision either, and its frame reports
   * `drawn: false`.
   */
  setStructureHidden(id: string, hidden: boolean): void;
  /**
   * Each shown tile's lit signs and boards as sources of light (`SignMeshBuffers.emitters`,
   * `SIGN_EMITTER_STRIDE` floats each), with the object whose frame their positions are in.
   */
  visitNightEmitters(visit: (emitters: Float32Array, frame: THREE.Object3D) => void): void;
  /**
   * Street lamps placed as models (a mapped `street_lamp`, a host's override prop: any model with
   * lit parts, `PreparedModel.lamps`) on each shown tile, as the surface renderer's own
   * (`TerrainSurfaceRenderer.visitStreetLights`): `wanted` may pass over a tile's lamps whole.
   */
  visitStreetLights(
    visit: (light: TerrainStreetLight, source: THREE.Object3D) => void,
    wanted?: (lights: readonly TerrainStreetLight[], source: THREE.Object3D) => boolean,
  ): void;
  /** Placed lamps on shown tiles, and the tiles holding any. */
  streetLightCount(): { lamps: number; tiles: number };
  /** Light placed lamps' heads and pools with a 0 (day) to 1 (night) factor. */
  setNightFactor(factor: number): void;
  /**
   * Draw placed lamps as points of light with `material` (`createNightGlowMaterialAsync`), as
   * `TerrainSurfaceRenderer.setNightGlow` draws the surface's; undefined takes them away.
   */
  setNightGlow(material: THREE.Material | undefined): void;
  /**
   * Mapped buildings and placed landmarks within `radius` world units of a point (default 30),
   * nearest first, from the detailed tiles in memory; `query` filters, orders and limits them.
   * Each tile's footprints are indexed the first time it is asked about (the index goes with the
   * tile), so a few calls a second are cheap; a radius of kilometers still visits every building
   * in it.
   */
  buildingsNear(
    x: number,
    z: number,
    radius?: number,
    query?: WorldgenBuildingQuery,
  ): WorldgenBuildingHit[];
  /**
   * The identity of the building interior whose rooms hold a position (metric world units), as
   * `WorldgenBuildingHit.interior.identity` names it; undefined outside every built one.
   */
  interiorAt(position: readonly [number, number, number]): string | undefined;
  /** Whether a tile's buildings at this pyramid address are generated and held now. */
  hasBuildingTile(address: { level: number; x: number; z: number }): boolean;
  /**
   * Say that the tiles overlapping a world X/Z rectangle `[minX, minZ, maxX, maxZ]` are about
   * to be built again from changed map data (see `withMapOverrides`), before asking the stream
   * to. Their replacements are then generated without the landmark footprints the outgoing tiles
   * still hold, which would take a host's building for a landmark's own and drop it until the
   * old tile was gone.
   */
  supersede(bounds: readonly [number, number, number, number]): void;
  /** Rebuild resident architecture cooperatively, keeping the previous geometry until ready. */
  setQuality(quality: WorldgenQualityPreset): void;
  /**
   * The feature tiles a tile's neighbours are read from (see `WorldgenRendererOptions.neighbourTiles`),
   * for a host whose tile source exists only after the renderers do. Set it before tiles are made.
   */
  setNeighbourTiles(source: TerrainSemanticTileSource | undefined): void;
  setCacheBudget(maxBytes: number): void;
  /** Call before walking collision with the camera in metric world coordinates. */
  updateInteriors(position: readonly [number, number, number]): void;
  /**
   * Say where a viewer on the ground is without streaming interiors round them: a driver, whose
   * car this is the position of. The buildings along the street ahead are then the detailed ones
   * (see `viewerFocus`), as a walker's are through `updateInteriors`. Call it every frame.
   */
  focusViewer(position: readonly [number, number, number]): void;
  /** The lift a viewer at this position is standing in. */
  elevatorAt(position: readonly [number, number, number]): InteriorElevatorStop | undefined;
  /** Ask a tower for a storey; true once it is built and a viewer can be moved there. */
  requestStorey(identity: string, level: number): boolean;
  /** The nearest building door within reach of a viewer, in front of them with `facing`. */
  doorAt(
    position: readonly [number, number, number],
    query?: InteriorDoorQuery,
  ): InteriorDoorState | undefined;
  /**
   * Open or shut a building door, away from a viewer at `from`. False when there is no such
   * door, it is locked, or shutting it would close it on someone standing in the doorway.
   */
  setDoor(id: string, open: boolean, from?: readonly [number, number, number]): boolean;
  dispose(): void;
}

/**
 * A tile's buildings as solids for the renderer to leave out what they hide (molen-client's
 * hidden-culling.ts). One with rooms can be seen through low down while they are shown.
 */
function renderSolids(output: WorldgenTileOutput): RenderSolids | undefined {
  const { solids, records } = output;
  if (solids === undefined) return undefined;
  const { data, starts } = solids;
  const open = new Map<number, InteriorSite>();
  for (let index = 0; index < solids.records.length; index++) {
    const at = starts[index] as number;
    const site = records[solids.records[index] as number]?.interior;
    if (site !== undefined && (data[at + 2] as number) > (data[at] as number))
      open.set(index, site);
  }
  if (open.size === 0) return { data, starts };
  return {
    data,
    starts,
    seeThrough: (index) => {
      const site = open.get(index);
      return site !== undefined && interiorPublished(site);
    },
  };
}

function now(): number {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

/** The box around where every instance of `sets` stands. */
function placementExtent(sets: readonly PlacementSet[]): THREE.Box3 {
  const extent = new THREE.Box3();
  const at = new THREE.Vector3();
  for (const { count, data } of sets)
    for (let i = 0; i < count; i++) extent.expandByPoint(at.fromArray(data, i * PLACEMENT_STRIDE));
  return extent;
}

/**
 * Mark a plant's batch for vehicles, as `createInstancedPlacementLod` marks its own: a soft plant
 * (`PreparedModel.soft`) to drive through, and a tree with the trunk it strikes
 * (`PreparedModel.trunk`).
 */
function plantPlacements<T extends THREE.Object3D>(mesh: T, prepared: PreparedModel): T {
  if (prepared.soft === true) mesh.userData.walkSoft = true;
  if (prepared.trunk !== undefined) mesh.userData.walkTrunk = prepared.trunk;
  return mesh;
}

/**
 * A 64-bit content hash (two multiply-xor lanes over the JSON text, plus its length) for keys of
 * the in-memory tile cache. That cache never leaves the session and the values come from one
 * source, so it needs neither a canonical encoding nor SHA-256, which spent up to 20 ms of main
 * thread on each dense town tile streamed in under a jet.
 */
function cacheHash(value: unknown): string {
  const text = JSON.stringify(value) ?? '';
  let a = 0xdeadbeef ^ text.length;
  let b = 0x41c6ce57 ^ text.length;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    a = Math.imul(a ^ code, 2654435761);
    b = Math.imul(b ^ code, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return `${(b >>> 0).toString(16).padStart(8, '0')}${(a >>> 0).toString(16).padStart(8, '0')}:${text.length}`;
}

/** Pixels below which a tile's street props and signs stop drawing (`vanishPixels`). */
const PROP_VANISH_PIXELS = 1.5;

/**
 * Meters across the cells a plant batch chooses leaf-card detail in while the camera is near it
 * (`detailCells`). A finest tile's quarter is 610 m across at the equator and a coarser tile is
 * one batch of kilometers, shown close while its children stream in under an aircraft: at 160 m a
 * quarter is 16 cells, and the crowns drawn with cards are those around the camera, not every one
 * in the batches it stands near.
 */
const PLANT_DETAIL_CELL_METERS = 160;

function geometryFor(context: TerrainPyramidTileLayerContext, metersPerUnit: number): TileGeometry {
  return {
    level: context.address.level,
    x: context.address.x,
    z: context.address.z,
    originX: context.origin[0],
    originZ: context.origin[1],
    size: context.tileSize,
    metersPerUnit,
    levelBelowMax: Math.max(0, context.pyramid.maxLevel - context.address.level),
  };
}

function surfaceColors(
  pack: ResolvedStylePack,
  scatterId: string | undefined,
): Record<string, string> | undefined {
  const doc = scatterId !== undefined ? pack.scatters[scatterId] : undefined;
  return doc?.surface.colors;
}

/**
 * The host's land colors for ground of `biome` (a RESOLVE biome number): the first
 * `landcoverColorsByBiome` entry naming it, else `landcover.landcoverColors`.
 */
export function hostLandcoverColors(
  options: Pick<WorldgenRendererOptions, 'landcover' | 'landcoverColorsByBiome'>,
  biome: number | undefined,
): Readonly<Record<string, string>> | undefined {
  const entry =
    biome === undefined
      ? undefined
      : options.landcoverColorsByBiome?.find((candidate) => candidate.biomes.includes(biome));
  return entry?.colors ?? options.landcover?.landcoverColors;
}

/**
 * A region's land colors with a host palette over them: the region's own (`surface.colors`, its
 * `default` as unmapped ground, `open_ground`), each label the host names repainted, except the
 * labels the region fixes (`surface.fixed`): what its ground is made of there, such as the bare
 * earth of a Japanese school ground or a stone cemetery, which a palette written for lawns would
 * paint as turf. Without a host palette, the region's colors.
 */
export function regionalLandColors(
  surface: Pick<ScatterDoc['surface'], 'default' | 'colors' | 'fixed'>,
  host: Readonly<Record<string, string>> | undefined,
): Record<string, string> {
  const own: Record<string, string> = { open_ground: surface.default, ...surface.colors };
  if (host === undefined) return withVergeGround(own);
  const colors = { ...own, ...host };
  for (const label of surface.fixed ?? []) {
    const color = own[label];
    if (color !== undefined) colors[label] = color;
  }
  return withVergeGround(colors);
}

/** Renderers for the classification and human-feature layers of a terrain package. */
export function createWorldgenSemanticRenderers(
  pack: ResolvedStylePack,
  options: WorldgenRendererOptions = {},
): WorldgenSemanticRenderers {
  const { viewingDate, structureProposal: proposalId } = options;
  if (viewingDate !== undefined && !isStructureViewingDate(viewingDate))
    throw new Error('viewingDate must be a valid ISO calendar date');
  const structureSelection =
    viewingDate === undefined && proposalId === undefined ? false : { viewingDate, proposalId };
  const decorate =
    options.materialDecorator !== undefined ? { decorate: options.materialDecorator } : {};
  const materials = options.materials ?? createVertexColorMaterialSet(decorate);
  const ownsMaterials = options.materials === undefined;
  const metersPerUnit = options.metersPerUnit ?? 1;
  const interiors =
    options.interiors && pack.interiors !== undefined
      ? new InteriorStreamer({
          ...(typeof options.interiors === 'object' ? options.interiors : {}),
          catalog: pack.interiors,
          ...(options.prepareObject !== undefined ? { prepare: options.prepareObject } : {}),
        })
      : undefined;
  let quality = options.quality ?? 'balanced';
  interface ResidentBuildings {
    /** The tile, for rebuilds (see keepTerrainSemanticTile). */
    tile: () => TerrainSemanticTile;
    /** Its buildings are generalized: no footprints for a neighbour's landmark to replace. */
    generalized: boolean;
    context: TerrainPyramidTileLayerContext;
    architecture: THREE.Group;
    quality: WorldgenQualityPreset;
    /** A neighbour's landmark footprints changed since this tile's buildings were generated. */
    stale?: boolean;
    /** The viewer position its buildings were last chosen round (see refocus). */
    focus?: readonly [number, number];
    pending?: AbortController;
    /** The landmarks standing on it, for buildingsNear. */
    placed: readonly PlacedStructure[];
    /**
     * The group its landmarks were placed in, once every one settled (see placeStructures), and
     * what placedStructures read from it: a rebuild of its buildings keeps these rather than
     * placing them again. The group is under `architecture` while it has children.
     */
    landmarks?: { group: THREE.Group; placed: PlacedStructures };
    /** Its footprints for buildingsNear, indexed on the first query (building-index.ts). */
    index?: TileBuildingIndex;
    /** Each mapped building's generated records by its base identity (`f:<id>`). */
    uses?: ReadonlyMap<string, RecordedBuilding>;
  }
  type PlacedStructures = ReturnType<typeof placedStructures>;
  interface PlacedStructure {
    entry: StructurePlacement;
    size: readonly [number, number];
    footprint?: StructureFootprint;
    /** Its model in the tile, and the model origin's resolved height (see structureFrames). */
    object?: THREE.Object3D;
    elevation?: number;
    /** World Y of its model's highest point. */
    top?: number;
  }
  interface SharedFootprints {
    footprints: readonly StructureFootprint[];
    /** The tile that placed them. */
    origin: readonly [number, number];
    tileSize: number;
  }
  const residents = new Map<THREE.Object3D, ResidentBuildings>();
  // Ground footprints of the `replaceFootprint` landmarks each resident tile placed, in world
  // X/Z. A stadium anchored near a tile edge stands on its neighbours' mapped parts too.
  const sharedFootprints = new Map<THREE.Object3D, SharedFootprints>();
  // Tiles about to be replaced by ones built from changed map data (see supersede). Their
  // footprints no longer count, and nothing is spent rebuilding them.
  const superseded = new WeakSet<THREE.Object3D>();
  const disposedHumanTiles = new WeakSet<THREE.Object3D>();
  let rebuilding = false;
  let disposed = false;
  // Where a viewer on the ground last was when the buildings round them were chosen, in world
  // X/Z, and the position and time they were last seen at (for their speed).
  let focus: readonly [number, number] | undefined;
  let focusSample: { x: number; z: number; at: number } | undefined;
  let focusVelocity: readonly [number, number] = [0, 0];
  let focusReach = FOCUS_REACH;
  // Each style's distant looks, worked out once for every coarse tile's shells.
  const distantLookSamples = new Map<string, (DistantLook | undefined)[]>();
  // Distant levels stand in for textured buildings, so they carry the textures' mean brightness:
  // box stand-ins at TEXTURED_SURFACE_MEAN (their colors are `standInTint`s), and a building
  // cell's plain levels colored 1 (its vertex colors carry each surface's own mean).
  const flatMaterials = options.lodPolicy
    ? createVertexColorMaterialSet({ surfaceMean: TEXTURED_SURFACE_MEAN, ...decorate })
    : undefined;
  const cellFlatMaterial = flatMaterials?.meanColoredMaterialFor('wall', 'palette:#ffffff');
  const models = options.models;
  const structureModels = options.structureModels ?? models;
  const structureObjects = options.structureObjects;
  const warnedModels = new Set<string>();
  // The ground paints each shrub crown exactly where the plant on it is not drawn (`nearPlants`),
  // so it takes the plants' reach whenever these renderers stand them: not without models or
  // with `nearPlants: false`, nor at Economy, which skips the crowns' scatter tier and leaves the
  // ground its own near fade.
  const crownGround = options.landcover?.materials?.landcover;
  const handCrownsToPlants = (): void => {
    if (crownGround === undefined || !isTerrainGroundMaterial(crownGround)) return;
    setTerrainGroundCrownReach(
      crownGround,
      models !== undefined && options.nearPlants !== false && quality !== 'economy'
        ? nearPlacementReach(options.nearPlants || {})
        : undefined,
    );
  };
  handCrownsToPlants();
  const stats: WorldgenRenderStats = {
    tiles: 0,
    buildings: 0,
    boxes: 0,
    props: 0,
    skippedByOwnership: 0,
    geometryBytes: 0,
    generateMs: { last: 0, mean: 0, max: 0 },
  };
  let totalMs = 0;
  const defaultScatterId = options.atlas?.default.scatter ?? pack.root.defaults.scatter;

  const base: WorldgenGenerator =
    options.generator ??
    createInThreadWorldgenGenerator(pack, {
      ...(options.atlas !== undefined ? { atlas: options.atlas } : {}),
      ...(options.regions !== undefined ? { regions: options.regions } : {}),
      ...(options.environment !== undefined ? { environment: options.environment } : {}),
      ...(options.places !== undefined ? { places: options.places } : {}),
      ...(options.yieldEveryBuildings !== undefined
        ? { yieldEveryBuildings: options.yieldEveryBuildings }
        : {}),
    });
  const ownsGenerator = options.generator === undefined;
  const places = options.places;
  if (places?.signs !== undefined && options.signMaterial === undefined)
    console.warn(
      '[molen] worldgen places set storefront names but no signMaterial draws them; ' +
        "pass one, or build the places with signNames: 'generic'",
    );
  const cache = options.cache;
  const atlasHash =
    options.atlas !== undefined ? hashJson(options.atlas as unknown as JsonValue) : undefined;
  const environmentHash =
    options.environment !== undefined
      ? hashJson(options.environment.docs as unknown as JsonValue)
      : null;
  // Hash a semantic tile's content once: its building and scatter passes and every quality or
  // footprint replacement ask again for the same (immutable) tile.
  const tileHashes = new WeakMap<TerrainSemanticTile, string>();
  // Building infill exclusions' hashes, by the array infillExclusions made.
  const exclusionHashes = new WeakMap<readonly TerrainSemanticPolygon[], string>();
  const tileHash = (tile: TerrainSemanticTile): string => {
    let hash = tileHashes.get(tile);
    if (hash === undefined) {
      // A tile from the decoder worker arrives hashed (8-20 ms here for a dense town's tile).
      hash = terrainSemanticTileContentHash(tile) ?? cacheHash(tile);
      tileHashes.set(tile, hash);
    }
    return hash;
  };
  const generator =
    cache !== undefined
      ? withWorldgenTileCache(base, cache, (request) =>
          worldgenTileCacheKey({
            packHash: pack.hash,
            ...(atlasHash !== undefined ? { atlasHash } : {}),
            quality,
            variant: cacheHash({
              budgets: request.budgets ?? {},
              tierOffset: request.tierOffset ?? 0,
              keep: request.keep ?? 1,
              interiors: request.features?.interiors ?? false,
              ...(request.features?.streetTrees === false ? { streetTrees: false } : {}),
              buildingInfill: request.buildingInfill ?? false,
              buildingInfillExclusions:
                request.buildingInfillExclusions === undefined
                  ? []
                  : (exclusionHashes.get(request.buildingInfillExclusions) ??
                    request.buildingInfillExclusions),
              renderCellsOnly: request.renderCellsOnly ?? false,
              identities: places?.businesses.hash ?? null,
              models: places?.landmarks.hash ?? null,
              ...(places?.signs !== undefined ? { signs: places.signs.hash } : {}),
              ...(places?.signage !== undefined ? { signage: places.signage.hash } : {}),
              environment: environmentHash,
              semantics: tileHash(request.tile),
              geometry: request.geom,
              ...(request.yardsAround !== undefined ? { yards: request.yardsAround } : {}),
              // Staged beside the tile, not in its content.
              ...(request.water !== undefined ? { water: request.water } : {}),
              ...(request.landmarkGround !== undefined
                ? { landmarks: request.landmarkGround }
                : {}),
              // The drawn mesh the buildings stand on (see `surfaceResolution`).
              ...(request.surfaceResolution !== undefined
                ? { surface: request.surfaceResolution }
                : {}),
            }),
            level: request.geom.level,
            x: request.geom.x,
            z: request.geom.z,
            features: {
              buildings: request.features?.buildings === true,
              scatter: request.features?.scatter === true,
            },
          }),
        )
      : base;

  // What the tiles around a finest tile that may hold container yard tell it (container-yards.ts):
  // each neighbour's own `tileQuays` and public roads, worked out once per decoded tile and moved
  // into the asking tile's frame, so the yard behind a quay across the edge is laid out on that
  // tile's lattice and ends at its fence.
  let neighbourTiles = options.neighbourTiles;
  const yardFactsOfTile = new WeakMap<
    TerrainSemanticTile,
    { quays: ContainerQuay[]; fences: ContainerFence[] }
  >();
  const AROUND: ReadonlyArray<readonly [number, number]> = [
    [-1, -1],
    [0, -1],
    [1, -1],
    [-1, 0],
    [1, 0],
    [-1, 1],
    [0, 1],
    [1, 1],
  ];
  const NEVER = new AbortController().signal;
  /** Whether a tile asks the tiles around it (`yardsAround`): a finest tile that may hold yard. */
  const asksAround = (tile: TerrainSemanticTile, geom: TileGeometry): boolean =>
    neighbourTiles !== undefined && geom.levelBelowMax === 0 && mayHoldContainerYard(tile);
  async function yardsAround(
    context: TerrainPyramidTileLayerContext,
    geom: TileGeometry,
  ): Promise<ContainerYardsAround | undefined> {
    const source = neighbourTiles;
    if (source === undefined) return undefined;
    const { level, x, z } = context.address;
    const count = terrainPyramidTileCount(level);
    // Never cancelled with the tile that asked: its neighbours read the same tiles.
    const loaded = await Promise.all(
      AROUND.map(([dx, dz]) =>
        x + dx < 0 || z + dz < 0 || x + dx >= count || z + dz >= count
          ? undefined
          : source.load({ level, x: x + dx, z: z + dz }, NEVER).catch(() => undefined),
      ),
    );
    if (context.signal.aborted) return undefined;
    // In the order of AROUND, whatever order the tiles arrived in, so the request is the same.
    const neighbours: Array<{
      geom: TileGeometry;
      quays: ContainerQuay[];
      fences: ContainerFence[];
    }> = [];
    loaded.forEach((neighbour, index) => {
      if (neighbour === undefined) return;
      const [dx, dz] = AROUND[index] as readonly [number, number];
      const address = { level, x: x + dx, z: z + dz };
      // The geometry the neighbour's own request has (geometryFor its context).
      const origin = terrainPyramidTileOrigin(context.pyramid, address);
      const at: TileGeometry = { ...geom, ...address, originX: origin[0], originZ: origin[1] };
      let facts = yardFactsOfTile.get(neighbour);
      if (facts === undefined) {
        facts = { quays: tileQuays(neighbour, at), fences: tileYardFences(neighbour, at) };
        yardFactsOfTile.set(neighbour, facts);
      }
      neighbours.push({ geom: at, ...facts });
    });
    return containerYardsAround(geom, neighbours);
  }

  async function generate(
    tile: TerrainSemanticTile,
    context: TerrainPyramidTileLayerContext,
    features: { buildings: boolean; scatter: boolean },
    preset = quality,
    buildingInfillExclusions?: TerrainSemanticPolygon[],
  ): Promise<
    | { output: WorldgenTileOutput; generateMs: number; focus?: readonly [number, number] }
    | undefined
  > {
    const geom = geometryFor(context, metersPerUnit);
    const started = now();
    const focused = features.buildings ? focusFor(context) : undefined;
    // Awaited only by a tile that asks: the rest start generating at once, as before.
    const around = asksAround(tile, geom) ? await yardsAround(context, geom) : undefined;
    const landmarks = features.scatter ? await landmarkGround(tile, context) : undefined;
    if (context.signal.aborted) return undefined;
    const surfaces = features.buildings
      ? floatingWaterSurfaces(
          tile,
          geom.size,
          (polygon, feature, at) =>
            terrainWaterStageOf(polygon) &&
            terrainWaterSurfaceHeight(
              polygon,
              context,
              EARTH_WATER_OFFSET,
              0,
              undefined,
              feature.class,
              at,
            ),
          (polygon) => terrainWaterStageOf(polygon)?.flow !== undefined,
        )
      : [];
    const input: WorldgenGenerateRequest = {
      tile,
      geom,
      ...(options.buildingInfill !== undefined ? { buildingInfill: options.buildingInfill } : {}),
      ...(buildingInfillExclusions !== undefined ? { buildingInfillExclusions } : {}),
      ground: context.heightfield,
      resolution: context.pyramid.tileResolution,
      // Stand on the ground as drawn: a lower quality tier meshes it coarser than the heightfield.
      ...(context.surfaceResolution !== undefined
        ? { surfaceResolution: context.surfaceResolution }
        : {}),
      renderCellsOnly: options.lodPolicy !== undefined,
      budgets: {
        ...worldgenTileBudgetForQuality(preset, geom.levelBelowMax, {
          compactBuildings: options.compact === true,
        }),
        ...(models?.drawsStands === true && options.stands !== false ? {} : { maxStands: 0 }),
        ...options.budgets,
      },
      features: {
        ...features,
        interiors: interiors !== undefined && features.buildings,
        ...(options.streetTrees === false ? { streetTrees: false } : {}),
      },
      tierOffset: preset === 'economy' ? 1 : 0,
      ...(options.compact === true ? { keep: COMPACT_SCATTER_KEEP } : {}),
      ...(context.priority !== undefined ? { priority: context.priority } : {}),
      ...(focused !== undefined ? { focus: focused } : {}),
      ...(around !== undefined ? { yardsAround: around } : {}),
      ...(surfaces.length > 0 ? { water: { surfaces } } : {}),
      ...(landmarks !== undefined ? { landmarkGround: landmarks } : {}),
    };
    // Buildings chosen round a viewer are theirs alone: the next step chooses again, so a cached
    // copy would never be read, only held.
    const source = focused !== undefined ? base : generator;
    // The request's own main-thread work (its cache key, ground grid and the message to a worker)
    // is admitted like the rest: run as tiles' sources resolved, several stacked into one frame.
    // For a dense town tile it was 8-16 ms in one piece, past any frame's budget, so the tile's
    // content hash and the generator's preparation (its ground grid) go first, each its own job.
    const admitted = async <T>(label: string, work: () => T): Promise<T> =>
      context.admission ? context.admission.run(work, { signal: context.signal, label }) : work();
    let output: WorldgenTileOutput | undefined;
    try {
      if (cache !== undefined && source === generator)
        await admitted('worldgen-key', () => tileHash(tile));
      if (source.prepare !== undefined)
        await admitted('worldgen-prepare', () => source.prepare?.(input));
      output = await admitted('worldgen-request', () => source.generate(input, context.signal));
    } catch (error) {
      if (context.signal.aborted) return undefined;
      throw error;
    }
    if (output === undefined || context.signal.aborted) return undefined;
    const generateMs = now() - started;
    totalMs += generateMs;
    stats.tiles++;
    stats.generateMs = {
      last: generateMs,
      mean: totalMs / stats.tiles,
      max: Math.max(stats.generateMs.max, generateMs),
    };
    options.onTileStats?.(output, generateMs);
    return { output, generateMs, ...(focused !== undefined ? { focus: focused } : {}) };
  }

  async function instancedProps(
    sets: readonly PlacementSet[],
    context: TerrainPyramidTileLayerContext,
    name: string,
    vanishPixels?: number,
  ): Promise<THREE.Object3D[]> {
    if (models === undefined) return [];
    const warn = (set: PlacementSet, error: unknown): void => {
      if (context.signal.aborted || warnedModels.has(set.modelRef)) return;
      warnedModels.add(set.modelRef);
      console.warn(`[molen] worldgen model "${set.modelRef}": ${(error as Error).message}`);
    };
    // Every set's instances are queued as its models resolve, and awaited together. Awaited one by
    // one, each set waited for a frame's turn before the next was even queued: a tile's dozen or
    // more sets (30 and more in a town) took as many turns in a row, a second of the two a tile's
    // layer takes in a quiet flight, and a minute or two when the queue ran seconds behind, while
    // the buildings its workers had finished in two seconds waited beside them for the last.
    const builds: Array<{
      set: PlacementSet;
      built: Promise<THREE.Object3D>;
      lamps?: PreparedModel['lamps'];
    }> = [];
    const extent = placementExtent(sets);
    for (const set of sets) {
      if (buildingBoxGeometry(set.modelRef) !== undefined || set.count === 0) continue;
      try {
        const coarse = context.address.level < context.pyramid.maxLevel;
        const prepared = await models.prepare(set.modelRef, coarse);
        if (context.signal.aborted) break;
        const medium =
          options.propLod !== false ? await models.prepare(set.modelRef, true) : prepared;
        const distant =
          options.propLod !== false ? await models.prepare(set.modelRef, 'distant') : prepared;
        // The far model itself for everything but conifers, and then not a level of its own.
        const horizon =
          options.propLod !== false ? await models.prepare(set.modelRef, 'horizon') : prepared;
        if (context.signal.aborted) break;
        // Instance matrices for every placement: admitted, as a tile's sources resolve together.
        const build = (): THREE.Object3D =>
          options.propLod !== false
            ? createInstancedPlacementLod(
                set,
                [prepared, medium, distant, horizon],
                {
                  // One batch per coarser tile: the terrain tile is already the culling unit. On
                  // WebGPU every InstancedMesh pays its own shader build (about 6 ms on the main
                  // thread, shared material or not), so four cells per tile times each model's
                  // three LOD levels starved terrain and building publication in fast flight.
                  // A batch picks one detail level for all its plants, though: a camera inside a
                  // finest tile drew every tree in it at near detail, leaf cards and all, which
                  // cost a rooftop view a third of its frame time on an Apple M2. Finest tiles
                  // split into quarters, so near detail stays round the camera's own quarter.
                  ...(coarse
                    ? { cellSize: Number.POSITIVE_INFINITY }
                    : {
                        cellSize: context.tileSize / 2,
                        cellGrid: { cellsPerAxis: 2, corner: [extent.min.x, extent.min.z] },
                      }),
                  // Every set about one point, in cells that line up, so that a cell's species
                  // can be drawn together from a distance (`PlacementSetGroup.mergeDistant`).
                  origin: extent.getCenter(new THREE.Vector3()).toArray(),
                  // A quarter is still hundreds of meters, and in closed forest thousands of
                  // crowns: within reach of leaf cards a batch chooses by smaller cells, and is
                  // one draw again beyond it.
                  detailCells: { size: PLANT_DETAIL_CELL_METERS / metersPerUnit },
                  stagger: 0.06,
                  // A coarser tile widens the crowns it keeps; they ease to the finer tile's
                  // size as it nears taking over, so none shrinks as the tiles change hands.
                  ...(coarse && set.finer !== undefined && context.refinement !== undefined
                    ? { handover: context.refinement }
                    : {}),
                  ...(options.lodPolicy ? { screenSpace: options.lodPolicy } : {}),
                  ...(vanishPixels !== undefined ? { vanishPixels } : {}),
                },
                `${name}:${set.setId}`,
              )
            : plantPlacements(
                createInstancedPlacements(
                  set,
                  prepared.geometry,
                  prepared.material,
                  `${name}:${set.setId}`,
                ),
                prepared,
              );
        const built = context.admission
          ? context.admission.run(build, {
              signal: context.signal,
              label: 'prop-assembly',
              bytes: set.data.byteLength,
            })
          : new Promise<THREE.Object3D>((resolve) => resolve(build()));
        // Settled below with the rest; a job cancelled before then is not an unhandled failure.
        void built.catch(() => undefined);
        builds.push({
          set,
          built,
          ...(prepared.lamps !== undefined ? { lamps: prepared.lamps } : {}),
        });
      } catch (error) {
        if (context.signal.aborted) break;
        warn(set, error);
      }
    }
    // Every job settles before this returns, so none can add to a tile already given up.
    const results = await Promise.allSettled(builds.map((entry) => entry.built));
    const objects: THREE.Object3D[] = [];
    const lights: TerrainStreetLight[] = [];
    const groundAt = (x: number, z: number): number =>
      context.heightfield.sampleHeight(context.origin[0] + x, context.origin[1] + z);
    results.forEach((result, index) => {
      const { set, lamps } = builds[index] as (typeof builds)[number];
      if (result.status === 'rejected') {
        warn(set, result.reason);
        return;
      }
      objects.push(result.value);
      stats.props += set.count;
      stats.geometryBytes += set.data.byteLength;
      // Street lamps placed as models light after dark as the surface's own (see prop-lamps).
      if (lamps !== undefined) lights.push(...placedPropLamps(set, lamps, groundAt));
    });
    if (lights.length > 0 && !context.signal.aborted)
      objects.push(lampObject(createPropLampObject(lights, context, `${name}:lamps`)));
    return objects;
  }

  /**
   * The plants on a tile's painted crowns, drawn around the view camera (`createNearPlacements`):
   * each model at its near level, and its medium level farther out. A model that fails to load is
   * left out, as `instancedProps` leaves it. None stands on ground `open` says is opened.
   */
  async function nearPlants(
    near: NearPlacements,
    context: TerrainPyramidTileLayerContext,
    name: string,
    open: GroundOpenings | undefined,
  ): Promise<THREE.Object3D | undefined> {
    if (models === undefined || options.nearPlants === false || near.count === 0) return undefined;
    const levels = new Map<string, NearPlacementModel>();
    for (const ref of near.models) {
      try {
        const prepared = await models.prepare(ref, false);
        const medium = options.propLod !== false ? await models.prepare(ref, true) : prepared;
        levels.set(ref, { near: prepared, medium });
      } catch (error) {
        if (context.signal.aborted) return undefined;
        if (!warnedModels.has(ref)) {
          warnedModels.add(ref);
          console.warn(`[molen] worldgen model "${ref}": ${(error as Error).message}`);
        }
      }
      if (context.signal.aborted) return undefined;
    }
    const build = (): THREE.Object3D =>
      createNearPlacements(
        near,
        levels,
        { ...(options.nearPlants || {}), ...(open !== undefined ? { open } : {}) },
        `${name}:near`,
      );
    const object = context.admission
      ? await context.admission.run(build, {
          signal: context.signal,
          label: 'prop-assembly',
          bytes: near.data.byteLength,
        })
      : build();
    // Held, not drawn (a few hundred of them are): bytes only, not `props`.
    stats.geometryBytes += near.data.byteLength + near.model.byteLength + near.start.byteLength;
    return object;
  }

  /**
   * A tile's closed woods, drawn from their stands (`createStand`): the same crowns at every
   * distance, as whole trees round the view camera and as shared meshes of a patch of them beyond.
   * No tree stands on ground `open` says is opened.
   */
  async function closedWoods(
    stands: readonly StandSet[],
    context: TerrainPyramidTileLayerContext,
    name: string,
    open: GroundOpenings | undefined,
  ): Promise<THREE.Object3D[]> {
    const objects: THREE.Object3D[] = [];
    if (models === undefined) return objects;
    for (const set of stands) {
      const parts = await prepareStand(models, set, (ref, error) => {
        if (context.signal.aborted || warnedModels.has(ref)) return;
        warnedModels.add(ref);
        console.warn(`[molen] worldgen model "${ref}": ${error.message}`);
      });
      if (context.signal.aborted) return objects;
      if (parts === undefined) continue;
      const bytes = set.data.byteLength + set.masks.byteLength + (set.ground?.byteLength ?? 0);
      const build = (): THREE.Object3D =>
        createStand(
          set,
          parts,
          {
            ...(options.lodPolicy !== undefined ? { policy: options.lodPolicy } : {}),
            ...(open !== undefined ? { open } : {}),
            ...(quality === 'high' ? {} : { reach: BALANCED_STAND_REACH }),
          },
          `${name}:${set.setId}`,
        );
      objects.push(
        context.admission
          ? await context.admission.run(build, {
              signal: context.signal,
              label: 'prop-assembly',
              bytes,
            })
          : build(),
      );
      stats.geometryBytes += bytes;
    }
    return objects;
  }

  /**
   * The tufts of a tile's turf cover, stood around the view camera (`createTurf`) on the ground
   * as it is drawn and in its colors: `colors` and `areas` are the palette and the palette areas
   * the tile's land cover was painted with, `seen` its ground tone evidence. None stands on ground `open` says is opened (a
   * tunnel's mouth, `tunnelGroundOpenings`).
   */
  async function turfTufts(
    cover: TurfCover,
    context: TerrainPyramidTileLayerContext,
    name: string,
    open: GroundOpenings | undefined,
    colors: Readonly<Record<string, string>> | undefined,
    areas:
      | ReadonlyArray<{
          bounds: readonly [number, number, number, number];
          colors: Readonly<Record<string, string>>;
        }>
      | undefined,
    seen: TerrainGroundTone | undefined,
  ): Promise<THREE.Object3D | undefined> {
    if (models === undefined || options.turf === false) return undefined;
    const reach: TurfOptions = {
      stagger: 0.14,
      ...(options.turf ?? (quality === 'balanced' ? BALANCED_TURF : {})),
    };
    let near: Awaited<ReturnType<ModelLibrary['prepare']>>;
    let middle: typeof near;
    let far: typeof near;
    try {
      near = await models.prepare(TURF_TUFT_MODEL, false);
      middle = await models.prepare(TURF_TUFT_MODEL, true);
      far = await models.prepare(TURF_TUFT_MODEL, 'distant');
    } catch (error) {
      if (!context.signal.aborted && !warnedModels.has(TURF_TUFT_MODEL)) {
        warnedModels.add(TURF_TUFT_MODEL);
        console.warn(`[molen] worldgen model "${TURF_TUFT_MODEL}": ${(error as Error).message}`);
      }
      return undefined;
    }
    if (context.signal.aborted) return undefined;
    // The drawn ground's vertex heights are kept once sampled: not before a camera comes within
    // reach of this tile's grass, which for most tiles of a flight is never.
    let sampler: ((x: number, z: number) => number) | undefined;
    const drawn = (x: number, z: number): number => {
      sampler ??= renderedGroundSampler(
        context.heightfield,
        context.origin,
        context.tileSize,
        context.surfaceResolution,
      );
      return sampler(x, z);
    };
    const lift = options.landcover?.landcoverOffset ?? LANDCOVER_LIFT;
    // One color a sward and palette area: the ground's own for that class, as its material
    // settles it.
    const measured = new THREE.Color();
    const rgb: [number, number, number] = [0, 0, 0];
    const tones = new Map<string, THREE.Color>();
    const tone = (label: string, area: number): THREE.Color => {
      const key = `${area}|${label}`;
      let color = tones.get(key);
      if (color === undefined) {
        const palette = areas?.[area];
        color = terrainGroundTurfColor(
          terrainLandcoverColor(
            label,
            palette !== undefined ? { ...colors, ...palette.colors } : colors,
          ),
        );
        tones.set(key, color);
      }
      return color;
    };
    const build = (): THREE.Object3D =>
      createTurf(
        cover,
        {
          near,
          middle,
          far,
          ground: (x, z) => drawn(context.origin[0] + x, context.origin[1] + z) + lift,
          top: () => context.heightfield.heightExtent().max + lift,
          ...(open !== undefined ? { open } : {}),
          ...(options.snowCover !== undefined ? { snowCover: options.snowCover } : {}),
          color: (label, x, z, out) => {
            const worldX = context.origin[0] + x,
              worldZ = context.origin[1] + z;
            const area =
              areas?.findIndex(
                ({ bounds: b }) =>
                  worldX >= b[0] && worldX < b[2] && worldZ >= b[1] && worldZ < b[3],
              ) ?? -1;
            out.copy(tone(label, area));
            // Toward the color seen there, as the ground under it is painted.
            const weight =
              seen === undefined
                ? 0
                : terrainGroundToneShare(label) *
                  sampleTerrainGroundTone(seen, x / context.tileSize, z / context.tileSize, rgb);
            return weight > 0
              ? out.lerp(
                  terrainGroundTurfColor(
                    measured.setRGB(rgb[0], rgb[1], rgb[2], THREE.LinearSRGBColorSpace),
                  ),
                  weight,
                )
              : out;
          },
          anchor: context.origin,
        },
        reach,
        `${name}:turf`,
      );
    // Three empty batches: built here and now, not queued for a frame's turn of its own, which
    // would hold the tile's plants back by that turn for nothing.
    const object = build();
    // Held, not drawn: the mask's bytes. The tufts are worked out round the camera.
    stats.geometryBytes +=
      cover.rowStart.byteLength + cover.runSward.byteLength + cover.runEnd.byteLength;
    return object;
  }

  async function assembleBuildings(
    output: WorldgenTileOutput,
    context: TerrainPyramidTileLayerContext,
    name: string,
  ): Promise<THREE.Group> {
    const group = new THREE.Group();
    group.name = `${name}:architecture`;
    if (output.buildingCells && options.lodPolicy && cellFlatMaterial) {
      const policy = options.lodPolicy;
      try {
        const assembly: Promise<void>[] = [];
        for (const cell of output.buildingCells) {
          const create = (): THREE.Object3D =>
            createBuildingCellLod(cell, materials, cellFlatMaterial, policy, `${name}:buildings`);
          if (context.admission) {
            // Queue independent cells together. Awaiting each admission separately imposes
            // one animation frame per cell even when the frame still has ample work budget.
            assembly.push(
              context.admission.run(
                () => {
                  group.add(create());
                },
                {
                  signal: context.signal,
                  label: 'building-assembly',
                  bytes:
                    cell.positions.byteLength +
                    cell.normals.byteLength +
                    cell.colors.byteLength +
                    cell.uvs.byteLength +
                    cell.indices.byteLength +
                    cell.structuralIndices.byteLength,
                },
              ),
            );
          } else group.add(create());
        }
        // Drain cancelled/failed jobs before disposing the group so no late cell can leak.
        const results = await Promise.allSettled(assembly);
        const failed = results.find((result) => result.status === 'rejected');
        if (failed?.status === 'rejected') throw failed.reason;
      } catch (error) {
        disposeWorldgenObject(group);
        throw error;
      }
    } else if (output.buildings !== undefined)
      group.add(
        options.lodPolicy && cellFlatMaterial
          ? createBuildingDetailLod(
              output.buildings,
              materials,
              cellFlatMaterial,
              options.lodPolicy,
              `${name}:buildings`,
              worldgenBuildingCellSize(
                Math.max(0, context.pyramid.maxLevel - context.address.level),
              ),
              output.buildingCells,
            )
          : buffersToObject3D(output.buildings, materials, `${name}:buildings`),
      );
    for (const set of output.placements) {
      const geometry = buildingBoxGeometry(set.modelRef);
      if (geometry === undefined) continue;
      const boxes = createInstancedPlacements(
        set,
        geometry,
        (flatMaterials ?? materials).materialFor('wall', 'palette:#ffffff'),
        `${name}:${STAND_IN_NAMES[set.modelRef] ?? 'gable-boxes'}`,
      );
      // Stand-ins scale a one-meter box to each building, so a host judging casters by the
      // shared shape's height (the terrain stream's shadowCasterHeight) dropped every one: an
      // airplane view of a downtown standing in as boxes lost all its building shadows.
      boxes.userData.shadowCaster = true;
      group.add(boxes);
    }
    const solids = renderSolids(output);
    if (solids !== undefined) group.userData[RENDER_SOLIDS] = solids;
    // Named storefront signs: one mesh for the tile, letters near and plates farther out.
    if (output.signs !== undefined && options.signMaterial !== undefined)
      group.add(
        emitting(
          createSignMeshObject(
            output.signs,
            options.signMaterial,
            options.lodPolicy,
            `${name}:signs`,
          ),
        ),
      );
    // Free-standing signs: a mesh of their own, so they keep their letters farther out; their
    // panels and structures cast shadows, as anything that size standing in the open does.
    if (output.boards !== undefined && options.signMaterial !== undefined)
      group.add(
        emitting(
          createSignMeshObject(
            output.boards,
            options.signMaterial,
            options.lodPolicy,
            `${name}:boards`,
            {
              castShadow: true,
            },
          ),
        ),
      );
    // Street props and signs vanish below 1.5 px; plants do not, as a distant forest is their sum.
    for (const object of await instancedProps(output.placements, context, name, PROP_VANISH_PIXELS))
      group.add(object);
    return group;
  }

  function structuresForTile(
    tile: TerrainSemanticTile,
    context: TerrainPyramidTileLayerContext,
  ): StructurePlacement[] | Promise<StructurePlacement[]> {
    if (options.structures === undefined) return [];
    const [west, north] = worldToWgs84(metersPerUnit, context.origin[0], context.origin[1]);
    const [east, south] = worldToWgs84(
      metersPerUnit,
      context.origin[0] + context.tileSize,
      context.origin[1] + context.tileSize,
    );
    const geometry = geometryFor(context, metersPerUnit);
    const bounds: [number, number, number, number] = [west, south, east, north];
    const candidates = options.structures.queryAsync
      ? options.structures.queryAsync(bounds, {
          viewingDate,
          proposalId,
          signal: context.signal,
          level: structureLevel(context),
        })
      : options.structures.query(bounds, structureSelection);
    const rules = options.structures.rules;
    const select = (entries: StructurePlacement[]): StructurePlacement[] => {
      const geographic = orientMappedStructures(entries, tile, geometry).filter((entry) => {
        if (structureLevel(context) < (entry.minLevel ?? 11)) return false;
        if (entry.bounds) return true;
        const [x, z] = wgs84ToWorld(metersPerUnit, entry.anchor[0], entry.anchor[1]);
        return (
          x >= context.origin[0] &&
          x < context.origin[0] + context.tileSize &&
          z >= context.origin[1] &&
          z < context.origin[1] + context.tileSize
        );
      });
      return [...geographic, ...matchMapStructures(tile, geometry, rules, geographic)];
    };
    return candidates instanceof Promise ? candidates.then(select) : select(candidates);
  }

  /**
   * The ground landmarks stand on in and round the tile at `context`, for its plants
   * (structure-ground.ts); undefined without any. A placement index that cannot be read leaves
   * the plants to the map's buildings.
   */
  async function landmarkGround(
    tile: TerrainSemanticTile,
    context: TerrainPyramidTileLayerContext,
  ): Promise<TerrainSemanticPolygon[] | undefined> {
    const index = options.structures;
    if (index === undefined) return undefined;
    const reach = LANDMARK_GROUND_REACH / metersPerUnit;
    const [x, z] = context.origin;
    const [west, north] = worldToWgs84(metersPerUnit, x - reach, z - reach);
    const [east, south] = worldToWgs84(
      metersPerUnit,
      x + context.tileSize + reach,
      z + context.tileSize + reach,
    );
    const bounds: [number, number, number, number] = [west, south, east, north];
    const level = structureLevel(context);
    try {
      const entries = index.queryAsync
        ? await index.queryAsync(bounds, {
            viewingDate,
            proposalId,
            signal: context.signal,
            level,
          })
        : index.query(bounds, structureSelection);
      const ground = structureGround(
        tile,
        context,
        entries.filter((entry) => level >= (entry.minLevel ?? 11)),
        metersPerUnit,
      );
      return ground.length > 0 ? ground : undefined;
    } catch {
      return undefined;
    }
  }

  /**
   * Whether `tile` maps a footbridge within FOOTBRIDGE_REACH of a landmark that replaces its
   * mapped building, which the landmark may stand in for (withoutLandmarkFootbridges).
   */
  function footbridgesNearLandmarks(
    tile: TerrainSemanticTile,
    context: TerrainPyramidTileLayerContext,
    structures: readonly StructurePlacement[],
  ): boolean {
    const anchors = structures
      .filter((entry) => entry.replaceFootprint && !entry.buildingCutout)
      .map((entry) => {
        const [x, z] = wgs84ToWorld(metersPerUnit, entry.anchor[0], entry.anchor[1]);
        return [
          (x - context.origin[0]) / context.tileSize,
          (z - context.origin[1]) / context.tileSize,
        ] as const;
      });
    if (anchors.length === 0) return false;
    const reach = FOOTBRIDGE_REACH / metersPerUnit / context.tileSize;
    return tile.transportation.some(
      (feature) =>
        feature.bridge === true &&
        transportKind(feature) === 'path' &&
        feature.lines.some((line) =>
          line.some(([u, v]) => anchors.some(([au, av]) => Math.hypot(u - au, v - av) <= reach)),
        ),
    );
  }

  /**
   * The structures `group` holds a loaded model for, with each model's world X/Z extent, its
   * highest point and, for a `replaceFootprint` model, its ground footprint.
   */
  function placedStructures(
    group: THREE.Object3D,
    context: TerrainPyramidTileLayerContext,
    structures: readonly StructurePlacement[],
  ) {
    return structures.flatMap((entry) => {
      const object = group.getObjectByName(`structure:${entry.id}`);
      if (object === undefined) return [];
      // About the model's origin, turned and scaled as it stands; else measured where it stands.
      const own = object.userData.structureBounds as THREE.Box3 | undefined;
      const bounds = own ?? new THREE.Box3().setFromObject(object);
      const extent = bounds.getSize(new THREE.Vector3());
      const footprint =
        entry.replaceFootprint && !entry.buildingCutout
          ? structureFootprint(object, group, context.origin)
          : undefined;
      const cutoutMask = structureBuildingCutoutMask(entry, metersPerUnit);
      const elevation = object.userData.structureElevation as number | undefined;
      const top = own === undefined ? bounds.max.y : (elevation ?? 0) + own.max.y;
      return [
        {
          entry,
          size: [extent.x, extent.z] as const,
          ...(Number.isFinite(top) ? { top } : {}),
          ...(footprint !== undefined ? { footprint } : {}),
          ...(cutoutMask !== undefined ? { cutoutMask } : {}),
          object,
          ...(elevation !== undefined ? { elevation } : {}),
        },
      ];
    });
  }

  /**
   * Drop the building footprints that loaded landmarks stand in for: those containing a
   * `replaceFootprint` anchor. Generalized sources merge neighboring footprints at low zoom, so
   * there a footprint goes only when it is about the landmark's own size (`size`, its placed
   * world-space X/Z extent); a larger one is a merged block of other buildings and stays. A
   * ring footprint (a stadium bowl, a cloister) holds the anchor in its hole; it goes under the
   * same size test, so a large courtyard block around a smaller landmark stays. A landmark's
   * own off-centre parts (an observation level, its legs, a grandstand, a parked roof, the
   * shafts of a tower mapped as parts with no outline) contain no anchor, so a polygon at least
   * half covered by the model's own footprint (`footprint`) goes too, at any zoom: it is at
   * most twice the model's ground area, so never a merged block. In exact data so does one
   * covered by a landmark a neighbouring tile placed (`nearby`). Whatever lies at least half
   * inside a replaced polygon goes with it: a mapped building's parts (a shaft, a spire) stay
   * the landmark's even where the model, anchored off them, covers less than half.
   * The extent fallback applies only in exact data when no geometry footprint is available;
   * empty corners of a rotated or concave landmark's bounding box can contain unrelated
   * buildings.
   */
  function withoutReplacedFootprints(
    tile: TerrainSemanticTile,
    context: TerrainPyramidTileLayerContext,
    placed: ReadonlyArray<{
      entry: StructurePlacement;
      size: readonly [number, number];
      footprint?: StructureFootprint;
      cutoutMask?: BuildingCutoutMask;
    }>,
    nearby: readonly StructureFootprint[] = [],
  ): TerrainSemanticTile {
    const anchors = placed
      .filter(({ entry }) => entry.replaceFootprint && !entry.buildingCutout)
      .map(({ entry, size, footprint }) => {
        const [x, z] = wgs84ToWorld(metersPerUnit, entry.anchor[0], entry.anchor[1]);
        const point: [number, number] = [
          (x - context.origin[0]) / context.tileSize,
          (z - context.origin[1]) / context.tileSize,
        ];
        return { point, size, footprint };
      });
    const remote = tile.buildingsGeneralized ? [] : nearby;
    const cutouts = placed.flatMap((item) =>
      item.cutoutMask && item.entry.buildingCutout?.minimumCoverage === undefined
        ? [item.cutoutMask]
        : [],
    );
    const wholeBuildings = placed.flatMap((item): WholeBuildingCutout[] => {
      const minimumCoverage = item.entry.buildingCutout?.minimumCoverage;
      const ground = structureGroundMask(item.entry, metersPerUnit);
      return [
        ...(minimumCoverage !== undefined && item.cutoutMask
          ? [{ ...item.cutoutMask, minimumCoverage }]
          : []),
        ...(ground !== undefined ? [ground] : []),
      ];
    });
    const neighbors = placed.flatMap((item) =>
      structureNeighborBuildings(item.entry, metersPerUnit),
    );
    if (
      anchors.length === 0 &&
      remote.length === 0 &&
      cutouts.length === 0 &&
      !wholeBuildings.length &&
      neighbors.length === 0
    )
      return tile;
    const replaces = (polygon: TerrainSemanticPolygon): boolean =>
      remote.some((footprint) => footprintCovers(footprint, polygon, context)) ||
      anchors.some(({ point, size, footprint }) => {
        // Generalized parts keep their own outlines, and the anchor may fall in only one: the
        // Columbia Center's two 280 m shafts stood through its model from the air.
        if (footprint !== undefined && footprintCovers(footprint, polygon, context)) return true;
        if (!tile.buildingsGeneralized) {
          const [minU, minV, maxU, maxV] = polygonBounds(polygon);
          const halfU = (size[0] / 2 + FOOTPRINT_SLACK / 4) / context.tileSize;
          const halfV = (size[1] / 2 + FOOTPRINT_SLACK / 4) / context.tileSize;
          if (
            footprint === undefined &&
            minU >= point[0] - halfU &&
            maxU <= point[0] + halfU &&
            minV >= point[1] - halfV &&
            maxV <= point[1] + halfV
          )
            return true;
        }
        const inCourtyard =
          !pointInPolygon(point, polygon) &&
          polygon.holes !== undefined &&
          pointInPolygon(point, { outer: polygon.outer });
        if (!inCourtyard && !pointInPolygon(point, polygon)) return false;
        if (!tile.buildingsGeneralized && !inCourtyard) return true;
        const [minU, minV, maxU, maxV] = polygonBounds(polygon);
        return (
          (maxU - minU) * context.tileSize <= size[0] * FOOTPRINT_SIZE_RATIO + FOOTPRINT_SLACK &&
          (maxV - minV) * context.tileSize <= size[1] * FOOTPRINT_SIZE_RATIO + FOOTPRINT_SLACK
        );
      });
    const replaced = new Set<number>();
    tile.buildings.forEach((feature, i) => {
      // What a host placed is never a landmark's own footprint: it stays beside or under one.
      if (!isMapOverrideFeature(feature) && feature.polygons.some(replaces)) replaced.add(i);
    });
    // A replaced building takes what is mapped inside it: a tower's shaft and spire are separate
    // parts within its outline, often off the anchor and mostly beside the model's footprint.
    const outlines = [...replaced].flatMap((i) => tile.buildings[i]?.polygons ?? []);
    if (outlines.length)
      tile.buildings.forEach((feature, i) => {
        if (
          !replaced.has(i) &&
          !isMapOverrideFeature(feature) &&
          feature.polygons.some((polygon) =>
            outlines.some((outline) => polygonWithin(polygon, outline)),
          )
        )
          replaced.add(i);
      });
    const removed = [...replaced].sort((a, b) => a - b);
    const buildings = replaced.size
      ? tile.buildings.filter((_, i) => !replaced.has(i))
      : tile.buildings;
    const filtered = buildings.length === tile.buildings.length ? tile : { ...tile, buildings };
    const mapped = withNeighborBuildings(
      withoutBuildingCutouts(filtered, context, cutouts, wholeBuildings),
      context,
      neighbors,
    );
    // Kept footprints stay the tile's own: the worldgen worker gets its packet and this edit.
    deriveTerrainSemanticTilePacket(tile, mapped);
    // Hashed from what made it, for the tile cache's key: the derived tile's whole content took
    // 10 ms of main thread each time a landmark replaced footprints in a dense town.
    if (cache !== undefined && mapped !== tile && !tileHashes.has(mapped))
      tileHashes.set(
        mapped,
        cacheHash({
          from: tileHash(tile),
          removed,
          cutouts,
          wholeBuildings,
          ...(neighbors.length > 0 ? { neighbors } : {}),
          origin: context.origin,
          tileSize: context.tileSize,
        }),
      );
    return mapped;
  }

  // Landmark replacement removes source polygons from the building batch, not from evidence
  // of occupied land. Also reserve loaded model extents where the map has no outline at all.
  function infillExclusions(
    tile: TerrainSemanticTile,
    context: TerrainPyramidTileLayerContext,
    placed: ReturnType<typeof placedStructures>,
    nearby: readonly StructureFootprint[],
  ): TerrainSemanticPolygon[] {
    if (!options.buildingInfill) return [];
    const rectangles = nearby.map((f) => [
      f.minX,
      f.minZ,
      f.minX + f.size * f.cell,
      f.minZ + f.size * f.cell,
    ]);
    for (const { entry, size, footprint } of placed) {
      if (footprint) {
        rectangles.push([
          footprint.minX,
          footprint.minZ,
          footprint.minX + footprint.size * footprint.cell,
          footprint.minZ + footprint.size * footprint.cell,
        ]);
        continue;
      }
      const [x, z] = wgs84ToWorld(metersPerUnit, ...entry.anchor);
      rectangles.push([x - size[0] / 2, z - size[1] / 2, x + size[0] / 2, z + size[1] / 2]);
    }
    const exclusions = [
      ...tile.buildings.flatMap((f) => f.polygons),
      ...rectangles.map(
        ([x0, z0, x1, z1]): TerrainSemanticPolygon => ({
          outer: [
            [x0, z0],
            [x1, z0],
            [x1, z1],
            [x0, z1],
          ].map(([x, z]) => [
            ((x as number) - context.origin[0]) / context.tileSize,
            ((z as number) - context.origin[1]) / context.tileSize,
          ]),
        }),
      ),
    ];
    // Keyed by what they are made of: serialized whole, every footprint of a dense tile made its
    // cache key 1 MB of JSON and 5-15 ms of main thread.
    if (cache !== undefined)
      exclusionHashes.set(
        exclusions,
        cacheHash({
          from: tileHash(tile),
          rectangles,
          origin: context.origin,
          tileSize: context.tileSize,
        }),
      );
    return exclusions;
  }

  // Landmarks a scene stands in for (`setStructureHidden`), and every object placed for each, held
  // weakly: a tile that goes takes its copies with it.
  const hiddenStructures = new Set<string>();
  // Sign objects that light their surroundings at night (`visitNightEmitters`), with whether
  // each has been seen in a scene and when it was made. A tile is built before it joins the
  // scene: its signs leave the set once they have been in it and are gone, or if they never join
  // within EMITTER_JOIN_MS (a tile built and dropped).
  //
  // Held weakly. The set is gone through only by the night's visitors and, by day, as tiles
  // arrive (`track`): held by the objects themselves, every tile a daylight flight let go stayed
  // in memory whole, reached through its signs' and lamps' parents, about 20 MiB a second over
  // Seattle with nothing in the stream's budget to show for it.
  const emitters = new Set<TrackedObject>();
  const EMITTER_JOIN_MS = 60_000;
  function emitting(object: THREE.Object3D): THREE.Object3D {
    if (object.userData.nightEmitters !== undefined) track(emitters, object);
    return object;
  }
  // Placed lamps (`visitStreetLights`), tracked as the signs are, each made with the night factor
  // and glow material the others have.
  const lampObjects = new Set<TrackedObject>();
  let lampNight = 0;
  let lampGlow: THREE.Material | undefined;
  function lampObject(object: THREE.Object3D): THREE.Object3D {
    track(lampObjects, object);
    setPropLampGlow(object, lampGlow);
    updateTerrainStreetLights(object, lampNight);
    return object;
  }
  /** Sizes at which each set is next gone through as it grows (see `track`). */
  const sweepAt = new Map<Set<TrackedObject>, number>();
  /**
   * Track `object` in `members`, and go through the set whenever it has doubled since it last
   * was, so the records of tiles long gone do not pile up through a day nobody visits it in.
   */
  function track(members: Set<TrackedObject>, object: THREE.Object3D): void {
    members.add({ ref: new WeakRef(object), seen: false, made: performance.now() });
    if (members.size < (sweepAt.get(members) ?? TRACKED_SWEEP)) return;
    visitShown(members, () => {});
    sweepAt.set(members, Math.max(TRACKED_SWEEP, members.size * 2));
  }
  /** Each tracked object still in memory, on show or not. */
  function* tracked(members: Set<TrackedObject>): IterableIterator<THREE.Object3D> {
    for (const member of members) {
      const object = member.ref.deref();
      if (object === undefined) members.delete(member);
      else yield object;
    }
  }
  /**
   * Visit each tracked object shown now (it and every ancestor visible, up to a scene), dropping
   * those that have left the scene or never joined it within EMITTER_JOIN_MS.
   */
  function visitShown(members: Set<TrackedObject>, visit: (object: THREE.Object3D) => void): void {
    const now = performance.now();
    for (const state of members) {
      const object = state.ref.deref();
      if (object === undefined) {
        members.delete(state);
        continue;
      }
      let shown = object.visible;
      let top: THREE.Object3D = object;
      while (top.parent !== null) {
        top = top.parent;
        shown &&= top.visible;
      }
      if (!(top as THREE.Scene).isScene) {
        if (state.seen || now - state.made > EMITTER_JOIN_MS) members.delete(state);
        continue;
      }
      state.seen = true;
      if (shown) visit(object);
    }
  }
  const placedObjects = new Map<string, Set<WeakRef<THREE.Object3D>>>();
  function registerPlaced(id: string, object: THREE.Object3D): void {
    let refs = placedObjects.get(id);
    if (refs === undefined) {
      refs = new Set();
      placedObjects.set(id, refs);
    }
    for (const ref of refs) if (ref.deref() === undefined) refs.delete(ref);
    refs.add(new WeakRef(object));
    if (hiddenStructures.has(id)) object.visible = false;
  }

  /**
   * Place `structures` in `group`, each clipped to the tile when it is bounded. Resolves true when
   * every one settled (placed, or bounded with nothing of it in this tile); false when one is
   * missing because its ground or model failed, or the work was cancelled.
   */
  async function placeStructures(
    group: THREE.Group,
    context: TerrainPyramidTileLayerContext,
    structures: readonly StructurePlacement[],
  ): Promise<boolean> {
    if (structureModels === undefined && structureObjects === undefined) return true;
    let complete = true;
    for (const entry of structures) {
      if (context.signal.aborted || disposed) return false;
      let held = false;
      try {
        const elevation = await resolveStructureElevation(
          entry,
          context,
          metersPerUnit,
          options.sampleStructureTerrain,
        );
        if (elevation === undefined || context.signal.aborted || disposed) {
          complete = false;
          continue;
        }
        const [x, z] = wgs84ToWorld(metersPerUnit, entry.anchor[0], entry.anchor[1]);
        const position: [number, number, number] = [x, elevation, z];
        const prepare = (instance: THREE.Object3D): THREE.Object3D => {
          const mesh = new THREE.Group();
          mesh.add(instance);
          mesh.name = `structure:${entry.id}`;
          mesh.position.set(x - context.origin[0], elevation, z - context.origin[1]);
          mesh.rotation.y = entry.heading ?? 0;
          if (entry.scale !== undefined) mesh.scale.set(...entry.scale);
          // A clipped sunken floor cannot seal the temporary vertical edge where a neighboring
          // tile has not loaded yet. Keep ground-opening models and their openings whole.
          const clipToTile = entry.bounds !== undefined && entry.groundCutout === undefined;
          const placed = clipToTile ? clipStructureObject(mesh, context.tileSize) : mesh;
          if (entry.groundCutout) {
            const nativeOutlines = entry.groundCutout.outlines ?? [
              entry.groundCutout.outline,
              ...(entry.groundCutout.additionalOutlines ?? []),
            ];
            mesh.updateMatrix();
            const outlines = clipToTile
              ? clipStructureGroundOutlines(nativeOutlines, mesh.matrix, context.tileSize)
              : nativeOutlines;
            setTerrainGroundCutouts(placed, outlines, undefined, {
              preservePaving: entry.groundCutout.preservePaving,
              minHeight: entry.groundCutout.minHeight,
              pavingOutlines: entry.groundCutout.pavingOutlines,
            });
          }
          if (entry.waterCutout) {
            mesh.updateMatrix();
            const outlines = clipToTile
              ? clipStructureGroundOutlines(
                  entry.waterCutout.outlines,
                  mesh.matrix,
                  context.tileSize,
                )
              : entry.waterCutout.outlines;
            for (const [i, outline] of outlines.entries()) {
              // Separate owners let one structure replace both ground and water independently.
              const owner = new THREE.Group();
              owner.name = `structure-water-cutout:${i}`;
              placed.add(owner);
              setTerrainWaterCutout(owner, outline);
            }
          }
          placed.traverse((part) => {
            part.castShadow = true;
            part.receiveShadow = true;
            // A model's still water (a pool, a pond): the walker's water sampler finds it by this
            // tag and swims or wades there, as in the terrain's own water. Tagged here, for every
            // level of detail a streamed landmark swaps in: tagged once at placement, the closeup
            // that replaced the skyline as a walker came near was never water to them.
            if ((part as THREE.Mesh).isMesh && part.userData.modelWater === true)
              tagTerrainObject('water', part);
          });
          return placed;
        };
        let object: THREE.Object3D;
        if (structureObjects) {
          const prepared = await structureObjects.acquire(entry.asset, {
            position,
            signal: context.signal,
            ...(entry.night !== undefined ? { night: entry.night } : {}),
          });
          held = true;
          object = structureObjects.instantiate(prepared, {
            prepare,
            position,
            scale: Math.max(...(entry.scale ?? [1, 1, 1])),
          });
          const placement = new THREE.Matrix4().compose(
            new THREE.Vector3(),
            new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), entry.heading ?? 0),
            new THREE.Vector3(...(entry.scale ?? [1, 1, 1])),
          );
          object.userData.structureBounds = prepared.bounds.clone().applyMatrix4(placement);
        } else if (structureModels) {
          const prepared = await structureModels.acquire(entry.asset);
          held = true;
          object = prepare(new THREE.Mesh(prepared.geometry, prepared.material));
        } else continue;
        if (context.signal.aborted || disposed) {
          disposeTerrainSemanticObject(object);
          disposeWorldgenObject(object);
          (structureObjects ?? structureModels)?.release(entry.asset);
          return false;
        }
        let hasGeometry = false;
        object.traverse((part) => {
          hasGeometry ||= (part as THREE.Mesh).isMesh === true;
        });
        if (entry.bounds && !hasGeometry) {
          disposeTerrainSemanticObject(object);
          disposeWorldgenObject(object);
          (structureObjects ?? structureModels)?.release(entry.asset);
          held = false;
          continue;
        }
        object.name = `structure:${entry.id}`;
        object.userData.structureElevation = elevation;
        registerPlaced(entry.id, object);
        object.traverse((part) => {
          part.castShadow = true;
          part.receiveShadow = true;
        });
        group.add(object);
        // Beams and glows belong to the placement, once: in the tile that holds its anchor.
        const local: [number, number] = [x - context.origin[0], z - context.origin[1]];
        if (
          entry.night !== undefined &&
          (entry.bounds === undefined ||
            entry.groundCutout !== undefined ||
            (local[0] >= 0 &&
              local[0] < context.tileSize &&
              local[1] >= 0 &&
              local[1] < context.tileSize))
        ) {
          const extras = createModelNightExtras(entry.night, {
            ...(materials.nightWindows !== undefined
              ? { windows: materials.nightWindows.material }
              : {}),
            ...(options.nightGlowMaterial !== undefined ? { glow: options.nightGlowMaterial } : {}),
          });
          if (extras !== undefined) {
            extras.name = `structure-night:${entry.id}`;
            extras.position.set(local[0], elevation, local[1]);
            extras.rotation.y = entry.heading ?? 0;
            if (entry.scale !== undefined) extras.scale.set(...entry.scale);
            registerPlaced(entry.id, extras);
            group.add(extras);
          }
        }
        let refs = group.userData.structureModelRefs as string[] | undefined;
        if (refs === undefined) {
          refs = [];
          group.userData.structureModelRefs = refs;
        }
        refs.push(entry.asset);
        held = false;
      } catch (error) {
        complete = false;
        if (held) (structureObjects ?? structureModels)?.release(entry.asset);
        if (!warnedModels.has(entry.asset)) {
          warnedModels.add(entry.asset);
          console.warn(`[molen] structure "${entry.id}": ${(error as Error).message}`);
        }
      }
    }
    return complete && !context.signal.aborted && !disposed;
  }

  function releaseStructureModels(root: THREE.Object3D): void {
    root.traverse((object) => {
      const refs = object.userData.structureModelRefs as string[] | undefined;
      if (refs === undefined) return;
      for (const ref of refs) (structureObjects ?? structureModels)?.release(ref);
      delete object.userData.structureModelRefs;
    });
  }

  /** The footprints other resident tiles' landmarks extend into the tile at `context`. */
  function nearbyFootprints(
    root: THREE.Object3D,
    context: TerrainPyramidTileLayerContext,
  ): StructureFootprint[] {
    return [...sharedFootprints].flatMap(([owner, { footprints }]) =>
      owner === root || superseded.has(owner)
        ? []
        : footprints.filter((footprint) => footprintOverlapsTile(footprint, context)),
    );
  }

  /** Regenerate the resident buildings `footprints` reach, other than `owner`'s own. */
  function restaleNeighbours(owner: THREE.Object3D, shared: SharedFootprints): void {
    if (disposed) return;
    const replaced = superseded.has(owner);
    let marked = false;
    for (const [root, resident] of residents) {
      if (root === owner || resident.generalized || superseded.has(root)) continue;
      // The tile that took a superseded one's place was generated without its footprints.
      if (
        replaced &&
        resident.context.tileSize === shared.tileSize &&
        resident.context.origin[0] === shared.origin[0] &&
        resident.context.origin[1] === shared.origin[1]
      )
        continue;
      if (
        !shared.footprints.some((footprint) => footprintOverlapsTile(footprint, resident.context))
      )
        continue;
      resident.stale = true;
      marked = true;
    }
    if (marked) void rebuildResidents();
  }

  /**
   * Publish the footprints `root`'s landmarks cover. Extended (`bounds`) models are clipped and
   * placed in every tile they reach, so only anchored models are shared.
   */
  function shareFootprints(
    root: THREE.Object3D,
    context: TerrainPyramidTileLayerContext,
    placed: ReadonlyArray<{ entry: StructurePlacement; footprint?: StructureFootprint }>,
  ): void {
    const footprints = placed.flatMap(({ entry, footprint }) =>
      footprint !== undefined && !entry.bounds ? [footprint] : [],
    );
    const known = sharedFootprints.has(root);
    if (footprints.length === 0) {
      if (known) unshareFootprints(root);
      return;
    }
    const shared = { footprints, origin: context.origin, tileSize: context.tileSize };
    sharedFootprints.set(root, shared);
    // A quality rebuild of the same tile re-places the same landmarks; neighbours already know.
    if (!known) restaleNeighbours(root, shared);
  }

  function unshareFootprints(root: THREE.Object3D): void {
    const shared = sharedFootprints.get(root);
    if (shared === undefined) return;
    sharedFootprints.delete(root);
    restaleNeighbours(root, shared);
  }

  function disposeHumanTile(root: THREE.Object3D): void {
    if (disposedHumanTiles.has(root)) return;
    disposedHumanTiles.add(root);
    const resident = residents.get(root);
    if (resident) {
      resident.pending?.abort();
      interiors?.unregister(resident.architecture);
      residents.delete(root);
    }
    // Neighbours get their mapped buildings back once the landmark standing on them is gone.
    unshareFootprints(root);
    root.removeFromParent();
    releaseStructureModels(root);
    disposeTerrainSemanticObject(root);
    disposeWorldgenObject(root);
  }

  /**
   * A tile's generated buildings by base identity: their pieces' identities (for their rooms), the
   * use argued for any of them, the land they stand on and how high they reach. A piece with
   * neither a use nor rooms adds no identity.
   */
  function recordUses(
    output: WorldgenTileOutput,
  ): ReadonlyMap<string, RecordedBuilding> | undefined {
    let uses: Map<string, RecordedBuilding> | undefined;
    for (const record of output.records) {
      const use = buildingUseOf(record.interiorLabels);
      const roomsOrUse = use !== undefined || record.interior !== undefined;
      if (!record.identity.startsWith('f:')) continue;
      const base = record.identity.split('|')[0] as string;
      uses ??= new Map();
      const top = record.base + record.height;
      const entry = uses.get(base) ?? { top };
      entry.top = Math.max(entry.top, top);
      if (roomsOrUse) {
        entry.identities ??= [];
        entry.identities.push(record.identity);
      }
      if (use !== undefined && entry.use === undefined) entry.use = use;
      if (record.context !== undefined && entry.land === undefined) entry.land = record.context;
      uses.set(base, entry);
    }
    return uses;
  }

  function registerInteriors(
    root: THREE.Object3D,
    output: WorldgenTileOutput,
    context: TerrainPyramidTileLayerContext,
  ): void {
    interiors?.register(
      root,
      output.records.flatMap((r) => (r.interior ? [r.interior] : [])),
      [context.origin[0], context.origin[1]],
    );
  }

  /** The viewer position `context`'s buildings should be chosen round, if they stand near it. */
  function focusFor(
    context: TerrainPyramidTileLayerContext,
  ): readonly [number, number] | undefined {
    if (focus === undefined) return undefined;
    if (context.address.level < context.pyramid.maxLevel) return undefined;
    const reach = focusReach / metersPerUnit;
    const [x, z] = context.origin;
    return focus[0] < x - reach ||
      focus[0] > x + context.tileSize + reach ||
      focus[1] < z - reach ||
      focus[1] > z + context.tileSize + reach
      ? undefined
      : focus;
  }

  /**
   * A tile's detail budget goes to its largest buildings, which from the air is right: a dense
   * suburb's tile holds a thousand buildings and can detail, and so open the doors of, about
   * seventy-five of them. For someone on the ground the ones that matter are the nearest, and
   * being houses they are cheaper: the same budget details about twice as many. Once a viewer is
   * down among the buildings and moving at a walk, the tiles they stand in or beside are
   * regenerated with their buildings queued nearest first, and again each `FOCUS_STEP` they move.
   * The tile shown stays until its replacement is ready (see rebuildResidents).
   *
   * A driver gets the same, further apart: a street driven at 50 km/h was lined with budget
   * facades and stand-ins however long the drive, since nothing was chosen above a walk. Their
   * buildings are chosen round a point `FOCUS_LEAD_SECONDS` ahead along their travel, and again
   * after `FOCUS_STEP_SECONDS` of it, up to `FOCUS_MAX_SPEED`.
   */
  function refocus(position: readonly [number, number, number]): void {
    if (options.viewerFocus === false || disposed) return;
    if (!position.every(Number.isFinite)) return;
    const at = now();
    const last = focusSample;
    focusSample = { x: position[0], z: position[2], at };
    if (last === undefined || !(at > last.at)) return;
    const seconds = (at - last.at) / 1000;
    // World units a second; a frame's worth is noisy, so the speed is eased over about a second.
    const vx = (position[0] - last.x) / seconds;
    const vz = (position[2] - last.z) / seconds;
    const blend = Math.min(1, seconds);
    focusVelocity = [
      focusVelocity[0] + (vx - focusVelocity[0]) * blend,
      focusVelocity[1] + (vz - focusVelocity[1]) * blend,
    ];
    // A jump (a teleport, a re-anchor) is not travel: start again from here.
    if (Math.hypot(vx, vz) * metersPerUnit > 4 * FOCUS_MAX_SPEED) {
      focusVelocity = [0, 0];
      return;
    }
    const speed = Math.hypot(focusVelocity[0], focusVelocity[1]) * metersPerUnit;
    if (speed > FOCUS_MAX_SPEED) return;
    const driving = speed > FOCUS_WALK_SPEED;
    const lead = driving ? Math.min(FOCUS_LEAD_MAX, speed * FOCUS_LEAD_SECONDS) / speed : 0;
    const aim: readonly [number, number] = [
      position[0] + focusVelocity[0] * lead,
      position[2] + focusVelocity[1] * lead,
    ];
    const step = driving ? Math.max(FOCUS_STEP, speed * FOCUS_STEP_SECONDS) : FOCUS_STEP;
    if (
      focus !== undefined &&
      Math.hypot(aim[0] - focus[0], aim[1] - focus[1]) * metersPerUnit < step
    )
      return;
    // Not from the air, and not from inside: the swap republishes the room a viewer stands in.
    // On the ground is enough: a tile whose budget went to its largest buildings has opened none
    // of the walker's houses, so there is no interior round them to be among.
    if (!(interiors?.among(position) === true || nearGround(position))) return;
    if (interiors?.occupied(position) === true) return;
    focus = aim;
    focusReach = driving ? FOCUS_DRIVE_REACH : FOCUS_REACH;
    let marked = false;
    for (const [root, resident] of residents) {
      if (resident.generalized || superseded.has(root)) continue;
      const wanted = focusFor(resident.context);
      // A tile the viewer has left keeps the buildings it last chose: nothing there needs redoing.
      if (wanted === undefined || wanted === resident.focus) continue;
      resident.stale = true;
      marked = true;
    }
    if (marked) void rebuildResidents();
  }

  /**
   * Whether `position` is within `FOCUS_GROUND_REACH` of the ground, read from the finest
   * building tile under it. A camera above the roofs, or a tile not refined yet, is not.
   */
  function nearGround(position: readonly [number, number, number]): boolean {
    for (const [root, resident] of residents) {
      if (resident.generalized || superseded.has(root)) continue;
      const { context } = resident;
      if (context.address.level < context.pyramid.maxLevel) continue;
      const [x, z] = context.origin;
      if (
        position[0] < x ||
        position[0] > x + context.tileSize ||
        position[2] < z ||
        position[2] > z + context.tileSize
      )
        continue;
      const ground = context.heightfield.sampleHeight(position[0], position[2]);
      return Number.isFinite(ground) && position[1] - ground <= FOCUS_GROUND_REACH;
    }
    return false;
  }

  // One replacement at a time bounds extra memory and worker pressure. Quality changes and
  // tile eviction cancel pending work; the displayed architecture survives until the swap.
  async function rebuildResidents(): Promise<void> {
    if (rebuilding) return;
    rebuilding = true;
    try {
      for (;;) {
        const entry = [...residents].find(
          ([root, resident]) =>
            !superseded.has(root) && (resident.quality !== quality || resident.stale),
        );
        if (!entry) break;
        const [root, resident] = entry;
        // Cleared first: a neighbour change during this rebuild queues another one.
        resident.stale = false;
        const preset = quality;
        const controller = new AbortController();
        resident.pending = controller;
        const context = { ...resident.context, signal: controller.signal };
        let replacement: THREE.Group | undefined;
        try {
          const tile = resident.tile();
          replacement = new THREE.Group();
          replacement.name = `${root.name}:architecture`;
          // A tile's landmarks depend on neither the preset nor where the viewer is: once all of
          // them placed, a rebuild keeps them, handed to the replacement as it publishes. Placed
          // again, each was fetched, clipped to the tile and cut into its ground anew on the main
          // thread (0.2-0.5 s for a tile on the Las Vegas Strip), at every refocus of a driver.
          const kept = resident.landmarks;
          let landmarks: ResidentBuildings['landmarks'];
          let placed: PlacedStructures;
          if (kept !== undefined) placed = kept.placed;
          else {
            const requested = structuresForTile(tile, context);
            const structures = requested instanceof Promise ? await requested : requested;
            const placing = new THREE.Group();
            replacement.add(placing);
            const complete =
              structures.length === 0 || (await placeStructures(placing, context, structures));
            placed = placedStructures(placing, context, structures);
            if (complete) landmarks = { group: placing, placed };
          }
          const mappedTile = withoutReplacedFootprints(
            tile,
            context,
            placed,
            nearbyFootprints(root, context),
          );
          const generated = await generate(
            mappedTile,
            context,
            { buildings: true, scatter: false },
            preset,
            infillExclusions(tile, context, placed, nearbyFootprints(root, context)),
          );
          if (!generated) {
            if (!controller.signal.aborted) resident.quality = preset;
            continue;
          }
          if (controller.signal.aborted) continue;
          replacement.add(await assembleBuildings(generated.output, context, root.name));
          if (controller.signal.aborted || !residents.has(root) || preset !== quality) continue;
          await options.prepareObject?.(replacement, controller.signal, root);
          const publish = (): void => {
            if (
              controller.signal.aborted ||
              !residents.has(root) ||
              preset !== quality ||
              !replacement
            )
              return;
            // The landmarks shown move across before the buildings they stood among go.
            if (kept !== undefined && kept.group.children.length > 0) replacement.add(kept.group);
            interiors?.unregister(resident.architecture);
            releaseStructureModels(resident.architecture);
            disposeTerrainSemanticObject(resident.architecture);
            disposeWorldgenObject(resident.architecture);
            resident.architecture.removeFromParent();
            // Buildings are static: like the tile's first publication, stop per-frame transform
            // recomposition, which would dirty every building's world matrix each frame.
            replacement.traverse((object) => {
              if (!object.matrixAutoUpdate) return;
              object.updateMatrix();
              object.matrixAutoUpdate = false;
            });
            root.add(replacement);
            resident.architecture = replacement;
            resident.quality = preset;
            resident.placed = placed;
            if (kept === undefined) {
              if (landmarks !== undefined) resident.landmarks = landmarks;
              else delete resident.landmarks;
            }
            if (generated.focus !== undefined) resident.focus = generated.focus;
            else delete resident.focus;
            registerInteriors(replacement, generated.output, context);
            const uses = recordUses(generated.output);
            if (uses !== undefined) resident.uses = uses;
            else delete resident.uses;
            shareFootprints(root, context, placed);
            replacement = undefined;
          };
          if (context.admission)
            await context.admission.run(publish, {
              signal: controller.signal,
              label: 'building-quality-publication',
            });
          else publish();
        } catch (error) {
          if (!controller.signal.aborted) {
            resident.quality = preset; // retry on the next preset change, not every frame
            console.warn('[molen] building quality update failed:', error);
          }
        } finally {
          if (replacement) {
            releaseStructureModels(replacement);
            disposeTerrainSemanticObject(replacement);
            disposeWorldgenObject(replacement);
          }
          delete resident.pending;
        }
      }
    } finally {
      rebuilding = false;
    }
  }

  const humanFeatures: TerrainSemanticTileRenderer = {
    async createTile(tile: TerrainSemanticTile, context): Promise<THREE.Object3D | undefined> {
      if (context.signal.aborted || disposed) return undefined;
      if (options.distantBuildings && context.address.level < context.pyramid.maxLevel - 1) {
        // Continuous airplane silhouettes at a fixed per-tile cost, without generating a
        // street-level city for a tile kilometres across. Higher tiles replace these shells.
        const group = new THREE.Group();
        try {
          // Landmarks keep their own screen-space LOD and replacement footprints here too.
          // A fixed local cap prevents a continent-scale tile from requesting every asset; the
          // largest landmarks take it.
          const structures = await distantStructures(
            await structuresForTile(tile, context),
            structureObjects,
          );
          await placeStructures(group, context, structures);
          const placed = placedStructures(group, context, structures);
          const mapped = withoutReplacedFootprints(
            tile,
            context,
            placed,
            nearbyFootprints(group, context),
          );
          const leveled = withDistrictLevels(mapped, context.origin, context.tileSize);
          // Each shell in its own style's colors, as the finer tile that replaces it draws the
          // building: a glass tower stays blue and a membrane roof grey (the palette is a
          // fallback for a building no style takes).
          const looks = distantBuildingLooks(leveled, geometryFor(context, metersPerUnit), {
            pack,
            ...(options.atlas !== undefined ? { atlas: options.atlas } : {}),
            ...(options.regions !== undefined ? { regions: options.regions } : {}),
            ...(options.environment !== undefined ? { environment: options.environment } : {}),
            samples: distantLookSamples,
          });
          const run = <T>(slice: () => T): Promise<T> =>
            context.admission
              ? context.admission.run(slice, {
                  signal: context.signal,
                  label: 'distant-buildings',
                })
              : Promise.resolve(slice());
          // Lit windows on the shells after dark, from each one's look: without them a city's
          // far districts stood dark until finer tiles replaced them, festooned with lights.
          const nightWindows = materials.nightWindows;
          const picked = new Map<TerrainBuildingFeature, (DistantLook | undefined)[]>();
          let walled: { mesh: THREE.Mesh; walls: readonly TerrainBuildingWalls[] } | undefined;
          // A slice of footprints per admitted job: a coarse tile's thousands, built in one go,
          // held a frame 12-19 ms.
          const shells = await createTerrainSemanticObjectSliced(
            coarseBuildingTile(leveled),
            context,
            {
              renderLandcover: false,
              renderWater: false,
              renderTransportation: false,
              defaultBuildingHeight: 6.4,
              defaultLevelHeight: 3.2,
              buildingColors: {
                ...DISTANT_BUILDING_COLORS,
                pick:
                  nightWindows === undefined
                    ? looks
                    : (feature, polygonIndex) => {
                        const look = looks(feature, polygonIndex);
                        const list = picked.get(feature) ?? [];
                        if (list.length === 0) picked.set(feature, list);
                        list[polygonIndex] = look;
                        return look;
                      },
              },
              ...(nightWindows !== undefined
                ? {
                    onBuildingWalls: (mesh: THREE.Mesh, walls: readonly TerrainBuildingWalls[]) => {
                      walled = { mesh, walls };
                    },
                  }
                : {}),
            },
            run,
          );
          if (shells !== undefined) group.add(shells);
          if (shells !== undefined && walled !== undefined && nightWindows !== undefined) {
            const { mesh, walls } = walled;
            const steps = nightWindows.shellGeometrySteps(
              mesh.geometry,
              shellNightWalls(walls, (feature, i) => picked.get(feature)?.[i]),
            );
            let step: IteratorResult<void, THREE.BufferGeometry | undefined>;
            do step = await run(() => steps.next());
            while (!step.done);
            if (step.value !== undefined) mesh.add(nightWindows.mesh(step.value));
          }
          // Runways must remain readable from aircraft altitude, where ordinary roads are omitted.
          if (options.roads?.surfaceRenderer && mapped.transportation.some(isAeroway)) {
            const airport = await options.roads.surfaceRenderer.createTileAsync(
              {
                ...mapped,
                buildings: [],
                water: [],
                pois: [],
                transportation: mapped.transportation.filter(isAeroway),
                landcover: mapped.landcover.filter((f) =>
                  /^(apron|runway|taxiway)$/.test(f.subclass ?? f.class),
                ),
              },
              context,
            );
            if (airport) group.add(airport);
          }
          if (context.signal.aborted) {
            disposeHumanTile(group);
            return undefined;
          }
          shareFootprints(group, context, placed);
          return group;
        } catch (error) {
          disposeHumanTile(group);
          throw error;
        }
      }
      const group = new THREE.Group();
      group.name = `worldgen:${context.address.level}/${context.address.x}/${context.address.z}`;
      try {
        const requested = structuresForTile(tile, context);
        const structures = requested instanceof Promise ? await requested : requested;
        const structureGroup = new THREE.Group();
        group.add(structureGroup);
        const structureTask = placeStructures(structureGroup, context, structures);
        // Roads and buildings have independent worker queues. Start both before waiting, and
        // settle both so a late road result cannot leak geometry after the building job fails.
        const preset = quality;
        let placed: ReturnType<typeof placedStructures> = [];
        let nearby: StructureFootprint[] = [];
        // Buildings and roads both read the loaded landmarks' footprints; measure them once.
        let placedOnce: Promise<ReturnType<typeof placedStructures>> | undefined;
        const loadedPlacements = () =>
          (placedOnce ??= structureTask.then(() =>
            placedStructures(structureGroup, context, structures),
          ));
        const buildingsTask = (async () => {
          // A failed or cancelled asset keeps its procedural fallback. Only confirmed, loaded
          // structures can remove a footprint; unrelated buildings still start immediately.
          if (
            structures.some(
              (entry) => entry.replaceFootprint || entry.buildingCutout || entry.neighborBuildings,
            )
          )
            placed = await loadedPlacements();
          nearby = nearbyFootprints(group, context);
          const mappedTile = withoutReplacedFootprints(tile, context, placed, nearby);
          return generate(
            mappedTile,
            context,
            { buildings: true, scatter: false },
            preset,
            infillExclusions(tile, context, placed, nearby),
          );
        })();
        const roadsTask = (async (): Promise<THREE.Object3D | undefined> => {
          let roadTile = tile;
          if (structures.some((entry) => entry.replaceRoads || entry.surfacePassageIds)) {
            await structureTask;
            const loaded = structures.filter((entry) =>
              structureGroup.getObjectByName(`structure:${entry.id}`),
            );
            const passages = new Set(loaded.flatMap((entry) => entry.surfacePassageIds ?? []));
            if (passages.size) {
              setTerrainSurfacePassages(group, passages);
              roadTile = {
                ...roadTile,
                transportation: roadTile.transportation.map((feature) =>
                  feature.tunnel && typeof feature.id === 'number' && passages.has(feature.id)
                    ? { ...feature, tunnel: false }
                    : feature,
                ),
              };
            }
            if (loaded.some((entry) => entry.replaceRoads))
              roadTile = withoutStructureRoads(
                roadTile,
                context,
                loaded,
                metersPerUnit,
                (entry) =>
                  structureGroup.getObjectByName(`structure:${entry.id}`)?.userData
                    .structureElevation as number | undefined,
              );
          }
          // A footbridge mapped inside a landmark's outline is the landmark's (an entry bridge,
          // a skybridge). Only a loaded model can claim it; a failed one keeps the map's bridge.
          if (footbridgesNearLandmarks(roadTile, context, structures)) {
            const footprints = (await loadedPlacements()).flatMap(({ footprint }) =>
              footprint !== undefined ? [footprint] : [],
            );
            roadTile = withoutLandmarkFootbridges(roadTile, context, footprints);
          }
          if (options.roads?.surfaceRenderer && options.roads.renderTransportation !== false) {
            return options.roads.surfaceRenderer.createTileAsync(roadTile, context);
          }
          return createTerrainSemanticObject(roadTile, context, {
            ...options.roads,
            renderLandcover: false,
            renderWater: false,
            renderBuildings: false,
          });
        })();
        const [roads, generated] = await Promise.allSettled([
          roadsTask,
          buildingsTask,
          structureTask,
        ]);
        if (roads.status === 'fulfilled' && roads.value) group.add(roads.value);
        if (roads.status === 'rejected') throw roads.reason;
        if (generated.status === 'rejected') throw generated.reason;
        if (context.signal.aborted || disposed || generated.value === undefined) {
          disposeHumanTile(group);
          return undefined;
        }
        const { output, focus: focusedOn } = generated.value;
        const architecture = await assembleBuildings(output, context, group.name);
        const landmarksComplete = await structureTask;
        if (structureGroup.children.length) architecture.add(structureGroup);
        else structureGroup.removeFromParent();
        group.add(architecture);
        if (context.signal.aborted || disposed) {
          disposeHumanTile(group);
          return undefined;
        }
        stats.buildings += output.stats.buildingsRendered;
        registerInteriors(architecture, output, context);
        // A neighbour may have placed or dropped a landmark while this tile generated.
        const current = nearbyFootprints(group, context);
        const stale =
          current.length !== nearby.length ||
          current.some((footprint) => !nearby.includes(footprint));
        // Landmarks that replace nothing were not gathered for the footprint pass above.
        const standing =
          placed.length > 0 ? placed : placedStructures(structureGroup, context, structures);
        residents.set(group, {
          tile: keepTerrainSemanticTile(tile),
          generalized: tile.buildingsGeneralized === true,
          context,
          architecture,
          quality: preset,
          // The viewer moved on while this tile generated: choose its buildings again.
          stale: stale || focusFor(context) !== focusedOn,
          ...(focusedOn !== undefined ? { focus: focusedOn } : {}),
          placed: standing,
          ...(landmarksComplete ? { landmarks: { group: structureGroup, placed: standing } } : {}),
          ...(() => {
            const uses = recordUses(output);
            return uses !== undefined ? { uses } : {};
          })(),
        });
        shareFootprints(group, context, placed);
        void rebuildResidents();
        stats.boxes += output.stats.buildingsBoxed;
        stats.skippedByOwnership += output.skippedByOwnership;
        stats.geometryBytes += output.stats.meshBytes + output.stats.instanceBytes;
        return group;
      } catch (error) {
        disposeHumanTile(group);
        throw error;
      }
    },
    disposeTile(object: THREE.Object3D): void {
      disposeHumanTile(object);
    },
  };
  const classification: TerrainSemanticTileRenderer = {
    async createTile(tile: TerrainSemanticTile, context): Promise<THREE.Object3D | undefined> {
      const geometry = geometryFor(context, metersPerUnit);
      tile = prepareLandSites(
        prepareAgricultureTile(tile, geometry, options.environment).tile,
        geometry,
      );
      const centerX = context.origin[0] + context.tileSize / 2;
      const centerZ = context.origin[1] + context.tileSize / 2;
      const environment = options.environment;
      const regionalSurface = environment?.scatterAt(centerX, centerZ)?.surface;
      const legacyId =
        options.atlas !== undefined
          ? regionScatterId(options.atlas, options.regions?.resolve(centerX, centerZ))
          : defaultScatterId;
      const packColors =
        regionalSurface !== undefined
          ? { open_ground: regionalSurface.default, ...regionalSurface.colors }
          : surfaceColors(pack, legacyId);
      // A host palette may differ by biome (a model world's green scrub is wrong in a desert).
      const hostColorsFor = (biome: number | undefined) => hostLandcoverColors(options, biome);
      const hostColors = hostColorsFor(environment?.ecology?.resolve(centerX, centerZ)?.biome);
      const paletteAreas =
        options.landcover?.landcoverPaletteAreas ??
        environment?.ecology
          ?.areas([
            context.origin[0],
            context.origin[1],
            context.origin[0] + context.tileSize,
            context.origin[1] + context.tileSize,
          ])
          ?.map((area) => {
            const selected = environment.library.select(
              area.region !== undefined ? { ecoregion: area.region } : {},
            ).scatter?.surface;
            // The area's ground in the environment's month (a dry summer's straw grass).
            const surface =
              selected !== undefined
                ? environment.ground(selected, (area.bounds[1] + area.bounds[3]) / 2)
                : undefined;
            const host = hostColorsFor(area.region?.biome);
            return {
              bounds: area.bounds,
              colors: surface !== undefined ? regionalLandColors(surface, host) : { ...host },
              ...(surface?.detail !== undefined ? { detail: surface.detail } : {}),
            };
          });
      // The same inferred ground label used by scatter supplies a neutral background beneath
      // actual land-cover polygons. The last-feature-wins clipper removes all covered faces.
      const surfaceTile: TerrainSemanticTile =
        environment?.hasEcology !== true
          ? tile
          : {
              ...tile,
              landcover: [
                {
                  id: 'regional-open-ground',
                  class: 'open_ground',
                  polygons: [
                    {
                      outer: [
                        [0, 0],
                        [1, 0],
                        [1, 1],
                        [0, 1],
                      ],
                    },
                  ],
                },
                ...tile.landcover.filter((feature) => !isLandcoverDesignation(feature)),
              ],
            };
      // The land cover worker gets the tile's packet and this edit, not the tile cloned whole.
      deriveTerrainSemanticTilePacket(tile, surfaceTile);
      // Host colors refine the style pack's palette class by class rather than replacing it,
      // except the classes the region fixes (`regionalLandColors`). Classes the land-site
      // layouts add keep their own colors under any palette that does not name them.
      const colors =
        packColors === undefined && hostColors === undefined
          ? undefined
          : {
              ...LAND_SITE_COLORS,
              ...(regionalSurface !== undefined
                ? regionalLandColors(regionalSurface, hostColors)
                : withVergeGround({ ...packColors, ...hostColors })),
            };
      const meshOptions: TerrainSemanticMeshOptions = {
        ...(models !== undefined ? { maxTreesPerTile: 0 } : {}),
        // Unmapped ground between a dense block's buildings is paving, not the habitat's lawn.
        urbanGround: {},
        // An airport's outline is grass in its runway strips and beyond the field, and paving
        // only round mapped aprons and built ground (terrain's `TerrainAirfieldGround`).
        airfieldGround: {},
        // A cliff's face is rock, not the meadow or the beach mapped on either side of it.
        steepGround: {},
        ...options.landcover,
        ...(colors !== undefined ? { landcoverColors: colors } : {}),
        ...(regionalSurface?.detail !== undefined
          ? { landcoverDetail: regionalSurface.detail }
          : {}),
        ...(paletteAreas !== undefined ? { landcoverPaletteAreas: paletteAreas } : {}),
        renderWater: false,
        renderTransportation: false,
        renderBuildings: false,
      };
      const useSurfaceWorker =
        options.landcoverGenerator !== undefined &&
        meshOptions.renderLandcover !== false &&
        meshOptions.renderLandcoverSurface !== false;
      const surface = createTerrainSemanticObject(surfaceTile, context, {
        ...meshOptions,
        ...(useSurfaceWorker ? { renderLandcoverSurface: false } : {}),
      });
      // Coarse canopy and fields remain in the classification colors. Do not multiply
      // plant batches when extending this layer to the full semantic coverage radius.
      // Plants do not depend on the land cover mesh: they generate beside it in their own
      // worker rather than queueing after it, which held a jet's trees back by seconds.
      const scatter =
        models === undefined || context.address.level < context.pyramid.maxLevel - 2
          ? undefined
          : generate(tile, context, { buildings: false, scatter: true });
      // Settled even when the land cover fails and nothing awaits the plants.
      scatter?.catch(() => {});
      try {
        if (useSurfaceWorker) {
          const mesh = await options.landcoverGenerator?.generate(
            surfaceTile,
            context,
            meshOptions,
          );
          if (mesh) surface.add(mesh);
        }
        if (context.signal.aborted) {
          disposeTerrainSemanticObject(surface);
          return undefined;
        }
      } catch (error) {
        disposeTerrainSemanticObject(surface);
        throw error;
      }
      // The regional background polygon spans the whole tile, so its landcover hides the bare
      // terrain beneath completely; the stream can then skip drawing that terrain.
      const coversGround =
        surfaceTile !== tile &&
        surface.getObjectByName('semantic:landcover') !== undefined &&
        meshOptions.renderLandcover !== false;
      if (coversGround) surface.userData[TERRAIN_COVERS_GROUND] = true;
      if (scatter === undefined) return surface;
      // Settles its plant sets before three visits them: most of a garden's species are ground
      // cover that draws only near the camera, and each such set then leaves the scene's walk.
      const group = new PlacementSetGroup();
      group.name = `worldgen-scatter:${context.address.level}/${context.address.x}/${context.address.z}`;
      if (coversGround) group.userData[TERRAIN_COVERS_GROUND] = true;
      group.add(surface);
      try {
        const generated = await scatter;
        if (generated !== undefined) {
          // No plant stands where a tunnel's bore cuts the ground away (its portals' mouths).
          const open = tunnelGroundOpenings(tile.transportation, context.tileSize, () => group);
          const placed = await instancedProps(generated.output.placements, context, group.name);
          for (const object of placed) group.add(object);
          group.mergeDistant();
          if (open !== undefined && placed.length > 0)
            group.add(createGroundOpeningGuard(placed, open, `${group.name}:openings`));
          // The plants on the painted crowns stand only around the camera; they choose
          // themselves each frame the tile is drawn (a THREE.LOD's update).
          const near = generated.output.near;
          const plants =
            near !== undefined && !context.signal.aborted
              ? await nearPlants(near, context, group.name, open)
              : undefined;
          if (plants !== undefined) group.add(plants);
          const stands = generated.output.stands;
          if (stands !== undefined && !context.signal.aborted)
            for (const wood of await closedWoods(stands, context, group.name, open))
              group.add(wood);
          // So does the grass: tufts on the ground this tile's land cover paints as growing it.
          const cover = generated.output.turf;
          const tufts =
            cover !== undefined && !context.signal.aborted
              ? await turfTufts(
                  cover,
                  context,
                  group.name,
                  open,
                  colors,
                  paletteAreas,
                  tile.groundTone,
                )
              : undefined;
          if (tufts !== undefined) group.add(tufts);
          if (!context.signal.aborted) return group;
        }
        disposeTerrainSemanticObject(group);
        disposeWorldgenObject(group);
        return undefined;
      } catch (error) {
        disposeTerrainSemanticObject(group);
        disposeWorldgenObject(group);
        throw error;
      }
    },
    disposeTile(object: THREE.Object3D): void {
      disposeTerrainSemanticObject(object);
      disposeWorldgenObject(object);
    },
  };

  return {
    classification,
    humanFeatures,
    landColorsAt: (x, z) => {
      const { environment } = options;
      const surface = environment?.scatterAt(x, z)?.surface;
      const region = environment?.ecology?.resolve(x, z);
      if (environment === undefined || surface === undefined || region === undefined)
        return undefined;
      return regionalLandColors(surface, hostLandcoverColors(options, region.biome));
    },
    setNeighbourTiles: (source): void => {
      neighbourTiles = source;
    },
    updateInteriors: (position): void => {
      interiors?.update(position);
      refocus(position);
    },
    focusViewer: refocus,
    elevatorAt: (position) => interiors?.elevatorAt(position),
    requestStorey: (identity, level) => interiors?.requestStorey(identity, level) ?? false,
    doorAt: (position, query) => interiors?.doorAt(position, query),
    setDoor: (id, open, from) => interiors?.setDoor(id, open, from) ?? false,
    interiorAt: (position) => interiors?.occupant(position),
    hasBuildingTile(address): boolean {
      for (const resident of residents.values()) {
        const at = resident.context.address;
        if (at.level === address.level && at.x === address.x && at.z === address.z) return true;
      }
      return false;
    },
    setQuality(next): void {
      if (quality === next) return;
      quality = next;
      handCrownsToPlants();
      for (const resident of residents.values()) resident.pending?.abort();
      void rebuildResidents();
    },
    setCacheBudget(maxBytes): void {
      cache?.setLimits({ maxBytes });
    },
    supersede(bounds): void {
      const reaches = (origin: readonly [number, number], tileSize: number): boolean =>
        origin[0] <= bounds[2] &&
        origin[0] + tileSize >= bounds[0] &&
        origin[1] <= bounds[3] &&
        origin[1] + tileSize >= bounds[1];
      for (const [root, resident] of residents) {
        if (!reaches(resident.context.origin, resident.context.tileSize)) continue;
        superseded.add(root);
        resident.pending?.abort();
      }
      // Distant tiles place landmarks too, without being residents.
      for (const [root, shared] of sharedFootprints)
        if (reaches(shared.origin, shared.tileSize)) superseded.add(root);
    },
    setStructureHidden(id, hidden): void {
      if (hidden === hiddenStructures.has(id)) return;
      if (hidden) hiddenStructures.add(id);
      else hiddenStructures.delete(id);
      const refs = placedObjects.get(id);
      if (refs === undefined) return;
      for (const ref of refs) {
        const object = ref.deref();
        if (object === undefined) refs.delete(ref);
        else object.visible = !hidden;
      }
    },
    visitNightEmitters(visit): void {
      visitShown(emitters, (object) => {
        const data = object.userData.nightEmitters as Float32Array | undefined;
        if (data !== undefined && object.parent !== null) visit(data, object.parent);
      });
    },
    visitStreetLights(visit, wanted): void {
      visitShown(lampObjects, (object) => {
        const lights = object.userData.streetLights as TerrainStreetLight[] | undefined;
        if (lights === undefined || lights.length === 0) return;
        if (wanted !== undefined && !wanted(lights, object)) return;
        for (const light of lights) visit(light, object);
      });
    },
    streetLightCount() {
      let lamps = 0;
      let tiles = 0;
      visitShown(lampObjects, (object) => {
        tiles++;
        lamps += (object.userData.streetLights as TerrainStreetLight[] | undefined)?.length ?? 0;
      });
      return { lamps, tiles };
    },
    setNightFactor(factor): void {
      if (!Number.isFinite(factor)) throw new Error('Night factor must be finite');
      const next = Math.max(0, Math.min(1, factor));
      if (next === lampNight) return;
      lampNight = next;
      for (const object of tracked(lampObjects)) updateTerrainStreetLights(object, lampNight);
    },
    setNightGlow(material): void {
      lampGlow = material;
      // Those gone from the scene first, so no glow is made for a tile already disposed.
      visitShown(lampObjects, () => {});
      for (const object of tracked(lampObjects)) {
        setPropLampGlow(object, lampGlow);
        updateTerrainStreetLights(object, lampNight);
      }
    },
    structureFrames(x, z, radius): WorldgenStructureFrame[] {
      const best = new Map<string, WorldgenStructureFrame & { level: number }>();
      for (const resident of residents.values()) {
        const { address } = resident.context;
        // An extended model is clipped to each tile it reaches, but every tile resolves the same
        // origin for it (see resolveStructureElevation), so any copy gives its frame.
        for (const { entry, object, elevation } of resident.placed) {
          if (object === undefined || elevation === undefined || object.parent === null) continue;
          const [ax, az] = wgs84ToWorld(metersPerUnit, entry.anchor[0], entry.anchor[1]);
          const distance = Math.hypot(ax - x, az - z);
          if (distance > radius) continue;
          let drawn = true;
          for (let node: THREE.Object3D | null = object; node; node = node.parent)
            if (!node.visible) {
              drawn = false;
              break;
            }
          const known = best.get(entry.id);
          if (
            known !== undefined &&
            (Number(known.drawn) > Number(drawn) ||
              (known.drawn === drawn && known.level >= address.level))
          )
            continue;
          const lod = object.userData.landmarkLod as string | undefined;
          best.set(entry.id, {
            entry,
            position: [ax, elevation, az],
            heading: entry.heading ?? 0,
            scale: entry.scale ?? [1, 1, 1],
            ...(lod !== undefined ? { lod } : {}),
            drawn,
            distance,
            level: address.level,
          });
        }
      }
      return [...best.values()]
        .sort((a, b) => a.distance - b.distance)
        .map(({ level: _level, ...frame }) => frame);
    },
    buildingsNear(x, z, radius = 30, query = {}): WorldgenBuildingHit[] {
      // By address: a tile being replaced and its replacement are both resident for a moment,
      // and the later one, the replacement, is the one to read.
      const tiles = new Map<string, ResidentBuildings>();
      for (const resident of residents.values()) {
        const { origin, tileSize, address } = resident.context;
        if (
          x < origin[0] - radius ||
          x > origin[0] + tileSize + radius ||
          z < origin[1] - radius ||
          z > origin[1] + tileSize + radius ||
          (query.minLevel !== undefined && address.level < query.minLevel)
        )
          continue;
        tiles.set(`${address.level}/${address.x}/${address.z}`, resident);
      }
      type Gathered = WorldgenBuildingHit & {
        level: number;
        /** Base identities of its records: its own (`f:<id>`) and its folded parts'. */
        bases?: string[];
        uses?: ReadonlyMap<string, RecordedBuilding>;
      };
      const hits = new Map<string, Gathered>();
      const boxDistance = (box: readonly [number, number, number, number]): number =>
        Math.hypot(Math.max(box[0] - x, 0, x - box[2]), Math.max(box[1] - z, 0, z - box[3]));
      // Coarse first, so a finer tile's copy of a building replaces a coarser one's.
      const ordered = [...tiles.values()].sort(
        (a, b) => a.context.address.level - b.context.address.level,
      );
      for (const resident of ordered) {
        const { address } = resident.context;
        // Indexed once per tile (building-index.ts): the tile itself may be decoded afresh.
        resident.index ??= createTileBuildingIndex(resident.tile(), resident.context);
        const candidates = tileBuildingsNear(resident.index, x, z, radius);
        /** Parts inside each outline: their records (rooms, an argued use) are the outline's. */
        const parts = tileBuildingParts(resident.index);
        for (const { entry, bounds } of candidates) {
          // A part belongs to the outline around it, which is the building to name.
          if (
            entry.featureClass === 'building_part' &&
            candidates.some(
              (other) =>
                other.entry.featureClass !== 'building_part' &&
                other.bounds[0] <= bounds[0] &&
                other.bounds[1] <= bounds[1] &&
                other.bounds[2] >= bounds[2] &&
                other.bounds[3] >= bounds[3],
            )
          )
            continue;
          const distance = tileBuildingDistance(entry, x, z);
          if (distance > radius) continue;
          const id = entry.id;
          const outlines = tileBuildingOutlines(entry);
          const known = hits.get(id);
          if (known !== undefined && known.level === address.level) {
            // The same footprint cut by a tile edge: its pieces are one building.
            known.outlines.push(...outlines);
            known.bounds = [
              Math.min(known.bounds[0], bounds[0]),
              Math.min(known.bounds[1], bounds[1]),
              Math.max(known.bounds[2], bounds[2]),
              Math.max(known.bounds[3], bounds[3]),
            ];
            known.distance = Math.min(known.distance, distance);
            known.area = (known.area ?? 0) + entry.area;
            continue;
          }
          const override = entry.tags?.[MAP_OVERRIDE_TAG];
          let tags: Record<string, string> | undefined;
          for (const [key, value] of Object.entries(entry.tags ?? {})) {
            if (key.startsWith('molen:')) continue;
            tags ??= {};
            tags[key] = value;
          }
          hits.set(id, {
            kind: 'building',
            id,
            ...(entry.name !== undefined ? { name: entry.name } : {}),
            ...(entry.class !== undefined ? { class: entry.class } : {}),
            outlines,
            bounds,
            ...(entry.height !== undefined ? { height: entry.height } : {}),
            ...(entry.levels !== undefined ? { levels: entry.levels } : {}),
            distance,
            ...(override !== undefined ? { override } : {}),
            area: entry.area,
            ...(tags !== undefined ? { tags } : {}),
            level: address.level,
            ...(entry.mapped
              ? { bases: [`f:${id}`, ...(parts.get(id) ?? []).map((part) => `f:${part}`)] }
              : {}),
            ...(resident.uses !== undefined ? { uses: resident.uses } : {}),
          });
        }
        for (const { entry, size, footprint, top } of resident.placed) {
          const [cx, cz] = wgs84ToWorld(metersPerUnit, entry.anchor[0], entry.anchor[1]);
          const bounds: [number, number, number, number] =
            footprint !== undefined
              ? [
                  footprint.minX,
                  footprint.minZ,
                  footprint.minX + footprint.size * footprint.cell,
                  footprint.minZ + footprint.size * footprint.cell,
                ]
              : [cx - size[0] / 2, cz - size[1] / 2, cx + size[0] / 2, cz + size[1] / 2];
          const distance = boxDistance(bounds);
          if (distance > radius) continue;
          hits.set(`structure:${entry.id}`, {
            kind: 'landmark',
            id: entry.id,
            name: entry.title,
            outlines: [
              [
                [bounds[0], bounds[1]],
                [bounds[2], bounds[1]],
                [bounds[2], bounds[3]],
                [bounds[0], bounds[3]],
              ],
            ],
            bounds,
            ...(top !== undefined ? { top } : {}),
            distance,
            anchor: [entry.anchor[0], entry.anchor[1]],
            area: (bounds[2] - bounds[0]) * (bounds[3] - bounds[1]),
            level: address.level,
          });
        }
      }
      // What worldgen made of each building: its use, its land, how high it reaches, and its rooms
      // when a walker can go in.
      const finished: WorldgenBuildingHit[] = [];
      for (const { level: _level, bases, uses, ...hit } of hits.values()) {
        // Its own records first, then its parts': a parted building's rooms and use are its
        // parts' and its remainder's (`f:<id>|remainder:<n>`).
        const records = (bases ?? []).flatMap((base) => {
          const record = uses?.get(base);
          return record !== undefined ? [record] : [];
        });
        const use = records.find((record) => record.use !== undefined)?.use;
        if (use !== undefined) hit.use = use;
        const land = records.find((record) => record.land !== undefined)?.land;
        if (land !== undefined) hit.land = land;
        if (records.length > 0) hit.top = Math.max(...records.map((record) => record.top));
        const identities = [
          ...(bases?.[0] !== undefined ? [bases[0]] : []),
          ...records.flatMap((record) => record.identities ?? []),
        ];
        for (const identity of identities) {
          const site = interiors?.site(identity);
          if (site === undefined) continue;
          hit.interior = {
            identity: site.identity,
            profile: site.profile,
            loaded: site.loaded,
            doors: site.doors,
          };
          break;
        }
        finished.push(hit);
      }
      const match = query.match?.map((value) => value.toLowerCase());
      const matches = (hit: WorldgenBuildingHit): boolean => {
        if (match === undefined || match.length === 0) return true;
        const words = [hit.class, hit.use, ...(hit.kind === 'landmark' ? [hit.name] : [])].map(
          (word) => word?.toLowerCase(),
        );
        for (const [key, value] of Object.entries(hit.tags ?? {}))
          words.push(value.toLowerCase(), `${key}=${value}`.toLowerCase());
        return match.some((wanted) => words.includes(wanted));
      };
      const area = (hit: WorldgenBuildingHit): number =>
        hit.area ?? (hit.bounds[2] - hit.bounds[0]) * (hit.bounds[3] - hit.bounds[1]);
      const kept = finished
        .filter(
          (hit) =>
            matches(hit) &&
            (query.minArea === undefined || area(hit) >= query.minArea) &&
            (query.enterable === undefined || (hit.interior !== undefined) === query.enterable),
        )
        .sort(
          (a, b) =>
            (query.sort === 'area' ? area(b) - area(a) : 0) ||
            a.distance - b.distance ||
            // A landmark stands on the mapped footprint it replaced: it is what is there to see.
            Number(b.kind === 'landmark') - Number(a.kind === 'landmark') ||
            (a.bounds[2] - a.bounds[0]) * (a.bounds[3] - a.bounds[1]) -
              (b.bounds[2] - b.bounds[0]) * (b.bounds[3] - b.bounds[1]),
        );
      return query.limit !== undefined ? kept.slice(0, Math.max(0, query.limit)) : kept;
    },
    stats: () => ({
      ...stats,
      ...(interiors ? { interiors: interiors.stats() } : {}),
      generateMs: { ...stats.generateMs },
      ...(cache !== undefined
        ? {
            cache: { hits: cache.hits, misses: cache.misses, size: cache.size, bytes: cache.bytes },
          }
        : {}),
    }),
    dispose(): void {
      if (disposed) return;
      disposed = true;
      for (const root of residents.keys()) disposeHumanTile(root);
      residents.clear();
      sharedFootprints.clear();
      interiors?.dispose();
      if (ownsMaterials) materials.dispose?.();
      flatMaterials?.dispose?.();
      if (ownsGenerator) base.dispose();
    },
  };
}
