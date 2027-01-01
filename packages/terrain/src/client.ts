export {
  AIRPORT_PAVEMENT_REACH,
  AIRPORT_SHOULDER_GRADE,
  type AirportShoulder,
  sampleAirportPavement,
  sampleAirportSupport,
} from './airport-surfaces';
export {
  isTerrainGroundDrape,
  markTerrainGroundSurface,
  markTerrainGroundSurfaceKind,
  markTerrainPavementSurface,
  markTerrainTileSurface,
  markTerrainWaterSurface,
  setTerrainGroundCutout,
  setTerrainGroundCutouts,
  setTerrainWaterCutout,
  subtractTerrainGroundGeometry,
  type TerrainGroundCutAttribute,
  TerrainGroundCutoutController,
  type TerrainGroundCutoutOptions,
  type TerrainGroundCutRequest,
  type TerrainGroundCutResult,
  type TerrainGroundCutter,
  type TerrainGroundOutline,
  type TerrainGroundSurfaceKind,
  terrainGroundSourceGeometry,
  terrainGroundSurfaceKind,
} from './ground-cutout';
export { WaterWakeField } from './water-wakes';

import * as THREE from 'three';
import type { TerrainDescriptor } from './descriptor-types';
import type { Heightfield } from './heightfield';
import { buildChunkGeometry, type ChunkMeshOptions, lodStepForDistance } from './mesh';

export {
  type CachingArchiveOpenerOptions,
  CorruptTerrainArchiveError,
  cachingArchiveOpener,
} from './archive-cache';
export {
  reopeningTerrainArchive,
  TerrainArchiveReaders,
  type TerrainArchiveReopenOptions,
} from './archive-reopen';
export {
  createTerrainArchiveSetArchive,
  type TerrainArchiveSetArchive,
  type TerrainArchiveSetArchiveOptions,
} from './archive-set-client';
export {
  blurTerrainBuildingCoverage,
  sampleTerrainBuildingCoverage,
  TERRAIN_BUILDING_COVERAGE_SIZE,
  TERRAIN_BUILT_UP_CALIBRATION,
  type TerrainBuildingCoverage,
  type TerrainUrbanGroundRamp,
  terrainBuildingCoverage,
  terrainBuiltUpFloor,
  terrainUrbanGroundCoverage,
} from './building-coverage';
export {
  createTerrainDetailRefresh,
  type TerrainDetailRefresh,
  type TerrainDetailRefreshNetwork,
  type TerrainDetailRefreshOptions,
} from './detail-refresh';
export {
  cloneTerrainGroundMaterial,
  createTerrainGroundMaterial,
  createTerrainGroundMaterialAsync,
  createTerrainGroundTextureMaterial,
  createTerrainGroundTextureMaterialAsync,
  createTerrainPavementMaterial,
  createTerrainPavementMaterialAsync,
  isTerrainGroundMaterial,
  setTerrainGroundCrownReach,
  setTerrainGroundOrigin,
  setTerrainGroundSnow,
  setTerrainPavementRailFootprint,
  setTerrainPavementRain,
  type TerrainGroundCrownReach,
  type TerrainGroundMaterial,
  type TerrainGroundMaterialOptions,
  type TerrainPavementMaterialOptions,
  terrainGroundTurfColor,
} from './ground-material';
export type { TerrainLandcoverRasterOptions } from './landcover-raster';
export {
  clipTerrainPolygonToTile,
  partitionTerrainPolygon,
  subtractTerrainPolygon,
  unionTerrainPolygons,
} from './landcover-surface';
export {
  createTerrainLandcoverWorkerBridge,
  installTerrainLandcoverWorker,
  type TerrainLandcoverGenerator,
  type TerrainLandcoverWorker,
} from './landcover-worker';
export {
  createTerrainLinearObject,
  joinTerrainLines,
  sampleTerrainLine,
  TERRAIN_PAVEMENT,
  TERRAIN_ROAD_WEAR_STEP,
  TERRAIN_SURFACE_KIND,
  type TerrainLineBand,
  type TerrainLinePath,
  type TerrainLineProfile,
  type TerrainLineRepeater,
  type TerrainLineSample,
  type TerrainPaintBeneath,
  type TerrainRoadWear,
  type TerrainSurfaceKind,
  terrainLinePath,
} from './linear-features';
export type { ChunkGeometry, ChunkMeshOptions } from './mesh';
export { buildChunkGeometry, lodStepForDistance } from './mesh';
export type { TerrainMeshSimplifier } from './mesh-levels';
export {
  createProtomapsTerrainMvtDecoder,
  createTerrainMvtSemanticDecoder,
  PROTOMAPS_CLASSIFIED_LANDCOVER_MAX_LEVEL,
  type TerrainMvtSemanticDecoder,
  type TerrainMvtSemanticDecoderLimits,
  type TerrainMvtSemanticDecoderOptions,
  type TerrainMvtSemanticLayerNames,
  type TerrainMvtSemanticPropertyNames,
} from './mvt-semantic-decoder';
export {
  createTerrainPackageCombinedSemanticSource,
  createTerrainPackageHeightSource,
  createTerrainPackagePyramidHeightSource,
  createTerrainPackagePyramidStream,
  createTerrainPackageSemanticSource,
  createTerrainPackageStream,
  type OpenTerrainPackageArchiveOptions,
  type OpenTerrainPackageBuildingDetail,
  type OpenTerrainPackageElevation,
  type OpenTerrainPackageOptions,
  type OpenTerrainPackagePyramid,
  type OpenTerrainPackagePyramidOptions,
  type OpenTerrainPackageSemanticSidecar,
  type OpenTerrainPackageSemantics,
  type OpenTerrainPackageSemanticsOptions,
  openTerrainPackageArchive,
  openTerrainPackageElevation,
  openTerrainPackagePyramid,
  openTerrainPackageSemantics,
  resolveTerrainPackageArchiveUrl,
  type TerrainPackageCombinedSemanticSourceOptions,
  type TerrainPackageHeightSourceOptions,
  type TerrainPackagePyramidHeightSourceOptions,
  type TerrainPackagePyramidStream,
  type TerrainPackagePyramidStreamOptions,
  type TerrainPackageSemanticSource,
  type TerrainPackageSemanticSourceOptions,
  type TerrainPackageStream,
  type TerrainPackageStreamOptions,
  type TerrainParentFallbackEvent,
  terrainDescriptorFromPackage,
  terrainPackageArchiveEntry,
  terrainPackageArchiveSourceLocation,
  terrainPyramidDescriptorFromPackage,
} from './package-client';
export {
  type CreateProfiledTerrainPackageSemanticLayersOptions,
  type CreateTerrainPackageSemanticLayersOptions,
  createProfiledTerrainPackageSemanticLayers,
  createTerrainPackageSemanticLayers,
  type TerrainPackageSemanticLayerStyle,
  type TerrainPackageSemanticLayers,
  type TerrainRoadsideOptions,
  type TerrainStreetFitOptions,
} from './package-semantic-client';
export type {
  TerrainArchiveEntryInfo,
  TerrainArchiveHeader,
  TerrainArchiveOpener,
  TerrainArchiveTile,
  TerrainArchiveTransport,
  TerrainPackageSemanticContent,
  TerrainSemanticTileDecodeContext,
  TerrainSemanticTileDecoder,
  TerrainTileArchive,
} from './package-types';
export {
  TERRAIN_CONCRETE_DECK,
  TERRAIN_PAVED_AREA_TONE,
  TERRAIN_PAVED_CHROMA,
  TERRAIN_PAVING_CLASSES,
  TERRAIN_PAVING_FRESH,
  TERRAIN_PAVING_STRETCH,
  TERRAIN_PAVING_TONE,
  TERRAIN_PAVING_TURN,
  terrainPavedAreaTone,
  terrainPavedShare,
  terrainPavingAreaTone,
  terrainPavingFactor,
  terrainPavingSalt,
  terrainPavingTone,
  terrainRoadPavingTone,
} from './paving-tone';
export {
  createTerrainPyramidStream,
  selectTerrainPyramidTiles,
  TERRAIN_COVERS_GROUND,
  type TerrainPyramidBudget,
  type TerrainPyramidCoverageBand,
  type TerrainPyramidFocus,
  type TerrainPyramidHeightSource,
  type TerrainPyramidLayerHost,
  type TerrainPyramidLayerRefresh,
  type TerrainPyramidLayerTiming,
  type TerrainPyramidLookAheadOptions,
  type TerrainPyramidObjectChange,
  type TerrainPyramidSelection,
  type TerrainPyramidSelectionOptions,
  type TerrainPyramidStatsOptions,
  type TerrainPyramidStream,
  type TerrainPyramidStreamErrorContext,
  type TerrainPyramidStreamOptions,
  type TerrainPyramidStreamPressure,
  type TerrainPyramidStreamStats,
  type TerrainPyramidTileLayer,
  type TerrainPyramidTileLayerContext,
  type TerrainPyramidView,
  type TerrainSurfaceColor,
  terrainPyramidBudgetForQuality,
  terrainPyramidStreamRoot,
} from './pyramid-stream';
export { placeTerrainYardCars, type TerrainYardCarInput } from './rail-cars';
export {
  isTerrainMonorail,
  TERRAIN_RAIL_HEIGHT,
  TERRAIN_RAILWAY_GROUND,
  type TerrainRailElectrification,
  type TerrainRailMode,
  type TerrainRailService,
  type TerrainRailTrack,
  terrainRailElectrified,
  terrainRailOffset,
  terrainRailTrack,
} from './rail-features';
export {
  createDefaultTerrainSemanticRenderer,
  createTerrainSemanticObject,
  createTerrainSemanticObjectSliced,
  createTerrainSemanticPyramidLayer,
  createTerrainWaterMaterial,
  createTerrainWaterMaterialAsync,
  type DefaultTerrainSemanticRendererOptions,
  disposeTerrainSemanticObject,
  setTerrainWaterTime,
  TERRAIN_STEEP_GROUND,
  type TerrainAirfieldGround,
  type TerrainBuildingWalls,
  type TerrainSemanticMeshMaterials,
  type TerrainSemanticMeshOptions,
  type TerrainSemanticPyramidLayerOptions,
  type TerrainSemanticTileRenderer,
  type TerrainSemanticTileSource,
  type TerrainSteepGround,
  type TerrainUrbanGround,
  type TerrainWaterFeatureStyle,
  type TerrainWaterMaterial,
  type TerrainWaterMaterialOptions,
  terrainLandcoverColor,
  terrainWaterSurfaceHeight,
} from './semantic-client';
export {
  assertTerrainSemanticTile,
  createEmptyTerrainSemanticTile,
  type TerrainBridgeProfileSample,
  type TerrainBuildingAppearance,
  type TerrainBuildingFeature,
  type TerrainLandcoverFeature,
  type TerrainPlaceFeature,
  type TerrainPoiFeature,
  type TerrainSemanticLine,
  type TerrainSemanticPoint,
  type TerrainSemanticPolygon,
  type TerrainSemanticRing,
  type TerrainSemanticTile,
  type TerrainStructureIdentity,
  type TerrainTransportationFeature,
  type TerrainWaterFeature,
  terrainSemanticTileContentHash,
} from './semantic-types';
export { splatColor } from './splat';
export {
  createTerrainStream,
  createUrlTerrainTileSource,
  resolveTerrainTileUrl,
  type TerrainHeightTileSource,
  type TerrainQualityPreset,
  type TerrainStream,
  type TerrainStreamBudget,
  type TerrainStreamErrorContext,
  type TerrainStreamOptions,
  type TerrainStreamStats,
  type TerrainTileLayer,
  type TerrainTileLayerCategory,
  type TerrainTileLayerContext,
  terrainStreamBudgetForQuality,
  type UrlTerrainTileSourceOptions,
} from './stream';
export {
  createTerrainSurfaceObject,
  createTerrainSurfaceRenderer,
  disposeTerrainSurfaceObject,
  pickParkedVehicle,
  type TerrainSurfaceGenerator,
  type TerrainSurfaceRenderer,
  type TerrainSurfaceStats,
} from './surface-client';
export { TERRAIN_RAIL_MESHES, type TerrainRailLamp } from './surface-rail';
export {
  type TerrainTrafficSignal,
  type TerrainTrafficSignalColor,
  type TerrainTrafficSignalResolver,
  updateTerrainSurfaceSignals,
} from './surface-signals';
export {
  resolveTerrainSurfaceStyle,
  TERRAIN_SURFACE_STYLES,
  type TerrainParkedVehicle,
  type TerrainSurfaceDetails,
  type TerrainSurfaceOptions,
  type TerrainSurfaceStyle,
  type TerrainSurfaceStyleId,
} from './surface-styles';
export {
  createTerrainSurfaceWorkerBridge,
  createTerrainSurfaceWorkerPool,
  installTerrainSurfaceWorker,
  type TerrainSurfaceWorker,
} from './surface-worker';
export {
  isTerrainTileTimeout,
  type TerrainTileFailure,
  type TerrainTileLoadState,
  type TerrainTileRetryOptions,
} from './tile-retry';
export {
  setTerrainTunnelNight,
  TERRAIN_TUNNEL_LINING,
  TERRAIN_TUNNEL_MESHES,
} from './tunnel-fittings';
export type { TerrainTunnelPortal, TerrainTunnelPortalResolver } from './tunnel-portal';
export {
  createTerrainTunnelObject,
  isTerrainPlatform,
  sampleTerrainTunnel,
  sampleTerrainTunnelFloor,
  setTerrainSurfacePassages,
  type TerrainTunnelBranch,
  type TerrainTunnelClearance,
  type TerrainTunnelObjectOptions,
  type TerrainTunnelOptions,
  type TerrainTunnelRouteSection,
  terrainTunnelCeiling,
  updateTerrainTunnelFittings,
  withTerrainTunnels,
} from './tunnels';

export interface TerrainObjectOptions {
  /** If given, chunks pick LOD by distance from this world position; else all full-res. */
  cameraPos?: [number, number, number];
}

/** Build a three.js Group of chunk meshes (vertex-colored) for the whole terrain. */
export function createTerrainObject(
  hf: Heightfield,
  descriptor: TerrainDescriptor,
  opts: TerrainObjectOptions = {},
): THREE.Group {
  const group = new THREE.Group();
  group.name = `terrain:${descriptor.name}`;
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.95,
    metalness: 0,
  });

  const [gx, gz] = descriptor.gridSize;
  for (let cz = 0; cz < gz; cz++) {
    for (let cx = 0; cx < gx; cx++) {
      const meshOpts: ChunkMeshOptions = {};
      if (opts.cameraPos !== undefined) {
        const centerX = descriptor.origin[0] + (cx + 0.5) * descriptor.chunkSize;
        const centerZ = descriptor.origin[1] + (cz + 0.5) * descriptor.chunkSize;
        const dx = centerX - opts.cameraPos[0];
        const dz = centerZ - opts.cameraPos[2];
        meshOpts.step = lodStepForDistance(descriptor, Math.sqrt(dx * dx + dz * dz));
      }
      meshOpts.localCoordinates = true;
      const geo = buildChunkGeometry(hf, descriptor, cx, cz, meshOpts);
      const bg = new THREE.BufferGeometry();
      bg.setAttribute('position', new THREE.BufferAttribute(geo.positions, 3));
      bg.setAttribute('normal', new THREE.BufferAttribute(geo.normals, 3));
      bg.setAttribute('color', new THREE.BufferAttribute(geo.colors, 3));
      bg.setIndex(new THREE.BufferAttribute(geo.indices, 1));
      const mesh = new THREE.Mesh(bg, material);
      mesh.name = `chunk:${cx}_${cz}`;
      mesh.position.set(
        descriptor.origin[0] + cx * descriptor.chunkSize,
        0,
        descriptor.origin[1] + cz * descriptor.chunkSize,
      );
      group.add(mesh);
    }
  }
  return group;
}
export { createAgricultureTileEnricher } from './agriculture-client';
export {
  applyAgricultureGrid,
  decodeAgricultureGrid,
  type TerrainAgricultureGrid,
  type TerrainAgricultureSource,
} from './agriculture-grid';
export { createBuiltUpTileEnricher } from './built-up-client';
export {
  decodeBuiltUpGrid,
  decodeTerrainShareGrid,
  emptyTerrainBuiltUpCoverage,
  sampleTerrainBuiltUp,
  type TerrainBuiltUpCoverage,
  type TerrainBuiltUpGrid,
  type TerrainBuiltUpSource,
  type TerrainShareGrid,
  terrainBuiltUpCoverage,
  terrainBuiltUpCovers,
  terrainBuiltUpSurroundings,
  withTerrainBuiltUp,
} from './built-up-grid';
export { createCanopyTileEnricher } from './canopy-client';
export {
  decodeCanopyGrid,
  emptyTerrainCanopyCoverage,
  sampleTerrainCanopy,
  type TerrainCanopyCoverage,
  type TerrainCanopyGrid,
  type TerrainCanopyHeights,
  type TerrainCanopySource,
  terrainCanopyCoverage,
  withTerrainCanopy,
} from './canopy-grid';
export {
  CLASSIFIED_COVER_CLASSES,
  createClassifiedCoverTileEnricher,
  prepareTerrainClassifiedCover,
  type TerrainClassifiedCover,
  type TerrainClassifiedCoverOptions,
  type TerrainClassifiedFillOptions,
  terrainClassifiedCoverFor,
  terrainClassifiedFillFor,
  withTerrainClassifiedCover,
} from './classified-cover';
export {
  TERRAIN_CLIFF_GROUND,
  TERRAIN_CLIFF_REACH,
  type TerrainCliffField,
  terrainCliffField,
} from './cliff-lines';
export { createCoverTileEnricher, createDryBedTileEnricher } from './cover-client';
export {
  decodeCoverGrid,
  TERRAIN_COVER_CLASSES,
  type TerrainCoverGrid,
  type TerrainCoverSource,
  terrainCoverFeatures,
} from './cover-grid';
export { withTerrainDryBeds } from './dry-beds';
export type {
  ElevationStageTiming,
  ElevationWorkerLike,
  ElevationWorkerOptions,
} from './elevation-worker';
export {
  createTerrainElevationWorkerSource,
  installTerrainElevationWorker,
} from './elevation-worker';
export {
  type TerrainGroundCaps,
  type TerrainGroundCapWindow,
  type TerrainGroundCorrection,
  terrainGroundCapsCorrection,
} from './ground-caps';
export { createGroundToneTileEnricher } from './ground-tone-client';
export {
  decodeGroundToneGrid,
  sampleTerrainGroundTone,
  TERRAIN_FIELD_TONE_SHARE,
  TERRAIN_GROUND_TONE,
  type TerrainGroundTone,
  type TerrainGroundToneGrid,
  type TerrainGroundToneSource,
  terrainGroundTone,
  terrainGroundToneShare,
  withTerrainGroundTone,
} from './ground-tone-grid';
export type { TerrainLevelGround } from './level-ground';
export { retireTerrainObjects } from './retire';
export {
  createTerrainRoadGrading,
  type TerrainRoadGrading,
  type TerrainRoadGradingOptions,
  type TerrainRoadGroundCorrection,
  type TerrainRoadGroundPreparation,
  withTerrainRoadGrading,
} from './road-grading';
export {
  TERRAIN_ROAD_SIGN_PATTERNS,
  type TerrainRoadSignPattern,
  type TerrainRoadSignPatternId,
} from './road-sign-patterns';
export {
  DEFAULT_ROAD_SIGN_PROFILE,
  streetSignName,
  type TerrainRoadSignCatalog,
  type TerrainRoadSignProfile,
  type TerrainStreetNameStyle,
  terrainRoadSignCatalogSchema,
  terrainRoadSignProfileSchema,
  terrainRoadSignProfilesSchema,
} from './road-sign-styles';
export { createTerrainRoadSignObject } from './road-signs';
export {
  resolveTerrainRouteMarker,
  type TerrainRouteMarker,
  type TerrainRouteShieldLibrary,
  terrainRouteShieldLibrarySchema,
} from './route-shields';
export { setScratchPoolBytes } from './scratch';
export {
  createTerrainSemanticDecoderWorker,
  installTerrainSemanticDecoderWorker,
  type TerrainSemanticDecoderWorker,
} from './semantic-decoder-worker';
export {
  createTerrainSemanticReader,
  deriveOverzoomTerrainSemanticTilePacket,
  deriveTerrainSemanticTileContentHash,
  deriveTerrainSemanticTilePacket,
  keepTerrainSemanticTile,
  packTerrainSemanticTile,
  type TerrainSemanticReaderOptions,
  type TerrainSemanticTileEdit,
  type TerrainSemanticTilePacket,
  terrainSemanticTileFromPacket,
  terrainSemanticTilePacket,
  unpackTerrainSemanticTile,
} from './semantic-packet';
export {
  appendTerrainStreetLights,
  createTerrainLampGlow,
  type TerrainStreetLight,
  updateTerrainStreetLights,
} from './surface-lights';
export type { SurfaceSign } from './surface-sign-mesh';
export { taggedTerrainObjects, tagTerrainObject, terrainRootOffset } from './tagged-objects';
export {
  nearestTerrainWaterShore,
  setTerrainWaterShores,
  TERRAIN_WATER_BED,
  TERRAIN_WATER_BED_LIP,
  TERRAIN_WATER_BEDS,
  TERRAIN_WATER_SHORE_BEACH,
  TERRAIN_WATER_SHORE_REACH,
  TERRAIN_WATER_SHORE_WET,
  type TerrainWaterBed,
  type TerrainWaterBodyInfo,
  type TerrainWaterShoreHit,
  type TerrainWaterShores,
  terrainWaterBed,
  terrainWaterDepth,
  terrainWaterShoreDepth,
  terrainWaterShores,
} from './water-depth';
export type { TerrainBankKind } from './water-shoreline';
export {
  createTerrainWaterStages,
  inheritTerrainWaterStage,
  isTerrainStandingWater,
  type TerrainInlandSea,
  type TerrainWaterStage,
  type TerrainWaterStageSamples,
  type TerrainWaterStages,
  type TerrainWaterStagesOptions,
  terrainReefInSea,
  terrainWaterStageFromSamples,
  terrainWaterStageOf,
} from './water-stages';
export {
  createTerrainWaterTone,
  decodeGroundToneWater,
  TERRAIN_WATER_TONE,
  type TerrainWaterTone,
  type TerrainWaterToneCells,
  type TerrainWaterToneOptions,
  terrainWaterTone,
} from './water-tone';
