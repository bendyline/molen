// @bendyline/molen-earth/client — an embeddable real-world 3D view. `mountEarthView` is the whole
// thing behind one call; the pieces it is built from (content loading, worldgen setup, drivable
// cars, flyable aircraft, sky and haze, performance tiers, credits) are exported for hosts that
// compose their own.

// The map override declaration a view takes, and the frame its contents are laid out in. The
// pieces a host composing its own view needs (`createMapOverrideSet`, `withMapOverrides`,
// `withMapOverrideStructures`) are `@bendyline/molen-worldgen-earth`'s.
export {
  type MapOverride,
  type MapOverrideArea,
  type MapOverrideBuilding,
  type MapOverrideClear,
  type MapOverrideFrame,
  type MapOverrideModel,
  type MapOverridePoint,
  type MapOverrideProp,
  type MapOverrideSurface,
  mapOverrideFrame,
  mapOverridePoint,
} from '@bendyline/molen-worldgen-earth/kernel';
export type {
  EarthActorBehaviour,
  EarthActorChange,
  EarthActorLookTarget,
  EarthActorPose,
  EarthActorSettings,
  EarthActorSpec,
  EarthActors,
} from './client/actors';
export {
  EarthAircraft,
  type EarthAircraftOptions,
  type EarthAircraftPlacement,
  type EarthAircraftStage,
  type EarthFlightStatus,
  type EarthInstrument,
  type EarthPilotControls,
} from './client/aircraft';
export {
  type EarthAerodrome,
  type EarthAerodromePoi,
  EarthAirfields,
  type EarthAirfieldsSource,
  type EarthPlace,
  type EarthRunway,
  type EarthRunwayPlacement,
  type EarthRunwayPlacementOptions,
  type EarthWhenNearOptions,
} from './client/airfields';
export type { EarthAirportPopulationHost, EarthAirportStand } from './client/airport-population';
export { EarthAirportPopulation, planAirportApron } from './client/airport-population';
export { createAirportTerrainGrading } from './client/airport-terrain';
export {
  createEarthAirports,
  type EarthAirport,
  type EarthAirportIndex,
  type EarthAirportLayout,
  type EarthAirports,
  withEarthAirports,
} from './client/airports';
export {
  ambientContentFromTypes,
  EarthAmbient,
  type EarthAmbientBudget,
  type EarthAmbientContent,
  type EarthAmbientOptions,
  type EarthAmbientSettings,
  type EarthAmbientStats,
} from './client/ambient';
export {
  observeSemanticTiles,
  SemanticTileBuffer,
  type SemanticTileObserver,
} from './client/ambient-tiles';
export {
  createEarthFog,
  createEarthSky,
  type EarthSkyStyle,
  earthStreamDistance,
  updateEarthFog,
} from './client/atmosphere';
export {
  type EarthCredit,
  earthCredits,
  formatEarthCredits,
  regionalEarthAttribution,
} from './client/attribution';
export {
  createEarthAudio,
  EARTH_AUDIO_ENVIRONMENT,
  type EarthAudio,
  type EarthAudioFrame,
  type EarthAudioOptions,
} from './client/audio';
export { EarthAudioTerrain, type EarthAudioTerrainSample } from './client/audio-terrain';
export { EarthAvatar, type EarthAvatarFrame, type EarthAvatarOptions } from './client/avatar';
export { type ClimateQuery, climateTemperatureC } from './client/climate';
export {
  EARTH_PACK_IDS,
  type EarthContent,
  type EarthWorldgenContent,
  type LoadEarthContentOptions,
  loadEarthContent,
  type OpenPacksFromIndexOptions,
  openPacksFromIndex,
} from './client/content';
export {
  CrashCam,
  type CrashCamFrame,
  type CrashCamPose,
  type CrashCamSubject,
  type CrashCamWorld,
  crashCamSettings,
  type EarthCrashCamOptions,
} from './client/crash-cam';
export { afterPreparation } from './client/deferred';
export { earthDetailLevel, earthDetailPackage } from './client/detail-levels';
export {
  EarthDioramaDirector,
  type EarthDioramaOptions,
  type EarthDioramaSpec,
  type EarthDioramas,
} from './client/dioramas';
export {
  type EarthCacheStats,
  type EarthCameraState,
  type EarthCameraTarget,
  type EarthConsoleOptions,
  type EarthFrame,
  type EarthInteractable,
  type EarthInteraction,
  type EarthInteractionSettings,
  type EarthMarker,
  type EarthModeOptions,
  type EarthOwnedVehicles,
  type EarthTerrainSource,
  type EarthVehiclePose,
  type EarthVehicleSpec,
  type EarthVehicleStatus,
  type EarthView,
  type EarthViewEvents,
  type EarthViewMode,
  type EarthViewOptions,
  type EarthViewStats,
  type EarthViewStyle,
  type EarthWalker,
  type EarthWalkerPose,
  earthOrbitMaxRange,
  mountEarthView,
} from './client/earth-view';
export type { EarthFleet, EarthFleetContent, EarthFleetOptions } from './client/fleet';
export { createEarthFleet } from './client/fleet';
export { composeEarthGroundGrading } from './client/ground-grading';
export {
  type EarthHarborBoatType,
  type EarthHarborBudget,
  type EarthHarborStats,
  EarthHarbors,
  type EarthHarborsOptions,
} from './client/harbors';
export {
  type EarthLocality,
  type EarthLocateOptions,
  type EarthLocation,
  EarthLocator,
  type EarthStreet,
  type EarthStreetSource,
  placeExtent,
} from './client/locator';
export {
  EARTH_EXPOSURE,
  EARTH_LIGHTING,
  EARTH_SHADOW_CASTER_HEIGHT,
  EARTH_SKY_DOME,
  EARTH_SKY_PALETTE,
  EARTH_TONE_MAPPING,
  EARTH_WATER_COLOR,
  earthHazeColor,
  earthNightFactor,
  earthShadowFocus,
} from './client/look';
export {
  type ModelArchiveOptions,
  type ModelArchivesDoc,
  type OpenModelArchive,
  withModelArchives,
} from './client/model-archives';
export {
  EarthMapScreen,
  EarthMovingMap,
  type EarthMovingMapPose,
  type EarthMovingMapView,
  type EarthMovingMapViewOptions,
} from './client/moving-map';
export {
  type EarthLampField,
  EarthNightLighting,
  type EarthNightLightingFrame,
  type EarthNightLightingOptions,
} from './client/night-lighting';
export {
  bindMapOverrideEntities,
  bindMapOverrides,
  type EarthBuildingHit,
  type EarthOverride,
  type EarthOverrideActor,
  type EarthOverrideScene,
  type EarthOverrides,
  type EarthOverrideVehicle,
  MAP_OVERRIDE_REFRESH_MARGIN,
  type MapOverrideBinding,
  type MapOverrideBindingChange,
  type MapOverrideEntities,
  type MapOverrideEntitySinks,
} from './client/overrides';
export {
  type EarthEjectionSeat,
  EarthParachute,
  type EarthParachuteControls,
  type EarthParachuteEnvironment,
  type EarthParachutePhase,
  type EarthParachuteStatus,
} from './client/parachute';
export {
  createEarthAdmissionGovernor,
  createEarthMemoryGuard,
  EARTH_BACKLOG_MS,
  EARTH_CALIBRATION_QUALITY,
  EARTH_INDEPENDENT_LAYERS,
  EARTH_QUALITY_CALIBRATION_MS,
  type EarthAdmissionLimits,
  type EarthDeviceMemory,
  type EarthFixedQuality,
  type EarthPerformanceTier,
  earthAdmission,
  earthArrivalAdmission,
  earthFixedObjectPixelError,
  earthFixedPixelRatio,
  earthFixedPreset,
  earthInitialQualityLevel,
  earthMemoryBudget,
  earthPerformanceTier,
  earthPixelRatio,
  earthQualityLevel,
  earthTerrainBudget,
  earthTerrainCacheBudget,
  earthWorldgenCacheBytes,
} from './client/performance';
export {
  createEarthPrefetcher,
  createMotionEstimator,
  type EarthPrefetchArchives,
  type EarthPrefetcher,
  type EarthPrefetcherDeps,
  type EarthPrefetchLevels,
  type EarthPrefetchOptions,
  type EarthPrefetchPoint,
  type EarthPrefetchResult,
  type EarthPrefetchRole,
  type EarthPrefetchStats,
  type EarthPrefetchTarget,
  earthPrefetchTargets,
  extrapolateTrack,
} from './client/prefetch';
export { createEarthTilePreloader } from './client/preload';
export {
  EARTH_RAIL_TOP,
  EarthRailNetwork,
  type EarthRailStop,
  type EarthTrackTags,
  isLightRailTrack,
  isRunningTrack,
} from './client/rail';
export { createRegionalGroundColor } from './client/regional-ground';
export { createEarthRoadAlignments, type EarthRoadAlignments } from './client/road-alignments';
export {
  createEarthRoadSigns,
  type EarthRoadSignContent,
  type EarthRoadSigns,
} from './client/road-signs';
export { createEarthSiteGrading, type EarthSiteGrades } from './client/site-grades';
export { createSnowPace } from './client/snow';
export {
  loadSoundscapeCatalog,
  type SoundscapeContext,
  type SoundscapeEntry,
  selectSoundscape,
  soundscapeLevel,
} from './client/soundscape-catalog';
export {
  StreetLife,
  type TrafficCulture,
  trafficByHour,
  trafficCulture,
} from './client/street-life';
export {
  type EarthTrain,
  type EarthTrainCar,
  type EarthTrainKind,
  type EarthTrainStatus,
  EarthTrains,
  type EarthTrainsOptions,
} from './client/trains';
export {
  type EarthSpawnOptions,
  EarthVehicles,
  type EarthVehiclesOptions,
} from './client/vehicles';
export { EARTH_WATER_CONDITIONS, EarthWater } from './client/water';
export { type EarthWaterFeatures, earthWaterMeshOptions } from './client/water-features';
export { EarthWildlife, type EarthWildlifeStats } from './client/wildlife';
export {
  type CreateEarthWorldgenOptions,
  createEarthWorldgen,
  type EarthViewWorkers,
  type EarthWorldgen,
  generationWorkers,
  surfaceWorkers,
} from './client/worldgen';
