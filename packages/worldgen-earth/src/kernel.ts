export {
  agriculturalPlantPresets,
  agricultureStage,
  prepareAgricultureTile,
} from './kernel/agriculture';
export type { AgricultureCrop, AgricultureProfile } from './kernel/agriculture-types';
export type { AirportBuildingKind, StandAircraft } from './kernel/airport-tags';
export {
  AIRPORT_BRIDGE_CAB_TAG,
  AIRPORT_BRIDGE_SUBCLASS,
  AIRPORT_BUILDING_TAG,
  AIRPORT_HALL_CLASS,
  AIRPORT_HALL_TAG,
  AIRPORT_MAST_CLASS,
  AIRPORT_STAND_AIRCRAFT_TAG,
  AIRPORT_STAND_BRIDGED_TAG,
  AIRPORT_STAND_SUBCLASS,
  AIRPORT_STAND_TAG,
  AIRPORT_STAND_WORKED_TAG,
  AIRPORT_TOWER_CLASS,
  AIRPORT_WINDSOCK_CLASS,
  airportBuildingKind,
  STAND_AIRCRAFT,
  standAircraftFor,
} from './kernel/airport-tags';
export type { BuildingInfillOptions } from './kernel/building-infill';
export { inferBuildingFootprints } from './kernel/building-infill';
export {
  type BuiltUpGate,
  type BuiltUpGateOptions,
  createBuiltUpGate,
  EVIDENCE_BLOCK,
  EVIDENCE_DEFICIT,
} from './kernel/built-up-gate';
export type {
  BusinessCatalog,
  BusinessProfile,
  ResolvedBusiness,
} from './kernel/business-catalog';
export { createBusinessCatalog } from './kernel/business-catalog';
export type { BusinessCatalogDoc, BusinessCategory } from './kernel/business-catalog-schema';
export {
  registerBusinessCatalogSchema,
  validateBusinessCatalogDocuments,
} from './kernel/business-catalog-schema';
export {
  cleanBusinessName,
  isLatinText,
  MAX_SIGN_NAME_LENGTH,
  normalizeBusinessName,
} from './kernel/business-names';
export { associateBusinesses } from './kernel/businesses';
export {
  type ContainerFence,
  type ContainerQuay,
  type ContainerYardOptions,
  type ContainerYards,
  type ContainerYardsAround,
  containerYards,
  containerYardsAround,
  mayHoldContainerYard,
  PORT_LAND_CLASSES,
  tileQuays,
  tileYardFences,
} from './kernel/container-yards';
export type {
  EcologyArea,
  EcologyAtlasDoc,
  EcologyCell,
  EcologyResolver,
  Ecoregion,
} from './kernel/ecology-atlas';
export { checkEcologyAtlas, createEcologyResolver } from './kernel/ecology-atlas';
export { ECOLOGY_ATLAS_EXAMPLE, registerEcologyAtlasSchema } from './kernel/ecology-atlas-schema';
export type {
  FloatingHome,
  FloatingHomeWater,
  FloatingWaterSurface,
} from './kernel/floating-homes';
export {
  associateFloatingHomes,
  FLOATING_HOME_LABEL,
  FLOATING_HOME_STYLE,
  floatingWaterLevel,
  floatingWaterSurfaces,
} from './kernel/floating-homes';
export {
  buildingLabels,
  contextLabelAt,
  isLandcoverDesignation,
  landcoverLabel,
} from './kernel/labels';
export type { LandSiteOptions } from './kernel/land-sites';
export { LAND_SITE_COLORS, landSiteProps, prepareLandSites } from './kernel/land-sites';
export type { MapOverrideStructureOptions } from './kernel/map-override-structures';
export { withMapOverrideStructures } from './kernel/map-override-structures';
export {
  isMapOverrideFeature,
  MAP_OVERRIDE_BOARD_CLASS,
  MAP_OVERRIDE_BOARD_TAG,
  MAP_OVERRIDE_COLOR_TAG,
  MAP_OVERRIDE_COVER_CLASS,
  MAP_OVERRIDE_ID_PREFIX,
  MAP_OVERRIDE_MODEL_TAG,
  MAP_OVERRIDE_PROP_CLASS,
  MAP_OVERRIDE_SCALE_TAG,
  MAP_OVERRIDE_STYLE_TAG,
  MAP_OVERRIDE_TAG,
  MAP_OVERRIDE_TRIM_TAG,
  MAP_OVERRIDE_WALL_TAG,
  mapOverrideFeatureId,
} from './kernel/map-override-tags';
export {
  applyMapOverrides,
  MAP_OVERRIDE_CLEAR_SHARE,
  mapOverrideClears,
  mapOverrideCoverage,
  mapOverrideTileKey,
} from './kernel/map-override-tile';
export type {
  MapOverride,
  MapOverrideArea,
  MapOverrideBoard,
  MapOverrideBuilding,
  MapOverrideChange,
  MapOverrideClear,
  MapOverrideFrame,
  MapOverrideGround,
  MapOverrideModel,
  MapOverrideModelGround,
  MapOverridePath,
  MapOverridePathKind,
  MapOverridePoint,
  MapOverrideProp,
  MapOverrideSet,
  MapOverrideSurface,
  ResolvedMapOverride,
  ResolvedMapOverrideBoard,
  ResolvedMapOverrideBuilding,
  ResolvedMapOverrideGround,
  ResolvedMapOverrideModel,
  ResolvedMapOverridePart,
  ResolvedMapOverridePath,
  ResolvedMapOverridePolygon,
  ResolvedMapOverrideProp,
} from './kernel/map-overrides';
export {
  createMapOverrideSet,
  MAP_OVERRIDE_HOST_MODEL_MIN_LEVEL,
  MAP_OVERRIDE_LIMITS,
  MAP_OVERRIDE_MIN_LEVEL,
  mapOverrideContains,
  mapOverrideFrame,
  mapOverridePartContains,
  mapOverridePoint,
  resolveMapOverride,
} from './kernel/map-overrides';
export type { MapOverridesDoc } from './kernel/map-overrides-schema';
export { registerMapOverridesSchema } from './kernel/map-overrides-schema';
export {
  mappedPropExclusions,
  mappedPropRequests,
  overridePropRequests,
} from './kernel/mapped-props';
export type { PartyWalls } from './kernel/party-walls';
export { associatePartyWalls, isAttached } from './kernel/party-walls';
export {
  createPlacesContent,
  type PlacesContent,
  type PlacesContentDocs,
} from './kernel/places';
export type {
  PlateDesignDoc,
  PlateLibrary,
  PlatePattern,
  PlateRearDoc,
  VehiclePlates,
  VehiclePlatesDoc,
} from './kernel/plates';
export {
  createPlateLibrary,
  plateSerial,
  registerVehiclePlatesSchema,
  validateVehiclePlates,
} from './kernel/plates';
export { projectWgs84, unprojectMercator } from './kernel/projection';
export type {
  ProjectedRegion,
  RegionResolver,
  RegionResolverOptions,
  WorldBounds,
} from './kernel/region';
export { createRegionResolver, regionScatterId, regionStyleRules } from './kernel/region';
export {
  REGION_ATLAS_EXAMPLE,
  registerRegionAtlasSchema,
  validateRegionAtlas,
} from './kernel/region-atlas-schema';
export type {
  AtlasRegion,
  AtlasRegionBindings,
  RegionAtlasDefaults,
  RegionAtlasDoc,
} from './kernel/region-atlas-types';
export type {
  RegionalCatalogDoc,
  RegionalContext,
  RegionalLibrary,
  RegionalMatch,
  RegionalProfile,
  RegionalSelection,
  RegionalWater,
  RegionalWildlifePopulation,
} from './kernel/regional-content';
export {
  createRegionalLibrary,
  matchesRegionalProfile,
  regionalRepaintedScatterId,
} from './kernel/regional-content';
export {
  regionalCatalogSchema,
  registerRegionalCatalogSchema,
} from './kernel/regional-content-schema';
export type { RegionalEnvironment, RegionalEnvironmentDocs } from './kernel/regional-environment';
export { createRegionalEnvironment } from './kernel/regional-environment';
export type { RegionalWaterColors } from './kernel/regional-waters';
export type { RoadsideBoardsInput } from './kernel/roadside-boards';
export { roadsideBoards, signageRoad } from './kernel/roadside-boards';
export type {
  SemanticAdapterOptions,
  SemanticBatch,
  TileGeometry,
} from './kernel/semantic-adapter';
export {
  ATTACHED_LABEL,
  landcoverAreaOf,
  OPEN_GROUND_LABEL,
  SHOP_SHELL_CLASS,
  scatterRequestFromTile,
  semanticTileToBatch,
} from './kernel/semantic-adapter';
export type {
  SignCase,
  SignFamily,
  SignIconRule,
  SignLettering,
  SignLine,
  SignLook,
  SignLooksDoc,
  SignPalette,
} from './kernel/sign-looks-schema';
export { registerSignLooksSchema, validateSignLooks } from './kernel/sign-looks-schema';
export type { NamedSign, SignNamer } from './kernel/sign-names';
export { createSignNamer } from './kernel/sign-names';
export type { Signage, SignageProfileAt } from './kernel/signage';
export { createSignage, fictionalNumber } from './kernel/signage';
export type {
  Advertiser,
  AdvertisersDoc,
  SignageArea,
  SignageBoardKind,
  SignageContent,
  SignageCopy,
  SignageDoc,
  SignageLine,
  SignageNight,
  SignagePhone,
  SignageProfile,
  SignageRoad,
  SignageRoadside,
  SignageStorefront,
} from './kernel/signage-schema';
export {
  registerSignageSchemas,
  validateAdvertisers,
  validateSignage,
} from './kernel/signage-schema';
export {
  type PackedSiteGradeGrid,
  packSiteGradeGrid,
  packSiteGradeRegion,
  readSiteGrade,
  readSiteGradeIndex,
  readSiteGradeRegion,
  SITE_GRADE_GRID_LIMIT,
  type SiteGrade,
  type SiteGradeIndex,
  type SiteGradeRegion,
  type SiteGradeRegionDocument,
  unpackSiteGradeGrid,
} from './kernel/site-grades';
export {
  type HistoricalStructureAppearance,
  isHistoricalStructureAppearance,
  isStructureViewingDate,
  isStructureViewingDateInRange,
  isStructureViewingDateRange,
} from './kernel/structure-date';
export {
  guidewayContains,
  STRUCTURE_GUIDEWAY_LIMITS,
  type StructureGuideway,
  type StructureGuidewayProblem,
  structureGuidewayIssues,
  structureGuidewayProblems,
} from './kernel/structure-guideways';
export type {
  StructureCatalogDoc,
  StructureIndex,
  StructureLoadOptions,
  StructureMapRule,
  StructurePlacement,
  StructureQueryOptions,
  StructureRoadReplacement,
  StructureScene,
  StyleSuggestion,
} from './kernel/structure-index';
export {
  createStructureIndex,
  encodeStructureGeohash,
  structurePlacementBounds,
  suggestStructureStyles,
} from './kernel/structure-index';
export { registerStructurePlacementsSchema } from './kernel/structure-index-schema';
export {
  matchMapStructures,
  orientMappedStructure,
  orientMappedStructures,
} from './kernel/structure-matching';
export {
  type LandmarkNightDoc,
  landmarkNightOf,
  registerLandmarkNightSchema,
  structureNightSchema,
} from './kernel/structure-night-schema';
export {
  portalAreaContains,
  portalAreaRing,
  STRUCTURE_PORTAL_CAR,
  STRUCTURE_PORTAL_LIMITS,
  STRUCTURE_PORTAL_REACH,
  type StructurePortal,
  type StructurePortalArea,
  type StructurePortalCar,
  type StructurePortalProblem,
  type StructurePortalStop,
  structurePortalIssues,
  structurePortalProblems,
} from './kernel/structure-portals';
export type { WorldgenQualityPreset } from './kernel/tile-budgets';
export { worldgenBuildingCellSize, worldgenTileBudgetForQuality } from './kernel/tile-budgets';
export type { EdgeDecision } from './kernel/tile-edges';
export {
  analyzeTileEdge,
  analyzeWholeFootprint,
  buildingClipBuffer,
  PROTOMAPS_TILE_BUFFER,
} from './kernel/tile-edges';
export type { WorldgenTileInput, WorldgenTileOutput } from './kernel/tile-generate';
export {
  generateWorldgenTile,
  generateWorldgenTileSteps,
  tileGroundSampler,
} from './kernel/tile-generate';
export { paintsGrass } from './kernel/turf';
export type { WildlifeRangeResolver, WildlifeRangesDoc } from './kernel/wildlife-ranges';
export { createWildlifeRangeResolver, wildlifeRangesSchema } from './kernel/wildlife-ranges';
export type {
  WorldgenWorkerCancel,
  WorldgenWorkerConfigure,
  WorldgenWorkerGenerate,
  WorldgenWorkerHandler,
  WorldgenWorkerPort,
  WorldgenWorkerRequest,
  WorldgenWorkerResult,
} from './kernel/worker-protocol';
export { createWorldgenWorkerHandler } from './kernel/worker-protocol';
export { worshipCrowns } from './kernel/worship';

import { registerBusinessCatalogSchema } from './kernel/business-catalog-schema';
import { registerEcologyAtlasSchema } from './kernel/ecology-atlas-schema';
import { registerMapOverridesSchema } from './kernel/map-overrides-schema';
import { registerVehiclePlatesSchema } from './kernel/plates';
import { registerRegionAtlasSchema } from './kernel/region-atlas-schema';
import { registerRegionalCatalogSchema } from './kernel/regional-content-schema';
import { registerSignLooksSchema } from './kernel/sign-looks-schema';
import { registerSignageSchemas } from './kernel/signage-schema';
import { registerStructurePlacementsSchema } from './kernel/structure-index-schema';
import { registerLandmarkNightSchema } from './kernel/structure-night-schema';
import { registerWildlifeRangesSchema } from './kernel/wildlife-ranges';

// Register the atlas format on import so tooling can validate it.
registerRegionAtlasSchema();
registerEcologyAtlasSchema();
registerWildlifeRangesSchema();
registerRegionalCatalogSchema();
registerBusinessCatalogSchema();
registerSignLooksSchema();
registerSignageSchemas();
registerStructurePlacementsSchema();
registerLandmarkNightSchema();
registerMapOverridesSchema();
registerVehiclePlatesSchema();

export type { StructureDirectory, StructureShard } from './kernel/structure-directory';
export { parseStructureDirectory, structureRegionBounds } from './kernel/structure-directory';

import { registerStructureDirectorySchema } from './kernel/structure-directory';

registerStructureDirectorySchema();
