// @bendyline/molen-earth/client — an embeddable real-world 3D view. `mountEarthView` is the whole
// thing behind one call; the pieces it is built from (content loading, worldgen setup, drivable
// cars, flyable aircraft, sky and haze, performance tiers, credits) are exported for hosts that
// compose their own.

// A board's faces, as a host composes them (`MapOverrideBoard`), without the worldgen kernel.
export type {
  BoardFace,
  BoardGraphic,
  BoardMount,
} from '@bendyline/molen-worldgen/kernel';
export type { MapOverrideBoard } from '@bendyline/molen-worldgen-earth/kernel';
// The map override declaration a view takes, and the frame its contents are laid out in. The
// pieces a host composing its own view needs (`createMapOverrideSet`, `withMapOverrides`,
// `withMapOverrideStructures`) are `@bendyline/molen-worldgen-earth`'s.
export {
  type MapOverride,
  type MapOverrideArea,
  type MapOverrideBuilding,
  type MapOverrideClear,
  type MapOverrideFrame,
  type MapOverrideGround,
  type MapOverrideModel,
  type MapOverrideModelGround,
  type MapOverridePath,
  type MapOverridePathKind,
  type MapOverridePoint,
  type MapOverrideProp,
  type MapOverrideSurface,
  mapOverrideFrame,
  mapOverridePoint,
} from '@bendyline/molen-worldgen-earth/kernel';
export {
  EARTH_ACTOR_FEATURES,
  type EarthActorBehaviour,
  type EarthActorChange,
  type EarthActorExpression,
  type EarthActorFeatures,
  type EarthActorIk,
  type EarthActorLookTarget,
  type EarthActorPose,
  type EarthActorSettings,
  type EarthActorSpec,
  type EarthActors,
} from './client/actors';
export {
  EarthAircraft,
  type EarthAircraftOptions,
  type EarthAircraftPlacement,
  type EarthAircraftStage,
  type EarthFlightHold,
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
export type {
  EarthAirportFacilities,
  EarthAirportFacilityBuilding,
  EarthAirportStandKind,
  EarthAirportStandRecord,
} from './client/airport-facilities';
export {
  EarthAirportLights,
  type EarthAirportLightsOptions,
  runwayLights,
} from './client/airport-lights';
export type {
  EarthAirportPopulationHost,
  EarthAirportStand,
  EarthParkedAircraft,
} from './client/airport-population';
export {
  airportStandClear,
  EarthAirportPopulation,
  planAirportApron,
  planAirportStands,
} from './client/airport-population';
export { createAirportTerrainGrading } from './client/airport-terrain';
export { EarthAirportTurnrounds, turnroundScene } from './client/airport-turnrounds';
export {
  createEarthAirports,
  type EarthAirport,
  type EarthAirportAugmentOptions,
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
  type EarthTrafficClosure,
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
  earthDomeHorizon,
  earthDomeSky,
  earthHazeHorizon,
  earthStreamDistance,
  earthWeatherHaze,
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
export {
  EarthAvatar,
  type EarthAvatarFrame,
  type EarthAvatarOptions,
  type FigureWater,
} from './client/avatar';
export {
  type EarthBuildingSearchOptions,
  type EarthBuildingSearchSource,
  type EarthTileSource,
  findEarthBuildings,
} from './client/building-search';
export {
  BUILDINGS_LIMIT,
  BUILDINGS_MAX_RADIUS,
  BUILDINGS_RADIUS,
  type EarthBuildingChange,
  type EarthBuildingQuery,
  type EarthWalkerBuilding,
  WALKER_BUILDING_REACH,
} from './client/buildings';
export {
  checkEarthCableway,
  EARTH_CABLEWAY_LIMITS,
  type EarthCableway,
  type EarthCablewayKind,
  type EarthCablewayStatus,
  type EarthCableways,
} from './client/cableways';
export { type ClimateQuery, climateTemperatureC } from './client/climate';
// Clips: the last seconds of a view, kept to replay and export (see clip.ts).
export {
  blendCamera,
  EARTH_CLIP_FORMAT,
  type EarthClip,
  type EarthClipCableway,
  type EarthClipCamera,
  type EarthClipEnvironment,
  type EarthClipEvent,
  type EarthClipFigure,
  type EarthClipFrame,
  type EarthClipScene,
  type EarthClipWildlife,
} from './client/clip';
export {
  createClipVideoSource,
  type EarthClipFrameContext,
  type EarthClipIncompleteFrame,
  type EarthClipVideoOptions,
  type EarthClipVideoSource,
} from './client/clip-export';
export {
  decodeEarthClip,
  EARTH_CLIP_FILE_FORMAT,
  encodeEarthClip,
} from './client/clip-file';
export {
  EARTH_PLAYBACK_CAMERAS,
  type EarthPlayback,
  type EarthPlaybackCamera,
  type EarthPlaybackOptions,
  earthClipStart,
  PLAYBACK_NEAR,
  type PlaybackReadiness,
} from './client/clip-playback';
export {
  createEarthRecorder,
  EARTH_LOW_MEMORY_RECORDING_BYTES,
  EARTH_RECORDER_MAX_SECONDS,
  type EarthRecorder,
  type EarthRecorderFrame,
  type EarthRecorderOptions,
  type EarthRecorderSpan,
  type EarthRecorderSpanLoss,
} from './client/clip-recorder';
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
  BASE_SLACK as COURSE_BASE_SLACK,
  CourseWatch,
  type Crossing as CourseCrossing,
  type CrossingGate as CourseCrossingGate,
  type CrossingPoint as CourseCrossingPoint,
  MAX_STEP as COURSE_MAX_STEP,
  MISS_REACH as COURSE_MISS_REACH,
} from './client/course-crossing';
export {
  checkEarthCourse,
  EARTH_COURSE_LIMITS,
  type EarthCourse,
  type EarthCourseBarrier,
  type EarthCourseCrossing,
  type EarthCourseGate,
  type EarthCourseGateState,
  type EarthCourseGateStyle,
  type EarthCourseSign,
  type EarthCourses,
} from './client/courses';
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
export type { EarthDioramaSceneLoadOptions } from './client/diorama-scenes';
export {
  type EarthDioramaContent,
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
  type EarthObserver,
  type EarthOwnedVehicles,
  type EarthRiding,
  type EarthTerrainSource,
  type EarthTrainRequest,
  type EarthVehicleDamage,
  type EarthVehicleDamageState,
  type EarthVehiclePartDamage,
  type EarthVehiclePose,
  type EarthVehicleSpec,
  type EarthVehicleStatus,
  type EarthView,
  type EarthViewCover,
  type EarthViewEvents,
  type EarthViewMode,
  type EarthViewOptions,
  type EarthViewReadiness,
  type EarthViewRides,
  type EarthViewStats,
  type EarthViewStyle,
  type EarthViewTrains,
  type EarthWalker,
  type EarthWalkerPose,
  earthOrbitMaxRange,
  mountEarthView,
} from './client/earth-view';
// Replays: cameras, the cinematic cut, and a controller for a host's panel (see replay-*.ts).
export {
  type EarthFilmReplayOptions,
  earthFilmReplayShots,
  earthFilmReplaySpec,
} from './client/film-replay';
export type {
  EarthFleet,
  EarthFleetContent,
  EarthFleetOptions,
  EarthHarborFleet,
} from './client/fleet';
export { createEarthFleet, createEarthHarborFleet } from './client/fleet';
export { composeEarthGroundGrading } from './client/ground-grading';
export {
  EarthGroundSurface,
  type EarthGroundSurfaceOptions,
  landGround,
  roadGround,
} from './client/ground-surface';
export {
  EARTH_GUIDEWAY_BEAM,
  type EarthGuidewayStation,
  EarthGuideways,
  type EarthGuidewaysOptions,
  earthGuidewayStations,
  guidewayProfile,
} from './client/guideway';
export {
  type EarthBerthState,
  type EarthHarborBoatType,
  type EarthHarborBudget,
  type EarthHarborStats,
  EarthHarbors,
  type EarthHarborsOptions,
  type EarthMooredBoat,
} from './client/harbors';
export { earthInlandSeas } from './client/inland-seas';
export {
  type EarthLandcoverPatches,
  withEarthLandcoverPatches,
} from './client/landcover-patches';
export { type EarthLevelGround, readEarthLevelGround } from './client/level-ground';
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
  EARTH_HAZE,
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
  type EarthMapDestination,
  type EarthMapDistanceUnit,
  EarthMapScreen,
  EarthMovingMap,
  type EarthMovingMapOptions,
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
  type EarthObserverPose,
  OBSERVER_CLEARANCE_M,
  OBSERVER_CUT_M,
  OBSERVER_EXTRAPOLATE_S,
  OBSERVER_SETTLE_S,
} from './client/observer';
export {
  type EarthOverridePreviewFrame,
  type EarthOverridePreviewHost,
  EarthOverridePreviews,
  type EarthPreviewFootprint,
} from './client/override-preview';
export {
  bindMapOverrideEntities,
  bindMapOverrides,
  EARTH_OVERRIDE_FEATURES,
  type EarthBuildingDoor,
  type EarthBuildingHit,
  type EarthBuildingInterior,
  type EarthOverride,
  type EarthOverrideActor,
  type EarthOverrideFeatures,
  type EarthOverridePreview,
  type EarthOverridePreviewOptions,
  type EarthOverridePreviewShape,
  type EarthOverrideScene,
  type EarthOverrides,
  type EarthOverrideVehicle,
  MAP_OVERRIDE_REFRESH_MARGIN,
  type MapOverrideBinding,
  type MapOverrideBindingChange,
  type MapOverrideEntities,
  type MapOverrideEntitySinks,
  validateEarthOverride,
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
  EARTH_LOW_MEMORY_BUDGET,
  EARTH_QUALITY_CALIBRATION_MS,
  EARTH_UPGRADE_DELAY_MS,
  EARTH_WIDE_FAR_SHADOW,
  type EarthAdmissionLimits,
  type EarthDeviceMemory,
  type EarthFixedQuality,
  type EarthNightBudget,
  type EarthNightLights,
  type EarthPerformanceTier,
  earthAdmission,
  earthArrivalAdmission,
  earthFixedFarShadow,
  earthFixedObjectPixelError,
  earthFixedPixelRatio,
  earthFixedPreset,
  earthFixedTerrainBudget,
  earthInitialQualityLevel,
  earthLowMemoryAdmission,
  earthLowMemoryDevice,
  earthMemoryBudget,
  earthNightBudget,
  earthPerformanceTier,
  earthPixelRatio,
  earthQualityLevel,
  earthRenderProfile,
  earthShadowCeiling,
  earthShadowReservation,
  earthTerrainBudget,
  earthTerrainCacheBudget,
  earthTerrainFades,
  earthUpgradeCost,
  earthWorldgenCacheBytes,
} from './client/performance';
export {
  createEarthPlates,
  type EarthPlateSubject,
  type EarthPlates,
  type EarthPlatesOptions,
  type EarthPlatesStats,
} from './client/plates';
export {
  createPortalFloor,
  type EarthPortalFrame,
  type EarthPortalInfo,
  type EarthPortalReach,
  type EarthPortalScene,
  type EarthPortalStopRef,
  EarthPortals,
  type EarthPortalsOptions,
  type EarthPortalTransit,
  portalModelToWorld,
  portalPrompt,
  portalWorldToModel,
} from './client/portals';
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
  type EarthRailGuidewayStation,
  type EarthRailGuideways,
  EarthRailNetwork,
  type EarthRailStop,
  type EarthTrackTags,
  isLightRailTrack,
  isMonorailTrack,
  isRunningTrack,
} from './client/rail';
export {
  fitFov,
  REGARD_FOV,
  type RegardBaseShot,
  RegardCamera,
  type RegardCameraOptions,
  type RegardShot,
  RegardShotCamera,
  regardDistance,
  shortSideFov,
} from './client/regard-camera';
export {
  createRegionalGrass,
  createRegionalGroundColor,
  earthRegionalLook,
} from './client/regional-ground';
export {
  createRegionalWaterTint,
  type RegionalWaterTint,
  type RegionalWaterTintOptions,
} from './client/regional-water';
export {
  EARTH_REPLAY_FOV,
  EARTH_REPLAY_PROFILES,
  type EarthCinematicOptions,
  type EarthClipRange,
  type EarthReplayAdjust,
  EarthReplayCamera,
  type EarthReplayCameraSpec,
  type EarthReplayChaseShot,
  type EarthReplayOrbitShot,
  type EarthReplayPlan,
  type EarthReplayPose,
  type EarthReplayProfile,
  type EarthReplayRecordedShot,
  type EarthReplayRegardShot,
  type EarthReplayScene,
  type EarthReplaySeatShot,
  type EarthReplayShot,
  earthClipProfiles,
  earthReplayShotAt,
  earthReplaySpec,
  planEarthReplay,
} from './client/replay-camera';
export {
  createEarthReplayController,
  EARTH_REPLAY_FEATURES,
  type EarthReplayController,
  type EarthReplayControllerOptions,
  type EarthReplayExportOptions,
  type EarthReplayExportResult,
  type EarthReplayExportState,
  type EarthReplayFeatures,
  type EarthReplayMountRequest,
  type EarthReplayState,
  type EarthReplayView,
} from './client/replay-controller';
export {
  analyzeEarthClip,
  directEarthReplay,
  type EarthClipBeat,
} from './client/replay-director';
export {
  describeEarthClipSubject,
  EARTH_CLIP_PLAYER,
  type EarthClipSubjectInfo,
  type EarthClipSubjectKind,
  earthClipSubject,
} from './client/replay-subject';
export {
  type EarthResourceReport,
  earthResourceReport,
  updateEarthDetail,
} from './client/resource-report';
export {
  type EarthRideEnd,
  type EarthRideFrame,
  type EarthRideScene,
  type EarthRideSeat,
  type EarthRideStatus,
  EarthRides,
  type EarthRidesOptions,
  RIDE_EYE_HEIGHT,
  rideSeatId,
} from './client/rides';
export {
  createEarthRoadAlignments,
  type EarthRoadAlignmentDocument,
  type EarthRoadAlignments,
} from './client/road-alignments';
export {
  createEarthRoadSigns,
  type EarthRoadSignContent,
  type EarthRoadSigns,
} from './client/road-signs';
export type { EarthDriveHold, RouteDriveOptions } from './client/route-driver';
export {
  earthPrevailingWind,
  type SailPose,
  type SailState,
  SailTrimmer,
  type SailTrimTarget,
  sailTrimTarget,
} from './client/sail-trim';
export {
  type CreateSharedEarthWorker,
  type EarthWorkerRole,
  type SharedEarthWorkers,
  type SharedEarthWorkersOptions,
  sharedEarthWorkers,
} from './client/shared-workers';
export {
  createEarthSiteGradeRegions,
  type EarthSiteGradeRegionOptions,
} from './client/site-grade-regions';
export {
  createEarthSiteGrading,
  createEarthSiteGradingStages,
  type EarthSiteGradeRegions,
  type EarthSiteGrades,
} from './client/site-grades';
export {
  EarthSiteSurvey,
  type EarthSurveySources,
  type SurveyedTiles,
  type SurveyedWater,
  type SurveyedWay,
  surveyEarth,
  surveyWayKind,
  surveyWayWidth,
} from './client/site-survey';
// Typical skies by region, season and hour, from a built-in climate table (no live weather).
export {
  EARTH_DAY_KINDS,
  type EarthDayKind,
  type EarthSkySeason,
  type EarthTypicalDay,
  earthSkyClimate,
  earthSkySeason,
  earthTypicalWeather,
  type SkyClimateClass,
  type SkyClimatePlace,
  TYPICAL_MIDDLE,
  type TypicalWeatherOptions,
} from './client/sky-climate';
// A host's clock for the sky (EarthView.setSkyClock): its instant and rate.
export {
  type EarthSkyClock,
  type EarthSkyClockState,
  SKY_CLOCK_MAX_MS,
  SKY_CLOCK_MAX_RATE,
  SKY_CLOCK_MIN_MS,
} from './client/sky-clock';
export { createSnowPace } from './client/snow';
export {
  loadSoundscapeCatalog,
  type SoundscapeContext,
  type SoundscapeEntry,
  type SoundscapeSettlement,
  selectSoundscape,
  soundscapeLevel,
  soundscapeSettlement,
} from './client/soundscape-catalog';
export {
  type EarthDirectedPoint,
  type EarthDirectedScene,
  type EarthDirectedShot,
  type EarthDirection,
  type EarthDirectionOutcome,
  EarthStage,
  type EarthStageEvent,
  type EarthStageFrame,
  type EarthStageHost,
  type EarthStageOutcome,
  type EarthStagePlayback,
  type EarthStagePlayOptions,
  type EarthStagePreloadPose,
  type EarthStagePrepareOptions,
  type EarthStageRunwayOptions,
  type EarthStageRunwaySource,
  type EarthStageScene,
  type EarthStageState,
  type EarthViewStage,
  earthViewStage,
  STAGE_AIRLINERS,
  stageRunwayOptions,
} from './client/stage';
export {
  StageActor,
  type StageCastFrame,
  type StageCastHost,
} from './client/stage-cast';
export {
  EARTH_FILM_REGARD_EASE,
  EARTH_FILM_SHOTS,
  EARTH_STAGE_FEATURES,
  type EarthFilming,
  type EarthFilmLogEntry,
  type EarthFilmOptions,
  type EarthFilmOutcome,
  type EarthFilmRegard,
  type EarthFilmRegardState,
  type EarthFilmShot,
  type EarthFilmShotName,
  earthFilmDistance,
  earthFilmSequenceShot,
  earthFilmShot,
  StageFilm,
} from './client/stage-film';
export {
  createStagePath,
  type MonotoneCurve,
  monotoneCurve,
  type StagePath,
  type StagePathFrame,
  type StagePose,
} from './client/stage-path';
export {
  runwayArrivalSequence,
  runwayDepartureSequence,
  STAGE_AIRLINER,
  type StageRunwayOptions,
} from './client/stage-runway';
export {
  EARTH_SEQUENCE_FORMAT,
  EARTH_SEQUENCE_PRIMER,
  type EarthSequenceCast,
  type EarthSequenceDatum,
  type EarthSequenceDoc,
  type EarthSequenceFixedShot,
  type EarthSequenceFlybyShot,
  type EarthSequenceFollowShot,
  type EarthSequenceKey,
  type EarthSequenceMarker,
  type EarthSequencePlace,
  type EarthSequenceShot,
  type EarthSequenceSpectatorShot,
  type EarthSequenceTrackKey,
  type EarthSequenceTrackShot,
  type EarthSequenceValidation,
  earthSequenceLength,
  earthSequenceSchema,
  earthShotEnd,
  lintEarthSequence,
  validateEarthSequence,
} from './client/stage-sequence';
export {
  resolveStagePlace,
  type StageCameraPose,
  StageShotCamera,
  type StageShotScene,
  type StageShotSubject,
} from './client/stage-shots';
export {
  StreetLife,
  type TrafficCulture,
  trafficByHour,
  trafficCulture,
} from './client/street-life';
export {
  type EarthStrike,
  STRIKE_CLEAR_MARGIN,
  STRIKE_CONTACT_SLOP,
  STRIKE_HEIGHT_REACH,
  STRIKE_MIN_SPEED,
  STRIKE_PERSON_RADIUS,
  type StrikeOutline,
  type StrikePerson,
  type StrikeVehicle,
  StrikeWatch,
  strikeSearchRadius,
} from './client/strikes';
export {
  type EarthTrain,
  type EarthTrainCar,
  type EarthTrainEvent,
  type EarthTrainKind,
  type EarthTrainStatus,
  EarthTrains,
  type EarthTrainsOptions,
} from './client/trains';
export {
  EARTH_HEAVY_TYPE_BYTES,
  type EarthTypeSummary,
  earthTypeHasLivery,
  earthTypeLiveryRoles,
  earthTypeSummary,
  readTypeLibrary,
  summarizeEarthType,
  TYPE_CATALOG_ROLE,
  withTypeCatalog,
} from './client/type-catalog';
export {
  type EarthMooringSource,
  type EarthSailStatus,
  type EarthSpawnOptions,
  type EarthTrafficOccupants,
  EarthVehicles,
  type EarthVehiclesOptions,
  type VehicleHandling,
  vehicleHandlingLabel,
} from './client/vehicles';
export {
  type EarthEffectsRenderer,
  type EarthScreenEffects,
  EarthViewEffects,
  type EarthViewEffectsOptions,
  type EarthWakeTarget,
  earthBloom,
  earthDrawsOffscreen,
} from './client/view-effects';
export {
  type EarthViewInsets,
  type EarthViewInsetsOptions,
  viewInsetShift,
} from './client/view-insets';
export { EARTH_WATER_CONDITIONS, type EarthWalkerWater, EarthWater } from './client/water';
export {
  type EarthWaterFeatures,
  earthWaterMeshOptions,
  selectEarthWaterFeatures,
  withEarthWaterShorelines,
} from './client/water-features';
export { EarthWildlife, type EarthWildlifeStats } from './client/wildlife';
export {
  type CreateEarthWorldgenOptions,
  createEarthWorldgen,
  type EarthViewWorkers,
  type EarthWorldgen,
  generationWorkers,
  surfaceWorkers,
} from './client/worldgen';
// Site fitting, as `@bendyline/molen-earth/sites` (pure) offers it.
export {
  type EarthSurvey,
  type EarthSurveyLandmark,
  type EarthSurveyOverride,
  type EarthSurveyQuery,
  type EarthSurveyWater,
  type EarthSurveyWay,
  type EarthSurveyWayKind,
  fitSite,
  SITE_FIT_SETBACKS,
  type SiteFit,
  type SiteFitAbsorbed,
  type SiteFitArea,
  type SiteFitBlocker,
  type SiteFitBlockerKind,
  type SiteFitRelief,
  type SiteFitRequest,
  type SiteFitSeed,
  type SiteFitSetback,
  type SiteFitSize,
  SURVEY_MAX_RADIUS,
  SURVEY_RADIUS,
} from './sites';
