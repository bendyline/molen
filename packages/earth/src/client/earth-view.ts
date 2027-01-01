import { type BoatEnvironment, sampleWaves } from '@bendyline/molen-kernel/boats';
import {
  type BoatData,
  type GlassData,
  type InputSettings,
  type LiveryData,
  type LiveryRoleMarking,
  type LiveryVariant,
  liveryRoles,
  type Quat,
  type VehicleData,
  type WaterSettings,
  type WeatherData,
} from '@bendyline/molen-schema';
import { EarthAirportLights } from './airport-lights';
import {
  CrashCam,
  type CrashCamSubject,
  type CrashCamWorld,
  crashCamSettings,
  type EarthCrashCamOptions,
} from './crash-cam';
import { EarthNightLighting } from './night-lighting';
import { type EarthObserverPose, ObserverRig } from './observer';
import { type EarthStrike, StrikeWatch, strikeSearchRadius } from './strikes';
import { EARTH_WATER_CONDITIONS, type EarthWalkerWater, EarthWater } from './water';

// mountEarthView: one call that turns a canvas into an explorable real-world 3D view. It composes
// the viewer, the streamed terrain pyramid (in a metric frame at the viewed latitude), semantic
// layers with worldgen buildings, street surfaces and parked cars, orbit/walk/drive/fly
// navigation and a host-fed observer camera (observer.ts), world markers, sky and haze, and
// adaptive quality — and owns its frame loop, events
// and full teardown. Hosts speak latitude/longitude; world meters stay inside.

import { AmbientFigures, type WalkerView } from '@bendyline/molen-ambient/client';
import {
  AdaptiveQualityController,
  type AdaptiveQualityReason,
  type AssetProvider,
  applyEnvironment,
  createMaterialLayers,
  createNightGlowMaterialAsync,
  createViewer,
  type EnvironmentData,
  type LensSettings,
  type MolenClient,
  observePageActivity,
  type ReflectionSubject,
  type RendererBackendPreference,
  resolveLens,
  type ShadowSubject,
} from '@bendyline/molen-client';
import {
  type AircraftCameraPose,
  type AircraftInstrumentDisplay,
  bindAircraftCockpitPointer,
  createAircraftInstrumentDisplay,
  type PilotMotionOverrides,
  type PilotMotionTuning,
  pilotMotionTuning,
} from '@bendyline/molen-client/aircraft';
import { type AudioLayer, createTimelineBackend } from '@bendyline/molen-client/audio';
import {
  type ConsoleSubject,
  createVehicleConsole,
  type VehicleConsole,
} from '@bendyline/molen-client/console';
import {
  type ControlsModel,
  createControlsModel,
  type HostControlGroup,
} from '@bendyline/molen-client/controllers';
import {
  createMarkerLayer,
  type MarkerLayer,
  type MarkerScreenPosition,
  type MarkerSpec,
  projectWorldToScreen,
} from '@bendyline/molen-client/markers';
import {
  AIRCRAFT_FLYBY,
  applyCameraLookDelta,
  cameraForward,
  collisionObstruction,
  createTouchJoystick,
  FlybyCamera,
  type FlybySight,
  FollowController,
  type NavigationInput,
  NavigationInputSource,
  type NavigationKeyTarget,
  type NavigationPose,
  OrbitController,
  SWIM_DEPTH,
  type TouchJoystick,
  VEHICLE_FLYBY,
  ViewZoom,
  viewNeedsImmediateUpdate,
  WALK_EYE_HEIGHT,
  WALK_PLACEMENT_RADIUS,
  WalkCollision,
  WalkController,
  zoomedFov,
} from '@bendyline/molen-client/navigation';
import {
  FIGURE_STROKE_LENGTH,
  type FigureData,
  type FigureStyle,
} from '@bendyline/molen-figures/client';
import { Aircraft, AircraftState } from '@bendyline/molen-kernel/aircraft';
import {
  Mountable,
  Mounted,
  Vehicle,
  VehicleState,
  vehicleLocalPoint,
} from '@bendyline/molen-kernel/vehicles';
import {
  setBoostMode as setWorldBoostMode,
  Transform,
  Weather,
  World,
  weatherOf,
} from '@bendyline/molen-kernel/world';
import type { BakedMaterialStore } from '@bendyline/molen-materials';
import {
  type BlockCache,
  type BlockCacheStats,
  cachingDocumentFetch,
} from '@bendyline/molen-pack/cache';
import {
  cachingArchiveOpener,
  createDefaultTerrainSemanticRenderer,
  createProfiledTerrainPackageSemanticLayers,
  createTerrainGroundMaterialAsync,
  createTerrainGroundTextureMaterialAsync,
  createTerrainPackagePyramidStream,
  createTerrainPavementMaterialAsync,
  createTerrainSurfaceRenderer,
  createTerrainSurfaceWorkerPool,
  createTerrainWaterMaterialAsync,
  createTerrainWaterTone,
  sampleTerrainTunnel,
  setTerrainGroundOrigin,
  setTerrainGroundSnow,
  setTerrainPavementRailFootprint,
  setTerrainPavementRain,
  setTerrainWaterTime,
  type TerrainPyramidBudget,
  type TerrainPyramidHeightSource,
  type TerrainPyramidStream,
  type TerrainPyramidStreamPressure,
  type TerrainPyramidTileLayer,
  type TerrainPyramidView,
  type TerrainQualityPreset,
  type TerrainRoadGrading,
  type TerrainSurfaceRenderer,
  type TerrainTileArchive,
  type TerrainWaterMaterial,
  type TerrainWaterStages,
  terrainPyramidBudgetForQuality,
} from '@bendyline/molen-terrain/client';
import {
  type TerrainPackageDescriptor,
  type TerrainWaterFeature,
  terrainPackageMetersPerUnit,
  terrainPyramidTileKey,
  wgs84ToWorld,
  worldToWgs84,
} from '@bendyline/molen-terrain/kernel';
import {
  BuildingDetailBudget,
  createBuildingWeatheringAsync,
  createNightWindowMaterialAsync,
  createScatterMaterialAsync,
  createStreamingSignMaterial,
  type ScreenSpaceLodPolicy,
  type StructureStreamingOptions,
  type StructureStreamingStats,
} from '@bendyline/molen-worldgen/client';
import {
  type StructureTerrainSampler,
  withMapOverrides,
} from '@bendyline/molen-worldgen-earth/client';
import {
  createMapOverrideSet,
  isStructureViewingDate,
  type StructureIndex,
  withMapOverrideStructures,
} from '@bendyline/molen-worldgen-earth/kernel';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { fitSite, type SiteFit, type SiteFitRequest } from '../sites/site-fit';
import {
  type EarthSurvey,
  type EarthSurveyQuery,
  SURVEY_MAX_RADIUS,
  SURVEY_RADIUS,
} from '../sites/survey';
import {
  type EarthActorChange,
  EarthActorDirector,
  type EarthActorSettings,
  type EarthActors,
  type EarthActorViewer,
} from './actors';
import {
  EarthAircraft,
  type EarthAircraftPlacement,
  type EarthFlightHold,
  type EarthFlightStatus,
  type EarthInstrument,
} from './aircraft';
import { EarthAirfields, type EarthPlace } from './airfields';
import { TURNROUND_SCENES } from './airport-facilities';
import { airportStandClear, EarthAirportPopulation } from './airport-population';
import { createAirportTerrainGrading } from './airport-terrain';
import { EarthAirportTurnrounds } from './airport-turnrounds';
import { withEarthAirports } from './airports';
import {
  ambientContentFromTypes,
  ambientDensity,
  EarthAmbient,
  type EarthAmbientSettings,
  type EarthAmbientStats,
  type EarthTrafficClosure,
} from './ambient';
import { observeSemanticTiles, SemanticTileBuffer } from './ambient-tiles';
import {
  createEarthFog,
  createEarthSky,
  EARTH_SUN_AZIMUTH,
  EARTH_SUN_ELEVATION,
  type EarthSkyStyle,
  earthDomeHorizon,
  earthDomeSky,
  earthHazeHorizon,
  earthSunDirection,
  earthWeatherHaze,
  updateEarthFog,
} from './atmosphere';
import { type EarthCredit, earthCredits, regionalEarthAttribution } from './attribution';
import { createEarthAudio, type EarthAudio, type EarthAudioOptions } from './audio';
import { EarthAudioTerrain, type EarthAudioTerrainSample } from './audio-terrain';
import { BoatAutopilot, DriveAutopilot, driveAutopilotBody, WalkAutopilot } from './autopilot';
import { type EarthAvatarFrame, figureSwimDepth, seatedPose } from './avatar';
import { type EarthBuildingSearchSource, findEarthBuildings } from './building-search';
import {
  type EarthBuildingChange,
  type EarthBuildingQuery,
  EarthBuildingWatch,
  type EarthWalkerBuilding,
  earthBuildingHit,
  queryEarthBuildings,
  WALKER_BUILDING_REACH,
  walkerBuildingAt,
} from './buildings';
import { EarthCablewayDirector, type EarthCableways } from './cableways';
import type { EarthClip } from './clip';
import {
  ClipPlayer,
  type EarthPlayback,
  type EarthPlaybackOptions,
  playbackFigureViews,
} from './clip-playback';
import {
  createEarthRecorder,
  EARTH_LOW_MEMORY_RECORDING_BYTES,
  type EarthRecorder,
  type EarthRecorderOptions,
} from './clip-recorder';
import type { EarthContent } from './content';
import {
  type EarthCourseCrossing,
  EarthCourseDirector,
  type EarthCourses,
  type EarthCourseViewer,
} from './courses';
import { earthDetailPackage } from './detail-levels';
import {
  EarthDioramaDirector,
  type EarthDioramaFrame,
  type EarthDioramaOptions,
  type EarthDioramas,
  EarthLandmarkScenes,
} from './dioramas';
import { leaveDisposedShell } from './disposed-shell';
import {
  type EarthEmitterCraft,
  EarthEmitterDirector,
  type EarthEmitters,
  earthEmitterBudget,
} from './emitters';
import { createEarthFleet, createEarthHarborFleet, type EarthFleetOptions } from './fleet';
import { FrameWaiters } from './frame-waiters';
import { composeEarthGroundGrading } from './ground-grading';
import { EarthGroundSurface } from './ground-surface';
import { type EarthHarborStats, EarthHarbors } from './harbors';
import { earthInlandSeas } from './inland-seas';
import { earthLandcoverPalettes, withEarthLandcoverPatches } from './landcover-patches';
import {
  type EarthLocality,
  type EarthLocateOptions,
  type EarthLocation,
  EarthLocator,
  type LocatedLabel,
} from './locator';
import {
  EARTH_EXPOSURE,
  type EARTH_HAZE,
  EARTH_LIGHTING,
  EARTH_SHADOW_CASTER_HEIGHT,
  EARTH_SKY_DOME,
  EARTH_SKY_PALETTE,
  EARTH_TONE_MAPPING,
  EARTH_WATER_COLOR,
  earthHazeColor,
  earthNightFactor,
  earthShadowFocus,
} from './look';
import { type EarthMapDestination, EarthMovingMap } from './moving-map';
import { EarthOverridePreviews } from './override-preview';
import {
  bindMapOverrideEntities,
  bindMapOverrides,
  checkEarthOverride,
  EARTH_OVERRIDE_FEATURES,
  type EarthBuildingHit,
  type EarthOverride,
  type EarthOverrides,
  type MapOverrideBinding,
} from './overrides';
import { EarthParachute, type EarthParachuteStatus } from './parachute';
import { EarthParkedAircraftLayer } from './parked-aircraft';
import {
  createEarthAdmissionGovernor,
  createEarthMemoryGuard,
  EARTH_CALIBRATION_QUALITY,
  EARTH_COVERED_FRAME_MS,
  EARTH_INDEPENDENT_LAYERS,
  EARTH_QUALITY_CALIBRATION_MS,
  EARTH_UPGRADE_DELAY_MS,
  type EarthFixedQuality,
  earthAdmission,
  earthArrivalAdmission,
  earthCoveredAdmission,
  earthFixedFarShadow,
  earthFixedObjectPixelError,
  earthFixedPixelRatio,
  earthFixedPreset,
  earthFixedTerrainBudget,
  earthInitialQualityLevel,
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
} from './performance';
import { createEarthPlates } from './plates';
import {
  type EarthPortalInfo,
  EarthPortals,
  type EarthPortalTransit,
  portalPrompt,
} from './portals';
import {
  createEarthPrefetcher,
  type EarthPrefetchArchives,
  type EarthPrefetcher,
  type EarthPrefetchOptions,
  type EarthPrefetchPoint,
  type EarthPrefetchResult,
  type EarthPrefetchStats,
} from './prefetch';
import { createEarthTilePreloader } from './preload';
import { EarthRailNetwork } from './rail';
import {
  createRegionalBankColor,
  createRegionalGrass,
  createRegionalGroundColor,
  earthRegionalLook,
} from './regional-ground';
import { createRegionalWaterTint } from './regional-water';
import { EARTH_CLIP_PLAYER, earthClipRidden } from './replay-subject';
import {
  type EarthResourceReport,
  earthResourceReport,
  updateEarthDetail,
} from './resource-report';
import { createEarthRestDetail, earthRestBudget } from './rest-detail';
import {
  type EarthRideEnd,
  type EarthRideFrame,
  type EarthRideSeat,
  type EarthRideStatus,
  EarthRides,
  RIDE_EYE_HEIGHT,
} from './rides';
import { createEarthRoadAlignments } from './road-alignments';
import { createEarthRoadSigns } from './road-signs';
import { type EarthDriveHold, RouteDriver, routeVehicle } from './route-driver';
import { earthPrevailingWind } from './sail-trim';
import { ShadowSubjects } from './shadow-subjects';
import { sharedEarthWorkers } from './shared-workers';
import { createEarthSiteGradingStages } from './site-grades';
import { EarthSiteSurvey, surveyEarth } from './site-survey';
import {
  advanceSkyClock,
  type EarthSkyClock,
  type EarthSkyClockState,
  type ResolvedSkyClock,
  resolveSkyClock,
  type SkyObserverSample,
  skyObserverAt,
} from './sky-clock';
import { createSnowPace } from './snow';
import { type SoundscapeSettlement, soundscapeSettlement } from './soundscape-catalog';
import {
  type EarthDirectedPoint,
  EarthStage,
  type EarthStageEvent,
  type EarthViewStage,
  earthViewStage,
} from './stage';
import type { StageShotSubject } from './stage-shots';
import { SwimEffects } from './swim-effects';
import {
  type EarthTrain,
  type EarthTrainCar,
  type EarthTrainKind,
  type EarthTrainStatus,
  EarthTrains,
} from './trains';
import { earthTypeHasLivery, earthTypeLiveryRoles } from './type-catalog';
import {
  type EarthSailStatus,
  EarthVehicles,
  type EarthVehiclesOptions,
  type VehicleHandling,
  vehicleHandlingLabel,
} from './vehicles';
import { type EarthScreenEffects, EarthViewEffects, earthDrawsOffscreen } from './view-effects';
import {
  type EarthViewInsets,
  type EarthViewInsetsOptions,
  ViewInsetsTransition,
  viewInsetShift,
} from './view-insets';
import { createWalkLanding } from './walk-landing';
import {
  authoredWaterHeights,
  earthWaterMeshOptions,
  excludesAutomaticWaterStage,
  selectEarthWaterFeatures,
  withEarthShorelineRoadMask,
  withEarthWaterShorelines,
} from './water-features';
import { updateEarthWaterSky } from './water-sky';
import { EarthWildlife, type EarthWildlifeStats } from './wildlife';
import {
  type CreateEarthWorldgenOptions,
  createEarthWorldgen,
  type EarthViewWorkers,
  type EarthWorldgen,
  surfaceWorkers,
} from './worldgen';

/**
 * How the viewer travels: the orbit camera, on foot, in a car or boat, in an aircraft, or as an
 * observer, a camera the host moves from outside (see {@link EarthView.observer}).
 */
export type EarthViewMode = 'orbit' | 'walk' | 'drive' | 'fly' | 'observe';

/**
 * The observer camera (`observe` mode): a camera the host moves from outside the view, from a
 * connected simulator, a phone's location or a recorded track. No walker, avatar or vehicle; a
 * drag turns the viewer's head from the fed heading and pitch.
 */
export interface EarthObserver {
  /**
   * Feed a pose, as often as the source reports (a few times a second or less): the camera is
   * carried on along `speed` and `verticalSpeed` between feeds, eases a new feed's difference out,
   * and cuts to a feed far from where it is (an `observercut` event). A place outside the view's
   * metric frame re-anchors first, the orbit camera holding over it meanwhile. Fed outside
   * `observe` mode, it is kept for when the view enters it. False when the pose is not a place.
   */
  set(pose: EarthObserverPose): boolean;
  /** The last pose fed, or undefined. */
  pose(): EarthObserverPose | undefined;
  /** The viewer's own turn of the head from the fed heading and pitch, radians. */
  readonly look: { readonly heading: number; readonly pitch: number };
  /** Whether the viewer has turned away from the fed view (for a host's Recentre button). */
  readonly looking: boolean;
  /** Face the fed heading and pitch again. */
  recenter(): void;
  /** Forget the fed pose (the source went away); the camera stays where it is. */
  clear(): void;
}

/** How {@link EarthView.setMode} enters or leaves a vehicle. */
/** What {@link EarthViewTrains.spawn} is asked for. */
export interface EarthTrainRequest {
  /** What train (default `freight`): see {@link EarthTrains.makeUp}. */
  kind?: EarthTrainKind;
  /** Where: the nearest suitable track to this place within `radius` meters (default 2,500). */
  latitude: number;
  longitude: number;
  radius?: number;
  /** Compass radians the train faces (0 north, π/2 east); it takes the track's way nearest it. */
  heading?: number;
  /** The consist front to back, instead of one made up for `kind`. */
  cars?: readonly EarthTrainCar[];
  /** Seeds the made-up consist. */
  seed?: number;
}

/**
 * Trains on the mapped railways, for a view mounted with `trains: true`. A train is put on the
 * nearest suitable track to a place once that track has streamed (until then `spawn` answers
 * undefined, and a host asks again), and ridden in drive mode: as a passenger an engineer drives,
 * keeping to line speed, slowing for curves, stopping at stations and turning back at the end of
 * the line; as the driver the viewer's throttle and brake work it. Cars couple when they meet
 * slowly, are pushed or thrown off the rails when they meet faster, and are let go with
 * `uncouple` (C in drive mode). A train also leaves the rails in a curve taken too fast or off the
 * end of a line (`status().hazard` warns of both). {@link EarthView.recover} (Backspace) puts
 * derailed cars around the viewer's train back on the track. Trains are not kept through a
 * re-anchor of the view to a far place.
 */
export interface EarthViewTrains {
  /** Put a train on the track: its id, or undefined with {@link message} saying why. */
  spawn(request: EarthTrainRequest): Promise<string | undefined>;
  /**
   * Ride a train in drive mode: `passenger` (default), a seat in a coach or the cab while an
   * engineer drives, or `driver`, at the controls. False with {@link message} when there is no seat.
   */
  ride(id: string, options?: { role?: 'driver' | 'passenger' }): boolean;
  /**
   * Let go of the cars ahead of the locomotives of the train the viewer drives, or when there are
   * none the cars behind them, standing or rolling. False with {@link message} when nothing is
   * coupled there.
   */
  uncouple(): boolean;
  /** Take a train away (the viewer, aboard, steps off into walk mode). */
  remove(id: string): void;
  list(): EarthTrain[];
  /** The train the viewer rides, for a HUD. */
  status(): EarthTrainStatus | undefined;
  /** Why the last `spawn`, `ride` or `uncouple` did not work. */
  readonly message: string;
}

export interface EarthModeOptions {
  /** Observe: the first pose (as {@link EarthObserver.set}); without one, the camera's own place. */
  observe?: EarthObserverPose;
  /**
   * Walk: start on foot at this place (facing `heading`) instead of the view center. A place far
   * from the metric frame re-anchors first and lands once that terrain has streamed in.
   */
  at?: EarthPlace;
  /**
   * Drive or fly: board this owned vehicle (see {@link EarthView.vehicles}). Within reach of its
   * door, or from anywhere with `force`.
   */
  board?: string;
  /**
   * Drive: add a car on a mapped road, or a boat type on nearby mapped water
   * (`true` picks a sedan-like type from the entities pack; a string names the entity type).
   */
  vehicle?: string | true;
  /** Fly: the aircraft entity type (default the first flyable type, the P-51D in the stock pack). */
  aircraft?: string;
  /**
   * Drive or fly: the livery the car, boat or aircraft `setMode` adds wears, a variant id of its
   * type's `livery` component. An id the type does not carry is ignored (it keeps its own
   * selection). A parked vehicle taken within reach, or with `board`, keeps the livery it has.
   */
  livery?: string;
  /**
   * Fly: start in the air (default) or parked on the ground with the engine off. `altitude` is
   * meters above the ground (default from the orbit camera, 150-1500 m), `speed` m/s.
   * `configuration: 'landing'` starts an airplane on an approach: wheels and flaps down, on a 3
   * degree path at its approach speed and power.
   */
  airborne?: boolean | { altitude?: number; speed?: number; configuration?: 'landing' };
  /**
   * Switch even when the vehicle rules would refuse (moving, airborne, engine running): the
   * viewer steps out at once and a vehicle added by `setMode` is removed. For host controls such
   * as a mode menu; in-scene keys (R) keep the rules.
   */
  force?: boolean;
}

/** The vehicle the viewer is in, for a HUD. SI units; headings are compass radians. */
export type EarthVehicleStatus =
  | {
      kind: 'car' | 'boat';
      /** Entity type id, e.g. `molen.entities.vehicle.toyota_corolla_2025`. */
      type?: string;
      anchored?: boolean;
      grounded?: boolean;
      /** A sailboat's sails: how they are drawing and the wind they trim to. */
      sails?: EarthSailStatus;
      label: string;
      /** The spec's name-free label ('Full-size pickup'), for a HUD that must not show the real name. */
      genericLabel?: string;
      /** The spec's generic body style ('pickup', 'suv', …), when it declares one. */
      bodyStyle?: string;
      /** m/s, reversing negative. */
      speed: number;
      heading: number;
      /** The camera: the driver's seat, behind the vehicle, or the flyby beside the way ahead. */
      view: 'cockpit' | 'chase' | 'flyby';
      waitingForTerrain: boolean;
      /** A car with a powertrain: the selected gear, -1 in reverse. */
      gear?: number;
      /** A car with a powertrain: engine speed in rev/min. */
      rpm?: number;
      /** 0–1: how hard traction or stability control is intervening. */
      assist?: number;
      /** Grip of the surface under the car relative to dry pavement (1 on the road). */
      surfaceGrip?: number;
      /** Meters of lying snow under the vehicle (less on a ploughed road); absent on bare ground. */
      snowDepth?: number;
      /** Deep snow is holding the vehicle against its own drive. */
      stuck?: boolean;
      /**
       * The driver has pushed for a few seconds and the car has not moved (against a wall or a
       * kerb, in a ditch): the recover key puts it on the nearest road. Absent on a boat or a train.
       */
      blocked?: boolean;
      /**
       * The speedometer `setInstrumentCanvas` draws (a dial of the console kit, in `speedUnit`,
       * a boat's in knots): empty until the model has loaded.
       */
      instruments: EarthInstrument[];
      /** The livery variant it wears, when its type carries liveries (see `setVehicleLivery`). */
      livery?: string;
    }
  | ({ kind: 'aircraft'; livery?: string } & EarthFlightStatus);

/** The vehicle console (`EarthViewOptions.console`). */
export interface EarthConsoleOptions {
  /** The positioned element it goes in, usually the stage around the canvas. */
  container: HTMLElement;
  /** When it shows: on touch devices (`'auto'`, the default) or on every device. */
  touch?: 'auto' | 'always';
  /**
   * Where it does not show (a device without touch): show the stick, wheel, pedals or walking
   * stick progressive keys move, while they move it and until a couple of seconds after it is
   * back at centre (default true; see the Vehicle console guide). It takes no clicks and leaves
   * the `--molen-console-*` layout variables at zero.
   */
  keys?: boolean;
  /**
   * The flown aircraft's own airspeed and altitude dials in a chase view, and the driven
   * vehicle's speedometer in every view (default true).
   */
  gauges?: boolean;
  /** `left` puts the stick on the right and the throttle on the left. */
  handed?: 'right' | 'left';
  /**
   * The change-view and leave buttons in the top corner (default true). Pass false to offer them
   * in the page's own toolbar instead: `view.console.buttons` lists them, `view.console.tap`
   * presses one.
   */
  cornerButtons?: boolean;
}

/** Where to look, in geographic terms. Angles are radians. */
export interface EarthCameraTarget {
  latitude: number;
  longitude: number;
  /** Distance from the camera to the ground point, meters (orbit mode; default 3000). */
  range?: number;
  /** Compass bearing of the view: 0 north, PI/2 east (default 0). */
  heading?: number;
  /** Tilt below the horizon: small is oblique, PI/2 straight down (default 0.6). */
  pitch?: number;
}

/** The camera as a host sees it. Angles are radians. */
export interface EarthCameraState {
  mode: EarthViewMode;
  /**
   * The ground point the view is about: the orbit target, the walker's feet, the car, the ground
   * under the aircraft, or the ground under the viewer's parachute after an ejection.
   */
  latitude: number;
  longitude: number;
  /** Camera height above sea level in meters. */
  altitude: number;
  /** Camera distance to the ground point in meters. */
  range: number;
  heading: number;
  pitch: number;
}

/** A marker placed by latitude/longitude instead of world meters. */
export interface EarthMarker extends Omit<MarkerSpec, 'x' | 'z'> {
  latitude: number;
  longitude: number;
}

export interface EarthViewStyle {
  /** Clear color behind the sky (default a pale blue-grey). */
  background?: string;
  /** Haze color (default the sky's horizon). */
  fog?: string;
  /**
   * Aerial perspective: haze from a few hundred meters that thins with height and warms
   * toward the sun, over `EARTH_HAZE`'s values, or false for the linear fog alone. Default on.
   * Distances and heights are meters; weather still brings the haze closer. The renderer uses the
   * same atmospheric density on either backend.
   */
  haze?: Partial<typeof EARTH_HAZE> | false;
  /**
   * The sky: the sun's place, and the physical scattering sky (default) or molen's art-directed
   * dome (`model: 'dome'`); false for a flat background.
   */
  sky?: EarthSkyStyle | false;
  /** Light and tone-mapping overrides merged over the defaults. */
  environment?: Partial<EnvironmentData>;
  /**
   * Water color, everywhere. Omitted, water takes the color of the region under the camera
   * (the regional catalog's `surface.water`, measured from orthophotos: Puget Sound near-black
   * navy), easing across region boundaries, and `EARTH_WATER_COLOR`, a deep teal, where the
   * region names none.
   */
  water?: string;
  /**
   * Bare-ground colors by the terrain package's surface layer name (for example `soil`,
   * `lowland`, `alpine`, `snow`), replacing the package's own.
   */
  ground?: Readonly<Record<string, string>>;
  /**
   * Landcover class colors (forest, grass, park, urban_area…) over the style pack's palette,
   * except the classes a region fixes (the regional catalog's `surface.fixed`: Japanese school
   * grounds of bare earth, stone cemeteries, paved yards), which keep the region's color.
   */
  landcover?: Readonly<Record<string, string>>;
  /**
   * `landcover` for ground in the listed RESOLVE biomes (the ecology atlas's `biome` numbers:
   * 13 deserts and xeric shrublands, 7 tropical savannas, ...), first entry naming a biome first.
   * A palette that paints wild ground green reads as a lawn over a desert's scrub; an entry for
   * 13 that names only built and planted classes leaves the region's own tans there.
   */
  landcoverByBiome?: ReadonlyArray<{
    biomes: readonly number[];
    landcover: Readonly<Record<string, string>>;
  }>;
}

/** A host-selected geographic data package for the current camera region. */
export interface EarthTerrainSource {
  terrain: TerrainPackageDescriptor;
  /** Stable region key; changing it replaces the active terrain stream. */
  key?: string;
  baseUrl?: string | URL;
  archives?: {
    elevation?: TerrainTileArchive;
    landcover?: TerrainTileArchive;
    features?: TerrainTileArchive;
    /** Serves the package's `features.buildingDetail` level (finer building footprints). */
    buildingDetail?: TerrainTileArchive;
  };
}

/** What the interact key (R) reaches on foot. */
export interface EarthInteractionSettings {
  /** Meters from the walker's eyes to an actor or pedestrian it can act on (default 2.5). */
  reach?: number;
  /** Offer ambient pedestrians too (`kind: 'pedestrian'`; default false). */
  pedestrians?: boolean;
  /**
   * Offer only ambient pedestrians whose figure preset is one of these, e.g.
   * `['human.adult', 'human.elder']` where only grown-ups should be spoken to (default, or
   * `null`: every pedestrian). Actors are offered whatever their body.
   */
  pedestrianPresets?: readonly string[] | null;
  /**
   * Something the host offers on the interact key while walking with nothing else in reach
   * (`kind: 'host'`, e.g. `{ id: 'departures', title: 'Departures' }` at an airport terminal):
   * the lowest priority, behind doors, lifts, portals, vehicles, actors and pedestrians. The
   * touch console's Use button takes its title while it is the target. Unclaimed, a press does
   * nothing. `null` withdraws it.
   */
  offer?: { id: string; title: string } | null;
}

/** A host's cover over the view while a place loads; see {@link EarthView.setCovered}. */
export interface EarthViewCover {
  /** The ground to finish first: this far around the camera, in meters (default 400). */
  radius?: number;
}

export interface EarthViewOptions {
  /**
   * The host covers the view while it loads (a loading screen over the canvas): finish what stands
   * around the viewer first, and draw only now and then, until `setCovered(undefined)`. See
   * {@link EarthView.setCovered}.
   */
  covered?: EarthViewCover;
  /** Pause simulation, rendering, audio and prefetch on blur/hidden (default true). */
  pauseWhenInactive?: boolean;
  /** Start with 4× travel speed for people and vehicles (default false). T toggles it. */
  boostMode?: boolean;
  /** Explicit archival landmark date (YYYY-MM-DD), independent of sky time. Remount to change it. */
  viewingDate?: string;
  /** Placement ID of a proposal to show at its planned location. Remount to change it. */
  structureProposal?: string;
  /**
   * Explicit month (1..12) for regional foliage and the ground's seasons (the straw of unwatered
   * grass in a dry summer, the regional catalog's `surface.seasons`); remount to change. Omitted
   * means leaf-on, with the ground in its growing-season colors.
   */
  vegetationMonth?: number;
  /**
   * Storefront signs show mapped place names (`real`, the default, when the content packs carry
   * sign looks and a glyph atlas) or every sign's generic descriptor (`generic`). Remount to
   * change.
   */
  signNames?: 'real' | 'generic';
  /**
   * Number plates on cars drawn with full models: the plate of the region the car is in (a
   * Washington plate in Seattle) with a made-up serial (`regional`, the default, when the content
   * packs carry plate designs and a glyph atlas), or none, leaving the models' blank holders
   * (`off`). Remount to change.
   */
  plates?: 'regional' | 'off';
  /** Fine/cross-tile landmark ground heights in the active terrain's vertical reference. */
  sampleStructureTerrain?: StructureTerrainSampler;
  /** Shared sky/ground reflections for metal and glass. Defaults to true. */
  reflections?: boolean;
  /**
   * The car or aircraft in hand reflects its real surroundings on its metal, glass and glossy
   * paint, as does the aircraft the walker stands beside (within 30 m): a small cube map drawn
   * around it (`Renderer.setReflectionSubject`). Default true, with `reflections`; adaptive
   * quality keeps it to Balanced and up.
   */
  vehicleReflections?: boolean;
  /**
   * Sun shadows from buildings, trees and landmarks around what the camera frames (default
   * true). Adaptive quality turns them off at its two lowest levels.
   */
  shadows?: boolean;
  canvas: HTMLCanvasElement;
  /** A fixed `molen/terrain-package@1` manifest. Omit when using `terrainSource`. */
  terrain?: TerrainPackageDescriptor;
  /** Resolve PMTiles and terrain for each geographic region. Called on mount and after travel. */
  terrainSource?: (
    target: Readonly<{ latitude: number; longitude: number }>,
    signal: AbortSignal,
  ) => Promise<EarthTerrainSource>;
  /** URL of the manifest (resolves package-relative archives). */
  baseUrl?: string | URL;
  /** Host transports for the package's archives, e.g. archive sets with offline packs. */
  archives?: {
    elevation?: TerrainTileArchive;
    landcover?: TerrainTileArchive;
    features?: TerrainTileArchive;
    /** Serves the package's `features.buildingDetail` level (finer building footprints). */
    buildingDetail?: TerrainTileArchive;
  };
  /** Content packs; without them buildings are plain extrusions and there are no cars. */
  content?: EarthContent;
  /**
   * Sound from the content packs' sound banks (the `molen.sounds` pack): weather and nature
   * ambience, footsteps, traffic and engines. Starts silent until the first click or key press.
   * false turns it off; without a sound bank the view is silent.
   */
  audio?: EarthAudioOptions | false;
  /**
   * Ambient life: NPC cars on the mapped roads, pedestrians on footways, trains on railways and
   * aircraft overhead, spawned around the viewer and removed behind it. On by default; false
   * turns it off. Vehicle and aircraft models come from the entities pack (simple shapes without
   * it).
   */
  ambient?: EarthAmbientSettings | false;
  /** Regional road model diversity. Omitted uses the content pack's profiles, at most 16 types. */
  fleet?: EarthFleetOptions;
  /** Actors (see {@link EarthView.actors}): how many near the viewer walk with full collision. */
  actors?: EarthActorSettings;
  /** Bounded scripted set pieces. Content loads only while nearby and scheduled active. */
  dioramas?: EarthDioramaOptions;
  /**
   * Places where the host replaces the mapped world: a rectangle to clear and what stands there
   * instead. Change them later through {@link EarthView.overrides}.
   */
  overrides?: readonly EarthOverride[];
  /**
   * What an invalid entry of `overrides` does (one `validateEarthOverride` refuses, or a second
   * with an id already taken): `'throw'` (default) refuses the whole mount, `'skip'` reports it
   * through `onError` (context `map override <id>`) and mounts with the others, so one bad
   * override in a saved game does not lose the view.
   */
  onInvalidOverride?: 'throw' | 'skip';
  /**
   * Loads the models an override places that no content pack carries: `load(ref)` returns a
   * GLB's bytes. Without it such a ref is asked of `content`, which serves a host's own content
   * pack; a model that cannot be loaded is not drawn and says so once on the console.
   */
  overrideAssets?: AssetProvider;
  /** Boardable parked aircraft on mapped airport aprons (default true when airport data exists). */
  airportTraffic?: boolean;
  /**
   * The pilot's body under load in an aircraft's cockpit view: the eye sinks into the seat in a
   * pull and floats in a pushover, leans under thrust and braking, and the head lags a quick roll
   * and levels toward the horizon in a bank (`PilotMotion` in `@bendyline/molen-client/aircraft`).
   * On by default; `false` turns it off, an object changes its tuning. Change it later with
   * {@link EarthView.setPilotMotion}.
   */
  pilotMotion?: boolean | PilotMotionOverrides;
  /**
   * A crew works the flown aircraft's light switches by flight phase: beacon with the engine,
   * strobes and landing lights for takeoff and landing, taxi lights on the ground, cabin and logo
   * lights at night. A switch the pilot uses (L for the landing and taxi lights, others from the
   * controls screen) stays as set until the engine is shut down. On by default; `false` leaves
   * every switch to the pilot.
   */
  autoLights?: boolean;
  /**
   * Cut to a camera beside the vehicle's path when a part breaks off the car being driven or the
   * aircraft being flown, and back once the wreck has come to rest (see `EarthCrashCamOptions`).
   * Off by default; `true` turns it on, an object tunes it. The view key (V) cuts back early.
   * Change it later with {@link EarthView.setCrashCam}.
   */
  crashCam?: boolean | EarthCrashCamOptions;
  /**
   * The view key (V) steps through a third view after chase while driving or flying: the flyby,
   * a camera standing beside the path ahead that turns to watch the car or aircraft come and go
   * by, then moves on ahead to wait again (cockpit → chase → flyby → cockpit). The vehicle is
   * heard from where it is, approaching and passing. On by default; `false` keeps V to cockpit
   * and chase. On foot and under a parachute V keeps its own views.
   */
  flyby?: boolean;
  /**
   * Ctrl+J leaves the flown aircraft by whatever way is open, the ejection seat in flight (see
   * {@link EarthView.eject}). On by default; while an aircraft is flown or its pilot is under the
   * canopy, the view keeps Ctrl+J from the browser (its downloads list in Chrome, Edge and
   * Firefox on Windows). `false` leaves Ctrl+J to the host, which can still call `eject()`. The
   * input profiles leave Ctrl free for chords like this one, so it is not a bindable action. (It
   * was Ctrl+R until 2026-12: wherever the view did not claim it, a slip reloaded the page.)
   */
  ejectKey?: boolean;
  /** What the interact key (R) reaches on foot; change it later with {@link EarthView.setInteraction}. */
  interaction?: EarthInteractionSettings;
  /**
   * Landmark doors and lifts (a placement's `portals`): `shade` is an element over the canvas the
   * view darkens during a trip (its `style.opacity`); without one the view cuts. `timeout` is
   * how long (s) a destination may take to load before the trip is called off (default 10).
   * `false` turns them off.
   */
  portals?: { shade?: HTMLElement; timeout?: number } | false;
  /** The first view. */
  camera: EarthCameraTarget;
  /**
   * `'auto'` (default) chooses a level for the device at the beginning and keeps it: it starts
   * from what the device reports, measures frame times for the first seconds after the view has
   * settled, and from then on does not change (`stats().qualityCalibrating`). Those measurements
   * move what the view is drawn at; the world is never built below the level the device started
   * at because frames were slow. Only the memory budget lowers the world later, for good. A desktop
   * starts at Balanced and earns High from its measured frame work (`earthUpgradeCost`,
   * `maxQualityLevel`); Ultra is only ever chosen by hand. A preset (`'economy'`, `'balanced'`,
   * `'high'`) holds that detail, at the device's pixel ratio up to 2560 x 1440 pixels in all.
   * `'ultra'` goes past High for the fastest graphics cards: the top tier's ground, clouds and
   * traffic, models at a finer level of detail, and every pixel of the device, supersampled up to
   * 1.25× where the pixel budget allows (`earthFixedPixelRatio`).
   */
  quality?: 'auto' | EarthFixedQuality;
  /**
   * Keep the last seconds of the view in memory to replay or export as a video (`view.recorder`,
   * see `createEarthRecorder`): the moving world, ambient life, wildlife, figures, the camera and
   * the sky clock (`setSkyClock`). Off by default; `{}` keeps 30 seconds. In the low-memory
   * profile the byte cap defaults to `EARTH_LOW_MEMORY_RECORDING_BYTES`.
   */
  recording?: EarthRecorderOptions | false;
  /**
   * Play a clip (a recorder's `snapshot`) instead of being played: the view poses its own world
   * from the clip each frame and draws it, with nothing simulated, spawned or steered and no
   * input acted on (`view.playback` moves through it and picks the camera). The view's frame is
   * the clip's (its latitude replaces `camera`'s), so the clip's positions are the view's;
   * `camera` still says where the ground first streams. Mount it over the terrain and content the
   * clip was recorded with, without `weather` (the clip's own is used). Never records.
   */
  playback?: EarthPlaybackOptions;
  /** Worker factories; each piece of work runs in-thread without its worker. */
  workers?: EarthViewWorkers;
  /** Seeded synthetic homes where street density suggests missing outlines (default true). */
  buildingInfill?: CreateEarthWorldgenOptions['buildingInfill'];
  /**
   * Stream the ground down to the package's building detail level where the package's own
   * pyramid stops short of it (default true; see `earthDetailPackage`). A world package that
   * ends at zoom 13 and carries its buildings at zoom 15 is then built in zoom-15 tiles near the
   * camera, each with the detail budget of a tile its size, on elevation resampled from zoom 13.
   * `false` keeps the package's own finest level. Remount to change it.
   */
  detailLevels?: boolean;
  /**
   * Grade roads with the tiles around each one (default true): the ground is leveled under
   * every road, so pavement no longer tilts and ripples with the elevation samples, and bridges
   * are stacked clear of what they cross, meeting across tile edges. `{ earthworks: false }`
   * keeps the bridge grading and leaves the ground as surveyed; `false` turns both off.
   */
  roadGrading?: boolean | { earthworks?: boolean };
  /**
   * Fit streets the map gives no width to between the buildings that line them (default true):
   * a basemap without widths draws every trunk road 12 m wide, and in a town of narrower streets
   * the houses then stood in the road. Where the buildings leave more room than that, streets
   * are drawn as wide as surveyed ones with the same room, wider in North America than elsewhere,
   * with cars parked along them. `false` draws every street at its class width. See
   * `createTerrainPackageSemanticLayers`' `streetFit`. Remount to change it.
   */
  streetFit?: boolean;
  /**
   * Keep baked building materials across visits, e.g. `createIndexedDbMaterialStore()` from
   * `@bendyline/molen-client`; a later visit reads them instead of baking.
   */
  materialStore?: BakedMaterialStore;
  /**
   * Keep terrain bytes across visits: elevation, landcover, feature and building tiles read
   * through this cache (`createBlockCache` over `createIndexedDbByteStore`, both from
   * `@bendyline/molen-pack/cache`), so ground seen before streams from disk. Archives passed in
   * `archives` are used as given. Pass the same cache to `openPacksFromIndex` for content packs.
   */
  byteCache?: BlockCache;
  /**
   * With `byteCache`: read terrain ahead of the camera into the cache, along its track (on by
   * default; false turns it off). Only bytes are read, two at a time, when the stream has a free
   * load slot. Hosts that know the route queue places with `EarthView.prefetch`.
   */
  prefetch?: EarthPrefetchOptions | false;
  /** Authored swell/current. Defaults to mild coastal chop; waves: [] gives calm water. */
  water?: WaterSettings;
  /** Optional measured water coverage/depth in absolute metric coordinates of the current frame. */
  waterAt?: BoatEnvironment['waterAt'];
  /**
   * Trains a host puts on the mapped railways and rides ({@link EarthView.trains}): the view reads
   * the railway lines of the feature tiles into a track network as they stream. Off by default
   * (the network costs a little on every feature tile).
   */
  trains?: boolean;
  /**
   * Weather at mount: clouds, precipitation, visibility and wind, and the snow lying on the
   * ground (`snowCover`, with its snow line in meters above sea level). Change it with
   * `setWeather`. Omitted, the sky is clear and the ground bare.
   */
  weather?: WeatherData;
  /**
   * The sky at a host's instant (see `EarthView.setSkyClock`): the sun, moon and stars where they
   * stood over the camera then, with dusk, night and the lamps to match, moving at the clock's
   * rate. Omitted, the sky is the style's, with its fixed sun. Mounting with it saves the swap
   * from one sky to the other that a later `setSkyClock` makes.
   */
  skyClock?: EarthSkyClock;
  /**
   * The camera lens (WebGL): a shallow depth of field focused on what the Orbit camera looks
   * at, a vignette, and a gentle colour grade, so the world reads like a photograph of a model
   * (the medium-fi guide's "The signature"). Depth of field and the vignette come in once the
   * camera has rested in Orbit for a moment, looking at a place from 200 m or more, and leave as
   * soon as it moves or the mode changes; the grade stays in every mode. Markers are drawn after
   * it, sharp. Drawn at the High and Ultra performance levels only. `{}` takes molen's
   * `LENS_DEFAULTS`; omitted or `false`, no lens. Change it with `setCameraLens`.
   */
  cameraLens?: LensSettings | false;
  /**
   * Screen effects on WebGL, drawn at the High and Ultra performance levels and never with
   * `lowMemory`: ambient occlusion, which takes the sky's light from corners, ledges and the feet
   * of walls; contact shadows, short ones of the sun's that small and distant things stand in;
   * bloom, a small glow round lamps, lit windows and the sun on water, stronger at night; and a
   * gentle color grade, which a `cameraLens` replaces with its own. All by default;
   * `{ bloom: false }` leaves one out, `false` all. Markers are drawn after them, as they are.
   */
  screenEffects?: EarthScreenEffects | false;
  style?: EarthViewStyle;
  /** Keyboard target (default the canvas, which should have `tabindex="0"`). */
  keyTarget?: NavigationKeyTarget;
  /**
   * The player's saved controls (a `molen/input-settings@1` document a host stored from
   * `onInputSettingsChange`): keys and controllers per mode. Omitted or invalid, the defaults.
   */
  inputSettings?: unknown;
  /** Each committed change to the player's controls, for the host to store. */
  onInputSettingsChange?: (settings: InputSettings) => void;
  /** The host's own bindable actions, shown on a controls screen beside the engine's. */
  inputActions?: readonly HostControlGroup[];
  /** Container for an on-screen movement stick, shown while walking or driving. */
  touchJoystickContainer?: HTMLElement;
  /** When the stick shows: on touch devices (`'auto'`, the default) or on every device. */
  touchJoystick?: 'auto' | 'always';
  /**
   * The vehicle console: touch controls drawn as the vehicle's own, along the bottom of its
   * container. An aircraft's stick, rudder pedals, throttle, gear and flap handles and dials; a
   * car's wheel, pedals, handbrake and speedometer; the plain stick on foot. Where it shows it takes the place
   * of `touchJoystickContainer`'s stick (see the Vehicle console guide).
   */
  console?: EarthConsoleOptions;
  /**
   * Units of a driven vehicle's speedometer, in the console and `setInstrumentCanvas` (default
   * `'km/h'`). A boat's reads knots.
   */
  speedUnit?: 'km/h' | 'mph';
  /**
   * How the car the viewer drives handles (default `'sport'`: its tires can be made to slide).
   * `'assisted'` keeps it in line and `'direct'` has no driver aids. The viewer switches with G
   * in drive mode, and a `message` event names the new one. The autopilot always drives
   * `'assisted'`.
   */
  handling?: VehicleHandling;
  /**
   * The rubber, tracks, smoke and dust cars leave, and how much of each is kept (default: all of
   * it); false for none.
   */
  tireEffects?: EarthVehiclesOptions['tireEffects'];
  /**
   * A moving map on a driven car's centre screen and on a flown aircraft's map display, in place
   * of the still map they print (default true): the streamed roads and water turned to the way
   * the vehicle is going, a car's street along the bottom, an aircraft's zoomed out with its
   * ground speed. Cars with only a radio and cockpits of round gauges show none.
   */
  movingMap?: boolean;
  /**
   * The viewer's body from the first frame, as `EarthWalker.setAvatar` takes it (a figure
   * descriptor, e.g. from `figureFromLook`, or `{ type }`). Without one the viewer has no body.
   */
  avatar?: { figure: FigureData } | { type: string };
  /** Default human style for the avatar, actors and ambient people. A figure's own style wins. */
  figureStyle?: FigureStyle;
  /** The first on-foot view (default `'first'`); `'third'` applies only with an `avatar`. */
  walkView?: 'first' | 'third';
  /** Graphics backend (default `'webgl'`, which skips the WebGPU probe). */
  backend?: RendererBackendPreference;
  /** Highest device pixel ratio rendered (default 2). */
  maxPixelRatio?: number;
  /**
   * Terrain and layer geometry this device can keep on screen, bytes (default
   * `earthMemoryBudget()`, from the browser's memory report). Memory pressure is measured
   * against it, and the terrain cache keeps at least this much. With `quality: 'auto'`, what is
   * on show staying over it (ten seconds running, or two a quarter past it) gives a level up for
   * the rest of the session, so size it for the level the view should keep in the densest place
   * it will show.
   */
  memoryBudget?: number;
  /** Source-derived landmark streaming budgets; false explicitly loads full legacy models. */
  landmarkStreaming?: StructureStreamingOptions | false;
  /**
   * Highest level `quality: 'auto'` climbs to (0-5, default 3, Balanced; 2, Medium, with
   * `lowMemory`). Above it buildings switch to the high preset, which rebuilds them across the
   * view for little visible gain.
   */
  maxQualityLevel?: number;
  /**
   * Run in the low-memory profile, for phones and tablets (default `earthLowMemoryDevice()`: a
   * touch-first device that does not report 8 GiB or more). It bounds the work in flight to 4
   * tile and 6 layer loads, keeps a narrower, coarser margin past the view, no 12 km surround and
   * a smaller warm cache, keeps fewer generated buildings for tiles that return, and changes three
   * defaults: `memoryBudget` 128 MiB (`EARTH_LOW_MEMORY_BUDGET`), `maxQualityLevel` 2, and
   * `prefetch` off. Explicit options win over the profile's defaults.
   *
   * Why: a web view on a phone has a hard memory limit the page cannot read (iOS ended an iPhone
   * 14 Pro Max's page at about 1.5 GB, Dec 2026), and an arrival's burst of loads in flight, not
   * the ground left on screen, is what crossed it.
   */
  lowMemory?: boolean;
  /**
   * Free streamed geometry on the page once it is on the GPU (default true; WebGL only). What
   * only a shader reads (normals, window lights, the shading of signs, rails and far shells) goes
   * as soon as it is uploaded. The rest of a tile's buildings, streets and land cover goes while
   * the tile is away from the camera, and is read back from the GPU as the camera comes near,
   * for collision, or when the ground has to be cut again. In the low-memory profile that rest
   * stays: only the first part goes.
   *
   * What a browser restores a lost graphics context from is the copy this frees, so the view
   * builds its terrain layers again after a restore (a few seconds of bare ground), and a tool
   * reading a mesh's arrays may find them empty (`recoverGeometry` first). False keeps every
   * array, about twice the geometry in the page.
   */
  releaseUploadedGeometry?: boolean;
  /** Cancels the mount while it is still starting. */
  signal?: AbortSignal;
  /** Tile, layer and content failures (the view keeps running on what loaded). */
  onError?: (error: unknown, context: string) => void;
  /**
   * For a host that can make the browser give back memory it has freed and kept. WebKit keeps
   * most of what a page frees until the page is about to be suspended, so on an iPhone a page's
   * footprint sits hundreds of megabytes above what it uses; an app can have it released by
   * taking its web view off screen for a moment (see the WebKit guide, "Memory WebKit holds").
   *
   * The view awaits this when it has just dropped a whole frame of ground and is about to build
   * another (a re-anchor to a far place): the moment the most is held and the most is about to
   * be asked for. The picture may freeze while it runs. A rejection is ignored, and the view
   * builds on regardless.
   */
  relieveMemory?: () => Promise<unknown>;
}

/** One rendered frame, for hosts that run their own logic against the view. */
export interface EarthFrame {
  /** Seconds since the previous frame (capped at 0.1). */
  dt: number;
  /** The frame clock, ms (`performance.now()` based). */
  now: number;
  mode: EarthViewMode;
  /**
   * Where the viewer is: the walker's feet, the car, the aircraft, or the orbit target. Altitude
   * is meters above sea level of that point (the aircraft itself while flying); heading is a
   * compass bearing in radians; speed in m/s (0 in orbit).
   */
  viewer: { latitude: number; longitude: number; altitude: number; heading: number; speed: number };
}

/** The walker as {@link EarthWalker.pose} reports it. */
export interface EarthWalkerPose {
  latitude: number;
  longitude: number;
  /** Feet height above sea level, meters. */
  altitude: number;
  /** Compass heading the walker faces, radians. */
  heading: number;
  /** Horizontal speed, m/s. */
  speed: number;
  grounded: boolean;
  /** Floating at the water surface; walk controls remain active. */
  swimming: boolean;
  /**
   * On dry ground, standing in water (`wading`: shallows, a creek, a fountain), or afloat
   * (`swimming`, as `swimming` says). Water deepens away from its shore, so walking out from a
   * beach wades and then swims, and narrow water is only ever waded.
   */
  water: 'dry' | 'wading' | 'swimming';
  /** How deep the feet are under the water's surface, meters (0 on dry ground). */
  immersion: number;
}

/** On-foot control beyond `setMode('walk')`. */
export interface EarthWalker {
  /** Teleport the walker to a place (entering walk mode if needed); far places re-anchor first. */
  place(at: EarthPlace): void;
  /** The walker's pose, or undefined when not walking. */
  pose(): EarthWalkerPose | undefined;
  /** Placed on streamed ground or water (false while the walk start is still loading). */
  readonly ready: boolean;
  /**
   * Resolves with the walker's pose once they stand on streamed ground or water (`ready`): at
   * once when they already do, otherwise on the frame they are placed, across a re-anchor of a far
   * `place`. Rejects when `signal` aborts or after `timeoutMs` (default 60 000) of wall-clock time,
   * frames or not; it keeps waiting while the view is in another mode.
   */
  whenPlaced(options?: { signal?: AbortSignal; timeoutMs?: number }): Promise<EarthWalkerPose>;
  /**
   * The building the walker is in or beside, within `reach` meters of their feet (default 6): the
   * one whose rooms they stand in (`where: 'inside'`), else the nearest mapped footprint (`footprint`
   * within its plan, `beside` outside it). Undefined when not on foot, with nothing in reach, or
   * before the detailed map has streamed. Synchronous and cheap (each tile's footprints are indexed
   * once); the `buildingchange` event reports changes of it about four times a second.
   */
  building(options?: { reach?: number }): EarthWalkerBuilding | undefined;
  /**
   * Give the viewer a body: a figure descriptor, or `{ type }` naming an entity type with a
   * `figure` component. It is drawn on foot in the third-person view and seated in a vehicle's
   * chase view; never in first person or a cockpit. `undefined` removes it (the default, unless
   * the view was mounted with `avatar`). Call it again at any time to change the body: the one on
   * screen stays until the new one is ready to draw.
   */
  setAvatar(avatar: { figure: FigureData } | { type: string } | undefined): void;
  /**
   * First person (the default) or a camera behind the walker's feet. V toggles between them while
   * walking with an avatar. Movement stays relative to the camera either way.
   */
  setView(view: 'first' | 'third'): void;
  readonly view: 'first' | 'third';
}

/** A vehicle a host adds and keeps: see {@link EarthView.vehicles}. */
export interface EarthVehicleSpec {
  /** Stable id (default `owned-<kind>-<n>`); also the entity id, so it must be unique. */
  id?: string;
  /** Entity type: a car (`vehicle`), boat (`boat`) or aircraft (`aircraft`) from the content packs. */
  type: string;
  latitude: number;
  longitude: number;
  /** Compass heading of the nose, radians. */
  heading: number;
  /** Paint for a car's `paintMaterial` (CSS color). */
  color?: string;
  /** A variant from the type's livery component. */
  livery?: string;
  /**
   * A host's artwork by role (the type's livery `roles`, see {@link EarthOwnedVehicles.markingRoles}),
   * drawn over whichever livery it wears and kept through repaints and re-anchors.
   */
  markings?: readonly LiveryRoleMarking[];
  /**
   * Aircraft: start flying at `altitude` meters above the ground (default 300) and `speed` m/s;
   * `configuration: 'landing'` on an approach, as in `setMode`.
   */
  airborne?: boolean | { altitude?: number; speed?: number; configuration?: 'landing' };
  /**
   * Start as damaged as it was: what {@link EarthVehicleDamage.parts} (and an aircraft's
   * `crashed`) said when a host saved it, so a vehicle put back after a reload is not mended by
   * it. Applied once, when it is first placed; a re-anchor places it again whole.
   */
  damage?: EarthVehicleDamageState;
}

/** One part's damage, as molen keeps it: how whole it is (0–1) and whether it broke off. */
export type EarthVehiclePartDamage = {
  integrity: number;
  detached: boolean;
};

/** Damage to put on an owned vehicle as it is placed ({@link EarthVehicleSpec.damage}). */
export interface EarthVehicleDamageState {
  /** Damaged parts by the type's collision part id; ids the type does not have are ignored. */
  parts?: Readonly<Record<string, EarthVehiclePartDamage>>;
  /** An aircraft that had come down: it cannot fly until recovered or repaired. */
  crashed?: boolean;
}

/** Where an owned vehicle is, from its entity while placed or from its last known place. */
export interface EarthVehiclePose {
  kind: 'car' | 'boat' | 'aircraft';
  type: string;
  latitude: number;
  longitude: number;
  /** Meters above sea level (the ground it stands on while parked). */
  altitude: number;
  /** Compass heading, radians. */
  heading: number;
  /** m/s. */
  speed: number;
  /** The viewer is aboard. */
  occupied: boolean;
  /** Its entity exists in the current terrain frame (false while its ground has not streamed). */
  placed: boolean;
  /**
   * What is wrong with it, while placed and not whole: see {@link EarthVehicleDamage}. Absent
   * when nothing is (and while it is not placed). A re-anchor places it again whole.
   */
  damage?: EarthVehicleDamage;
}

/** What is wrong with an owned vehicle ({@link EarthVehiclePose.damage}). */
export interface EarthVehicleDamage {
  /** Parts broken off it (a door, a wheel, a wing, a rotor). */
  broken: number;
  /** An aircraft that has come down: it cannot fly until recovered or repaired. */
  crashed: boolean;
  /** A car at rest (or tumbling) off its wheels: on its side or its roof. */
  overturned: boolean;
  /**
   * Its damaged parts by collision part id, for a host to keep and hand back to
   * {@link EarthVehicleSpec.damage} (with `crashed`) when it places the vehicle again.
   */
  parts?: Readonly<Record<string, EarthVehiclePartDamage>>;
}

/**
 * Vehicles the host owns: added at a place, kept through drives, flights and re-anchors until
 * removed, and never removed by stepping out. Placement waits for the ground under them to stream,
 * and an aircraft's also for its model, so one boarded on `whenPlaced` is drawn from the start.
 */
export interface EarthOwnedVehicles {
  /** Add a car, boat or aircraft. Throws for unsupported types or an occupied id. */
  spawn(spec: EarthVehicleSpec): string;
  list(): readonly string[];
  pose(id: string): EarthVehiclePose | undefined;
  /** Board (drive or fly) an owned vehicle: within reach of it, or from anywhere with `force`. */
  board(id: string, options?: { force?: boolean }): boolean;
  /** Step out of whatever the viewer is in, at once; owned vehicles stay where they are. */
  release(): void;
  remove(id: string): void;
  /**
   * Make a damaged owned vehicle whole where it is ({@link EarthVehiclePose.damage}): its broken
   * parts back on, a car set back on its wheels, a crashed aircraft standing at rest on the ground
   * under it with its engine off. Whoever is aboard stays aboard. Emits `vehiclechange`
   * `repaired`. False when nothing is wrong, it is not placed, it is still moving, or it is an
   * aircraft in flight.
   */
  repair(id: string): boolean;
  /** Available livery recipes for this owned vehicle. */
  liveries(id: string): readonly LiveryVariant[];
  /** Select a livery for a car, boat or aircraft; retained across terrain re-anchors. */
  setLivery(id: string, selected: string): void;
  /** Repaint a car's base paint. */
  setColor(id: string, color: string): void;
  /**
   * Put a host's artwork on an owned vehicle by role, over whatever livery it wears (none, or an
   * empty list, takes it off); kept through `setLivery`, `setColor` and re-anchors. A role its
   * type lacks, or whose places the worn livery's own art fills, is left out.
   */
  setMarkings(id: string, markings: readonly LiveryRoleMarking[] | undefined): void;
  /**
   * The roles the vehicle's type offers host artwork (`emblem`, `title`, …), with the width over
   * height of the place the worn livery leaves each and how many copies it takes; empty without.
   */
  markingRoles(id: string): readonly { role: string; aspect: number; copies: number }[];
  /**
   * Resolves once the vehicle's entity is placed (an aircraft's with its model loaded); rejects
   * on abort, removal or when it cannot be placed.
   */
  whenPlaced(id: string, options?: { signal?: AbortSignal }): Promise<void>;
}

/** What the interact key (R) would act on: see {@link EarthView.interactable}. */
export interface EarthInteractable {
  /**
   * `vehicle`: a parked car or aircraft within reach on foot, or the one the viewer is in.
   * `actor`: an interactable actor within reach and in sight. `pedestrian`: an ambient
   * pedestrian (with `interaction.pedestrians`; `view.actors.adopt(id)` makes it an actor).
   * `elevator`: the lift the viewer is standing in, which the key takes up a floor.
   * `door`: a building's door within reach and in front of the walker, which the key opens or
   * shuts; `id` names it and `open` says which way it is.
   * `portal`: a landmark's door or lift the walker stands at (see {@link EarthView.portals}),
   * which the key takes them through; `id` is `<placement>/<portal>` and `title` says where to.
   * `host`: the host's own offer (`interaction.offer`), on foot with nothing else in reach; `id`
   * and `title` are the offer's. A press does nothing unless the host claims it.
   * `ride`: a free seat of a ride in a scene (a Ferris wheel's gondola) whose entry is within
   * reach, which the key boards; or, while riding, the seat the viewer is in, which the key gets
   * them off (see {@link EarthView.rides}). `id` is the seat's, `title` the ride's ("Ferris
   * wheel"), and `riding` says which.
   */
  kind:
    | 'actor'
    | 'vehicle'
    | 'pedestrian'
    | 'elevator'
    | 'door'
    | 'portal'
    | 'ride'
    | 'host'
    | 'none';
  id?: string;
  /** Meters from the viewer, on foot. */
  distance?: number;
  /** For a `door`: open or opening. */
  open?: boolean;
  /**
   * For a `portal`: what a prompt says, e.g. "Elevator to Observation level". For `host`: the
   * offer's title. For a `ride`: the ride's ("Ferris wheel").
   */
  title?: string;
  /** For a `portal`: the stop the key takes the walker to. */
  to?: string;
  /** For a `ride`: the viewer is aboard it (the key gets them off). */
  riding?: boolean;
}

/** The ride the viewer is on: see {@link EarthView.riding}. */
export interface EarthRiding {
  /** The seat: its id (what `rides.board` took), scene, mount entity, seat, and the ride's title. */
  seat: { id: string; scene: string; mount: string; seat: string; title: string };
  /** From the seat, or from outside with the viewer's figure drawn seated (V switches). */
  view: 'seat' | 'outside';
  /** Seconds since boarding. */
  elapsed: number;
  /** Getting off at the next exit that has a floor under it (the platform). */
  leaving: boolean;
  /** Where the seat is now. */
  latitude: number;
  longitude: number;
  /** Meters, the seat's height in the view's frame. */
  altitude: number;
}

/** Rides in the view's scenes round the walker: see {@link EarthView.rides}. */
export interface EarthViewRides {
  /** Every seat of the rides playing now, the nearest mount to the walker first. */
  list(): EarthRideSeat[];
  /**
   * Board a seat (in walk mode): by id, or the free one in reach. False when not walking, riding
   * already, or the seat is taken or not playing (or, without an id, out of reach).
   */
  board(id?: string): boolean;
  /**
   * Get off: at the next exit with a floor under it (a wheel's gondola back at the platform), or
   * with `force` (or asked a second time) at once, behind the portal shade, where the walker
   * boarded. False when not riding.
   */
  leave(options?: { force?: boolean }): boolean;
  /** From the seat, or from outside with the viewer's figure seated (needs an avatar). */
  setView(view: 'seat' | 'outside'): void;
}

/** Landmark doors and lifts round the walker: see {@link EarthView.portals}. */
export interface EarthViewPortals {
  /** The portals on landmarks placed near the walker, nearest landmark first. */
  list(): EarthPortalInfo[];
  /**
   * Take the walker (in walk mode) to a stop: `id` is `<placement>/<portal>`. The trip waits for
   * the landmark to load and can be called off; `instant` skips the shade. `from` names the stop
   * it leaves from, wherever the walker stands, so an elevator's cab is ridden in view. False when
   * not walking, a trip is under way, or the landmark is here and has no such stop.
   */
  travel(
    id: string,
    stop: string,
    options?: { instant?: boolean; timeout?: number; from?: string },
  ): boolean;
  /** The trip under way, if any. */
  readonly transit: EarthPortalTransit | undefined;
  /** Call off a trip that has not arrived; the walker stays where they are. */
  cancel(): void;
  /**
   * End an elevator's cab ride in view (`transit.phase` `ride`) now: the shade falls and the trip
   * arrives. The view key and the interact key do the same. False when no cab is being ridden.
   */
  skip(): boolean;
}

/** The interact key was pressed. A handler that `claim()`s it keeps the view's own action from running. */
export interface EarthInteraction extends EarthInteractable {
  claim(): void;
}

export interface EarthViewEvents {
  /** Every rendered frame, before the camera is set, for host logic (markers, HUD, game rules). */
  frame: EarthFrame;
  /** The interact key (R) was pressed; see {@link EarthInteraction.claim}. */
  interact: EarthInteraction;
  /** An actor was added or removed, arrived, boarded, alighted, got stuck or teleported. */
  actorchange: EarthActorChange;
  /**
   * An owned vehicle was placed, boarded, left, painted, removed, or could not be placed; made
   * whole where it is (`repaired`: `vehicles.repair`, or the recover key on a car, which rights
   * and repairs it); or put back in the air after an impact (`recovered`: `recover()` or the
   * recover key on an aircraft).
   */
  vehiclechange: {
    id: string;
    change:
      | 'placed'
      | 'boarded'
      | 'left'
      | 'painted'
      | 'removed'
      | 'blocked'
      | 'repaired'
      | 'recovered';
    reason?: string;
  };
  camerachange: EarthCameraState;
  /**
   * The overrides changed (`pending`: the view still shows what stood there before), or that
   * change reached the screen (`applied`).
   */
  overridechange: { revision: number; state: 'pending' | 'applied'; ids: readonly string[] };
  /** A host-provided terrain region became active; update visible attribution. */
  terrainchange: { key?: string; credits: EarthCredit[] };
  markerclick: { id: string };
  modechange: { mode: EarthViewMode };
  /**
   * The observer camera cut to its feed instead of easing toward it ({@link EarthView.observer}):
   * the first pose in `observe` mode, a pose fed far from the last (a new place), or the first after
   * the view re-anchored under a long trip. A host may hide the view until the place is drawn.
   */
  observercut: { latitude: number; longitude: number };
  boostchange: { enabled: boolean };
  /** The autopilot took over or let go ({@link EarthView.setAutopilot}). */
  autopilotchange: { enabled: boolean };
  /** A short explanation for the user, e.g. why a vehicle could not be entered. */
  message: { text: string };
  /**
   * A portal trip started or changed phase (`transit`), or ended: then `transit` is undefined and
   * `outcome` says whether the walker arrived or the trip was called off.
   */
  transit: { transit: EarthPortalTransit | undefined; outcome?: 'arrived' | 'cancelled' };
  /**
   * The viewer boarded a ride, asked to get off (`leaving`), switched its view, or got off
   * (`left`: `riding` is undefined and `reason` says how: at an exit, forced, or its scene ended).
   */
  ridechange: {
    riding: EarthRiding | undefined;
    change: 'boarded' | 'leaving' | 'view' | 'left';
    reason?: EarthRideEnd;
  };
  /** Sound loaded: `view.audio` is now set (volume, mute, bus gains). */
  audioready: Record<string, never>;
  /**
   * Parts broke off the car being driven or the aircraft being flown (an aircraft's crash counts
   * as one): `parts` this frame, `broken` all told. Sent whether or not the crash camera is on.
   */
  crash: { id: string; kind: 'vehicle' | 'aircraft'; parts: number; broken: number };
  /** The crash camera cut in (`active`), or gave the view back. */
  crashcam: { active: boolean };
  /**
   * The vehicle being driven ran into a person on foot: an ambient pedestrian or an actor standing
   * or walking, at 1.5 m/s or more (strikes.ts). Once per contact: the same person counts again
   * only after the vehicle has drawn clear of them. Nothing happens to the person (a pedestrian
   * walks on through the car, an actor stands as it stood); what a strike means is the host's to
   * say. Watched in drive mode, only while a handler listens.
   */
  strike: EarthStrike;
  /**
   * The walker's building (`walker.building()`) changed, or where they are in it: looked at about
   * four times a second, on foot and only while a handler listens. Leaving walk mode sends
   * `building: undefined`.
   */
  buildingchange: EarthBuildingChange;
  /**
   * A staged sequence (`view.stage.play`) changed state (`preparing`, `playing`, `completed`,
   * `skipped`, `cancelled`), or reached one of its markers (`marker`, while `playing`).
   */
  stage: EarthStageEvent;
  /**
   * What the interact key would act on (`interactable()`) changed: its kind, id, door state or
   * title. Looked at up to ten times a second while a handler listens.
   */
  interactablechange: EarthInteractable;
  /**
   * The viewer went through a gate of a course (`courses`), or past one (`inside: false`), on foot,
   * driving or flying. Its `time` is on the course clock (`courses.time`), interpolated within the
   * frame. Watched only while a handler listens.
   */
  coursecrossing: EarthCourseCrossing;
}

export interface EarthViewStats {
  mode: EarthViewMode;
  /** Regional profiles beneath the camera and the current base water color, sampled on demand. */
  regionalLook?: ReturnType<typeof earthRegionalLook> & { water: string };
  frames: number;
  /** The performance level (0-5) the view is drawn at: resolution, shadows, clouds, ambient life. */
  qualityLevel: number;
  /**
   * The performance level (0-5) the world is built at: terrain detail and reach, building and
   * surface quality. With `quality: 'auto'` it is at least the level the device started at, however
   * calibration moved `qualityLevel`, unless the memory budget took a level; otherwise the same.
   */
  worldQualityLevel: number;
  /**
   * Whether adaptive quality is still choosing its level (the first seconds after the view has
   * settled, and again after `setQuality('auto')`). Once false, the levels are kept.
   */
  qualityCalibrating: boolean;
  /** Why adaptive quality last changed level, once it has. */
  qualityReason?: AdaptiveQualityReason;
  /**
   * Displayed terrain and layer bytes over the memory budget. Above 1 for ten seconds running (or
   * above 1.25 for two) gives a world level up for the rest of the session.
   */
  memoryPressure: number;
  /** Tracked terrain buffers and current cache ceiling. Excludes GPU copies, host and worker heaps. */
  terrainMemory?: TerrainPyramidStreamPressure;
  /** Optional on-demand resource census. See stats({ resources: true }). */
  resources?: EarthResourceReport;
  displayedTiles: number;
  loadingTiles: number;
  /** Future-view tiles selected for preparation, and those ready for arrival. */
  preloadingTiles: number;
  preloadedTiles: number;
  failedTiles: number;
  maxDisplayedLevel: number | undefined;
  markers: number;
  drawCalls: number;
  triangles: number;
  frameLatitude: number;
  /** Ambient life counts, when it is on. */
  ambient?: EarthAmbientStats;
  wildlife?: EarthWildlifeStats;
  /** Boats moored at docks and under way on open water, when ambient life is on. */
  harbors?: EarthHarborStats;
  /**
   * Building generation since the current terrain stream started, when content packs are
   * loaded: tiles generated, buildings drawn as geometry, and instanced stand-ins.
   */
  worldgen?: { tiles: number; buildings: number; standIns: number };
  structures?: StructureStreamingStats;
  /** Overrides registered, and tile layers still showing what a change of them replaced. */
  overrides?: { count: number; refreshing: number };
}

/**
 * How finished the picture around the viewer is: what {@link EarthView.readiness} reports. A host
 * that covers the view while a place loads lifts its cover on `ready`.
 */
export interface EarthViewReadiness {
  /**
   * The viewer is in place and everything counted below has arrived: the ground and its layers
   * within the radius, landmark models, and the models of vehicles and aircraft.
   */
  ready: boolean;
  /**
   * The viewer is where the mode puts them: the walker stands on streamed ground, the car or
   * aircraft is boarded (an aircraft once its model is drawn). Always true in orbit; false while a
   * mode asked for still waits for its ground, and while the view re-anchors to a far place.
   */
  viewer: boolean;
  /** In-view terrain tiles the view has selected within the radius of the camera. */
  tiles: number;
  /** Those drawn at their selected detail with every layer: roads, buildings, land cover, water. */
  complete: number;
  /** Landmark models loading or waiting to load within the radius. */
  structures: number;
  /** Vehicle and aircraft models loading. */
  models: number;
}

/** What {@link EarthView.cacheStats} reports. */
export interface EarthCacheStats {
  /** The byte cache, when the view was mounted with one. */
  cache?: BlockCacheStats;
  /** Look-ahead reads into the cache, when prefetching is on. */
  prefetch?: EarthPrefetchStats;
}

export interface EarthView {
  /** Register geographic set pieces; no content is fetched until one is nearby. */
  readonly dioramas: EarthDioramas;
  /**
   * Places where the host replaces the mapped world: add, change and remove them while the view
   * runs. They are geographic, so they stay through re-anchors of the view.
   */
  readonly overrides: EarthOverrides;
  /**
   * Gates, turn signs and landing targets laid over the map, reported as the viewer passes them
   * (`coursecrossing`): a slalom, a circuit, air race pylons, a landing circle. Only barriers are
   * solid, and nothing on the map changes. The rules are the host's.
   */
  readonly courses: EarthCourses;
  /**
   * Smoke, fire and water the host lets out, from a place on the map or from the craft the viewer
   * is in: a column of smoke, a display aircraft's trail, a tanker's drop. Drawn only.
   */
  readonly emitters: EarthEmitters;
  /**
   * Chairlifts, gondolas and aerial trams between two places on the map, running and ready to ride
   * (`rides`): towers, ropes, a station with a deck at each end, and carriers going round. Boarding
   * one is boarding any ride; it lets the viewer off at the far station by itself.
   */
  readonly cableways: EarthCableways;
  /**
   * The mapped building or landmark at a place, or the nearest within `radius` meters (default
   * 6): its outline and extent, to name what the viewer is looking at or to size an override
   * that replaces it. Undefined when nothing is there, without content packs, or before the
   * detailed map around the place has streamed. It reads map data: for a key press or a slow
   * poll, not every frame.
   */
  buildingAt(place: {
    latitude: number;
    longitude: number;
    radius?: number;
  }): EarthBuildingHit | undefined;
  /**
   * The mapped buildings and landmarks around a place that match a query (a class, use or tag
   * value, a least plan area, whether a walker can enter), nearest or largest first, at most
   * `limit` (default 16), from the tiles streamed now. Each tile's footprints are indexed once, so
   * a radius of tens of meters is cheap enough for a slow poll; kilometers visit every building in
   * them. Empty without content packs and before the map around the place has streamed.
   */
  buildings(query: EarthBuildingQuery): EarthBuildingHit[];
  /**
   * The buildings around a place as `buildings` finds them, read from the map itself where the
   * view has not generated it yet: the package's building-detail tiles around the place (through
   * the byte cache and the semantic worker), each building's plan area, tags and argued use (an
   * airport `terminal` among them) and the pieces a tile edge cut merged by id; buildings the view
   * has generated come with their rooms and doors. For finding a terminal a kilometer or two from
   * the camera before it streams. It waits out a re-anchor, and answers for the view's current
   * terrain region. Rejects on abort or after `timeoutMs` (default 20 000) of wall time.
   */
  findBuildings(
    query: EarthBuildingQuery,
    options?: { signal?: AbortSignal; timeoutMs?: number },
  ): Promise<EarthBuildingHit[]>;
  /**
   * Where a place is, in words: the named street it is on or beside (within `streetRadius`
   * meters, default 30, preferring the road running along `heading` at a junction), the
   * settlement it is in or near, and the district around it, from the map labels and roads the
   * view streams (no geocoding service). With a `features.buildingDetail` level, streets come
   * from that level's roads, which name side streets a basemap's coarser zooms leave unnamed: a
   * call loads the few tiles around the place (usually from the byte cache, as the view read them
   * for buildings) and answers from the rendered tiles until they arrive, so ask again a moment
   * later. Parts the map cannot answer are absent: far from any road, before the map around the
   * place has streamed, or with a terrain package whose features carry no `poi` layer (place
   * labels come with POIs). Settlement labels seen earlier in the session are remembered. It reads
   * map data: for a HUD refreshed every second or so, not every frame; `street: false` skips the
   * street (and its tiles) where none is wanted.
   */
  locate(place: EarthLocateOptions): EarthLocation;
  /**
   * The map facts around a place that fitting an override's site needs (see the Site fitting
   * guide): every road, path, railway and runway as drawn (tunnels flagged) and water, clipped to
   * the square of side `2 * radius` (default 120 m, at most 500), mapped buildings from the finest
   * tiles, catalogued landmarks whether or not their model has loaded, and the overrides set.
   * `complete` says whether the finest tiles over the whole square are on screen. It reads the
   * map as overrides have edited it. Synchronous and cheap (well under a millisecond once the
   * tiles there are indexed), for a few calls a second while the player turns.
   */
  survey(query: EarthSurveyQuery): EarthSurvey;
  /**
   * `fitSite` over a survey around `request.seed.center` (radius `request.radius`, by default
   * enough for `size.max`), with the view's own `groundHeight` for the relief check unless the
   * request brings one: the largest rectangle for an override inside one block, what it would
   * clear and what stands in its way.
   */
  fitSite(request: SiteFitRequest): SiteFit;
  readonly viewer: MolenClient;
  readonly input: NavigationInputSource;
  /**
   * The player's controls over `input`: settings, recognized controllers (the engine's database
   * loads in the background) and the editing a controls screen
   * (`@bendyline/molen-input-react`'s `ControlSettings`) does.
   */
  readonly controls: ControlsModel;
  /**
   * The vehicle console, where `options.console` shows one (touch devices by default). Hosts lay
   * out around it with `--molen-console-height` and its `layout`.
   */
  readonly console: VehicleConsole | undefined;
  /** Required data credits; keep them visible whenever the view is. */
  readonly credits: EarthCredit[];
  readonly mode: EarthViewMode;
  readonly boostMode: boolean;
  /** 4× travel speed; steering, flight controls and the world clock keep normal timing. */
  setBoostMode(enabled: boolean): void;
  /** Whether the autopilot is walking, driving or flying for the viewer ({@link setAutopilot}). */
  readonly autopilot: boolean;
  /**
   * Hand the walking or the flying to the autopilot, or take it back. X toggles it, and an
   * `autopilotchange` event follows every change.
   *
   * On foot it walks the viewer along the footways, as the people of the street walk them: on
   * along a street and over its crossings, turning where it ends, for as long as it is left to.
   * The viewer may look around meanwhile; left alone, the view comes round to the way they are
   * going. It waits where no footway is in reach, hops and steps round what holds it, and turns
   * back from a dead end or a wall it cannot pass.
   *
   * At the wheel of a car it drives the road lanes as the street's traffic does, on along a
   * street where it goes straight on, steering for a point a little ahead and holding `speed`
   * (m/s, default 11), slower through turns. It does not stop for traffic or signals. Given a
   * `route`, it drives that line instead, as fast as its bends allow, up to `speed`: round and
   * round one that ends where it starts, or to its end, where it brakes and lets go. That works
   * for anything driven, skis and bicycles too, and needs no ambient life.
   *
   * In an airplane it holds a compass heading and a height above the ground with the stick and
   * rudder, following the ground as it rises and falls: the airplane's own at the moment it takes
   * over, or `hold`'s. Power, gear and flaps stay the pilot's. It follows the ground, not what is
   * built on it, so hold a height that clears the city.
   *
   * It lets go when the viewer walks, steers or moves the stick themselves, when the airplane
   * lands or is wrecked, and on any change of mode. Returns false, with a `message` event saying
   * why, where there is nothing for it to do: in orbit, in a boat, in a helicopter, on the ground
   * in an airplane, or on foot or at the wheel in a view without ambient life (it follows the
   * ambient network's footways and road lanes).
   */
  setAutopilot(enabled: boolean, hold?: Partial<EarthFlightHold> & EarthDriveHold): boolean;
  /**
   * Switch navigation. Drive takes a parked car within reach, or adds one on the nearest road
   * with `{ vehicle: true }`; fly adds an aircraft (airborne by default) over the view once the
   * ground under it has streamed and its model has loaded (`vehicleStatus()` stays undefined until
   * then). Returns false when unavailable, with a `message` event explaining why.
   */
  setMode(mode: EarthViewMode, options?: EarthModeOptions): boolean;
  /** The car or aircraft the viewer is in, or undefined on foot and in orbit. */
  vehicleStatus(): EarthVehicleStatus | undefined;
  /**
   * Repaint the car, boat or aircraft the viewer is in with a variant of its type's `livery`
   * component (an owned vehicle keeps it, as {@link EarthOwnedVehicles.setLivery}). False on foot,
   * in orbit, while boarding, or when the type has no such variant.
   */
  setVehicleLivery(selected: string): boolean;
  /** Set the mounted aircraft's throttle or collective directly, 0..1 (e.g. an on-screen lever). */
  setThrottle(power: number): void;
  /**
   * Draw the flown aircraft's own airspeed and altitude instruments into `canvas`, side by side:
   * close-ups of the dials (or glass readouts) in its cockpit, with their faces, units, needles
   * and calibration as modeled, for a HUD beside a chase view. While driving it draws the
   * vehicle's speedometer instead, a dial of the console kit read in `speedUnit` (a dashboard's
   * own dial carries no numerals; a cycle or boat has none). `vehicleStatus().instruments`
   * lists them, to size and label the canvas (each takes a square cell of its width). They draw
   * about 20 times a second while flying or driving, and not while the canvas is hidden, through
   * a small WebGL context of the canvas's own. `undefined` stops and releases it; the canvas
   * cannot draw again, so show them later on a new one.
   */
  setInstrumentCanvas(canvas: HTMLCanvasElement | undefined): void;
  /**
   * Point the vehicles' moving maps at a place, as a GPS's direct-to: the car's centre screen, a
   * boat's chart plotter and an aircraft's cockpit map draw a magenta line from the vehicle
   * straight to it (as the crow flies, not a route along the roads), a waypoint mark where it
   * lies on the map or an arrowhead at the map's edge, and in the top left `label`, the distance
   * (in the cars' `speedUnit` road units, nautical miles in the air and at sea) and, in the air and
   * at sea, the bearing. It holds across vehicles and re-anchored frames until changed;
   * undefined clears it.
   */
  setMapDestination(destination: EarthMapDestination | undefined): void;
  /** The place {@link setMapDestination} last set, or undefined. */
  mapDestination(): EarthMapDestination | undefined;
  /** The tuning of the pilot's body under load in cockpit views; `enabled` is its switch. */
  readonly pilotMotion: PilotMotionTuning;
  /**
   * Switch the pilot's body under load on or off (`true`/`false`), or change some of its tuning:
   * unset fields keep their value. It applies from the next frame.
   */
  setPilotMotion(settings: boolean | PilotMotionOverrides): void;
  /** The crash camera's settings, and whether a shot is on screen now. */
  readonly crashCam: { enabled: boolean; seconds: number; active: boolean };
  /**
   * Switch the crash camera on or off (`true`/`false`), or change its settings: unset fields keep
   * their value. Switched off during a shot, the view cuts back at once.
   */
  setCrashCam(settings: boolean | EarthCrashCamOptions): void;
  /**
   * Recover an impacted aircraft, or right and repair a stopped road vehicle (the recover key,
   * Backspace). A car that was a wreck, or is stuck (`vehicleStatus().blocked`: pushed and going
   * nowhere; or held by deep snow), is also put on the nearest road lane within 80 m, where it
   * fits; a whole car on its lane stays put. For an owned vehicle it emits `vehiclechange`:
   * `recovered` for the aircraft, `repaired` for the car.
   */
  recover(): boolean;
  /**
   * Leave the flown aircraft by whatever way is open (Ctrl+J, see `ejectKey`): the normal exit
   * when it is landed, stopped and shut down, climbing out of a wreck at rest (as R does), and
   * otherwise the ejection seat, in flight or from a wreck still moving. The seat fires the viewer
   * clear and the view switches to walk (a `modechange`); a parachute opens and glides down,
   * steered with the walk keys (forward/back trim the glide, left/right turn, jump flares; the
   * view key switches chase and first person), and they land on foot. The aircraft flies on
   * without a pilot until it comes down, and stays where it does. False when not flying, or when
   * no way out is open (with a `message` event saying why).
   */
  eject(): boolean;
  /** The viewer under a parachute after {@link eject}, or undefined (also once landed). */
  parachute(): EarthParachuteStatus | undefined;
  /** Animate to a view (orbit mode). Long hops re-anchor the metric frame on arrival. */
  flyTo(target: EarthCameraTarget, options?: { durationMs?: number }): void;
  /** Move immediately (orbit mode). */
  jumpTo(target: EarthCameraTarget): void;
  getCamera(): EarthCameraState;
  /**
   * Where a point on the map falls on the canvas as last drawn (CSS pixels from its top left), and
   * whether it is in view: a host's label or speech bubble over someone's head. `altitude` is
   * metres over the ground there (default 0). Undefined where the ground has not streamed.
   */
  project(point: EarthDirectedPoint): { x: number; y: number; visible: boolean } | undefined;
  /**
   * Whether nothing the walker could collide with (a building, a wall, a vehicle, the ground)
   * stands between two points near the walker (`altitude` metres over the ground, default 1.7). A
   * host can keep a camera out of a building with it. Points far from the walker's collision
   * neighbourhood count as clear.
   */
  lineOfSight(from: EarthDirectedPoint, to: EarthDirectedPoint): boolean;
  /** World meters (X/Z) of a place in the current metric frame; valid until the next `terrainchange`. */
  toWorld(latitude: number, longitude: number): [x: number, z: number];
  /** The place at world X/Z in the current metric frame. */
  toGeo(x: number, z: number): { latitude: number; longitude: number };
  /** Ground height at a place, meters above sea level, or undefined until that terrain has streamed. */
  groundHeight(latitude: number, longitude: number): number | undefined;
  /**
   * The water's surface at a place, meters above sea level, where the view has water there: a
   * lake, river or the sea it draws (or the `waterAt` option's answer), the water a walker swims
   * in. `null` on dry land, undefined until the tiles there are on screen with their water (and
   * while a finer level replaces them), so a lake still streaming never reads as dry. Use it to
   * keep a walk start or a picnic out of a lake; it reads the drawn water, so ask a few dozen
   * places, not every frame.
   */
  waterAt(latitude: number, longitude: number): number | null | undefined;
  /**
   * What the ground at a place is made of, as a car's wheels feel it: a surface name of
   * `VEHICLE_SURFACES` (`@bendyline/molen-kernel/vehicles`), such as `paved`, `gravel`, `lawn`,
   * `grass`, `field`, `leaves` or `sand`. A road counts out to its sidewalk or shoulder; off it,
   * the land cover drawn there, else the region's open ground (see `EarthGroundSurface`).
   * Undefined until a fine land-cover tile there is on screen, which cars take for pavement.
   */
  groundAt(latitude: number, longitude: number): string | undefined;
  /** On-foot control: teleport and pose. */
  readonly walker: EarthWalker;
  /** The observer camera of `observe` mode: the poses a host feeds it. */
  readonly observer: EarthObserver;
  /** Vehicles the host owns. */
  readonly vehicles: EarthOwnedVehicles;
  /** Trains on the mapped railways, when the view was mounted with `trains: true`. */
  readonly trains: EarthViewTrains | undefined;
  /** Companions and NPCs: figures the host adds, steered by simple behaviours. */
  readonly actors: EarthActors;
  /** Runways and aerodromes from the streamed map around the viewer (see the Airfields guide). */
  readonly airfields: EarthAirfields;
  /** What the interact key would act on right now (for a "Press R" prompt). */
  interactable(): EarthInteractable;
  /** Landmark doors and lifts: what is near, a trip under way, and trips a host starts. */
  readonly portals: EarthViewPortals;
  /**
   * Rides in the view's scenes (dioramas whose entities carry `mountable` seats: a Ferris wheel's
   * gondolas, a carousel's horses): the seats near the walker, boarding, getting off, the view.
   */
  readonly rides: EarthViewRides;
  /** The ride the viewer is on, or undefined. */
  riding(): EarthRiding | undefined;
  /**
   * Staged sequences (`molen/earth-sequence@1`): scripted movers on geographic paths, camera shots
   * and markers, played over the live map while the walker waits; `runwayDeparture` and
   * `runwayArrival` write them for an airliner (see the Earth staging guide).
   */
  readonly stage: EarthViewStage;
  /**
   * The last seconds of the view, when mounted with `recording`: `snapshot()` freezes them into a
   * clip to replay or export. It starts again when the view re-anchors to a new frame.
   */
  readonly recorder: EarthRecorder | undefined;
  /** The clip being played, when mounted with `playback`: its clock and camera. */
  readonly playback: EarthPlayback | undefined;
  /**
   * Change what the interact key reaches on foot, e.g. offer pedestrians only while a game that
   * talks to them is running (unclaimed, a pedestrian press does nothing, so a nearer pedestrian
   * would otherwise keep R from boarding a car). Unset fields keep their current value.
   */
  setInteraction(settings: EarthInteractionSettings): void;
  /**
   * The parts of the canvas the host's own interface covers, CSS pixels from each edge (a
   * toolbar along the top, a console or a map sheet along the bottom): the view centres on the
   * rest, so the car or aircraft of a chase view, the walker and the orbit target stand in the
   * middle of what shows. It is a lens shift: nothing is scaled or cropped, the whole canvas
   * still draws, and markers, taps and `screenPosition` follow the picture. A change eases in
   * over `transitionMs` (default 250 ms; 0 jumps). `undefined` centres on the whole canvas.
   * Clip playback views and exports draw centred on the canvas.
   */
  setViewInsets(insets: EarthViewInsets | undefined, options?: EarthViewInsetsOptions): void;
  /** The insets `setViewInsets` last set (zero where none). */
  readonly viewInsets: Required<EarthViewInsets>;
  setMarkers(markers: readonly EarthMarker[]): void;
  /**
   * Where a marker's pin point is on screen, for DOM callouts; `occluded` once the GPU has found
   * terrain or buildings hiding it (see the Markers guide).
   */
  markerScreenPosition(id: string): MarkerScreenPosition | undefined;
  on<K extends keyof EarthViewEvents>(
    event: K,
    handler: (payload: EarthViewEvents[K]) => void,
  ): () => void;
  /** Resolves when the terrain for the current view has streamed in. */
  whenIdle(): Promise<void>;
  /**
   * How finished the picture around the viewer is, for a host that covers the view while a place
   * loads: whether the viewer is in place, and how much of the ground within `radius` meters of
   * the camera (default 400) is drawn at its selected detail with every layer. `whenIdle` waits
   * for the whole view, which over a dense city is minutes of distant streaming; this is `ready`
   * once what stands around the viewer does. It walks the view's tile selection, so ask a few
   * times a second, not every frame.
   */
  readiness(options?: { radius?: number }): EarthViewReadiness;
  /**
   * Say that the host covers the view (a loading screen, a map over the canvas), or with
   * `undefined` that the scene is on show again. Covered, the view finishes the ground within
   * `radius` meters of the camera (default 400), with its roads and buildings, before it starts
   * those of the rest of the view; the distance gets its land cover and water meanwhile, so it is
   * not bare when the cover lifts. It also draws only a few frames a second and gives streaming
   * most of the page's thread, since nobody sees the frame rate. Use the radius `readiness` is
   * asked for, and uncover as the cover starts to lift. Call it again when the radius changes.
   */
  setCovered(cover: EarthViewCover | undefined): void;
  stats(query?: { resources?: boolean }): EarthViewStats;
  /** Trim optional warm terrain for an upcoming allocation. Release in a finally block. */
  reserveMemory(bytes: number): () => void;
  /** Byte cache counters (hits, network requests, stored bytes) and prefetch progress. */
  cacheStats(): EarthCacheStats;
  /**
   * Read the terrain around places the viewer is expected to reach into the byte cache (a
   * simulator's flight plan, the next stop of a tour), ahead of the camera's own look-ahead.
   * Resolves when they are read; resolves with nothing requested without a byte cache.
   */
  prefetch(
    points: readonly EarthPrefetchPoint[],
    options?: { signal?: AbortSignal },
  ): Promise<EarthPrefetchResult>;
  /** The sound layer (volume, mute, bus gains) once it has loaded; undefined when silent. */
  readonly audio: AudioLayer | undefined;
  /**
   * Set the weather, or clear it with `undefined`, at once and without rebuilding anything. It is
   * one `weather` component for the whole view: the sky draws its clouds and precipitation,
   * vehicles feel its wind and wet or snowy grip, and above its `snowCover` snow line the ground,
   * roofs and trees whiten, walkers slow, cars bog down and skis glide.
   */
  setWeather(weather: WeatherData | undefined): void;
  readonly weather: WeatherData | undefined;
  /**
   * Show the sky at a host's instant, or go back to the style's fixed sun with `undefined`. The
   * sky is computed for the camera's place (in steps of about 100 m): the sun, the moon with its
   * phase, and the stars where they stood at `utcMs`, in the style's dome palette and light, with
   * the haze taking the sky's horizon and the street lamps, lit windows and night sounds coming on
   * as the sun goes down. From then the sky moves on at `rate` sky seconds per second of the
   * frame clock (so it holds while the view is paused or hidden); call again to set the instant
   * or the rate. Throws a RangeError on an instant outside 1901–2099 or a bad rate, and keeps the
   * clock it had. Turning the clock on or off rebuilds the sky's lights once; a host that knows
   * at mount passes `skyClock` instead. Ignored while a playback is shown (`playback`), whose clip
   * carries its own sky.
   */
  setSkyClock(clock: EarthSkyClock | undefined): void;
  /** The sky clock now, moved on by the frames drawn since it was set; undefined when off. */
  skyClock(): EarthSkyClockState | undefined;
  /**
   * Set the camera lens (see the `cameraLens` option) or turn it off with `false`, at once.
   * Throws a RangeError on a value out of range, and keeps the lens it had.
   */
  setCameraLens(lens: LensSettings | false): void;
  /** The lens asked for, with molen's defaults filled in; undefined when off. */
  readonly cameraLens: Required<LensSettings> | undefined;
  /**
   * Stop rendering (e.g. while hidden); input and streaming pause with it. After 15 s paused (by
   * this call, or because the page is inactive) the view releases ground the camera has left and
   * generated buildings kept for returns; what is on screen stays, so resuming is instant.
   */
  setPaused(paused: boolean): void;
  /** Show or hide ambient life (no-op when mounted with `ambient: false`). */
  setAmbientEnabled(enabled: boolean): void;
  readonly ambientEnabled: boolean;
  /**
   * How busy the streets are, 0..1, as `ambient.density` takes it (no-op when mounted with
   * `ambient: false`). It changes what spawns from now on: raised, traffic and people fill in as
   * they arrive; lowered, the streets thin as agents leave. The performance tier still caps the
   * count.
   */
  setAmbientDensity(density: number): void;
  /** The ambient density in use (0 when mounted with `ambient: false`). */
  readonly ambientDensity: number;
  /**
   * Streets kept clear of ambient cars and pedestrians, in place of any set before; an empty list
   * opens them all. It acts on the next tick and builds no tile again: whoever is on the ground
   * goes, nobody new appears there, drivers turn off before it and the rest wait at its edge. A
   * bridge or tunnel counts only where it runs along the line, so a freeway over a closed street
   * stays open. Where cars keep off, none stand parked either: those at the curb are gone until it
   * opens again, but not one somebody has driven. Kept across re-anchors.
   */
  setTrafficClosures(closures: readonly EarthTrafficClosure[]): void;
  /**
   * Change the rendering quality without remounting: `'auto'`, or a fixed `'economy'`,
   * `'balanced'`, `'high'` or `'ultra'`, as the `quality` option takes it. The camera, mode,
   * vehicles, walker, markers and everything streamed stay; resolution, terrain and building
   * detail, surfaces, ambient budgets, shadows and clouds swap as an adaptive level change does,
   * a step per frame. Back to `'auto'`, the view starts again from the device's first level and
   * calibrates. The memory budget and `maxPixelRatio` are fixed at mount.
   */
  setQuality(quality: 'auto' | EarthFixedQuality): void;
  /** The quality asked for, at mount or by `setQuality` (`stats().qualityLevel` is the level). */
  readonly quality: 'auto' | EarthFixedQuality;
  /**
   * Stop the view and release everything it holds: the GPU context, workers, listeners, sounds,
   * and what it streamed. The handle is left an empty shell, so a host that goes on holding it (a
   * callback made while the view was current, a dev tool) holds nothing of the view:
   *
   * - `stats()`, `readiness()` and `getCamera()` go on answering, with nothing streamed, not
   *   ready, and the last camera; `whenIdle()` resolves; `prefetch()` and `findBuildings()`
   *   resolve with nothing;
   * - every other method does nothing and returns `undefined`;
   * - a property that was plain data (`mode`, `quality`, `credits`, `viewInsets`) keeps its last
   *   value;
   * - one that was an object of the view's (`viewer`, `walker`, `vehicles`, `console`,
   *   `recorder`) is an inert stand-in for it, with the same member names: methods that do
   *   nothing (one that returns a list returns an empty list), plain values as they were,
   *   anything deeper `undefined`. Cleanup that runs after the view has gone therefore does
   *   nothing; it does not throw.
   *
   * Take what is wanted from those objects (a recorder's clip) before disposing. An object or
   * function the view gave out earlier (an unsubscribe function, `view.viewer`) is not emptied: a
   * host that keeps one keeps what it reaches.
   */
  dispose(): void;
}

/**
 * The methods of a view and of its objects (`vehicles`, `actors`, `rides`, `portals`,
 * `dioramas`, `overrides`, `cableways`, `airfields`, `stage`) that return a list. On a disposed view each
 * goes on returning an empty one (disposed-shell.ts). A method added later that returns a list
 * belongs here, or a host reading it from a view that has gone gets `undefined`.
 */
const DISPOSED_VIEW_LISTS: readonly string[] = [
  'list',
  'liveries',
  'buildings',
  'runways',
  'aerodromes',
  'lint',
  'scenes',
  'playing',
  'mounts',
  'frames',
  'solids',
];

/** Distance bands (meters) an export checks the terrain's coverage over before a frame. */
const EXPORT_COVERAGE_EDGES: readonly number[] = [500, 2_000, 8_000];

/** The view world's singleton weather entity. */
const WEATHER_ENTITY = 'earth-weather';
/** How far (m) the recover key looks for a road to put a stuck or wrecked car on. */
const RECOVER_ROAD_M = 80;
const VERTICAL_FOV_DEGREES = 60;
/** Degrees an interactive replay camera turns for a CSS pixel of drag. */
const REPLAY_DRAG_DEGREES = 0.25;
/** A playback camera lower than this over the ground, m, takes a driven car's shadow square. */
const PLAYBACK_GROUND_CAMERA = 30;
/** Radians, as terrain views take it; the landmark streamer takes degrees. */
const VERTICAL_FOV = THREE.MathUtils.degToRad(VERTICAL_FOV_DEGREES);
/** The entity that stands for the viewer in the shared world (seats, avatar). */
const PLAYER_ID = 'world-player';
/** The vehicle console on foot: the plain stick with jump and use. */
const ON_FOOT: ConsoleSubject = { kind: 'walk' };
/** Share of the water's swell (the one boats ride) a swimmer bobs on. */
const SWIMMER_SWELL = 0.3;
/** A first-person swimmer's eye over the water, meters (on foot it is WALK_EYE_HEIGHT up). */
const SWIMMER_EYE = 0.28;
/** Seconds a first-person eye takes to settle to the water as the walker floats off, or to rise. */
const SWIM_EYE_EASE = 0.6;
/**
 * How near the third-person camera may come to what it looks at before the walker's body is taken
 * out of the picture, and how far it must be again before the body is back, meters.
 */
const WALK_BODY_HIDDEN = 1.4;
const WALK_BODY_SHOWN = 1.7;
/** Least time between two reports of detail tiles that could not be read, ms. */
const DETAIL_REPORT_MS = 30_000;
/**
 * Map levels whose place labels `locate` reads: the coarsest that labels every settlement and
 * district, and one that labels the cities and towns, for those labelled more than a tile off.
 */
const LABEL_LEVEL = 12;
const WIDE_LABEL_LEVEL = 8;
/**
 * The car or aircraft aboard as a filming shot sees it (stage-film.ts), from its flyby subject:
 * its heading from its velocity while it moves (an aircraft crabbing in a crosswind is filmed
 * along its track), else from its model's +Z; a car is looked at mid-body, an aircraft at its
 * origin.
 */
function filmSubject(
  raw: {
    transform: { pos: readonly number[]; rot: readonly number[] };
    velocity: readonly number[];
    size: { length: number; span: number; height: number };
  },
  aircraft: boolean,
): StageShotSubject {
  const [x = 0, y = 0, z = 0, w = 1] = raw.transform.rot;
  const [px = 0, py = 0, pz = 0] = raw.transform.pos;
  const [vx = 0, vy = 0, vz = 0] = raw.velocity;
  const forwardX = 2 * (x * z + w * y);
  const forwardZ = 1 - 2 * (x * x + y * y);
  const heading = Math.hypot(vx, vz) > 3 ? Math.atan2(vx, -vz) : Math.atan2(forwardX, -forwardZ);
  return {
    position: [px, py, pz],
    center: [px, py + (aircraft ? 0 : raw.size.height / 2), pz],
    heading,
    rotation: [x, y, z, w],
    velocity: [vx, vy, vz],
    size: { ...raw.size },
    aircraft,
  };
}
/** The package with its bare-ground surface layers recolored by name (others untouched). */
function withGroundColors(
  pkg: TerrainPackageDescriptor,
  ground: Readonly<Record<string, string>> | undefined,
): TerrainPackageDescriptor {
  const layers = pkg.surface?.layers;
  if (ground === undefined || layers === undefined) return pkg;
  return {
    ...pkg,
    surface: {
      ...pkg.surface,
      layers: layers.map((layer) =>
        ground[layer.name] !== undefined
          ? { ...layer, color: ground[layer.name] as string }
          : layer,
      ),
    },
  };
}

/** A quality level change waits until the camera has been still this long, ms... */
const QUALITY_SETTLE_MS = 600;
/** ...or has waited this long, ms. */
const QUALITY_HOLD_MAX_MS = 4_000;
/** How long a frame may look for open ground for a walker with no room where they were asked, ms. */
const LANDING_FRAME_MS = 10;
/** How often a view short of memory asks whether it has room for more detail, ms. */
const REST_SAMPLE_MS = 250;
/**
 * The camera lens (`cameraLens`): how long the Orbit camera must rest before depth of field
 * comes in, how long it takes to come in, and to leave once the camera moves, ms. Coming in
 * slowly reads as a photograph being taken; leaving fast keeps a moving view clear.
 */
const LENS_REST_MS = 400;
const LENS_IN_MS = 700;
const LENS_OUT_MS = 150;
/**
 * Orbit ranges, m, over which depth of field comes in: none closer than the first (a street seen
 * from a rooftop is a visit, not a model, and its signs should read), all of it from the second.
 */
const LENS_RANGE_FROM = 200;
const LENS_RANGE_FULL = 700;
/**
 * The longest a view settles, ms: from a new terrain stack or a jump until the stream first has
 * nothing left to load, frame time does not change the level (`AdaptiveQualitySample.settling`).
 * Arrival saturates the main thread (worker results, uploads, first shader builds), and a step
 * then rebuilt every surface tile at the new level, so the coarse ground stayed for 30-60 s more
 * while the workers redid it. A dense city's ground arrives in under half a minute, but its
 * buildings stream for a minute or two more, and each step restarted them: at 30 and 60 s three
 * steps in a row left Seattle without a building for over a minute. Memory pressure still lowers
 * the level at any time, and a device that cannot afford it still steps down after this.
 */
const SETTLE_MAX_MS = 120_000;
/**
 * The same for a step up while calibrating, ms: every town tile is built again at the new level, and
 * the frames that takes are not what the level costs. Judged by them, a fast graphics card went up
 * to High, back down six seconds later and up again eleven after that, three rebuilds for one.
 * Shorter than an arrival, since the view is already in use: in flight the stream is never idle.
 */
const REBUILD_MAX_MS = 30_000;
/** ...or over once this has passed with nothing to load (the new level asked for no new ground), ms. */
const REBUILD_START_MS = 3_000;
/**
 * How often the soundscape is resolved while nothing can be heard (muted, or before a gesture
 * unlocks sound), ms. Every frame it cost about 5% of the main thread while a view loaded (bird
 * and insect levels, the street search, the director), all of it silent. Each resolution still
 * keeps the scene current, so unmuting plays the right sounds at once.
 */
const SILENT_AUDIO_MS = 250;
/**
 * A view paused this long (ms) releases what it can rebuild: ground left behind and generated
 * buildings kept for returns (see `setPaused`). Short enough that a view in a background tab does
 * not crowd the one in use; long enough that a glance at another tab costs nothing.
 */
const RELEASE_PAUSED_MS = 15_000;
/** Re-anchor the metric frame once the view is this far (degrees latitude) from it. */
const REANCHOR_DEGREES = 1;
/**
 * How long a new aircraft waits for its model before it is placed (and the pilot boards) anyway,
 * undrawn until the model arrives: a load slower than this is likelier stuck than coming.
 */
const AIRCRAFT_MODEL_PATIENCE_MS = 45_000;
/**
 * The coarsest stand-in ground a flight is started above, as meters between its vertices
 * (`surfaceSpacingAt`), and how long a start waits for the finer ground the view has selected
 * before taking what there is (a tile that never loads). At a kilometer the planet's curve hides
 * centimeters under a triangle; at the 150 km of a view's first tile it hides most of a kilometer.
 */
const FLIGHT_START_GROUND_SPACING = 1_000;
const FLIGHT_START_GROUND_PATIENCE_MS = 8_000;
/**
 * On foot, the aircraft whose pilot's eye is within this of the walker's reflects its surroundings,
 * meters: from beside a wingtip of a large one, or from a few paces back from a small one.
 */
const WALK_REFLECTION_REACH = 30;
/** Owned aircraft within this many meters of the camera load their models before their ground. */
const OWNED_AIRCRAFT_STAGE_RADIUS = 6_000;
/** Recheck a host's regional source after roughly five kilometers of manual panning. */
const SOURCE_CHECK_DEGREES = 0.05;

/**
 * How far back the orbit camera may pull for a terrain view distance, meters. Much past half the
 * view distance the ground it looks at sinks into haze, and past the view distance nothing draws.
 */
export function earthOrbitMaxRange(viewDistance: number): number {
  return Math.max(2_000, viewDistance * 0.45);
}
/**
 * The shared medium-fi light rig (see look.ts) as a fixed environment. Its sky reflections are
 * built from the background (zenith), the ambient sky (horizon) and ground colors, so it lights
 * the scene the way the clock-driven sky does at midday.
 */
const DEFAULT_ENVIRONMENT: EnvironmentData = {
  ambient: {
    sky: EARTH_SKY_PALETTE.dayHorizon,
    ground: EARTH_SKY_PALETTE.ground,
    intensity: EARTH_LIGHTING.dayAmbient,
  },
  sun: {
    direction: [-6, 10, 4],
    color: EARTH_SKY_PALETTE.sun,
    intensity: EARTH_LIGHTING.sunIntensity,
  },
  background: EARTH_SKY_PALETTE.dayZenith,
  toneMapping: EARTH_TONE_MAPPING,
  exposure: EARTH_EXPOSURE,
};

/**
 * The light rig for a style. When the host places the sky's sun (`sky.sunElevation` or
 * `sky.sunAzimuth`) and leaves `environment.sun.direction` unset, the sunlight comes from that
 * same point in the sky, so lit faces and shadows agree with the visible sun.
 */
export function earthEnvironment(style: EarthViewStyle | undefined): EnvironmentData {
  const sky = style?.sky || undefined;
  const custom = style?.environment;
  const placedSun =
    sky !== undefined && (sky.sunElevation !== undefined || sky.sunAzimuth !== undefined);
  const sun = { ...DEFAULT_ENVIRONMENT.sun, ...custom?.sun };
  if (placedSun && custom?.sun?.direction === undefined) {
    sun.direction = earthSunDirection(
      sky.sunElevation ?? EARTH_SUN_ELEVATION,
      sky.sunAzimuth ?? EARTH_SUN_AZIMUTH,
    );
  }
  const environment = { ...DEFAULT_ENVIRONMENT, ...custom, sun };
  // The dome sky lights the scene itself, from the same sun (unless the host gave its own sky).
  if (sky?.model !== 'dome' || custom?.sky !== undefined) return environment;
  return { ...environment, sky: earthDomeSky(sky, sun.direction ?? [0, 1, 0]) };
}

interface EarthStack {
  nightLighting: EarthNightLighting;
  /** Lit runways at night, where the content has airports. */
  airportLights: EarthAirportLights | undefined;
  frameLatitude: number;
  metersPerUnit: number;
  /** The ECS world vehicles, aircraft and ambient life share; stepped once per frame. */
  world: World;
  stepWorld(dt: number): void;
  stream: TerrainPyramidStream;
  prefetcher: EarthPrefetcher | undefined;
  surface: TerrainSurfaceRenderer;
  worldgen: EarthWorldgen | undefined;
  structures: StructureIndex | undefined;
  vehicles: EarthVehicles | undefined;
  /** Trains on the railway lines of the feature tiles (`trains: true`). */
  trains: EarthTrains | undefined;
  walkWater: EarthWater | undefined;
  aircraft: EarthAircraft | undefined;
  ambient: EarthAmbient | undefined;
  wildlife: EarthWildlife | undefined;
  harbors: EarthHarbors | undefined;
  audioTerrain: EarthAudioTerrain;
  /** The color water was seen to have near a world point, from a height over it, where shipped. */
  waterTone: ((x: number, z: number, height: number) => string | undefined) | undefined;
  /** The ground a wheel rolls on, from the land-cover tiles, for cars and `groundAt`. */
  groundSurface: EarthGroundSurface;
  /** Streets and place labels from the feature tiles, for `locate`. */
  locator: EarthLocator;
  /** Every way and water from the feature tiles, for `survey`. */
  survey: EarthSiteSurvey;
  viewDistance: number;
  /** The view's map overrides, bound to this stack's tiles. */
  overrides: MapOverrideBinding;
  /** The package's building-detail and feature tiles, for `findBuildings`. */
  buildingSearch: Omit<EarthBuildingSearchSource, 'resident'> | undefined;
  dispose(): void;
}

type Listeners = { [K in keyof EarthViewEvents]: Set<(payload: EarthViewEvents[K]) => void> };

/**
 * A frame's camera. `rotation` is set when the view's up is not world up: an aircraft's views
 * carry the airframe's own orientation (the cockpit rolls and pitches with it, the chase view
 * takes its up near the vertical of a loop), which aiming at `lookAt` would level again.
 */
type EarthCameraPose = NavigationPose & { rotation?: Quat };

function surfaceBudgets(quality: TerrainQualityPreset, scale: number) {
  const fixtures = quality === 'high' ? 300 : quality === 'balanced' ? 160 : 60;
  const detail = quality === 'high' ? 28_000 : quality === 'balanced' ? 16_000 : 6_000;
  return {
    maxFixturesPerTile: Math.round(fixtures * scale),
    maxDetailElements: Math.round(detail * scale),
  };
}

/** A cover's radius checked, as the terrain stream's focus; undefined when the view is on show. */
function coverFocus(cover: EarthViewCover | undefined): { radius: number } | undefined {
  if (cover === undefined) return undefined;
  const radius = cover.radius ?? 400;
  if (!(Number.isFinite(radius) && radius > 0))
    throw new RangeError('covered radius must be finite and positive');
  return { radius };
}

/** Mount an Earth view into a canvas. Dispose it (or abort `signal`) to release everything. */
export async function mountEarthView(options: EarthViewOptions): Promise<EarthView> {
  let boostMode = options.boostMode ?? false;
  let pilotMotion = pilotMotionTuning(options.pilotMotion);
  if (options.viewingDate !== undefined && !isStructureViewingDate(options.viewingDate))
    throw new Error('viewingDate must be a valid ISO calendar date');
  if (
    options.vegetationMonth !== undefined &&
    (!Number.isInteger(options.vegetationMonth) ||
      options.vegetationMonth < 1 ||
      options.vegetationMonth > 12)
  )
    throw new Error('vegetationMonth must be an integer from 1 through 12');
  const { canvas, content, signal } = options;
  const sourceAbort = new AbortController();
  const forwardAbort = (): void => sourceAbort.abort();
  if (signal?.aborted) sourceAbort.abort();
  else signal?.addEventListener('abort', forwardAbort, { once: true });
  if (options.terrain === undefined && options.terrainSource === undefined)
    throw new Error('Earth view needs terrain or terrainSource');
  let source: EarthTerrainSource =
    options.terrainSource !== undefined
      ? await options.terrainSource(options.camera, sourceAbort.signal)
      : {
          terrain: options.terrain as TerrainPackageDescriptor,
          ...(options.baseUrl !== undefined ? { baseUrl: options.baseUrl } : {}),
          ...(options.archives !== undefined ? { archives: options.archives } : {}),
        };
  // The package as the view streams it: extended to its building detail level (detail-levels.ts).
  const streamedPackage = (terrain: TerrainPackageDescriptor): TerrainPackageDescriptor =>
    options.detailLevels === false ? terrain : earthDetailPackage(terrain);
  let pkg = streamedPackage(source.terrain);
  const report =
    options.onError ?? ((error, context) => console.warn(`[molen-earth] ${context}`, error));
  // The quality asked for, at mount or since by `setQuality`.
  let requestedQuality: 'auto' | EarthFixedQuality = options.quality ?? 'auto';
  let automatic = requestedQuality === 'auto';
  // A fixed quality: a terrain preset, or 'ultra' (the high preset, drawn sharper).
  let fixedQuality: EarthFixedQuality = requestedQuality === 'auto' ? 'balanced' : requestedQuality;
  // Auto's level is two: the one the view is drawn at (`level`: resolution, shadows, clouds,
  // ambient life, how soon a model hands over to a coarser one) and the one its world is built at
  // (`worldLevel`: how far the ground refines, how many tiles are held, building and surface
  // quality). The first changes in place. A change of the second gives up every tile in view for
  // a coarser one that has to be built first, so slow frames never lower it (see the frame loop).
  const profile = earthRenderProfile(options);
  const { lowMemory, memoryBudget, releaseUploads, qualityCeiling } = profile;
  let level = automatic ? profile.initialLevel : earthQualityLevel(fixedQuality);
  let tier = earthPerformanceTier(level);
  let worldLevel = level;
  let worldTier = tier;
  const quality = (): TerrainQualityPreset =>
    automatic ? worldTier.quality : earthFixedPreset(fixedQuality);
  const objectPixelError = (): number =>
    automatic ? tier.objectPixelError : earthFixedObjectPixelError(fixedQuality);
  const maxPixelRatio = options.maxPixelRatio ?? 2;
  // The low-memory profile runs every role in one shared worker where the host offers one
  // (`workers.shared`): in WebKit each worker is its own heap, with its own compiled code, its
  // own copy of the content it is sent and its own garbage. A flight over Sedona there loaded at
  // 2.4 GB and settled at 1.5 GB with a worker per role (iOS ends a page at about 1.5 GB), and at
  // about 1.5 GB and 1.0 GB with one worker. Making buildings and road surfaces on the page's
  // thread instead saved another 0.15 GB but froze the view: with the thread at a phone's speed,
  // 22 stalls in 70 s of streaming, the worst 1.7 s, against 2 of 0.3 s with them in a worker.
  // A host may make that one worker a `SharedWorker`, which WebKit runs in a process of its own:
  // its heap then counts against that process's limit, not the page's. Such a worker can be
  // ended without the page hearing of it; `sharedEarthWorkers` notices, and the host is told.
  const sharedWorkers =
    lowMemory && options.workers?.shared !== undefined
      ? sharedEarthWorkers(options.workers.shared, {
          onLost: (error) => report(error, 'shared worker'),
        })
      : undefined;
  const workers: EarthViewWorkers | undefined = sharedWorkers ?? options.workers;
  if (!(memoryBudget > 0) || !Number.isFinite(memoryBudget))
    throw new RangeError('memoryBudget must be a positive number of bytes');
  // Archives the view opens itself read through the byte cache. A set's base archive (the
  // coarse levels every view starts from) outlives detail; building detail goes first.
  const cacheTransport =
    options.byteCache !== undefined
      ? (() => {
          const cache = options.byteCache;
          const fetchDocument = cachingDocumentFetch(cache.store);
          return {
            normal: {
              openArchive: cachingArchiveOpener(cache, {
                priority: (_url, id) => (id === 'base' ? 'high' : 'normal'),
              }),
              fetch: fetchDocument,
            },
            low: {
              openArchive: cachingArchiveOpener(cache, { priority: 'low' }),
              fetch: fetchDocument,
            },
          };
        })()
      : undefined;
  // Manual quality keeps automatic quality's preparation capacity (earthTerrainCacheBudget), and
  // ground just left stays warm up to the device budget with ground a little past the view
  // loaded as bare terrain (earthTerrainBudget), so a pan or turn reveals ground already there.
  // A page short of memory gives an orbiting view at rest what is left of it (rest-detail.ts).
  const restDetail = lowMemory ? createEarthRestDetail() : undefined;
  const terrainBudget = (): TerrainPyramidBudget => {
    const budget = earthTerrainBudget(
      earthTerrainCacheBudget(
        automatic
          ? worldTier.terrain
          : earthFixedTerrainBudget(fixedQuality, terrainPyramidBudgetForQuality),
        memoryBudget,
        lowMemory,
      ),
      memoryBudget,
      lowMemory,
    );
    return restDetail === undefined ? budget : earthRestBudget(budget, restDetail.step);
  };
  // Sun shadows follow the performance tier (see EarthPerformanceTier.shadows).
  const shadowsOn = options.shadows ?? true;
  // So do the surroundings the vehicle in hand reflects (EarthPerformanceTier.reflections).
  const vehicleReflectionsOn =
    (options.reflections ?? true) && (options.vehicleReflections ?? true);
  // The highest level Auto draws (`maxQualityLevel`), and the shadows the view may draw at most:
  // that level's, or a fixed quality's above it asked for at mount. WebGPU reserves its shadow map
  // once, at that size (earthShadowReservation), and never draws finer shadows than it reserved.
  const ceilingShadows = earthPerformanceTier(
    automatic ? qualityCeiling : Math.max(qualityCeiling, level),
  ).shadows;
  let shadowReserve: 'low' | 'medium' | 'high' = 'high';
  const shadowQuality = (): 'off' | 'medium' | 'high' =>
    !shadowsOn
      ? 'off'
      : earthShadowCeiling(earthPerformanceTier(level).shadows, renderer.backend, shadowReserve);
  const worldgenCacheBytes = (): number =>
    earthWorldgenCacheBytes(
      automatic ? worldTier.cacheBytes : 192 * 1024 * 1024,
      memoryBudget,
      lowMemory,
      renderer.uploadRelease.active,
    );
  const viewport = (): [number, number] => [
    Math.max(1, canvas.clientWidth),
    Math.max(1, canvas.clientHeight),
  ];
  /** The drawn frame's width over its height (an export's own size while it films). */
  const frameAspect = (): number => {
    const [w, h] = renderer.getViewportSize();
    return w > 0 && h > 0 ? w / h : 16 / 9;
  };

  // Keyboard navigation needs a focusable canvas, and touch gestures must not scroll the page.
  if (canvas.tabIndex < 0) canvas.tabIndex = 0;
  if (canvas.style.touchAction === '') canvas.style.touchAction = 'none';
  const [width, height] = viewport();
  // Vertex data given up after upload, where the renderer can (see `uploadRelease`).
  const viewer = await createViewer({
    canvas,
    width,
    height,
    backend: options.backend ?? 'webgl',
    admission: profile.admission,
    reflections: options.reflections ?? true,
    antialias: true,
    preserveDrawingBuffer: false,
    pixelRatio: Math.min(window.devicePixelRatio || 1, maxPixelRatio),
    powerPreference: 'high-performance',
    clearColor: options.style?.background ?? '#9fc4df',
    cameraNear: 1,
    cameraFar: 500_000,
    reverseDepthBuffer: true,
    offscreenFrame: earthDrawsOffscreen(
      automatic ? qualityCeiling : level,
      lowMemory,
      options.screenEffects,
    ),
    releaseContextOnDispose: true,
    releaseUploadedGeometry: releaseUploads,
    autoWorldOrigin: { threshold: 1_000, gridSize: 250 },
    ...(signal !== undefined ? { signal } : {}),
  });
  const renderer = viewer.renderer;
  // A software rasterizer starts at the lowest level (see earthInitialQualityLevel).
  if (automatic && renderer.softwareRasterizer) {
    level = earthInitialQualityLevel({ softwareRasterizer: true });
    tier = earthPerformanceTier(level);
    worldLevel = level;
    worldTier = tier;
  }
  // Wakes, the lamp-highlight cap and deferred tunnel fittings, as World Explorer has them.
  const effects = new EarthViewEffects({
    renderer,
    lowMemory,
    level,
    ...(options.screenEffects !== undefined ? { screenEffects: options.screenEffects } : {}),
  });
  const wakes = effects.wakes;
  const disposers: Array<() => void> = [() => viewer.dispose(), () => effects.dispose()];
  disposers.push(() => {
    sourceAbort.abort();
    signal?.removeEventListener('abort', forwardAbort);
  });
  let disposed = false;
  // The handle given to the host, from when there is one until it is disposed.
  let handle: EarthView | undefined;
  const disposeAll = (): void => {
    disposed = true;
    while (disposers.length > 0) {
      try {
        disposers.pop()?.();
      } catch (error) {
        report(error, 'dispose');
      }
    }
    // The host may go on holding the handle (a callback made while the view was current, a
    // dev tool). Its methods were made in this scope and would keep all of it, so the handle is
    // left an empty shell that answers what a disposed view is asked (disposed-shell.ts).
    const left = handle;
    handle = undefined;
    if (left === undefined) return;
    try {
      leaveDisposedShell(left, {
        returns: {
          stats: left.stats(),
          readiness: left.readiness(),
          getCamera: left.getCamera(),
          cacheStats: left.cacheStats(),
          interactable: left.interactable(),
        },
        resolves: { prefetch: { requested: 0, warmed: 0, failed: 0 }, findBuildings: [] },
        lists: DISPOSED_VIEW_LISTS,
      });
    } catch (error) {
      report(error, 'dispose');
    }
  };
  const recorder =
    options.recording === undefined || options.recording === false || options.playback !== undefined
      ? undefined
      : createEarthRecorder({
          // The low-memory profile records under a phone's share (`maxBytes` still wins).
          ...(lowMemory ? { maxBytes: EARTH_LOW_MEMORY_RECORDING_BYTES } : {}),
          ...options.recording,
          onError: (error) => report(error, 'recording'),
        });
  if (recorder !== undefined) disposers.push(() => recorder.dispose());
  // A playback (`options.playback`): its clock and cameras, and the figures it draws.
  const player = options.playback !== undefined ? new ClipPlayer(options.playback) : undefined;
  let playbackFigures: AmbientFigures | undefined;
  disposers.push(() => playbackFigures?.dispose());
  /** The stack a playback's ridden vehicles were preloaded for (see `preloadRidden`). */
  let preloadedFor: object | undefined;

  try {
    const lightingEnvironment = earthEnvironment(options.style);
    applyEnvironment(renderer, lightingEnvironment);
    const fixedSun = lightingEnvironment.sun?.direction ?? [0, 1, 0];
    const fixedNight = earthNightFactor(
      (Math.atan2(fixedSun[1], Math.hypot(fixedSun[0], fixedSun[2])) * 180) / Math.PI,
    );
    // Shadows on once before anything is built: lit shaders are then built for them, and a tier
    // without shadows parks the map instead of rebuilding every shader in view mid-flight.
    // WebGPU keeps its first allocation, so it reserves the most the view will draw even when
    // starting in a lower tier: High, or Medium (2048, 32 MiB) where its ceiling draws no more.
    // WebGL builds a map again at a new size, and the reserved one is allocated while parked:
    // at High an RGBA8 target and a float depth texture of 4096 squared, 128 MiB of GPU memory
    // a phone at Low or Medium never draws into. The low-memory profile reserves 1024 (8 MiB).
    if (shadowsOn) {
      shadowReserve = earthShadowReservation(renderer.backend, lowMemory, ceilingShadows);
      renderer.setShadowQuality(shadowReserve);
      renderer.setShadowQuality('off');
    }
    // The haze takes the dome's horizon as drawn, unless the host names a color of its own.
    const skyStyle = options.style?.sky || undefined;
    const domeSky = skyStyle?.model === 'dome' && options.style?.environment?.sky === undefined;
    const fog = createEarthFog(
      renderer.backend,
      options.style?.fog ?? (domeSky ? earthDomeHorizon(skyStyle) : undefined),
      lightingEnvironment.exposure,
    );
    renderer.scene.fog = fog;
    // Aerial perspective over the linear fog, which then only closes the streamed edge.
    const hazed = options.style?.haze !== false;
    const applyHaze = (data: WeatherData | undefined): void =>
      renderer.setHaze(
        hazed ? { ...earthWeatherHaze(data), ...(options.style?.haze || {}) } : undefined,
      );
    applyHaze(options.weather);
    // The camera lens asked for (`cameraLens`), drawn while the level allows it; see the frame
    // loop for its focus and how far it has come in.
    let lensWanted: Required<LensSettings> | undefined;
    let lensAmount = 0;
    const applyCameraLens = (): void => {
      renderer.setLens(
        lensWanted !== undefined && earthPerformanceTier(level).lens ? lensWanted : undefined,
      );
    };
    if (options.cameraLens !== undefined && options.cameraLens !== false) {
      lensWanted = resolveLens(options.cameraLens);
      applyCameraLens();
    }
    // The physical sky's mesh, when the style draws one: hidden while a sky clock draws its own.
    let physicalSky: Awaited<ReturnType<typeof createEarthSky>> | undefined;
    if (options.style?.sky !== false && !domeSky) {
      const sky = await createEarthSky(renderer.backend, options.style?.sky || {});
      physicalSky = sky;
      renderer.scene.add(sky);
      disposers.push(() => {
        sky.removeFromParent();
        sky.geometry.dispose();
        sky.material.dispose();
      });
    }
    // The view's weather clock, seconds of live frames: clouds drift and rain and snow fall on it.
    // The viewer has no kernel, so the renderer's own environment time stays at tick 0, and
    // without this every drop hung still in the air. Recorded in clips, so replays match.
    let weatherSeconds = 0;
    // The host's sky clock (`skyClock`, `setSkyClock`); drawn from the first frame (`stepSkyClock`).
    let skyClock: ResolvedSkyClock | undefined =
      options.skyClock !== undefined ? resolveSkyClock(options.skyClock) : undefined;
    // The fixed sky's haze, put back when the clock is turned off.
    const fixedFogColor = fog.color.clone();
    let skyClockShown = false;
    let skyClockObserver = '';
    const skyClockLook = {
      palette: { ...EARTH_SKY_PALETTE, ...skyStyle?.palette },
      lighting: { ...EARTH_LIGHTING, ...skyStyle?.lighting },
      dome: {
        ...EARTH_SKY_DOME,
        ...(skyStyle?.domeBrightness !== undefined ? { brightness: skyStyle.domeBrightness } : {}),
      },
    };
    /**
     * A new sky brings new lights: shadows on as at mount (reserving High, see there), then the
     * tier's, so lit shaders keep the shadow inputs they were built with.
     */
    const rearmSkyShadows = (): void => {
      if (!shadowsOn) return;
      renderer.setShadowQuality(shadowReserve);
      renderer.setShadowQuality(shadowQuality());
    };
    /** The style's fixed sky again (the clock was turned off). */
    const showFixedSky = (): void => {
      applyEnvironment(renderer, lightingEnvironment);
      renderer.scene.fog = fog;
      fog.color.copy(fixedFogColor);
      renderer.setEnvironmentTimeOverride(undefined);
      if (physicalSky !== undefined) physicalSky.visible = true;
      rearmSkyShadows();
      skyClockShown = false;
      skyClockObserver = '';
    };
    /**
     * The clocked Earth sky at an instant from an observer, in the style's dome palette and
     * light, with the haze taking its horizon; swapped in once, then only moved on.
     */
    const showClockedSky = (utcMs: number, at: SkyObserverSample): void => {
      if (!skyClockShown || renderer.sky?.frame.earth === undefined) {
        applyEnvironment(renderer, {
          sky: { mode: 'earth', observer: at.observer, time: { epochMs: 0 }, ...skyClockLook },
          toneMapping: lightingEnvironment.toneMapping ?? EARTH_TONE_MAPPING,
          exposure: lightingEnvironment.exposure ?? EARTH_EXPOSURE,
        });
        // An environment without fog clears the scene's: the view's haze goes back.
        renderer.scene.fog = fog;
        if (physicalSky !== undefined) physicalSky.visible = false;
        rearmSkyShadows();
        skyClockShown = true;
        skyClockObserver = at.key;
      } else if (at.key !== skyClockObserver) {
        renderer.sky.setObserver(at.observer);
        skyClockObserver = at.key;
      }
      // The sky's seconds are UTC seconds (epoch 0); read this frame's sky now for the haze.
      const seconds = utcMs / 1000;
      renderer.setEnvironmentTimeOverride(seconds);
      const frame = renderer.sky?.update(seconds);
      if (frame?.earth === undefined || renderer.sky === undefined) return;
      earthHazeColor(renderer.backend, earthHazeHorizon(renderer.sky), fog.color);
    };
    // Mounted with a clock: its sky before anything is built, from the starting camera's place,
    // so lit shaders are built once, for it.
    if (skyClock !== undefined) {
      showClockedSky(
        skyClock.utcMs,
        skyObserverAt(options.camera.latitude, options.camera.longitude, 0),
      );
    }
    // Rivers and canals, and ponds, in their own colors, unless the host gives all water one.
    const stillWaterColor =
      options.style?.water === undefined ? new THREE.Color(EARTH_WATER_COLOR) : undefined;
    const pondWaterColor = stillWaterColor?.clone();
    // Seen across, water is mostly sky: bluer and lighter than its own color (see water-sky.ts).
    const waterSky = { horizon: new THREE.Color(0, 0, 0), zenith: new THREE.Color(0, 0, 0) };
    const water: TerrainWaterMaterial = await createTerrainWaterMaterialAsync(
      {
        sky: waterSky,
        color: options.style?.water ?? EARTH_WATER_COLOR,
        ...(stillWaterColor ? { stillColor: stillWaterColor } : {}),
        ...(pondWaterColor ? { pondColor: pondWaterColor } : {}),
        swells: (options.water ?? EARTH_WATER_CONDITIONS).waves ?? [],
        ...(wakes ? { wakes } : {}),
        waveScale: 0.028,
        waveStrength: 0.045,
        waveSpeed: 0.5,
      },
      renderer.backend,
    );
    disposers.push(() => water.dispose());
    // Without a host color, water takes the region's under the camera (the regional catalog's
    // `surface.water`, `.river` and `.pond`, and `waters`): Puget Sound is near-black navy and the
    // Mississippi brown where the default teal reads as paint.
    const waterTint =
      options.style?.water === undefined
        ? createRegionalWaterTint(water.color, EARTH_WATER_COLOR, {
            ...(stillWaterColor ? { still: stillWaterColor } : {}),
            ...(pondWaterColor ? { pond: pondWaterColor } : {}),
          })
        : undefined;
    let waterTintAt = Number.NaN;
    // Both surfaces use world-space variation; only landcover carries crop-row attributes.
    const groundMaterial = await createTerrainGroundMaterialAsync({}, renderer.backend);
    disposers.push(() => groundMaterial.dispose());
    const fieldMaterial = await createTerrainGroundMaterialAsync(
      { agriculture: true },
      renderer.backend,
    );
    disposers.push(() => fieldMaterial.dispose());
    // Distant tiles draw their land cover as one texture each (see `farLandcover`).
    const farGroundMaterial: THREE.Material | undefined =
      await createTerrainGroundTextureMaterialAsync({}, renderer.backend);
    if (farGroundMaterial !== undefined) disposers.push(() => farGroundMaterial.dispose());
    // Roads, sidewalks, markings and lots: asphalt, concrete slabs and worn paint.
    const pavementMaterial = await createTerrainPavementMaterialAsync({}, renderer.backend);
    disposers.push(() => pavementMaterial.dispose());
    const groundMaterials = [
      groundMaterial,
      fieldMaterial,
      ...(farGroundMaterial !== undefined ? [farGroundMaterial] : []),
      pavementMaterial,
    ];
    // One weather for the sky, the simulation and the ground's lying snow (setWeather).
    let weather = options.weather;
    if (weather !== undefined) renderer.setWeather(weather);
    // Trees, shrubs and props: leaf speckle and crown occlusion.
    const scatterMaterial = await createScatterMaterialAsync(renderer.backend);
    disposers.push(() => scatterMaterial.dispose());
    // Generated buildings: facade tone drift, rain streaks and weathered roofs.
    const buildingDecorator = await createBuildingWeatheringAsync(renderer.backend);
    // Lit windows: one material over the renderer's night uniforms, so the hour sets how many.
    const nightWindowMaterial = await createNightWindowMaterialAsync(
      renderer.backend,
      renderer.night,
    );
    disposers.push(() => nightWindowMaterial.dispose());
    // Lamps far off as points of light: one material for every surface tile's glows.
    const nightGlowMaterial = await createNightGlowMaterialAsync(renderer.backend, renderer.night);
    disposers.push(() => nightGlowMaterial.dispose());
    // Storefront names and number plates: one atlas texture and one material for every sign and
    // plate the view draws.
    let signMaterial: THREE.Material | undefined;
    let plateMaterial: THREE.Material | undefined;
    const signAtlas = content?.worldgen?.signAtlas;
    const signGlyphs = content?.worldgen?.places.signs?.glyphs;
    const wantPlates = options.plates !== 'off' && content?.plates !== undefined;
    if (
      signAtlas !== undefined &&
      signGlyphs !== undefined &&
      (options.signNames !== 'generic' || wantPlates)
    ) {
      try {
        const material = await createStreamingSignMaterial(
          renderer.backend,
          signAtlas,
          signGlyphs.distanceRange,
          renderer.night,
          (error) => report(error, 'storefront names'),
        );
        disposers.push(() => material.dispose());
        if (options.signNames !== 'generic') signMaterial = material;
        if (wantPlates) plateMaterial = material;
      } catch (error) {
        report(error, 'storefront names');
      }
    }
    void content?.stars().then(
      (stars) => {
        if (!disposed) renderer.setStarCatalog(stars);
      },
      (error: unknown) => report(error, 'star catalog'),
    );

    const input = new NavigationInputSource({
      element: canvas,
      ...(options.keyTarget !== undefined ? { keyTarget: options.keyTarget } : {}),
      profile: 'orbit',
    });
    disposers.push(() => input.dispose());
    const controls = createControlsModel(input.map, {
      ...(options.inputSettings !== undefined ? { settings: options.inputSettings } : {}),
      ...(options.inputActions !== undefined ? { groups: options.inputActions } : {}),
      // The player's choice of progressive keys (Controls screen) goes to the keys.
      navigation: input,
      onChange: (settings, change) => {
        if (change.committed) options.onInputSettingsChange?.(settings);
      },
    });
    disposers.push(() => controls.dispose());
    void import('@bendyline/molen-client/controllers/database').then(
      ({ CONTROLLER_DATABASE }) => {
        if (!disposed) controls.setDatabase(CONTROLLER_DATABASE);
      },
      (error: unknown) => report(error, 'controller database'),
    );
    let joystick: TouchJoystick | undefined;
    let vehicleConsole: VehicleConsole | undefined;
    /** Without touch: the controls progressive keys move, shown while they move. */
    let keysConsole: VehicleConsole | undefined;
    const touchDevice =
      typeof matchMedia === 'function' && matchMedia('(any-pointer: coarse)').matches;
    if (options.console !== undefined && (options.console.touch === 'always' || touchDevice)) {
      vehicleConsole = createVehicleConsole(options.console.container, {
        input: input.map,
        focusTarget: canvas,
        ...(options.console.handed !== undefined ? { handed: options.console.handed } : {}),
        ...(options.console.cornerButtons !== undefined
          ? { cornerButtons: options.console.cornerButtons }
          : {}),
      });
      vehicleConsole.setVisible(false);
      disposers.push(() => vehicleConsole?.dispose());
    } else if (options.console !== undefined && options.console.keys !== false) {
      keysConsole = createVehicleConsole(options.console.container, {
        input: input.map,
        display: 'keys',
        ...(options.console.handed !== undefined ? { handed: options.console.handed } : {}),
      });
      keysConsole.setVisible(false);
      disposers.push(() => keysConsole?.dispose());
    }
    if (
      vehicleConsole === undefined &&
      options.touchJoystickContainer !== undefined &&
      (options.touchJoystick === 'always' || touchDevice)
    ) {
      joystick = createTouchJoystick(options.touchJoystickContainer, input.map, {
        focusTarget: canvas,
      });
      joystick.setVisible(false);
      disposers.push(() => joystick?.dispose());
    }

    const lodPolicy: ScreenSpaceLodPolicy = {
      // Window lights: after dark and a cell a frame on a page short of memory, else with the
      // cell; either way let go of, and distant facades handed over sooner, under pressure.
      buildings: new BuildingDetailBudget({ lights: lowMemory ? 'night' : 'always' }),
      viewportHeight: height,
      maxPixelError: tier.objectPixelError,
    };
    /** The camera's position in the scene, for the lights built nearest it first. */
    const detailCamera = new THREE.Vector3();
    const loadModel = async (id: string, signal?: AbortSignal): Promise<THREE.Object3D> => {
      if (content === undefined) throw new Error('no content packs');
      return (
        await new GLTFLoader().parseAsync(
          await content.packs.readBytes(id, signal ? { signal } : undefined),
          '',
        )
      ).scene;
    };

    // The view's map overrides are geographic: one set serves every stack the view anchors.
    const initialOverrides = (() => {
      const given = options.overrides ?? [];
      if (options.onInvalidOverride !== 'skip') {
        // The set checks the map edit; the scene an override brings is the view's to check.
        for (const override of given) checkEarthOverride(override);
        return given;
      }
      // Each checked alone, and the first of an id kept: the rest are reported and left out.
      const ids = new Set<string>();
      return given.filter((override) => {
        try {
          const { id } = checkEarthOverride(override);
          if (ids.has(id)) throw new Error(`duplicate map override "${id}"`);
          ids.add(id);
          return true;
        } catch (error) {
          report(error, `map override ${String((override as { id?: unknown } | null)?.id)}`);
          return false;
        }
      });
    })();
    const overrideSet = createMapOverrideSet<EarthOverride>(initialOverrides);

    let stack: EarthStack | undefined;
    /** How the viewer's cars handle: the host's option until they switch it, and across stacks. */
    let handling = options.handling;
    /** The host's cover over the view (`setCovered`), as the stream's focus. */
    let covered = coverFocus(options.covered);
    // Where every stack's moving maps point (setMapDestination).
    let mapDestination: EarthMapDestination | undefined;
    const cockpitPointer = bindAircraftCockpitPointer({
      element: canvas,
      camera: renderer.camera,
      session: () => (mode === 'fly' ? stack?.aircraft?.cockpitSession() : undefined),
    });
    disposers.push(() => cockpitPointer.dispose());
    // One map-tile decoder for every stack the view anchors, started with the first.
    let semanticWorker: Worker | undefined;
    const semanticDecoderWorker = (): Worker | undefined =>
      (semanticWorker ??= workers?.semantic?.());
    disposers.push(() => semanticWorker?.terminate());
    const groundHeight = (x: number, z: number): number | undefined =>
      stack?.stream.sampleSurfaceHeight(x, z);
    // A copy: `setAmbientDensity` changes its density, which stacks built later start with.
    const ambientSettings: EarthAmbientSettings | undefined =
      options.ambient === false ? undefined : { ...options.ambient };
    let ambientOn = ambientSettings !== undefined;
    /** Streets a host keeps clear of traffic, on every stack the view anchors. */
    let trafficClosures: readonly EarthTrafficClosure[] = [];
    /** The closures no car may stand on, parked ones included, in the world's coordinates. */
    const closedToCars = (
      place: (latitude: number, longitude: number) => readonly [number, number],
    ): { points: (readonly [number, number])[]; width: number }[] =>
      trafficClosures
        .filter(({ kinds }) => kinds === undefined || kinds.includes('car'))
        .map(({ line, width }) => ({
          points: line.map(([longitude, latitude]) => place(latitude, longitude)),
          width,
        }));
    const ambientContent =
      content?.types !== undefined
        ? ambientContentFromTypes(content.types, async (id, signal) => {
            try {
              return await loadModel(id, signal);
            } catch {
              return undefined;
            }
          })
        : undefined;
    const ambientBudget = () =>
      (automatic ? tier : earthPerformanceTier(earthQualityLevel(quality()))).ambient;
    /** How near parked cars take their full model: as far as traffic does, and curbs nearer. */
    const parkedModelReach = (): { parked?: number; crowd?: number } => {
      const budget = ambientBudget();
      return {
        ...(budget.parkedCarReach !== undefined ? { parked: budget.parkedCarReach } : {}),
        ...(budget.curbCarReach !== undefined ? { crowd: budget.curbCarReach } : {}),
      };
    };
    const environment = { groundHeight };
    // Aircraft being turned round are scenes, where the view plays the ones the packs hold.
    const airportOptions = {
      turnrounds:
        options.airportTraffic !== false &&
        options.dioramas?.maxActive !== 0 &&
        Object.values(TURNROUND_SCENES).every(
          (scene) => content?.dioramaScenes?.includes(scene) === true,
        ),
    };

    const createStack = async (
      frameLatitude: number,
      view: NavigationPose,
      selected: EarthTerrainSource = source,
    ): Promise<EarthStack> => {
      const pkg = streamedPackage(selected.terrain);
      const roadAlignments = createEarthRoadAlignments(content?.roadAlignments, pkg);
      const baseContent = content?.worldgen;
      const worldgenContent = baseContent && {
        ...baseContent,
        // Apply the host's overrides at the corrected landmark position.
        structures: withMapOverrideStructures(
          roadAlignments?.withStructures(baseContent.structures) ?? baseContent.structures,
          overrideSet,
          { isCatalogAsset: (asset) => baseContent.pack.assets[asset] !== undefined },
        ),
      };
      const frame = { latitude: frameLatitude };
      const metersPerUnit = terrainPackageMetersPerUnit(pkg, frame);
      // Asked only for water that takes its color from where it is.
      const seenWater =
        waterTint !== undefined &&
        pkg.groundTone !== undefined &&
        pkg.coordinateSpace.kind === 'geospatial' &&
        pkg.tileMatrix.scheme === 'xyz'
          ? createTerrainWaterTone(pkg.groundTone, selected.baseUrl)
          : undefined;
      const waterTone =
        seenWater &&
        ((x: number, z: number, height: number): string | undefined =>
          seenWater.at(...worldToWgs84(metersPerUnit, x, z), height * metersPerUnit));
      const landcoverPatches =
        pkg.coordinateSpace.kind === 'geospatial' && pkg.landcover?.encoding === 'mvt'
          ? content?.landcoverPatches
          : undefined;
      const landcoverPalettes = earthLandcoverPalettes(landcoverPatches, options.style);
      const fleet =
        content?.fleet && ambientContent
          ? createEarthFleet(
              content.fleet,
              ambientContent.types.car ?? [],
              content.fleetParkedVehicles ?? content.parkedVehicles,
              metersPerUnit,
              options.fleet,
            )
          : undefined;
      const roadSigns = content?.roadSigns
        ? createEarthRoadSigns(content.roadSigns, metersPerUnit)
        : undefined;
      const parts: Array<() => void> = [];
      const cleanup = (): void => {
        while (parts.length > 0) {
          try {
            parts.pop()?.();
          } catch (error) {
            report(error, 'dispose');
          }
        }
      };
      try {
        const surfaceWorker =
          workers?.surface !== undefined
            ? createTerrainSurfaceWorkerPool(
                Array.from(
                  { length: sharedWorkers !== undefined ? 1 : surfaceWorkers() },
                  workers.surface,
                ),
              )
            : undefined;
        const surface = createTerrainSurfaceRenderer(
          {
            style: 'modern',
            ...(ambientSettings?.drivingSide ? { drivingSide: ambientSettings.drivingSide } : {}),
            fonts: content?.fonts,
            routeShields: content?.roadSigns?.shields,
            details: {
              preferMappedProps: content?.worldgen !== undefined,
              parkedVehicles: content?.parkedVehicles ?? [],
              railCars: content?.railCars ?? [],
              ...surfaceBudgets(quality(), automatic ? worldTier.surfaceScale : 1),
            },
          },
          surfaceWorker,
          fleet?.parkedAt,
          roadSigns?.profileAt,
        );
        surface.setMaterial(pavementMaterial);
        surface.setNightGlow(nightGlowMaterial, earthNightBudget(tier.nightLights).glowReach);
        parts.push(() => surface.dispose());
        const worldgen =
          content !== undefined && worldgenContent !== undefined
            ? createEarthWorldgen({
                ...(options.buildingInfill !== undefined
                  ? { buildingInfill: options.buildingInfill }
                  : {}),
                ...(options.viewingDate !== undefined ? { viewingDate: options.viewingDate } : {}),
                ...(options.structureProposal !== undefined
                  ? { structureProposal: options.structureProposal }
                  : {}),
                ...(options.vegetationMonth !== undefined
                  ? { vegetationMonth: options.vegetationMonth }
                  : {}),
                ...landcoverPalettes,
                groundMaterial: fieldMaterial,
                ...(farGroundMaterial !== undefined
                  ? { farLandcover: { material: farGroundMaterial } }
                  : {}),
                modelMaterial: scatterMaterial,
                buildingDecorator,
                ...(signMaterial !== undefined ? { signMaterial } : {}),
                nightWindowMaterial,
                nightGlowMaterial,
                night: renderer.night,
                ...(options.signNames !== undefined ? { signNames: options.signNames } : {}),
                ...(options.sampleStructureTerrain
                  ? { sampleStructureTerrain: options.sampleStructureTerrain }
                  : {}),
                content: worldgenContent,
                assets: content.assets,
                ...(options.overrideAssets !== undefined
                  ? { overrideAssets: options.overrideAssets }
                  : {}),
                surfaceRenderer: surface,
                metersPerUnit,
                quality: quality(),
                snowCover: () => weather?.snowCover,
                // WebGL and constrained WebGPU views keep a compact scene.
                lowMemory,
                compact: lowMemory || renderer.backend === 'webgl',
                lodPolicy,
                ...(options.landmarkStreaming !== undefined
                  ? { landmarkStreaming: options.landmarkStreaming }
                  : {}),
                ...(workers !== undefined ? { workers } : {}),
                ...(sharedWorkers !== undefined ? { sharedWorkers: true } : {}),
                ...(options.materialStore !== undefined
                  ? { materialStore: options.materialStore }
                  : {}),
                prepareObject: (object, prepareSignal, parent) =>
                  renderer.prepareObject(object, prepareSignal, parent),
                prepareMaterialChange: (current, next) =>
                  renderer.prepareMaterialChange(current, next),
                materialLayers: createMaterialLayers(renderer),
                onMaterialFailures: (failures) =>
                  report(new Error([...failures.keys()].join(', ')), 'worldgen materials'),
              })
            : undefined;
        if (worldgen !== undefined) parts.push(() => worldgen.dispose());
        // Street lamps placed as models are points of light too (only finest tiles place them).
        worldgen?.setNightGlow(nightGlowMaterial);
        let layers: TerrainPyramidTileLayer[] = [];
        let roadGrading: TerrainRoadGrading | undefined;
        let waterStages: TerrainWaterStages | undefined;
        // A detail tile that cannot be read is reported once a while, with how many there were:
        // an outage misses every one in view, and each rebuild misses them again until it ends.
        let detailMisses = 0;
        let detailReportedAt = Number.NEGATIVE_INFINITY;
        const siteGrading = createEarthSiteGradingStages(
          content?.siteGrades,
          pkg,
          options.viewingDate,
        );
        let provideTunnelHeights!: (source: TerrainPyramidHeightSource) => void;
        const tunnelHeightsReady = new Promise<TerrainPyramidHeightSource>((resolve) => {
          provideTunnelHeights = resolve;
        });
        let sidecars: Omit<EarthPrefetchArchives, 'elevation'> = {};
        // The building-detail and feature tiles `findBuildings` reads (building-search.ts).
        let buildingSearch: EarthStack['buildingSearch'];
        // Ambient life reads the decoded road tiles as the features layer builds them.
        const ambientTiles = ambientSettings !== undefined ? new SemanticTileBuffer() : undefined;
        const audioTerrain = new EarthAudioTerrain();
        // What a wheel rolls on, read from the tiles the ground is painted from: a road, the land
        // cover over it, else the region's open ground, paved where the worldgen painter paves.
        const groundSurface = new EarthGroundSurface({
          ...(worldgen?.environment !== undefined
            ? { grassAt: createRegionalGrass(worldgen.environment) }
            : {}),
          paveBuiltUp: worldgen !== undefined,
        });
        const locator = new EarthLocator();
        // Site surveys read every way and water of the same tiles, as the overrides left them.
        const siteSurvey = new EarthSiteSurvey();
        // Trains: the railway lines of the feature tiles, as a track network (`trains: true`).
        const rail = options.trains === true ? new EarthRailNetwork() : undefined;
        // The driven car's moving map reads the same road tiles.
        const movingMap =
          options.movingMap === false
            ? undefined
            : new EarthMovingMap({
                destination: () => mapDestination,
                // This stack's frame: the destination is placed in it, and stays a place.
                frame: {
                  toWorld: (latitude, longitude) =>
                    wgs84ToWorld(metersPerUnit, longitude, latitude),
                  toGeo: (x, z) => {
                    const [longitude, latitude] = worldToWgs84(metersPerUnit, x, z);
                    return { latitude, longitude };
                  },
                },
              });
        const waterFeatures = selectEarthWaterFeatures(content?.waterFeatures, options.viewingDate);
        const waterMesh = earthWaterMeshOptions(waterFeatures, pkg);
        const bankColor = worldgen && createRegionalBankColor(worldgen.landColorsAt);
        parts.push(() => audioTerrain.clear());
        parts.push(() => groundSurface.clear());
        parts.push(() => locator.clear());
        parts.push(() => siteSurvey.clear());
        if (movingMap !== undefined) parts.push(() => movingMap.clear());
        const wildlifeWanted =
          ambientSettings !== undefined &&
          ambientSettings.wildlife !== false &&
          (worldgen?.environment?.library.animals.size ?? 0) > 0;
        const wildlifeCover = wildlifeWanted ? new SemanticTileBuffer() : undefined;
        const wildlifeFeatures = wildlifeWanted ? new SemanticTileBuffer() : undefined;
        // Moored and cruising boats read the same feature tiles: water, docks, marinas.
        const harborTiles =
          ambientSettings !== undefined && ambientSettings.boats !== false && ambientContent
            ? new SemanticTileBuffer()
            : undefined;
        if (pkg.landcover !== undefined || pkg.features !== undefined) {
          try {
            const classificationRenderer =
              worldgen?.classification ??
              createDefaultTerrainSemanticRenderer({
                renderWater: false,
                renderTransportation: false,
                renderBuildings: false,
              });
            const observedClassification = observeSemanticTiles(
              observeSemanticTiles(
                wildlifeCover !== undefined
                  ? observeSemanticTiles(classificationRenderer, wildlifeCover)
                  : classificationRenderer,
                audioTerrain.observer,
              ),
              groundSurface.observer,
            );
            // Apply pack cover after airports and before host overrides and observers.
            const editedClassification = withMapOverrides(observedClassification, overrideSet, {
              metersPerUnit,
            });
            const decoderWorker = semanticDecoderWorker();
            const semantic = await createProfiledTerrainPackageSemanticLayers(pkg, {
              frame,
              ...(roadAlignments ? { transformFeatures: roadAlignments.transformFeatures } : {}),
              // Worldgen bounds distant tiles to land colors and simple building silhouettes.
              distantCoverage: worldgen !== undefined,
              admission: renderer.admission,
              // Fewer decoded map tiles kept as objects on the page (see performance.ts).
              ...profile.semanticCache,
              ...(decoderWorker !== undefined ? { decoderWorker } : {}),
              tunnels: {
                deferFittings: effects.deferTunnelFittings,
                heights: {
                  load: async (address, signal) => (await tunnelHeightsReady).load(address, signal),
                },
                ...(siteGrading.correctReferenceGround !== undefined
                  ? { correctReferenceGround: siteGrading.correctReferenceGround }
                  : {}),
                ...(roadAlignments?.tunnelPortalAt
                  ? { portalAt: roadAlignments.tunnelPortalAt }
                  : {}),
              },
              ...(options.roadGrading !== false
                ? {
                    roadGrading: {
                      heights: {
                        load: async (address, signal) =>
                          (await tunnelHeightsReady).load(address, signal),
                      },
                      ...(siteGrading.correctReferenceGround !== undefined
                        ? { correctReferenceGround: siteGrading.correctReferenceGround }
                        : {}),
                      ...(typeof options.roadGrading === 'object' &&
                      options.roadGrading.earthworks !== undefined
                        ? { earthworks: options.roadGrading.earthworks }
                        : {}),
                    },
                  }
                : {}),
              // One level for each lake in every tile, the ground under it leveled to it: much
              // elevation is not flat under water (water-stages.ts). Authored stages stay theirs.
              waterStages: {
                heights: {
                  load: async (address, signal) => (await tunnelHeightsReady).load(address, signal),
                },
                ...(pkg.coordinateSpace.kind === 'geospatial' || pkg.surface?.seaLevel !== undefined
                  ? { seaLevel: pkg.surface?.seaLevel ?? 0 }
                  : {}),
                inlandSeas: earthInlandSeas(pkg),
                ...(content?.levelGround ? { levelGround: content.levelGround } : {}),
                ...(waterFeatures?.size
                  ? {
                      exclude: (feature: TerrainWaterFeature) =>
                        excludesAutomaticWaterStage(waterFeatures, feature),
                      authored: authoredWaterHeights(waterFeatures),
                    }
                  : {}),
              },
              ...(options.streetFit === false
                ? { streetFit: false }
                : roadSigns
                  ? { streetFit: { widths: roadSigns.streetWidthsAt } }
                  : {}),
              ...(roadSigns ? { roadsides: { widths: roadSigns.roadsidesAt } } : {}),
              // A detail tile that cannot be read leaves the tiles over it their own buildings and
              // roads; the layers build them again later themselves (detail-refresh.ts).
              onDetailMissing: (_address, error) => {
                detailMisses++;
                const now = performance.now();
                if (now - detailReportedAt < DETAIL_REPORT_MS) return;
                report(
                  error,
                  detailMisses > 1 ? `detail tile (${detailMisses} missed)` : 'detail tile',
                );
                detailReportedAt = now;
                detailMisses = 0;
              },
              ...(selected.baseUrl !== undefined ? { baseUrl: selected.baseUrl } : {}),
              ...(cacheTransport !== undefined
                ? { transport: cacheTransport.normal, buildingDetailTransport: cacheTransport.low }
                : {}),
              ...(selected.archives?.landcover !== undefined
                ? { landcoverArchive: selected.archives.landcover }
                : {}),
              ...(selected.archives?.features !== undefined
                ? { featuresArchive: selected.archives.features }
                : {}),
              ...(selected.archives?.buildingDetail !== undefined
                ? { buildingDetailArchive: selected.archives.buildingDetail }
                : {}),
              waterLayer: {
                visible: true,
                renderer: withEarthWaterShorelines(
                  observeSemanticTiles(
                    createDefaultTerrainSemanticRenderer({
                      renderLandcover: false,
                      renderTransportation: false,
                      renderBuildings: false,
                      materials: { water },
                      waterOffset: 0.65,
                      ...(bankColor !== undefined ? { bankColor } : {}),
                      ...waterMesh,
                      // Earth packages have a sea: harbors and coasts draw at one flat level.
                      ...(pkg.coordinateSpace.kind === 'geospatial' ||
                      pkg.surface?.seaLevel !== undefined
                        ? { seaLevel: pkg.surface?.seaLevel ?? 0 }
                        : {}),
                    }),
                    audioTerrain.observer,
                  ),
                  waterFeatures,
                  pkg,
                ),
              },
              landcoverLayer: {
                visible: true,
                renderer: withEarthAirports(
                  withEarthLandcoverPatches(
                    editedClassification,
                    worldgen !== undefined ? landcoverPatches : undefined,
                    metersPerUnit,
                    'landcover',
                    options.viewingDate,
                  ),
                  content?.airports,
                  airportOptions,
                ),
              },
              featuresLayer: (() => {
                const sourceRenderer =
                  worldgen !== undefined
                    ? worldgen.humanFeatures
                    : createDefaultTerrainSemanticRenderer({
                        surfaceRenderer: surface,
                        renderLandcover: false,
                        renderWater: false,
                      });
                const observed =
                  wildlifeFeatures === undefined
                    ? sourceRenderer
                    : observeSemanticTiles(sourceRenderer, wildlifeFeatures);
                const inner =
                  harborTiles === undefined
                    ? observed
                    : observeSemanticTiles(observed, harborTiles);
                const surveyed = observeSemanticTiles(
                  observeSemanticTiles(
                    observeSemanticTiles(
                      ambientTiles !== undefined
                        ? observeSemanticTiles(inner, ambientTiles)
                        : inner,
                      audioTerrain.observer,
                    ),
                    locator.observer,
                  ),
                  siteSurvey.observer,
                );
                const located =
                  rail !== undefined ? observeSemanticTiles(surveyed, rail) : surveyed;
                return {
                  visible: true,
                  renderer: withEarthAirports(
                    withEarthLandcoverPatches(
                      withMapOverrides(
                        withEarthShorelineRoadMask(
                          movingMap !== undefined
                            ? observeSemanticTiles(located, movingMap.observer)
                            : located,
                          waterFeatures,
                          pkg,
                        ),
                        overrideSet,
                        { metersPerUnit },
                      ),
                      worldgen !== undefined ? landcoverPatches : undefined,
                      metersPerUnit,
                      'features',
                      options.viewingDate,
                    ),
                    content?.airports,
                    airportOptions,
                  ),
                };
              })(),
            });
            layers = semantic.layers;
            // Container yards across a tile edge read the quays of the tiles around (worldgen's
            // container-yards.ts), from the feature tiles the layers already share.
            worldgen?.setNeighbourTiles(semantic.featureTiles);
            roadGrading = semantic.roadGrading;
            waterStages = semantic.waterStages;
            const { landcover, features, buildingDetail } = semantic.semantics;
            if (buildingDetail !== undefined)
              buildingSearch = {
                detail: {
                  level: buildingDetail.level,
                  load: (address, signal) => buildingDetail.source.load(address, signal),
                },
                ...(features !== undefined
                  ? {
                      features: {
                        maxLevel: features.maxLevel,
                        load: (address, signal) => features.source.load(address, signal),
                      },
                    }
                  : {}),
              };
            sidecars = {
              ...(landcover !== undefined ? { landcover } : {}),
              ...(features !== undefined ? { features } : {}),
              // The detail source reads its level under tiles up to two levels coarser.
              ...(buildingDetail !== undefined
                ? {
                    buildingDetail: {
                      archive: buildingDetail.archive,
                      level: buildingDetail.level,
                      maxDepth: 2,
                    },
                  }
                : {}),
            };
            // Finer building footprints are optional: without them the feature tiles' own stay.
            if (semantic.semantics.buildingDetailError !== undefined)
              report(semantic.semantics.buildingDetailError, 'building detail');
            // The feature tiles' labels name the settlement and district it reports, wherever the
            // camera looks: every one at zoom 12 (7-10 km tiles), the cities around at zoom 8.
            const labels = features?.labels;
            if (features !== undefined && labels !== undefined)
              locator.useLabels({
                level: Math.max(features.minLevel, Math.min(features.maxLevel, LABEL_LEVEL)),
                ...(features.minLevel <= WIDE_LABEL_LEVEL && features.maxLevel >= LABEL_LEVEL
                  ? { wideLevel: WIDE_LABEL_LEVEL }
                  : {}),
                load: (address, signal) => labels.load(address, signal),
              });
            // The detail level's roads name the side streets `locate` reports.
            const detailStreets = buildingDetail?.streets;
            if (buildingDetail !== undefined && detailStreets !== undefined)
              locator.useStreets({
                level: buildingDetail.level,
                load: (address, signal) => detailStreets.load(address, signal),
              });
          } catch (error) {
            // Bare terrain still renders; semantic sidecars are optional by contract.
            report(error, 'semantic layers');
          }
        }
        const elevationWorker = workers?.elevation?.();
        if (elevationWorker !== undefined) parts.push(() => elevationWorker.terminate());
        const budget = terrainBudget();
        const [viewWidth, viewHeight] = viewport();
        const regionalGroundColor =
          options.style?.ground === undefined
            ? createRegionalGroundColor(worldgen?.environment)
            : undefined;
        const groundGrading = composeEarthGroundGrading(
          roadGrading,
          content?.airports ? createAirportTerrainGrading(content.airports) : undefined,
          siteGrading.afterRoads,
          siteGrading.beforeRoads,
          waterStages?.transformHeightfield,
        );
        if (roadGrading !== undefined) {
          const grading = roadGrading;
          parts.push(() => grading.dispose());
        }
        if (waterStages !== undefined) {
          const staging = waterStages;
          parts.push(() => staging.dispose());
        }
        const opened = await createTerrainPackagePyramidStream(
          withGroundColors(pkg, options.style?.ground),
          {
            independentLayers: EARTH_INDEPENDENT_LAYERS,
            ...(selected.baseUrl !== undefined ? { baseUrl: selected.baseUrl } : {}),
            ...(selected.archives?.elevation !== undefined
              ? { archive: selected.archives.elevation }
              : {}),
            ...(cacheTransport !== undefined ? { transport: cacheTransport.normal } : {}),
            material: groundMaterial,
            ...(regionalGroundColor !== undefined ? { surfaceColor: regionalGroundColor } : {}),
            frame,
            ...budget,
            ...(siteGrading.minimumSurfaceResolution
              ? { minimumSurfaceResolution: siteGrading.minimumSurfaceResolution }
              : {}),
            ...(groundGrading ? { transformHeightfield: groundGrading } : {}),
            ...(elevationWorker !== undefined ? { elevationWorker } : {}),
            ...(content?.levelGround ? { levelGround: content.levelGround } : {}),
            // Decoded height tiles gather over a flight (64 by default, megabytes each).
            ...profile.heightCache,
            admission: renderer.admission,
            prepareObject: (object, prepareSignal, parent) =>
              renderer.prepareObject(object, prepareSignal, parent),
            createTileGroup: () => renderer.createRenderGroup(),
            ...(profile.pageCopies !== undefined && renderer.uploadRelease.active
              ? { pageCopies: profile.pageCopies }
              : {}),
            morphMilliseconds: 180,
            ...earthTerrainFades(lowMemory),
            shadows: shadowsOn,
            shadowCasterHeight: EARTH_SHADOW_CASTER_HEIGHT,
            layers,
            ...(covered !== undefined ? { focus: covered } : {}),
            initialView: {
              position: view.position,
              verticalFov: VERTICAL_FOV,
              viewportHeight: viewHeight,
              direction: view.direction,
              aspect: viewWidth / viewHeight,
            },
            onError: (error, context) => report(error, `${context.layerId ?? 'elevation'} tile`),
          },
        );
        const stream = opened.stream;
        provideTunnelHeights(opened.source);
        parts.push(() => {
          stream.object.removeFromParent();
          stream.dispose();
        });
        if (releaseUploads && renderer.backend === 'webgl') {
          // Data freed after upload is not there to restore a lost context from: build every layer
          // again. What gave up its positions draws nothing until its replacement is ready, a few
          // seconds of bare ground in places.
          const rebuild = (): void => {
            const all = 1e12;
            void stream.refreshLayers({ bounds: [-all, -all, all, all] }).catch(() => undefined);
          };
          canvas.addEventListener('webglcontextrestored', rebuild);
          parts.push(() => canvas.removeEventListener('webglcontextrestored', rebuild));
        }
        renderer.worldRoot.add(stream.object);
        // A change of overrides builds the tiles around it again, in this stack's frame.
        const overrideBinding = bindMapOverrides(overrideSet, {
          stream,
          metersPerUnit,
          layers,
          ...(worldgen !== undefined ? { worldgen } : {}),
          onError: (error) => report(error, 'map overrides'),
        });
        parts.push(() => overrideBinding.dispose());
        // Scenery past the focused shadow map is shadowed from the far one (see earthShadowFocus).
        renderer.setFarShadowCasters(stream.object);
        // Look ahead along the camera's track into the byte cache (bytes only, spare slots only).
        let prefetcher: EarthPrefetcher | undefined;
        // The low-memory profile reads ahead only when asked (`prefetch: {}`).
        const prefetchOn = options.prefetch !== undefined ? options.prefetch !== false : !lowMemory;
        if (options.byteCache !== undefined && prefetchOn) {
          const header = await opened.archive.getHeader?.();
          const created = createEarthPrefetcher({
            descriptor: opened.descriptor,
            scheme: pkg.tileMatrix.scheme,
            archives: {
              elevation: {
                archive: opened.archive,
                maxLevel: Math.min(header?.maxZoom ?? Infinity, opened.descriptor.maxLevel),
              },
              ...sidecars,
            },
            metersPerUnit,
            budget: () => stream.getBudget(),
            resident: () => new Set(stream.residentTiles().map(terrainPyramidTileKey)),
            // Terrain loads only: layer slots are bound by CPU and GPU work rather than reads, and
            // fast travel keeps them full, which is exactly when reading ahead is most useful.
            busy: () => stream.loading().tiles >= stream.getBudget().maxConcurrentLoads,
            groundHeight: (x, z) => stream.sampleSurfaceHeight(x, z),
            viewShape: () => {
              const [w, h] = viewport();
              return {
                verticalFov: THREE.MathUtils.degToRad(lensFov),
                viewportHeight: canvas.height || h,
                aspect: w / h,
              };
            },
            ...(options.prefetch !== undefined && options.prefetch !== false
              ? { options: options.prefetch }
              : {}),
          });
          prefetcher = created;
          parts.push(() => created.dispose());
        }
        // One world for everything that moves: cars, aircraft and ambient life. The frame loop
        // steps it once (stepWorld); each piece applies its inputs before and poses models after.
        const world = new World({
          tickRate: 60,
          seed: 'earth',
          devFreeze: false,
          retainEvents: false,
        });
        if (weather !== undefined) world.spawnRaw({ weather }, WEATHER_ENTITY);
        let accumulator = 0;
        const stepWorld = (dt: number): void => {
          accumulator = Math.min(accumulator + Math.min(0.1, Math.max(0, dt)), world.dt * 3);
          while (accumulator >= world.dt) {
            world.step();
            accumulator -= world.dt;
          }
        };
        let ambient: EarthAmbient | undefined;
        let wildlife: EarthWildlife | undefined;
        let harbors: EarthHarbors | undefined;
        let aircraft: EarthAircraft | undefined;
        // Sails trim to the weather's wind, else to the prevailing breeze at this latitude.
        const sailingWind = (): readonly number[] =>
          weather?.atmosphere?.windVelocity ??
          earthPrevailingWind(frameLatitude, world.tick / world.tickRate);
        // Regional number plates on the cars drawn with full models (traffic, parked and driven).
        // Pushed before the vehicles: their visuals are disposed first, freeing their plates.
        const plates =
          plateMaterial !== undefined && signGlyphs !== undefined && content?.plates !== undefined
            ? createEarthPlates({
                library: content.plates,
                glyphs: signGlyphs,
                material: plateMaterial,
                ...(roadSigns ? { regionAt: roadSigns.regionAt } : {}),
                policy: lodPolicy,
              })
            : undefined;
        if (plates !== undefined) parts.push(() => plates.dispose());
        const vehicles =
          content?.types !== undefined
            ? new EarthVehicles({
                world,
                root: stream.object,
                sampleHeight: (x, z) => stream.sampleSurfaceHeight(x, z),
                loadModel,
                types: content.types,
                water: options.water ?? EARTH_WATER_CONDITIONS,
                ...(options.waterAt ? { waterAt: options.waterAt } : {}),
                // Cars grip, drag and shake by the ground drawn under them (ground-surface.ts).
                surfaceAt: (x, z) => groundSurface.at(x, z),
                ...(movingMap !== undefined ? { map: movingMap } : {}),
                // The car's own cluster reads speed in the view's units.
                ...(options.speedUnit !== undefined ? { speedUnit: options.speedUnit } : {}),
                ...(handling !== undefined ? { handling } : {}),
                ...(options.tireEffects !== undefined ? { tireEffects: options.tireEffects } : {}),
                obstacles: (box, except) =>
                  (ambient?.blocks(box, except) ?? false) ||
                  (aircraft?.blocks(box, except) ?? false) ||
                  (harbors?.blocks(box) ?? false),
                // A boat moored in a harbor is boarded like a parked car (R beside it).
                moorings: () => harbors,
                wind: sailingWind,
                // The people in a traffic car a walker takes step out onto the pavement.
                occupants: () => ambient,
                ...(plates !== undefined ? { plates } : {}),
                ...(rail !== undefined ? { track: rail.network } : {}),
              })
            : undefined;
        if (vehicles !== undefined) parts.push(() => vehicles.dispose());
        vehicles?.setModelReach(parkedModelReach());
        if (trafficClosures.length > 0)
          vehicles?.setCleared(
            closedToCars((latitude, longitude) => wgs84ToWorld(metersPerUnit, longitude, latitude)),
          );
        const trains =
          rail !== undefined && vehicles !== undefined && content?.types !== undefined
            ? new EarthTrains({ vehicles, rail, types: content.types })
            : undefined;
        if (trains !== undefined) parts.push(() => trains.dispose());
        // Boost is the viewer's own: it rides on their entity (spawned with the vehicles) and
        // reaches only what they drive or fly. Traffic, actors and other aircraft keep pace.
        if (world.exists(PLAYER_ID)) setWorldBoostMode(world, PLAYER_ID, boostMode);
        const nightLighting = new EarthNightLighting({
          root: stream.object,
          world,
          surface,
          lampField: renderer.lampField,
          ...(ambientContent
            ? {
                vehicleHeights: ambientContent.heights,
                // Lights are for aircraft already in the sky, whose types are loaded by then.
                aircraftSpec: (type: string) => {
                  const spec = ambientContent.aircraft(type);
                  return spec instanceof Promise ? undefined : spec;
                },
              }
            : {}),
          sampleHeight: (x, z) => stream.sampleHeight(x, z),
          aircraftLights: (id) => aircraft?.lightsOf(id),
          ...(worldgen !== undefined ? { emitters: worldgen, lamps: worldgen } : {}),
          // Traffic drawn in full lights its own lenses; its types' lamps place the rest.
          traffic: {
            modelled: (id) => ambient?.renderer.modelled(id) === true,
            lampsOf: (type) => ambient?.renderer.lampsOf(type),
          },
        });
        nightLighting.setBudget(earthNightBudget(tier.nightLights));
        parts.push(() => nightLighting.dispose());
        // Lit runways at night: edge, threshold, end, centreline and approach lights as points.
        const airportLights =
          content?.airports !== undefined
            ? new EarthAirportLights({
                airports: content.airports,
                material: nightGlowMaterial,
                project: (longitude, latitude) => wgs84ToWorld(metersPerUnit, longitude, latitude),
                unproject: (x, z) => worldToWgs84(metersPerUnit, x, z),
                sampleHeight: (x, z) => stream.sampleHeight(x, z),
              })
            : undefined;
        if (airportLights !== undefined) {
          stream.object.add(airportLights.object);
          parts.push(() => airportLights.dispose());
        }
        if (vehicles !== undefined && content?.types !== undefined) {
          const flyable = new EarthAircraft({
            world,
            root: stream.object,
            sampleHeight: (x, z, y) =>
              y === undefined
                ? stream.sampleSurfaceHeight(x, z)
                : (sampleTerrainTunnel(stream.object, x, y, z)?.floor ??
                  stream.sampleSurfaceHeight(x, z)),
            loadModel,
            types: content.types,
            vehicleEnvironment: vehicles.environment,
            prepare: (object) => renderer.prepareObject(object),
            pilotMotion,
            ...(movingMap !== undefined ? { map: movingMap } : {}),
            ...(options.autoLights !== undefined ? { autoLights: options.autoLights } : {}),
          });
          aircraft = flyable;
          parts.push(() => flyable.dispose());
        }
        if (ambientSettings !== undefined && ambientTiles !== undefined) {
          const created = new EarthAmbient({
            ...(options.figureStyle ? { figureStyle: options.figureStyle } : {}),
            world,
            parent: stream.object,
            settings: ambientSettings,
            ...(roadSigns ? { drivingSideAt: roadSigns.drivingSideAt } : {}),
            ...(fleet ? { carsAt: fleet.carsAt } : {}),
            ...(ambientContent !== undefined ? { content: ambientContent } : {}),
            prepare: (object) => renderer.prepareObject(object),
            admission: renderer.admission,
            ground: (x, z) => stream.sampleSurfaceHeight(x, z),
            ...(plates !== undefined ? { plates } : {}),
          });
          ambient = created;
          created.setBudget(ambientBudget());
          if (!ambientOn) created.setEnabled(false);
          if (trafficClosures.length > 0)
            created.setClosures(trafficClosures, (latitude, longitude) =>
              wgs84ToWorld(metersPerUnit, longitude, latitude),
            );
          ambientTiles.attach(created);
          parts.push(() => {
            ambientTiles.detach();
            created.dispose();
          });
        }
        if (
          wildlifeCover !== undefined &&
          wildlifeFeatures !== undefined &&
          worldgen?.environment !== undefined
        ) {
          const created = new EarthWildlife(
            worldgen.environment,
            stream.object,
            (object) => renderer.prepareObject(object),
            pkg.surface?.seaLevel ?? 0,
            waterMesh.waterFeatureStyle,
          );
          wildlife = created;
          created.setBudget(ambientBudget());
          if (!ambientOn) created.setEnabled(false);
          wildlifeCover.attach(created.landcover);
          wildlifeFeatures.attach(created.features);
          parts.push(() => {
            wildlifeCover.detach();
            wildlifeFeatures.detach();
            created.dispose();
          });
        }
        if (harborTiles !== undefined && ambientContent !== undefined) {
          const types = content?.types;
          const boats = ambientContent.types.boat ?? [];
          const harborFleet = content?.harborFleet
            ? createEarthHarborFleet(content.harborFleet, boats, metersPerUnit)
            : undefined;
          const created = new EarthHarbors({
            ...(wakes ? { wakes } : {}),
            parent: stream.object,
            boats,
            ...(harborFleet ? { boatsAt: harborFleet.boatsAt } : {}),
            paints: (type) => {
              const livery = (types?.isLoaded(type) ? types.components(type).livery : undefined) as
                | { variants?: { paints?: { body?: { color?: string } } }[] }
                | undefined;
              return (livery?.variants ?? [])
                .map((variant) => variant.paints?.body?.color)
                .filter((color): color is string => typeof color === 'string');
            },
            loadModel: (type, signal) => ambientContent.loadModel(type, signal),
            prepare: (object) => renderer.prepareObject(object),
            // Sailboats under way trim to the same wind as the one the viewer sails.
            wind: sailingWind,
            seaLevel: pkg.surface?.seaLevel ?? 0,
            ...(waterMesh.waterFeatureStyle !== undefined
              ? { waterFeatureStyle: waterMesh.waterFeatureStyle }
              : {}),
          });
          harbors = created;
          created.setBudget(ambientBudget());
          if (!ambientOn) created.setEnabled(false);
          harborTiles.attach(created);
          parts.push(() => {
            harborTiles.detach();
            created.dispose();
          });
        }
        return {
          frameLatitude,
          metersPerUnit,
          world,
          stepWorld,
          nightLighting,
          airportLights,
          stream,
          prefetcher,
          surface,
          worldgen,
          structures: worldgenContent?.structures,
          vehicles,
          trains,
          walkWater: vehicles
            ? undefined
            : new EarthWater(stream.object, (x, z) => stream.sampleSurfaceHeight(x, z)),
          aircraft,
          ambient,
          wildlife,
          harbors,
          audioTerrain,
          waterTone,
          groundSurface,
          locator,
          survey: siteSurvey,
          viewDistance: budget.viewDistance,
          overrides: overrideBinding,
          buildingSearch,
          dispose: cleanup,
        };
      } catch (error) {
        cleanup();
        throw error;
      }
    };

    // Initial frame, camera and stack.
    // A playback is drawn in the frame its clip was recorded in.
    let frameLatitude = options.playback?.clip.frame.latitude ?? options.camera.latitude;
    let sourceCheckedLatitude = frameLatitude;
    let sourceCheckedLongitude = options.camera.longitude;
    let metersPerUnit = terrainPackageMetersPerUnit(pkg, { latitude: frameLatitude });
    if (
      player !== undefined &&
      Math.abs(player.clip.frame.metersPerUnit - metersPerUnit) > 1e-9 * metersPerUnit
    ) {
      report(
        new Error(
          `the clip was recorded at ${player.clip.frame.metersPerUnit} meters a unit, this view draws ${metersPerUnit}: mount it over the terrain package it was recorded on`,
        ),
        'playback',
      );
    }
    const toWorld = (latitude: number, longitude: number): [number, number] =>
      wgs84ToWorld(metersPerUnit, longitude, latitude);
    const toLatLon = (x: number, z: number): { latitude: number; longitude: number } => {
      const [longitude, latitude] = worldToWgs84(metersPerUnit, x, z);
      return { latitude, longitude };
    };
    const orbitTarget = (target: EarthCameraTarget) => {
      const [x, z] = toWorld(target.latitude, target.longitude);
      return {
        target: [x, groundHeight(x, z) ?? 0, z] as [number, number, number],
        ...(target.range !== undefined ? { range: target.range } : {}),
        ...(target.heading !== undefined ? { heading: target.heading } : {}),
        ...(target.pitch !== undefined ? { pitch: target.pitch } : {}),
      };
    };
    const orbit = new OrbitController(
      {
        ...orbitTarget(options.camera),
        range: options.camera.range ?? 3_000,
        heading: options.camera.heading ?? 0,
        pitch: options.camera.pitch ?? 0.6,
      },
      {
        maxRange: earthOrbitMaxRange(
          (automatic
            ? worldTier.terrain
            : earthFixedTerrainBudget(fixedQuality, terrainPyramidBudgetForQuality)
          ).viewDistance,
        ),
      },
    );
    let pose: EarthCameraPose = orbit.update(0, input.read(0), environment);
    stack = await createStack(frameLatitude, pose);
    recorder?.attach(stack.world, { latitude: frameLatitude, metersPerUnit });
    // Disposed, the stack is dropped too: the view's methods close over this scope, so a handle
    // the host keeps after dispose() (a stale closure, a dev tool) would otherwise keep every
    // tile's geometry alive (over 300 MB in a city).
    disposers.push(() => {
      const disposing = stack;
      stack = undefined;
      disposing?.dispose();
    });
    if (signal?.aborted) throw new DOMException('Earth view mount aborted', 'AbortError');

    /** Whether the marker layer was last shown (a directed scene hides it). */
    let markersWereShown = true;
    const markers: MarkerLayer = createMarkerLayer(renderer, {
      groundHeight,
      // Ground under a pin changes only as terrain refines (a 180 ms morph); a city of pins
      // re-reading it every frame cost the main thread while the view streamed in.
      groundRefreshMs: 250,
      fade: { near: 25_000, far: 60_000 },
      maxVisible: 256,
      // A city of photo pins would otherwise stack into an unreadable wall toward the horizon.
      declutter: true,
    });
    disposers.push(() => markers.dispose());
    // Pins stay sharp over the camera lens, and are still hidden behind what stands before them.
    disposers.push(renderer.drawAfterLens(markers.object));
    let markerSpecs: EarthMarker[] = [];
    const placeMarkers = (): void => {
      markers.set(
        markerSpecs.map(({ latitude, longitude, ...rest }) => {
          const [x, z] = toWorld(latitude, longitude);
          return { ...rest, x, z };
        }),
      );
    };

    const listeners: Listeners = {
      frame: new Set(),
      interact: new Set(),
      actorchange: new Set(),
      vehiclechange: new Set(),
      camerachange: new Set(),
      overridechange: new Set(),
      terrainchange: new Set(),
      markerclick: new Set(),
      modechange: new Set(),
      observercut: new Set(),
      boostchange: new Set(),
      autopilotchange: new Set(),
      message: new Set(),
      transit: new Set(),
      ridechange: new Set(),
      audioready: new Set(),
      crash: new Set(),
      crashcam: new Set(),
      strike: new Set(),
      buildingchange: new Set(),
      stage: new Set(),
      interactablechange: new Set(),
      coursecrossing: new Set(),
    };
    const emit = <K extends keyof EarthViewEvents>(event: K, payload: EarthViewEvents[K]): void => {
      for (const handler of listeners[event]) {
        try {
          handler(payload);
        } catch (error) {
          report(error, `${event} handler`);
        }
      }
    };

    // Navigation state.
    let mode: EarthViewMode = 'orbit';
    const walker = new WalkController();
    /** The `observe` mode's camera, fed by the host (observer.ts). */
    const observerRig = new ObserverRig();
    /** The water's surface at world X/Z: null where dry, undefined until it has streamed. */
    const waterSurfaceAt = (x: number, z: number): number | null | undefined => {
      const current = stack;
      if (!current) return undefined;
      const water = options.waterAt
        ? options.waterAt(x, z)
        : current.vehicles
          ? current.vehicles.boatEnvironment.waterAt(x, z)
          : current.walkWater?.sample(x, z);
      return water == null ? water : water.height;
    };
    /**
     * Water as the walker finds it: map water with the depth of its made-up bed (so narrow water is
     * waded and wide water swum), model pools on their own floors, and streams drawn as ribbons,
     * waded on the ground beneath them. A host's `waterAt` may give a depth of its own.
     */
    const walkerWaterAt = (x: number, z: number): EarthWalkerWater | null | undefined => {
      const current = stack;
      if (!current) return undefined;
      if (options.waterAt) {
        const water = options.waterAt(x, z);
        return water == null
          ? water
          : {
              height: water.height,
              ...(water.depth !== undefined ? { depth: water.depth } : {}),
              kind: 'area',
            };
      }
      return current.vehicles
        ? current.vehicles.walkerWaterAt(x, z)
        : current.walkWater?.sampleWalker(x, z);
    };
    /**
     * The walker asks for the water's height and then its depth at one spot each step: read once.
     * Forgotten each frame, since the water list changes as tiles stream.
     */
    const walkerWater: { x: number; z: number; value: EarthWalkerWater | null | undefined } = {
      x: Number.NaN,
      z: Number.NaN,
      value: undefined,
    };
    const walkerWaterNear = (x: number, z: number): EarthWalkerWater | null | undefined => {
      if (x !== walkerWater.x || z !== walkerWater.z) {
        walkerWater.x = x;
        walkerWater.z = z;
        walkerWater.value = walkerWaterAt(x, z);
      }
      return walkerWater.value;
    };
    walker.sampleWaterHeight = (x, z) => {
      const current = stack;
      if (!current) return undefined;
      if (sampleTerrainTunnel(current.stream.object, x, walker.feet.y, z)) return null;
      const water = walkerWaterNear(x, z);
      return water == null ? water : water.height;
    };
    walker.sampleWaterDepth = (x, z) => walkerWaterNear(x, z)?.depth;
    /**
     * The walker's swell (meters, about the surface), a gentler copy of the one boats ride: what a
     * swimmer bobs on, in first person and as drawn. Zero on a ribbon's stream.
     */
    const walkerSwell = (current: EarthStack): number => {
      const swell = sampleWaves(
        options.water ?? EARTH_WATER_CONDITIONS,
        walker.feet.x,
        walker.feet.z,
        current.world.tick * current.world.dt,
      ).height;
      return Math.max(-0.08, Math.min(0.08, SWIMMER_SWELL * swell));
    };
    /** The figure the walker's swim depth was last set for. */
    let swimFigure: FigureData | undefined;
    /** 0 on foot to 1 afloat, eased: lowers a first-person swimmer's eye toward the water. */
    let swimEye = 0;
    /** When `waterAt` or the flyby last refreshed the walker's water list outside walk mode, ms. */
    let walkWaterQueried = -Infinity;
    /**
     * Cars and boats keep their water list fresh every frame; without them only walking does, so a
     * reader outside walk mode refreshes the walker's, at most every 200 ms.
     */
    const refreshWalkWater = (): void => {
      const now = performance.now();
      if (mode !== 'walk' && stack?.walkWater && now - walkWaterQueried > 200) {
        walkWaterQueried = now;
        stack.walkWater.sync();
      }
    };
    walker.boostMode = boostMode;
    // Lying snow slows anyone on foot: the walker, and the actors the director moves.
    const snowPace = createSnowPace({
      snowCover: () => weather?.snowCover,
      surfaceAt: (x, z) => stack?.audioTerrain.sample(x, z).surface,
    });
    walker.paceAt = snowPace;
    const setBoostMode = (enabled: boolean): void => {
      if (boostMode === enabled) return;
      boostMode = enabled;
      walker.boostMode = enabled;
      if (stack?.world.exists(PLAYER_ID)) setWorldBoostMode(stack.world, PLAYER_ID, enabled);
      emit('boostchange', { enabled });
    };
    // The autopilot (EarthView.setAutopilot): on foot the view walks the footways itself; in an
    // airplane the aircraft holds a heading and a height (EarthAircraft.engageAutopilot).
    let autopilot = false;
    const walkAutopilot = new WalkAutopilot();
    const driveAutopilot = new DriveAutopilot();
    // At a boat's helm the autopilot reads the water itself (no lanes on it).
    const boatAutopilot = new BoatAutopilot();
    /** The line the car was asked to drive, and the stack its driver was made for. */
    let driveRoute: { hold: EarthDriveHold; stack: EarthStack | undefined } | undefined;
    /** What the airplane was asked to hold, and by which stack's aircraft it is being held. */
    let flightHold: { hold: EarthFlightHold; aircraft: EarthAircraft } | undefined;
    /** The autopilot lets go: `why` is told to the viewer. */
    const endAutopilot = (why?: string): void => {
      if (!autopilot) return;
      autopilot = false;
      flightHold?.aircraft.disengageAutopilot();
      flightHold = undefined;
      driveRoute = undefined;
      walkAutopilot.reset();
      driveAutopilot.reset();
      boatAutopilot.reset();
      emit('autopilotchange', { enabled: false });
      if (why !== undefined) emit('message', { text: why });
    };
    const setAutopilot = (
      enabled: boolean,
      hold?: Partial<EarthFlightHold> & EarthDriveHold,
    ): boolean => {
      if (!enabled) {
        endAutopilot();
        return true;
      }
      const current = stack;
      if (mode === 'fly') {
        const aircraft = current?.aircraft;
        if (aircraft === undefined || !aircraft.engageAutopilot(hold)) {
          emit('message', {
            text: aircraft?.message || 'The autopilot flies an airplane you are in',
          });
          return false;
        }
        flightHold = { hold: aircraft.autopilot as EarthFlightHold, aircraft };
      } else if (mode === 'walk') {
        if (current?.ambient === undefined) {
          emit('message', { text: 'The autopilot walks where the streets have footways' });
          return false;
        }
        walkAutopilot.reset();
      } else if (mode === 'drive') {
        const mounted = current?.vehicles?.mountedId;
        const boat = mounted !== undefined && current?.vehicles?.isBoat(mounted) === true;
        const line = !boat && hold?.route !== undefined ? hold.route : undefined;
        if (line !== undefined && line.length < 2)
          throw new Error('setAutopilot: a route needs two points at least');
        if (
          mounted === undefined ||
          (!boat && line === undefined && current?.ambient === undefined)
        ) {
          emit('message', {
            text: 'The autopilot drives a car you are in, where the streets have lanes',
          });
          return false;
        }
        const speed =
          hold?.speed !== undefined && Number.isFinite(hold.speed) && hold.speed > 0
            ? hold.speed
            : undefined;
        if (boat) {
          boatAutopilot.reset();
          if (speed !== undefined) boatAutopilot.speed = Math.min(20, speed);
        } else {
          driveAutopilot.reset();
          driveRoute = undefined;
          if (line !== undefined && hold !== undefined)
            driveRoute = {
              hold: {
                route: [...line],
                ...(speed !== undefined ? { speed } : {}),
                ...(hold.grip !== undefined ? { grip: hold.grip } : {}),
                ...(hold.braking !== undefined ? { braking: hold.braking } : {}),
              },
              stack: undefined,
            };
          else if (speed !== undefined) driveAutopilot.speed = Math.min(40, speed);
        }
      } else {
        emit('message', { text: 'The autopilot walks, drives and flies airplanes' });
        return false;
      }
      if (!autopilot) {
        autopilot = true;
        emit('autopilotchange', { enabled: true });
      }
      return true;
    };
    /**
     * The drive autopilot's view of the traffic: whether an ambient car stands in a lane-wide box
     * from `near` to `far` meters ahead of the car's front.
     */
    const trafficAhead = (
      current: EarthStack,
      car: string,
      at: readonly number[],
      heading: number,
    ): ((near: number, far: number) => boolean) | undefined => {
      const ambient = current.ambient;
      if (ambient === undefined) return undefined;
      const spec = current.world.get(car, Vehicle)?.spec;
      const half = (spec?.length ?? 4.6) / 2;
      // As wide as the vehicle with a margin: a car's is its lane (about 1.2 m each side), a
      // bicycle's its own width. Lane-wide for a bicycle, which rides near the centre line, the box
      // took in the oncoming lane where the road curves, and the rider stopped for every car
      // coming the other way.
      const side = Math.max(0.6, (spec?.width ?? 1.8) / 2 + 0.3);
      const fx = Math.sin(heading);
      const fz = -Math.cos(heading);
      return (near, far) => {
        const middle = half + (near + far) / 2;
        return ambient.handle.blocks({
          center: [(at[0] ?? 0) + fx * middle, (at[1] ?? 0) + 1, (at[2] ?? 0) + fz * middle],
          halfSize: [side, 1.2, Math.max(0.5, (far - near) / 2)],
          // Kernel yaw: 0 faces +Z (south); a compass heading 0 faces north.
          yaw: Math.PI - heading,
        });
      };
    };
    /** What the autopilot is doing, for the message that follows its key. */
    const autopilotText = (): string => {
      const hold = flightHold?.hold;
      if (hold === undefined && mode === 'drive') {
        const mounted = stack?.vehicles?.mountedId;
        return mounted !== undefined && stack?.vehicles?.isBoat(mounted)
          ? 'Autopilot on · following the water'
          : 'Autopilot on · driving the streets';
      }
      if (hold === undefined) return 'Autopilot on · walking the footways';
      const degrees = Math.round((hold.heading * 180) / Math.PI) % 360;
      const height =
        hold.altitude !== undefined
          ? `${Math.round(hold.altitude)} m above sea level`
          : `${Math.round(hold.height)} m above the ground`;
      return `Autopilot on · heading ${String(degrees).padStart(3, '0')}° at ${height}`;
    };
    // Scanning every visible mesh each frame is the walk mode's largest fixed cost; 5 Hz rescans
    // still catch streamed changes, and placement below forces a scan.
    const collision = new WalkCollision({ rescanIntervalMs: 200 });
    const look = { yaw: 0, pitch: 0 };
    // Landmark doors and lifts (portals.ts): bound to each stack's streamed root and landmarks.
    const portalOptions = options.portals === false ? undefined : (options.portals ?? {});
    const portals = new EarthPortals({
      ...(portalOptions?.shade !== undefined ? { shade: portalOptions.shade } : {}),
      ...(portalOptions?.timeout !== undefined ? { timeout: portalOptions.timeout } : {}),
      onTransit: (transit, outcome) =>
        emit('transit', { transit, ...(outcome !== undefined ? { outcome } : {}) }),
      onMessage: (text) => emit('message', { text }),
    });
    let portalStack: EarthStack | undefined;
    const bindPortals = (current: EarthStack | undefined): void => {
      if (current === portalStack) return;
      portalStack = current;
      const worldgen = current?.worldgen;
      portals.bind(
        current !== undefined && worldgen !== undefined && portalOptions !== undefined
          ? {
              root: current.stream.object,
              frames: (x, z, radius) => worldgen.structureFrames(x, z, radius),
              groundHeight: (x, z) => groundHeight(x, z),
              pin: (ref) => worldgen.pinStructure(ref, 'street'),
            }
          : undefined,
      );
    };
    /** Off any trip and any held deck floor: the walker is being put somewhere else. */
    const leavePortals = (): void => {
      portals.cancel();
      portals.release();
    };
    // Rides in the scenes (rides.ts): bound to each stack's scenes; a forced exit shares the
    // portals' shade. While riding, the walker stays where it boarded (walk mode, not stepped).
    const toRiding = (status: EarthRideStatus | undefined): EarthRiding | undefined => {
      if (status === undefined) return undefined;
      const [x, y, z] = status.position;
      const geo = toLatLon(x, z);
      return {
        seat: { ...status.seat },
        view: status.view,
        elapsed: status.elapsed,
        leaving: status.leaving,
        latitude: geo.latitude,
        longitude: geo.longitude,
        altitude: y,
      };
    };
    const rides = new EarthRides({
      ...(portalOptions?.shade !== undefined ? { shade: portalOptions.shade } : {}),
      onChange: (status, change, reason) =>
        emit('ridechange', {
          riding: toRiding(status),
          change,
          ...(reason !== undefined ? { reason } : {}),
        }),
    });
    /** This frame's ride step (rideFrame), read by the avatar and the actors' viewer. */
    let rideNow: Extract<EarthRideFrame, { kind: 'riding' }> | undefined;
    /** Look while riding: relative to the seat's facing, so a carousel horse turns the view. */
    const rideLook = { yaw: 0, pitch: 0, seat: '' };
    /** The view's look yaw of the last ride frame, so the walker faces it on getting off. */
    let rideYaw = 0;
    let rideStack: EarthStack | undefined;
    const bindRides = (current: EarthStack | undefined): void => {
      if (current === rideStack) return;
      rideStack = current;
      rides.bind(
        current !== undefined
          ? {
              root: current.stream.object,
              // A cableway's chairs are seats as a scene's gondolas are (cableways.ts).
              playing: () =>
                cableways.size === 0
                  ? dioramaDirector.playing()
                  : [...dioramaDirector.playing(), ...cableways.scenes()],
              mounts: (scene) => (cableways.has(scene) ? cableways : dioramaDirector).mounts(scene),
              pose: (scene, entity) =>
                (cableways.has(scene) ? cableways : dioramaDirector).pose(scene, entity),
              pin: (scene) => (cableways.has(scene) ? cableways : dioramaDirector).pin(scene),
              groundHeight: (x, z) => groundHeight(x, z),
            }
          : undefined,
      );
    };
    /** The viewer is on a ride (walk mode, carried by a seat). */
    const ridingNow = (): boolean => mode === 'walk' && rides.riding;
    // Third person: a chase camera behind the walker's feet (see EarthWalker.setView).
    let walkView: 'first' | 'third' =
      options.walkView === 'third' && options.avatar !== undefined ? 'third' : 'first';
    /** Third person with the camera pulled in so close that the body would fill the picture. */
    let walkViewClose = false;
    // The camera rig the recorder last saw (see the frame loop): a change of it is a cut.
    let recordedRig = '';
    const follow = new FollowController({ distance: 4.5, height: 1.9, lookHeight: 1.4 });
    /**
     * The walk camera's world: the ground, and while the walker is in water its surface, which a
     * swimmer's chase camera tilted down keeps above (nothing is drawn under the water).
     */
    const walkEnvironment = {
      groundHeight,
      waterHeight: (x: number, z: number): number | null | undefined => {
        if (walker.waterSurface === undefined) return undefined;
        const water = walkerWaterAt(x, z);
        return water == null ? water : water.height;
      },
    };
    // The crash camera (crash-cam.ts), with a collision neighborhood of its own for its line of
    // sight: trees as boxes, the vehicles left out, built round a wreck only when a camera is set
    // up there.
    const crashCam = new CrashCam(crashCamSettings(options.crashCam));
    // People on foot the driven vehicle runs into (strikes.ts), told to `strike` handlers.
    const strikeWatch = new StrikeWatch();
    const crashCollision = new WalkCollision({
      ignoreVehicles: true,
      instanceBounds: true,
      radius: 72,
      rebuildDistance: 16,
      verticalRadius: 72,
    });
    /** The vehicle's own view (chase or cockpit), kept while the crash camera shows it. */
    let crashCamResume: { kind: 'vehicle' | 'aircraft'; view: 'chase' | 'cockpit' } | undefined;
    // The flyby view (options.flyby, flyby-camera.ts in molen-client): V's third view while driving
    // or flying. It overlays chase (the vehicle drawn whole, its driver seated in it, its dials in
    // the host's card) and holds the entity it watches: another vehicle, a mode change or the view
    // key ends it. A road vehicle's camera keeps in front of what stands beside the road through a
    // collision neighborhood of its own, built round the way ahead once a placement (20-60 ms in a
    // dense city), every few seconds; an aircraft's asks only the ground.
    const flybyEnabled = options.flyby !== false;
    let flybyOf: string | undefined;
    let flybyStack: EarthStack | undefined;
    const aircraftFlyby = new FlybyCamera(AIRCRAFT_FLYBY);
    const vehicleFlyby = new FlybyCamera(VEHICLE_FLYBY);
    const flybyCollision = new WalkCollision({
      ignoreVehicles: true,
      instanceBounds: true,
      radius: 32,
      rebuildDistance: 1,
      verticalRadius: 12,
    });
    const flybySight: FlybySight = {
      prepare: (x, y, z) => {
        const current = stack;
        if (current === undefined) return;
        flybyCollision.invalidate();
        flybyCollision.update(current.stream.object, x, z, y);
      },
      obstruction: collisionObstruction(flybyCollision),
    };
    const endFlyby = (): void => {
      flybyOf = undefined;
      aircraftFlyby.reset();
      vehicleFlyby.reset();
    };
    /**
     * V while driving or flying: cockpit → chase → flyby (when on) → cockpit. Ends a flyby whose
     * vehicle is no longer the one aboard first.
     */
    const stepVehicleView = (
      facade: { view: 'cockpit' | 'chase'; readonly mountedId: string | undefined },
      pressed: boolean,
    ): void => {
      if (flybyOf !== undefined && flybyOf !== facade.mountedId) endFlyby();
      if (!pressed) return;
      if (flybyOf !== undefined) {
        endFlyby();
        facade.view = 'cockpit';
      } else if (facade.view === 'chase' && flybyEnabled && facade.mountedId !== undefined)
        flybyOf = facade.mountedId;
      else facade.view = facade.view === 'cockpit' ? 'chase' : 'cockpit';
    };
    /**
     * While the vehicle aboard is filmed (view.stage.film), it is drawn whole from outside: the
     * chase view (its exterior, its driver seated in it), never the cockpit, and no flyby of V's.
     */
    const filmExterior = (facade: { view: 'cockpit' | 'chase' }): void => {
      if (stagePlayer.filming === undefined) return;
      facade.view = 'chase';
      if (flybyOf !== undefined) endFlyby();
    };
    /** This frame's flyby camera, while it watches the driven vehicle or the flown aircraft. */
    const flybyPose = (current: EarthStack): AircraftCameraPose | undefined => {
      if (flybyOf === undefined) return undefined;
      // A new stack (a re-anchor) is a new metric frame: the camera's place was in the old one.
      if (current !== flybyStack) {
        flybyStack = current;
        aircraftFlyby.reset();
        vehicleFlyby.reset();
      }
      // What the camera stands over: the drawn water's surface where it lies above the terrain.
      // The terrain under a sea or lake is its bed, so beside a boat in the shallows (a bed a
      // meter or two down, within the reach the vehicle tuning snaps to as the ground the subject
      // travels on) the camera waited at eye height above the bed, under the waves.
      const ground = (x: number, z: number): number | undefined => {
        const terrain = groundHeight(x, z);
        refreshWalkWater();
        const water = waterSurfaceAt(x, z);
        if (water == null) return terrain;
        return terrain === undefined ? water : Math.max(terrain, water);
      };
      if (mode === 'fly') {
        const subject = current.aircraft?.flybySubject();
        return subject?.id === flybyOf
          ? aircraftFlyby.pose(subject.transform, subject.velocity, subject.size, ground)
          : undefined;
      }
      const subject = mode === 'drive' ? current.vehicles?.flybySubject() : undefined;
      return subject?.id === flybyOf
        ? vehicleFlyby.pose(subject.transform, subject.velocity, subject.size, ground, flybySight)
        : undefined;
    };
    // The lens zoom of the views from a vehicle or an aircraft (view-zoom.ts in molen-client): −/=
    // held and the wheel, each view its own, the flyby from 2×. The crash camera, staged shots and
    // every other mode draw at 1×. `lensFov` is the vertical field of view drawn and streamed with.
    const viewZoom = new ViewZoom();
    let lensFov = VERTICAL_FOV_DEGREES;
    /** This frame's zoom of the view aboard, after `zoom` (the frame's log-scale zoom input). */
    const zoomView = (
      facade: { view: 'cockpit' | 'chase'; readonly mountedId: string | undefined },
      zoom: number,
    ): number =>
      viewZoom.update(
        facade.mountedId,
        crashCam.active ? undefined : flybyOf !== undefined ? 'flyby' : facade.view,
        zoom,
      );
    const setLens = (fov: number): void => {
      if (fov === lensFov) return;
      lensFov = fov;
      renderer.setFov(fov);
      // The ground and landmarks are chosen for what a pixel covers: ask again at once.
      streamTime = Number.NEGATIVE_INFINITY;
    };
    // After an ejection (eject()): the parachute carrying the viewer down in walk mode, made in the
    // stack it was fired in (its model hangs under that stack's streamed root). Once landed, its
    // canopy lies on the ground a while before it goes.
    let chute: { parachute: EarthParachute; stack: EarthStack } | undefined;
    let chuteView: 'cockpit' | 'chase' = 'chase';
    const chuteLook = { yaw: 0, pitch: 0 };
    /** Ctrl+J ejects (`options.ejectKey`). */
    const ejectKey = options.ejectKey !== false;
    /** The J of the Ctrl+J that ejected is still held: its repeats are not the browser's either. */
    let ejectKeyHeld = false;
    /** The viewer is under the canopy (or still in the seat), not yet on foot. */
    const underCanopy = (): boolean => mode === 'walk' && chute?.parachute.active === true;
    const dropParachute = (): void => {
      chute?.parachute.dispose();
      chute = undefined;
    };

    const applyProfile = (): void => {
      // The observer takes the orbit camera's bindings: a drag turns its head (observeFrame).
      input.setProfile(mode === 'fly' ? 'pilot' : mode === 'observe' ? 'orbit' : mode);
      // Nothing to steer in orbit or as an observer: no stick, no console.
      const steered = mode !== 'orbit' && mode !== 'observe';
      joystick?.setVisible(steered);
      // On foot the stick runs when pushed most of the way up; driving, sprint is the handbrake.
      joystick?.setRun(mode === 'walk');
      vehicleConsole?.setVisible(steered);
      keysConsole?.setVisible(steered);
      renderer.setCameraClip(mode === 'orbit' ? 1 : mode === 'observe' ? 0.5 : 0.05, 500_000);
    };
    let suggestedYaw: number | undefined;
    /** The way the walker was last asked to face. */
    let askedYaw = 0;
    const enterWalk = (x: number, z: number, yaw: number, suggest = false): void => {
      suggestedYaw = suggest ? yaw : undefined;
      askedYaw = yaw;
      walkLanding.landed();
      // Placed on foot somewhere: whoever was under the canopy is not any more.
      if (chute?.parachute.active === true) dropParachute();
      leavePortals();
      rides.abandon();
      walker.reset(x, z);
      collision.clear();
      follow.reset();
      look.yaw = yaw;
      look.pitch = 0;
    };
    const walkLanding = createWalkLanding();
    /**
     * Stand a walker who waits for ground, once ground-level detail around the spot is on screen,
     * not the whole view: where they were asked to stand or, where nothing there is open, on the
     * nearest open ground, facing the spot (walk-landing.ts). The feet, which the camera follows,
     * stay at the spot until then.
     */
    const landWalker = (current: EarthStack): void => {
      const { stream } = current;
      const { x, z } = walker.feet;
      if (!stream.isAreaReady(x, z, WALK_PLACEMENT_RADIUS)) return;
      const spacing = stream.surfaceSpacingAt(x, z) ?? Number.POSITIVE_INFINITY;
      const until = performance.now() + LANDING_FRAME_MS;
      do {
        const search = walkLanding.next(x, z, askedYaw, last);
        if (search === undefined) return;
        // Farther out, only ground drawn as finely as at the spot: on coarser ground the buildings
        // are still to come, and one could arrive around the walker.
        if (
          !search.asked &&
          (!stream.isAreaReady(search.x, search.z, WALK_PLACEMENT_RADIUS) ||
            (stream.surfaceSpacingAt(search.x, search.z) ?? Number.POSITIVE_INFINITY) >
              spacing * 1.5)
        ) {
          walkLanding.unseen();
          continue;
        }
        // Placement must see everything that has streamed in there, not a tree up to 200 ms old.
        collision.invalidate();
        collision.update(stream.object, search.x, search.z);
        // The ground is looked for from above, and what covers it is a roof: a tree's crown is not
        // one, or nobody asked into a wood would stand where they were asked to, and neither is
        // the open roof of a station's platform.
        const groundCollision = new WalkCollision({
          ignoreVehicles: true,
          ignoreBranches: true,
          ignoreShelters: true,
        });
        groundCollision.update(stream.object, search.x, search.z);
        walker.feet.x = search.x;
        walker.feet.z = search.z;
        if (walker.place(collision, groundHeight, groundCollision, search.options)) {
          walkLanding.landed();
          // A turn made by the player while waiting for ground takes priority.
          if (!search.asked && askedYaw === look.yaw)
            look.yaw = Math.atan2(z - walker.feet.z, x - walker.feet.x);
          else if (suggestedYaw === look.yaw) look.yaw = walker.openHeading(collision, look.yaw);
          suggestedYaw = undefined;
          return;
        }
        walkLanding.failed();
        walker.feet.x = x;
        walker.feet.z = z;
      } while (performance.now() < until);
    };
    const aircraftTypes = content?.types !== undefined ? EarthAircraft.typeIds(content.types) : [];
    /**
     * A car or aircraft `setMode` is waiting to board until its starting ground streams in, or a
     * far walk start is waiting for its frame to re-anchor.
     */
    /** A `setMode` that arrived while the frame was being rebuilt; applied once it is up. */
    let deferredMode: { next: EarthViewMode; options: EarthModeOptions } | undefined;
    let pending:
      | {
          mode: 'drive' | 'fly' | 'walk';
          x: number;
          z: number;
          heading: number;
          height: number;
          options: EarthModeOptions;
          since: number;
          /** Walk: the geographic start, re-projected once the frame has moved. */
          at?: EarthPlace;
        }
      | undefined;
    const carTypes = content?.types !== undefined ? EarthVehicles.typeIds(content.types) : [];
    const boatTypes = content?.types !== undefined ? EarthVehicles.boatTypeIds(content.types) : [];
    const defaultCar = carTypes.find((id) => /sedan/.test(id)) ?? carTypes[0];
    /** `setMode`'s livery for a type it adds, when the type carries that variant. */
    const launchOf = ({
      speed,
      configuration,
    }: {
      speed?: number;
      configuration?: 'landing';
    }): EarthAircraftPlacement['airborne'] => ({
      ...(speed !== undefined ? { speed } : {}),
      ...(configuration !== undefined ? { configuration } : {}),
    });
    const liveryOption = (type: string, selected: string | undefined): { livery?: string } => {
      if (selected === undefined || content?.types === undefined) return {};
      return earthTypeHasLivery(content.types, type, selected) ? { livery: selected } : {};
    };
    /** Throws for a livery the type does not have (from its summary: the type may not be loaded). */
    const assertLivery = (type: string, selected: string): void => {
      if (content?.types === undefined || !earthTypeHasLivery(content.types, type, selected))
        throw new Error(`Unknown livery: ${selected}`);
    };
    const compass = (heading: number): number =>
      ((heading % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    /** Whether the viewer is on foot and placed, not riding (a film's subject on foot). */
    const walking = (): boolean => mode === 'walk' && walker.ready && rideNow === undefined;
    /** The walker as a film's subject: their feet, a body's size, the way they go or face. */
    const walkerSubject = (): StageShotSubject => {
      const { x, y, z } = walker.feet;
      const v = walker.velocity;
      const heading =
        Math.hypot(v.x, v.z) > 0.5 ? Math.atan2(v.x, -v.z) : compass(look.yaw + Math.PI / 2);
      // A model faces +Z: turned by π − heading about Y to face the compass heading.
      const half = (Math.PI - heading) / 2;
      return {
        position: [x, y, z],
        center: [x, y + 0.95, z],
        heading,
        rotation: [0, Math.sin(half), 0, Math.cos(half)],
        velocity: [v.x, v.y, v.z],
        size: { length: 0.6, span: 0.6, height: 1.8 },
        aircraft: false,
      };
    };

    // Owned vehicles: a geographic registry outside the stack. Entities are placed when the ground
    // under them is known and re-placed from their last known place after a re-anchor, so a host
    // can leave its car at the airport, fly across a continent, and find it there on return.
    interface OwnedEntry {
      id: string;
      type: string;
      kind: 'car' | 'boat' | 'aircraft';
      geo: { latitude: number; longitude: number; heading: number; altitude: number | undefined };
      color: string | undefined;
      livery: string | undefined;
      markings: readonly LiveryRoleMarking[] | undefined;
      airborne: EarthVehicleSpec['airborne'];
      /** Damage to put on it when it is next placed (a host's saved vehicle); cleared once applied. */
      damage: EarthVehicleDamageState | undefined;
      placed: boolean;
      blocked: boolean;
      /** Frame clock of the first placement attempt in this frame anchor. */
      since: number;
      /** Frame clock before which placement is not retried (after a blocked spot). */
      nextAttempt: number;
      waiters: Array<{ resolve: () => void; reject: (error: Error) => void }>;
    }
    const owned = new Map<string, OwnedEntry>();
    let ownedSequence = 0;
    let ownedSyncAt = Number.NEGATIVE_INFINITY;
    let airfieldsTickAt = Number.NEGATIVE_INFINITY;
    const ownedKind = (type: string): 'car' | 'boat' | 'aircraft' | undefined =>
      aircraftTypes.includes(type)
        ? 'aircraft'
        : boatTypes.includes(type)
          ? 'boat'
          : carTypes.includes(type)
            ? 'car'
            : undefined;
    const settleOwned = (entry: OwnedEntry, error?: Error): void => {
      const waiters = entry.waiters.splice(0);
      for (const waiter of waiters) error === undefined ? waiter.resolve() : waiter.reject(error);
    };
    /** Refresh an owned entry's place from its entity (while placed). */
    const syncOwnedEntry = (current: EarthStack, entry: OwnedEntry): void => {
      if (!entry.placed) return;
      const pose =
        entry.kind !== 'aircraft'
          ? current.vehicles?.pose(entry.id)
          : current.aircraft?.pose(entry.id);
      if (pose === undefined) {
        // Removed from under us (e.g. a host called into the stack directly): place it again.
        entry.placed = false;
        entry.since = last;
        return;
      }
      const geo = toLatLon(pose.position[0], pose.position[2]);
      entry.geo = {
        latitude: geo.latitude,
        longitude: geo.longitude,
        heading: 'heading' in pose ? pose.heading : compass(Math.PI - pose.yaw),
        altitude: pose.position[1],
      };
    };
    const syncOwned = (current: EarthStack, now: number, force = false): void => {
      if (!force && now - ownedSyncAt < 200) return;
      ownedSyncAt = now;
      for (const entry of owned.values()) syncOwnedEntry(current, entry);
    };
    /** Before a stack goes away: remember where everything is, and place it again in the next. */
    const unplaceOwned = (previous: EarthStack): void => {
      syncOwned(previous, last, true);
      for (const entry of owned.values()) {
        entry.placed = false;
        entry.blocked = false;
        entry.nextAttempt = 0;
        entry.since = last;
      }
    };
    const blockOwned = (entry: OwnedEntry, now: number, reason: string): void => {
      entry.nextAttempt = now + 5_000;
      if (entry.blocked) return;
      entry.blocked = true;
      emit('vehiclechange', { id: entry.id, change: 'blocked', reason });
      settleOwned(entry, new Error(`Vehicle ${entry.id} could not be placed: ${reason}`));
    };
    /** Place owned vehicles whose ground has streamed in (every frame; cheap when all are placed). */
    const placeOwned = (current: EarthStack, now: number): void => {
      for (const entry of owned.values()) {
        if (entry.placed || now < entry.nextAttempt) continue;
        const [x, z] = toWorld(entry.geo.latitude, entry.geo.longitude);
        const water =
          entry.kind === 'boat' ? current.vehicles?.boatEnvironment.waterAt(x, z) : undefined;
        const ground = entry.kind === 'boat' ? water?.height : groundHeight(x, z);
        // An aircraft is placed (and a host waiting in `whenPlaced` boards it) once its model can
        // be drawn. Near the camera the model loads while the ground streams; one parked far
        // away loads when its ground arrives, not on every re-anchor.
        const model =
          entry.kind === 'aircraft' &&
          (ground !== undefined ||
            Math.hypot(x - pose.position[0], z - pose.position[2]) < OWNED_AIRCRAFT_STAGE_RADIUS)
            ? current.aircraft?.stage(entry.type)
            : undefined;
        // Unknown coverage waits for streaming; known dry ground must eventually reject placement.
        if (ground === undefined) {
          if (water === null && now - entry.since > 12_000)
            blockOwned(entry, now, 'No mapped water at this place');
          continue;
        }
        if (model === 'loading' && now - entry.since < AIRCRAFT_MODEL_PATIENCE_MS) continue;
        const spot: [number, number, number] = [x, ground, z];
        if (entry.kind !== 'aircraft') {
          const vehicles = current.vehicles;
          if (vehicles === undefined) {
            blockOwned(entry, now, 'driving needs the entities content pack');
            continue;
          }
          const spawnOptions = {
            id: entry.id,
            retain: true,
            ...(entry.color !== undefined ? { color: entry.color } : {}),
            ...(entry.livery !== undefined ? { livery: entry.livery } : {}),
            ...(entry.markings !== undefined ? { markings: entry.markings } : {}),
          };
          const yaw = Math.PI - entry.geo.heading;
          const placed =
            vehicles.spawn(entry.type, spot, yaw, spawnOptions) ??
            vehicles.spawnNear(entry.type, x, z, yaw, {
              radius: 30,
              avoid: nearLandmark,
              ...spawnOptions,
            });
          if (placed === undefined) {
            blockOwned(entry, now, vehicles.message || 'no room');
            continue;
          }
          if (entry.damage !== undefined) vehicles.restoreDamage(entry.id, entry.damage);
        } else {
          const aircraft = current.aircraft;
          if (aircraft === undefined) {
            blockOwned(entry, now, 'flying needs the entities content pack');
            continue;
          }
          // `stage` reads the type's definition before its model; without it nothing can be built.
          if (!aircraft.typeReady(entry.type)) {
            blockOwned(entry, now, 'the aircraft could not be loaded');
            continue;
          }
          const airborne = entry.airborne ?? false;
          const choice = typeof airborne === 'object' ? airborne : {};
          const altitude = airborne === false ? 0 : Math.max(60, choice.altitude ?? 300);
          aircraft.spawn(
            entry.type,
            {
              position: [x, ground + altitude, z],
              heading: entry.geo.heading,
              ...(airborne !== false ? { airborne: launchOf(choice) } : {}),
            },
            {
              id: entry.id,
              retain: true,
              staged: true,
              ...(entry.livery !== undefined ? { livery: entry.livery } : {}),
              ...(entry.markings !== undefined ? { markings: entry.markings } : {}),
            },
          );
          if (entry.damage !== undefined) aircraft.restoreDamage(entry.id, entry.damage);
          // A flight placed once is parked after that: nobody flies it while the host is away.
          entry.airborne = undefined;
        }
        // Damage a host saved is put on once; a re-anchor places the vehicle again whole.
        entry.damage = undefined;
        entry.placed = true;
        entry.blocked = false;
        settleOwned(entry);
        emit('vehiclechange', { id: entry.id, change: 'placed' });
      }
    };

    /** Where the viewer is: the ground point it stands on or looks at, and its heading. */
    const whereabouts = (
      current: EarthStack,
    ): { point: [number, number, number]; heading: number; height: number } => {
      // Under the canopy: the ground below the pilot, and the way the canopy flies.
      if (underCanopy() && chute !== undefined) {
        const { position, altitude } = chute.parachute;
        return {
          point: [position.x, position.y - altitude, position.z],
          heading: chute.parachute.compassHeading,
          height: altitude,
        };
      }
      // On a ride: where the seat is. The feet stay where the walker boarded, which on a lift up a
      // mountain is soon a long way off.
      const seat = mode === 'walk' && pending === undefined ? rides.status()?.position : undefined;
      if (seat !== undefined)
        return {
          point: [...seat],
          heading: compass(rideYaw + Math.PI / 2),
          height: RIDE_EYE_HEIGHT,
        };
      // A walk start waiting for its frame has no feet yet (they are still in the old frame): the
      // orbit camera holds over the destination, so report that below.
      if (mode === 'walk' && pending === undefined)
        return {
          point: [walker.feet.x, walker.feet.y, walker.feet.z],
          heading: compass(look.yaw + Math.PI / 2),
          height: WALK_EYE_HEIGHT,
        };
      if (mode === 'drive') {
        const position = current.vehicles?.position;
        if (position !== undefined)
          return { point: position, heading: current.vehicles?.heading ?? 0, height: 2 };
      }
      if (mode === 'fly') {
        const flight = current.aircraft?.status();
        const position = current.aircraft?.position;
        if (flight !== undefined && position !== undefined)
          return {
            point: [position[0], position[1] - flight.altitudeAGL, position[2]],
            heading: flight.heading,
            height: flight.altitudeAGL,
          };
      }
      // The observer: the ground under the camera, and the way it looks.
      if (mode === 'observe') {
        const at = observerRig.where();
        if (at !== undefined) {
          const ground = groundHeight(at.x, at.z) ?? at.y;
          return {
            point: [at.x, ground, at.z],
            heading: at.heading,
            height: Math.max(0, at.y - ground),
          };
        }
      }
      const { target, heading } = orbit.state;
      return {
        point: [...target],
        heading,
        height: Math.max(0, pose.position[1] - target[1]),
      };
    };

    /**
     * Step out of the car or aircraft by its rules, or at once with `force`. Returns where the
     * viewer's feet are (undefined when not in a vehicle), or false when leaving was refused.
     */
    const leaveVehicle = (
      current: EarthStack,
      force: boolean,
    ): [number, number, number] | undefined | false => {
      const wasIn =
        mode === 'drive'
          ? current.vehicles?.mountedId
          : mode === 'fly'
            ? current.aircraft?.mountedId
            : undefined;
      const result = stepOut(current, force);
      const entry = wasIn !== undefined ? owned.get(wasIn) : undefined;
      if (result !== false && entry !== undefined) {
        syncOwnedEntry(current, entry);
        emit('vehiclechange', { id: entry.id, change: 'left' });
      }
      return result;
    };
    const stepOut = (
      current: EarthStack,
      force: boolean,
    ): [number, number, number] | undefined | false => {
      if (mode === 'drive' && current.vehicles?.mountedId !== undefined) {
        const feet = current.vehicles.exit();
        if (feet !== undefined) return feet;
        if (!force) {
          emit('message', { text: current.vehicles?.message || 'Cannot leave the car here' });
          return false;
        }
        const at = current.vehicles?.release();
        return at === undefined ? undefined : [at[0], groundHeight(at[0], at[2]) ?? at[1], at[2]];
      }
      if (mode === 'fly' && current.aircraft?.mountedId !== undefined) {
        const aircraft = current.aircraft;
        const feet = aircraft.exit();
        if (feet !== undefined) return feet;
        // A wreck can always be left: its engine may not shut down, and it may lie anywhere.
        const wreck = aircraft.climbOut();
        if (wreck !== undefined) return wreck;
        if (!force) {
          const why = aircraft.message || 'Cannot leave the aircraft here';
          emit('message', {
            text: ejectKey && aircraft.ejectable ? `${why} · Ctrl+J ejects` : why,
          });
          return false;
        }
        return aircraft.release();
      }
      return undefined;
    };

    /** Whether a place lies outside the current metric frame (or the host's terrain region). */
    const farFromFrame = (at: { latitude: number; longitude: number }): boolean =>
      Math.abs(at.latitude - frameLatitude) > REANCHOR_DEGREES ||
      (options.terrainSource !== undefined &&
        (Math.abs(at.latitude - sourceCheckedLatitude) > SOURCE_CHECK_DEGREES ||
          Math.abs(at.longitude - sourceCheckedLongitude) > SOURCE_CHECK_DEGREES));

    const setMode = (next: EarthViewMode, modeOptions: EarthModeOptions = {}): boolean => {
      // An observer's first pose is taken whatever happens next (a re-anchor, a deferred switch).
      if (next === 'observe' && modeOptions.observe !== undefined)
        observerRig.set(modeOptions.observe, performance.now());
      if (
        next === mode &&
        modeOptions.board === undefined &&
        modeOptions.at === undefined &&
        modeOptions.vehicle === undefined
      ) {
        // Asking for the mode the view is in cancels a switch still waiting on a re-anchor.
        deferredMode = undefined;
        return true;
      }
      const current = stack;
      if (current === undefined) {
        // The metric frame is being rebuilt after a long jump: there is no ground or walker to
        // switch onto yet. Keep the newest request and apply it once the new frame is up, instead
        // of dropping it (a host that jumps far and then walks there would otherwise stay in orbit).
        if (anchoring === undefined) return false;
        deferredMode = { next, options: { ...modeOptions } };
        return true;
      }
      deferredMode = undefined;
      pending = undefined;
      if (modeOptions.board !== undefined && (next === 'drive' || next === 'fly'))
        return boardOwned(current, next, modeOptions.board, modeOptions.force === true);
      const vehicles = current.vehicles;
      if ((next === 'drive' || next === 'fly') && vehicles === undefined) {
        emit('message', { text: 'Driving and flying need the entities content pack' });
        return false;
      }
      if (next === 'fly' && (current.aircraft === undefined || aircraftTypes.length === 0)) {
        emit('message', { text: 'No aircraft in the content packs' });
        return false;
      }
      const here = whereabouts(current);
      if (next === 'drive' && vehicles !== undefined) {
        // A parked car within reach of the walker comes first (not from under a canopy).
        if (mode === 'walk' && !underCanopy() && typeof modeOptions.vehicle !== 'string') {
          const eye: [number, number, number] = [
            walker.feet.x,
            walker.feet.y + WALK_EYE_HEIGHT,
            walker.feet.z,
          ];
          if (vehicles.enter(eye)) {
            vehicles.view = 'chase';
            return finishMode(next);
          }
        }
        if (modeOptions.vehicle === undefined) {
          emit('message', {
            text:
              vehicles.message ||
              (mode !== 'walk'
                ? 'Walk up to a parked car to drive it'
                : walker.swimming
                  ? 'No boat within reach: swim up to one that has stopped'
                  : 'No vehicle within reach'),
          });
          return false;
        }
      }
      const left = leaveVehicle(current, modeOptions.force === true);
      if (left === false) return false;
      const feet: [number, number, number] = left ?? here.point;
      if (next === 'orbit') {
        orbit.set({
          target: [...feet],
          range: mode === 'fly' ? Math.max(600, Math.min(4_000, here.height * 2.5)) : 400,
          heading: here.heading,
          pitch: 0.5,
        });
        collision.clear();
      } else if (next === 'walk') {
        const yaw = here.heading - Math.PI / 2;
        const at = modeOptions.at;
        if (at !== undefined) {
          const facing = at.heading ?? here.heading;
          if (farFromFrame(at)) {
            // Keep the orbit camera over the destination while its frame rebuilds, then land.
            orbit.set(orbitTarget({ ...at, range: 400, heading: facing, pitch: 0.5 }));
            pending = {
              mode: 'walk',
              x: 0,
              z: 0,
              heading: facing,
              height: 0,
              options: modeOptions,
              since: last,
              at,
            };
            reanchor(at);
          } else {
            const [x, z] = toWorld(at.latitude, at.longitude);
            enterWalk(x, z, facing - Math.PI / 2, at.heading === undefined);
          }
        } else if (left !== undefined && mode === 'drive') {
          // Over a boat's side the driver lands in the water, afloat.
          const water = walker.sampleWaterHeight?.(feet[0], feet[2]);
          // Over shallows (a boat close in to a beach) they stand on the bed instead.
          if (water != null && feet[1] <= water + 0.05)
            walker.float(feet[0], feet[2], water, walker.sampleWaterDepth?.(feet[0], feet[2]));
          else {
            walker.feet.fromArray(feet);
            walker.velocity.set(0, 0, 0);
            walker.ready = true;
            walker.grounded = true;
            walker.swimming = false;
            walker.waitingForTerrain = false;
          }
          look.yaw = yaw;
          look.pitch = 0;
        } else {
          enterWalk(feet[0], feet[2], yaw);
        }
      } else if (next === 'drive' || next === 'fly') {
        // A car needs the ground and the roads where it starts, an aircraft the ground below it.
        // Switch now, keep the orbit camera on the spot, and board once that has streamed in.
        let [x, z] = [feet[0], feet[2]];
        if (next === 'fly' && mode === 'orbit') {
          // Start a little way back along the heading, flying toward what the viewer looked at.
          const back = Math.min(900, here.height * 0.8);
          x -= Math.sin(here.heading) * back;
          z += Math.cos(here.heading) * back;
        }
        pending = {
          mode: next,
          x,
          z,
          heading: here.heading,
          height: here.height,
          options: modeOptions,
          // The frame clock, which completeEntry compares against.
          since: last,
        };
        if (mode !== 'orbit')
          orbit.set({
            target: [x, groundHeight(x, z) ?? feet[1], z],
            range: next === 'drive' ? 220 : 600,
            heading: here.heading,
            pitch: 0.5,
          });
      } else if (next === 'observe') {
        // Until the host feeds a pose, the observer starts where the camera is, looking its way.
        if (observerRig.pose() === undefined) {
          const at = toLatLon(pose.position[0], pose.position[2]);
          observerRig.set(
            {
              latitude: at.latitude,
              longitude: at.longitude,
              altitude: pose.position[1],
              datum: 'sea',
              heading: Math.atan2(pose.direction[0], -pose.direction[2]),
              pitch: Math.asin(Math.max(-1, Math.min(1, pose.direction[1]))),
            },
            performance.now(),
          );
        }
        // The first frame cuts to the pose (re-anchoring first when it lies outside this frame).
        observerRig.invalidate();
        collision.clear();
      }
      return finishMode(next);
    };
    function finishMode(next: EarthViewMode): boolean {
      // Any switch takes the viewer out from under a canopy (eject() opens one after this).
      if (chute?.parachute.active === true) dropParachute();
      if (next !== 'walk') leavePortals();
      // Off a ride, where it was boarded: the walker never left that spot.
      rides.abandon();
      // The autopilot walked or flew in the mode being left.
      endAutopilot();
      mode = next;
      // The flyby watched what was driven or flown; the next vehicle starts in its own view.
      endFlyby();
      follow.reset();
      applyProfile();
      emit('modechange', { mode });
      return true;
    }

    /**
     * Whether world X/Z lies on or beside a catalogued landmark: its model may still be streaming,
     * so the ground there is no place to leave a car.
     */
    const nearLandmark = (x: number, z: number): boolean => {
      const structures = stack?.structures;
      if (structures === undefined) return false;
      const { latitude, longitude } = toLatLon(x, z);
      const dLat = 0.0015;
      const dLon = dLat / Math.max(0.1, Math.cos((latitude * Math.PI) / 180));
      const bounds: [number, number, number, number] = [
        longitude - dLon,
        latitude - dLat,
        longitude + dLon,
        latitude + dLat,
      ];
      // Until regional placement coverage arrives, do not park on a possible landmark.
      // Nearby terrain creation owns the async read; this synchronous check never starts I/O.
      if (structures.isLoaded && !structures.isLoaded(bounds)) return true;
      for (const entry of structures.query(bounds)) {
        const box = entry.bounds;
        if (
          box !== undefined &&
          longitude >= box[0] &&
          longitude <= box[2] &&
          latitude >= box[1] &&
          latitude <= box[3]
        )
          return true;
        const [ax, az] = toWorld(entry.anchor[1], entry.anchor[0]);
        if (Math.hypot(ax - x, az - z) < 70) return true;
      }
      return false;
    };

    /** `view.survey`: the current stack's tiles, buildings and landmarks, and the overrides set. */
    const surveyAt = (query: EarthSurveyQuery): EarthSurvey => {
      const current = stack;
      return surveyEarth(
        {
          ...(current !== undefined ? { tiles: current.survey } : {}),
          ...(current?.worldgen !== undefined ? { buildings: current.worldgen } : {}),
          ...(current?.structures !== undefined ? { structures: current.structures } : {}),
          overrides: overrideSet,
          toWorld,
          toGeo: toLatLon,
        },
        query,
      );
    };

    /** The viewer's eye on foot (reach and line-of-sight tests start here). */
    const walkerEye = (): [number, number, number] => [
      walker.feet.x,
      walker.feet.y + WALK_EYE_HEIGHT,
      walker.feet.z,
    ];

    /**
     * What reflects its own surroundings this frame (`Renderer.setReflectionSubject`): the car
     * driven, the aircraft flown, or the aircraft the walker stands beside.
     */
    const reflectionSubject = (): ReflectionSubject | undefined => {
      const current = stack;
      if (!vehicleReflectionsOn || current === undefined || pending !== undefined) return undefined;
      if (earthPerformanceTier(level).reflections !== 'surroundings') return undefined;
      if (mode === 'drive') {
        const vehicle = current.vehicles?.shadowSubject;
        const companion =
          vehicle && !lowMemory ? current.aircraft?.subjectNear(pose.position, 18) : undefined;
        return vehicle && companion ? { ...vehicle, companion } : vehicle;
      }
      if (mode === 'fly') return current.aircraft?.shadowSubject;
      if (mode === 'walk' && walker.ready)
        return current.aircraft?.subjectNear(walkerEye(), WALK_REFLECTION_REACH);
      return undefined;
    };

    /** `setMode(..., { board })`: step out of anything, then take an owned vehicle's seat. */
    const boardOwned = (
      current: EarthStack,
      next: 'drive' | 'fly',
      id: string,
      force: boolean,
    ): boolean => {
      const entry = owned.get(id);
      if (entry === undefined) {
        emit('message', { text: 'No such vehicle' });
        return false;
      }
      if (!entry.placed) {
        emit('message', { text: 'That vehicle is not here yet' });
        return false;
      }
      if ((entry.kind !== 'aircraft') !== (next === 'drive')) {
        emit('message', {
          text: `That is a ${entry.kind}`,
        });
        return false;
      }
      const pose =
        entry.kind !== 'aircraft' ? current.vehicles?.pose(id) : current.aircraft?.pose(id);
      if (pose === undefined) return false;
      if (!force) {
        const from = mode === 'walk' ? walkerEye() : whereabouts(current).point;
        const reach = entry.kind !== 'aircraft' ? 4.5 : 8;
        const mount = current.world.get(id, Mountable);
        const transform = current.world.get(id, Transform);
        const points =
          entry.kind === 'boat' && mount && transform
            ? [...mount.seats.map((seat) => seat.position), ...(mount.entries ?? [])].map((point) =>
                vehicleLocalPoint(transform, point),
              )
            : [pose.position];
        if (
          !points.some(
            (point) =>
              Math.hypot(from[0] - point[0], from[1] - point[1], from[2] - point[2]) <=
              (entry.kind === 'boat' ? (mount?.reach ?? 3) : reach),
          )
        ) {
          emit('message', { text: 'Move closer to the door' });
          return false;
        }
      }
      if (leaveVehicle(current, force) === false) return false;
      const boarded =
        entry.kind !== 'aircraft'
          ? (current.vehicles as EarthVehicles).board(id)
          : (current.aircraft as EarthAircraft).board(id);
      if (!boarded) {
        emit('message', {
          text:
            (entry.kind !== 'aircraft' ? current.vehicles?.message : current.aircraft?.message) ||
            'Could not board',
        });
        if (mode === 'drive' || mode === 'fly') finishMode('walk');
        return false;
      }
      if (entry.kind !== 'aircraft') (current.vehicles as EarthVehicles).view = 'chase';
      else (current.aircraft as EarthAircraft).view = 'chase';
      emit('vehiclechange', { id, change: 'boarded' });
      return finishMode(next);
    };

    let boatSearchAt = -Infinity;
    /** Board the car or aircraft a `setMode` asked for, once its starting ground has streamed. */
    const completeEntry = (current: EarthStack, now: number): void => {
      const entry = pending;
      if (entry === undefined) return;
      const waited = now - entry.since;
      const giveUp = (text: string): void => {
        pending = undefined;
        emit('message', { text });
        finishMode('orbit');
      };
      if (entry.mode === 'walk') {
        // The frame has moved to the destination: project the start there and drop the walker.
        if (anchoring !== undefined) return;
        const at = entry.at as EarthPlace;
        pending = undefined;
        const [x, z] = toWorld(at.latitude, at.longitude);
        enterWalk(x, z, entry.heading - Math.PI / 2, entry.at?.heading === undefined);
        return;
      }
      const ground = groundHeight(entry.x, entry.z);
      if (entry.mode === 'drive') {
        const vehicles = current.vehicles;
        const requested = entry.options.vehicle;
        if (typeof requested === 'string' && boatTypes.includes(requested) && vehicles) {
          if (last < boatSearchAt) return;
          boatSearchAt = last + 1000;
          const id = vehicles.spawnNear(requested, entry.x, entry.z, Math.PI - entry.heading, {
            radius: 160,
            ...liveryOption(requested, entry.options.livery),
          });
          if (!id) {
            if (waited > (vehicles.message === 'Water is still loading' ? 60_000 : 12_000))
              giveUp(vehicles.message || 'No open water nearby');
            return;
          }
          pending = undefined;
          if (!vehicles.board(id)) {
            vehicles.remove(id);
            giveUp('Could not board the boat');
            return;
          }
          vehicles.view = 'chase';
          finishMode('drive');
          return;
        }
        if (vehicles === undefined) {
          giveUp('Driving needs the entities content pack');
          return;
        }
        // A mapped lane with known ground is enough; full detail can stream in while driving.
        // Lanes come from the ambient network: without one, or after a few seconds of waiting,
        // the car starts on open ground at the spot instead.
        const road =
          ground !== undefined ? current.ambient?.nearestRoad(entry.x, entry.z, 250) : undefined;
        const patience = current.ambient !== undefined ? 12_000 : 0;
        if (road === undefined && !(ground !== undefined && waited >= patience)) {
          if (waited > 30_000) giveUp('The streets here have not loaded yet');
          return;
        }
        pending = undefined;
        const kind = typeof entry.options.vehicle === 'string' ? entry.options.vehicle : defaultCar;
        const yaw = road?.yaw ?? Math.PI - entry.heading;
        const paint = kind !== undefined ? liveryOption(kind, entry.options.livery) : {};
        const avoid = { avoid: nearLandmark, ...paint };
        const id =
          kind === undefined
            ? undefined
            : road !== undefined
              ? (vehicles.spawn(kind, road.position, yaw, paint) ??
                vehicles.spawnNear(kind, road.position[0], road.position[2], yaw, avoid))
              : vehicles.spawnNear(kind, entry.x, entry.z, yaw, avoid);
        if (id === undefined || !vehicles.board(id)) {
          giveUp(vehicles.message || 'No room for a car here');
          return;
        }
        vehicles.view = 'chase';
        return;
      }
      const aircraft = current.aircraft;
      if (aircraft === undefined) {
        giveUp('No aircraft in the content packs');
        return;
      }
      const typeId =
        entry.options.aircraft !== undefined && aircraftTypes.includes(entry.options.aircraft)
          ? entry.options.aircraft
          : (aircraftTypes[0] as string);
      // The model loads while the ground streams, and the pilot boards once it can be drawn: until
      // then nothing flies, sounds or answers the controls, and no pilot sits in an empty sky.
      const model = aircraft.stage(typeId);
      if (ground === undefined) {
        if (waited > 20_000) giveUp('The ground here has not loaded yet');
        return;
      }
      // The aircraft starts at a height above this ground, so the ground has to be the real one.
      // In a view just built the first tile to answer is as wide as a continent, and a height read
      // off it is hundreds of meters under the surface: an airplane placed above that was inside
      // the hill when the real ground arrived half a second later, and began its flight a wreck.
      // Coarse ground that is all the view will draw here (a terrain with nothing finer) is the
      // ground: only a stand-in for finer ground on its way is waited out.
      const spacing = current.stream.surfaceSpacingAt(entry.x, entry.z);
      if (
        spacing !== undefined &&
        spacing > FLIGHT_START_GROUND_SPACING &&
        current.stream.surfaceRefiningAt(entry.x, entry.z) &&
        waited < FLIGHT_START_GROUND_PATIENCE_MS
      )
        return;
      if (model === 'loading' && waited < AIRCRAFT_MODEL_PATIENCE_MS) return;
      // `stage` reads the type's definition before its model; without it nothing can be built.
      if (!aircraft.typeReady(typeId)) {
        giveUp('The aircraft could not be loaded');
        return;
      }
      pending = undefined;
      const airborne = entry.options.airborne ?? true;
      const choice = typeof airborne === 'object' ? airborne : {};
      const altitude =
        airborne === false
          ? 0
          : Math.max(60, choice.altitude ?? Math.max(150, Math.min(1_500, entry.height)));
      const id = aircraft.spawn(
        typeId,
        {
          position: [entry.x, ground + altitude, entry.z],
          heading: entry.heading,
          ...(airborne !== false ? { airborne: launchOf(choice) } : {}),
        },
        { staged: true, ...liveryOption(typeId, entry.options.livery) },
      );
      if (!aircraft.board(id)) {
        aircraft.remove(id);
        giveUp(aircraft.message || 'Could not board the aircraft');
        return;
      }
      aircraft.view = 'chase';
    };

    /** A lift was asked for a storey; the walker moves once it has been built. */
    let ride: { identity: string; level: number; floors: number[] } | undefined;
    /** What the interact key would act on now. */
    let interaction: EarthInteractionSettings = { ...options.interaction };
    const interactable = (): EarthInteractable => {
      const current = stack;
      if (current === undefined || pending !== undefined) return { kind: 'none' };
      if (mode === 'drive') {
        const id = current.vehicles?.mountedId;
        return id !== undefined ? { kind: 'vehicle', id, distance: 0 } : { kind: 'none' };
      }
      if (mode === 'fly') {
        const id = current.aircraft?.mountedId;
        return id !== undefined ? { kind: 'vehicle', id, distance: 0 } : { kind: 'none' };
      }
      // Nothing is in reach from under a canopy, or on the way through a portal.
      if (mode !== 'walk' || underCanopy() || portals.transit !== undefined)
        return { kind: 'none' };
      // Aboard a ride, the key gets the viewer off it; nothing else is in reach.
      const aboard = rides.status();
      if (aboard !== undefined)
        return {
          kind: 'ride',
          id: aboard.seat.id,
          distance: 0,
          title: aboard.seat.title,
          riding: true,
        };
      if (current.worldgen?.elevatorAt([walker.feet.x, walker.feet.y, walker.feet.z]))
        return { kind: 'elevator', distance: 0 };
      const portal = walker.ready ? portals.reach(walker.feet) : undefined;
      const seat: EarthRideSeat | undefined = walker.ready ? rides.reach(walker.feet) : undefined;
      const eye = walkerEye();
      const door = current.worldgen?.doorAt(eye, { facing: cameraForward(look.yaw, 0) });
      const distanceTo = (position: [number, number, number] | undefined): number =>
        position === undefined
          ? Number.POSITIVE_INFINITY
          : Math.hypot(position[0] - eye[0], position[1] - eye[1], position[2] - eye[2]);
      const car = current.vehicles?.nearest(eye);
      const plane = current.aircraft?.nearest(eye);
      // Nearest wins; on a tie the earlier kind (portal, ride, door, car, aircraft, actor,
      // pedestrian).
      const candidates: EarthInteractable[] = [];
      if (portal !== undefined)
        candidates.push({
          kind: 'portal',
          id: portal.id,
          distance: portal.distance,
          title: portalPrompt(portal),
          to: portal.to.id,
        });
      if (seat !== undefined)
        candidates.push({
          kind: 'ride',
          id: seat.id,
          distance: seat.distance,
          title: seat.title,
          riding: false,
        });
      if (door !== undefined)
        candidates.push({ kind: 'door', id: door.id, distance: door.distance, open: door.open });
      if (car !== undefined)
        candidates.push({
          kind: 'vehicle',
          id: car,
          distance: distanceTo(current.vehicles?.pose(car)?.position),
        });
      if (plane !== undefined)
        candidates.push({
          kind: 'vehicle',
          id: plane,
          distance: distanceTo(current.aircraft?.pose(plane)?.position),
        });
      const reach = interaction.reach ?? 2.5;
      const actor = actorDirector.nearestActor(eye, reach, lineOfSight);
      if (actor !== undefined) candidates.push({ kind: 'actor', ...actor });
      if (interaction.pedestrians === true) {
        const pedestrian = actorDirector.nearestPedestrian(
          eye,
          reach,
          lineOfSight,
          interaction.pedestrianPresets ?? undefined,
        );
        if (pedestrian !== undefined) candidates.push({ kind: 'pedestrian', ...pedestrian });
      }
      let best: EarthInteractable = { kind: 'none' };
      for (const candidate of candidates)
        if ((candidate.distance ?? Infinity) < (best.distance ?? Infinity)) best = candidate;
      // The host's offer, when nothing of the view's own is in reach.
      const offer = interaction.offer;
      if (best.kind === 'none' && offer != null && walker.ready)
        return { kind: 'host', id: offer.id, title: offer.title };
      return best;
    };

    /**
     * The interact key: tell the host what it would act on, and unless a handler claims it, do
     * what the view always did (enter a car or aircraft on foot; leave one when aboard).
     */
    const handleInteract = (current: EarthStack): void => {
      // On the way through a portal the key does nothing (a trip ends by itself or times out),
      // except in a cab ridden in view, which it skips.
      if (mode === 'walk' && portals.transit !== undefined) {
        if (portals.transit.phase === 'ride') portals.skip();
        return;
      }
      const found = interactable();
      let claimed = false;
      emit('interact', {
        ...found,
        claim: () => {
          claimed = true;
        },
      });
      if (claimed) return;
      // The host's offer is the host's to act on: unclaimed, the press does nothing.
      if (found.kind === 'host') return;
      if (found.kind === 'portal') {
        portals.use(walker.feet);
        return;
      }
      if (found.kind === 'ride') {
        // Aboard: get off at the next exit (a second press, at once). On foot: board the seat.
        if (found.riding === true) rides.leave();
        else rides.board(walker.feet, walkerEye(), found.id);
        return;
      }
      if (found.kind === 'elevator') {
        const stop = current.worldgen?.elevatorAt([walker.feet.x, walker.feet.y, walker.feet.z]);
        if (stop) ride = { ...stop, level: ((ride?.level ?? stop.level) + 1) % stop.floors.length };
        return;
      }
      if (found.kind === 'door' && found.id !== undefined) {
        const open = found.open !== true;
        if (
          !current.worldgen?.setDoor(found.id, open, [walker.feet.x, walker.feet.y, walker.feet.z])
        )
          emit('message', { text: open ? 'The door is locked' : 'Step out of the doorway first' });
        return;
      }
      // Talking to someone is the host's business: unclaimed, nothing happens.
      if (found.kind === 'actor' || found.kind === 'pedestrian') return;
      // Under a canopy there is nothing to board or open.
      if (underCanopy()) return;
      if (mode === 'drive' || mode === 'fly') {
        setMode('walk');
        return;
      }
      if (mode !== 'walk') return;
      const aircraft = current.aircraft;
      if (found.kind === 'vehicle' && found.id !== undefined && aircraft?.pose(found.id)) {
        if (!aircraft.enter(walkerEye())) {
          emit('message', { text: aircraft.message || 'Cannot board that aircraft' });
          return;
        }
        aircraft.view = 'cockpit';
        if (aircraft.mountedId) airportPopulation?.claim(aircraft.mountedId);
        if (owned.has(found.id)) emit('vehiclechange', { id: found.id, change: 'boarded' });
        finishMode('fly');
        return;
      }
      // A car in reach boards it; with nothing in reach this explains why (the old behaviour).
      const before = current.vehicles?.mountedId;
      if (setMode('drive')) {
        const id = current.vehicles?.mountedId;
        if (id !== undefined && id !== before && owned.has(id))
          emit('vehiclechange', { id, change: 'boarded' });
      }
    };

    /**
     * Ctrl+J and `eject()`: out of the flown aircraft by whatever way is open. On the ground, or in
     * a wreck at rest, that is R's way (the normal exit, or climbing out); otherwise the seat fires
     * and a parachute carries the viewer down in walk mode (see chuteFrame).
     */
    const ejectFrom = (current: EarthStack): boolean => {
      const aircraft = current.aircraft;
      const id = aircraft?.mountedId;
      if (mode !== 'fly' || pending !== undefined || aircraft === undefined || id === undefined)
        return false;
      if (!aircraft.ejectable) return setMode('walk');
      const seat = aircraft.eject();
      if (seat === undefined) return false;
      const entry = owned.get(id);
      if (entry !== undefined) {
        syncOwnedEntry(current, entry);
        emit('vehiclechange', { id, change: 'left' });
      }
      finishMode('walk');
      dropParachute();
      const parachute = new EarthParachute(
        current.stream.object,
        {
          groundHeight: (x, z) => groundHeight(x, z),
          waterHeight: (x, z) => {
            const water = walker.sampleWaterHeight?.(x, z);
            return typeof water === 'number' ? water : undefined;
          },
        },
        (object) => renderer.prepareObject(object),
        options.figureStyle,
      );
      // The viewer's own figure rides the canopy down (the suited stand-in without one).
      parachute.setFigure(actorDirector.avatarFigure);
      parachute.eject(seat);
      chute = { parachute, stack: current };
      chuteView = 'chase';
      chuteLook.yaw = 0;
      chuteLook.pitch = 0;
      // On foot only once down: until then the walker waits and nothing places it.
      walker.ready = false;
      walker.velocity.set(0, 0, 0);
      return true;
    };

    /**
     * Under the canopy after an ejection: the walk keys fly it (forward/back trim the glide,
     * left/right pull the toggles, jump flares, the view key swaps chase and first person) and the
     * camera follows it. On touchdown the walker takes over where the pilot came down.
     */
    const chuteFrame = (
      dt: number,
      frameInput: NavigationInput,
      current: EarthStack,
      parachute: EarthParachute,
    ): NavigationPose => {
      if (frameInput.view > 0) chuteView = chuteView === 'chase' ? 'cockpit' : 'chase';
      chuteLook.yaw = Math.max(
        -Math.PI,
        Math.min(Math.PI, chuteLook.yaw + frameInput.look[0] * 0.003),
      );
      chuteLook.pitch = Math.max(-0.8, Math.min(0.8, chuteLook.pitch - frameInput.look[1] * 0.003));
      current.walkWater?.sync();
      const landed = parachute.update(dt, {
        forward: frameInput.move.forward,
        right: frameInput.move.right,
        flare: frameInput.jump,
      });
      if (landed !== undefined) {
        // Down in water, afloat (or standing, in the shallows); else on the ground.
        const splash = walker.sampleWaterHeight?.(landed[0], landed[2]);
        if (typeof splash === 'number' && landed[1] <= splash + 0.05)
          walker.float(
            landed[0],
            landed[2],
            splash,
            walker.sampleWaterDepth?.(landed[0], landed[2]),
          );
        else {
          walker.feet.fromArray(landed);
          walker.velocity.set(0, 0, 0);
          walker.ready = true;
          walker.grounded = true;
          walker.swimming = false;
          walker.waitingForTerrain = false;
        }
        // Facing the way the canopy flew: its heading 0 faces +Z.
        look.yaw = Math.atan2(Math.cos(parachute.heading), Math.sin(parachute.heading));
        look.pitch = 0;
        collision.invalidate();
        follow.reset();
        emit('message', { text: parachute.landingSpeed > 7 ? 'Hard landing' : 'Landed' });
        // The flare (Space) held through touchdown is not a jump.
        return walkFrame(dt, { ...frameInput, jump: false }, current);
      }
      const view = parachute.cameraPose(chuteView, chuteLook.yaw, chuteLook.pitch);
      if (view === undefined) return pose;
      const direction = new THREE.Vector3()
        .fromArray(view.lookAt)
        .sub(new THREE.Vector3().fromArray(view.position))
        .normalize()
        .toArray() as [number, number, number];
      return { position: view.position, lookAt: view.lookAt, direction };
    };

    /**
     * On a ride (rides.ts): the seat carries the viewer. Look turns freely, relative to the seat's
     * facing (a carousel horse turns the view with it); the view key switches between the seat
     * and an outside view with the viewer's figure seated (with an avatar). The walker is not
     * stepped: it stays where it boarded.
     */
    const rideFrame = (
      dt: number,
      frameInput: NavigationInput,
      step: Extract<EarthRideFrame, { kind: 'riding' }>,
    ): NavigationPose => {
      const status = rides.status();
      if (status !== undefined && rideLook.seat !== status.seat.id) {
        // Boarding keeps the view where it looked.
        rideLook.seat = status.seat.id;
        rideLook.yaw = look.yaw - step.yaw;
        rideLook.pitch = look.pitch;
        follow.reset();
      }
      const turned = applyCameraLookDelta(
        rideLook.yaw,
        rideLook.pitch,
        frameInput.look[0],
        frameInput.look[1],
      );
      rideLook.yaw = turned.yaw;
      rideLook.pitch = turned.pitch;
      if (frameInput.view > 0 && status !== undefined) {
        rides.setView(status.view === 'seat' && actorDirector.hasAvatar ? 'outside' : 'seat');
        follow.reset();
      }
      rideYaw = step.yaw + rideLook.yaw;
      if (rides.status()?.view === 'outside') {
        // Behind the seated figure along the look heading, its head (not its feet) followed.
        const view = follow.update(
          dt,
          {
            position: [step.seat[0], step.seat[1] - 0.5, step.seat[2]],
            heading: compass(rideYaw + Math.PI / 2),
          },
          { ...frameInput, look: [0, frameInput.look[1]] },
          environment,
        );
        const dx = view.lookAt[0] - view.position[0];
        const dy = view.lookAt[1] - view.position[1];
        const dz = view.lookAt[2] - view.position[2];
        const span = Math.hypot(dx, dy, dz) || 1;
        return {
          position: view.position,
          lookAt: view.lookAt,
          direction: [dx / span, dy / span, dz / span],
        };
      }
      const direction = cameraForward(rideYaw, rideLook.pitch);
      return {
        position: step.eye,
        lookAt: [
          step.eye[0] + direction[0],
          step.eye[1] + direction[1],
          step.eye[2] + direction[2],
        ],
        direction,
      };
    };

    /** Off a ride: stand where it let the viewer off (or where they boarded), facing the view. */
    const leaveRide = (step: Extract<EarthRideFrame, { kind: 'left' }>): void => {
      rideLook.seat = '';
      if (step.feet !== undefined) walker.stand(step.feet[0], step.feet[1], step.feet[2]);
      walker.velocity.set(0, 0, 0);
      look.yaw = rideYaw;
      look.pitch = rideLook.pitch;
      collision.invalidate();
      follow.reset();
    };

    // Ctrl+J ejects (options.ejectKey), wherever focus is, except while typing in a field. The
    // browser never gets it (its downloads list) while an aircraft is flown, its pilot is under the
    // canopy, or the J that fired the seat is still down (a held key repeats). The input profiles
    // ignore keys pressed with Ctrl, so J alone stays the pilot's thrust-vectoring key.
    if (
      ejectKey &&
      typeof window !== 'undefined' &&
      typeof window.addEventListener === 'function'
    ) {
      const onEjectKeyDown = (event: KeyboardEvent): void => {
        if (event.code !== 'KeyJ' || !event.ctrlKey) return;
        if (event.altKey || event.metaKey || event.shiftKey) return;
        const current = stack;
        const flying =
          mode === 'fly' && pending === undefined && current?.aircraft?.mountedId !== undefined;
        if (!flying && !underCanopy() && !ejectKeyHeld) return;
        event.preventDefault();
        const target = event.target as { closest?: (selector: string) => unknown } | null;
        const typing =
          target?.closest?.(
            'input, textarea, select, [contenteditable]:not([contenteditable="false"])',
          ) != null;
        if (event.repeat || !flying || typing || paused || disposed || current === undefined)
          return;
        ejectKeyHeld = true;
        ejectFrom(current);
      };
      const onEjectKeyUp = (event: KeyboardEvent): void => {
        if (event.code === 'KeyJ') ejectKeyHeld = false;
      };
      const onEjectBlur = (): void => {
        ejectKeyHeld = false;
      };
      window.addEventListener('keydown', onEjectKeyDown);
      window.addEventListener('keyup', onEjectKeyUp);
      window.addEventListener('blur', onEjectBlur);
      disposers.push(() => {
        window.removeEventListener('keydown', onEjectKeyDown);
        window.removeEventListener('keyup', onEjectKeyUp);
        window.removeEventListener('blur', onEjectBlur);
      });
    }
    disposers.push(() => dropParachute());

    // Actors: companions and NPCs in a geographic registry outside the stack, like owned vehicles.
    const actorStack = (current: EarthStack) => ({
      world: current.world,
      root: current.stream.object,
      isAreaReady: (x: number, z: number, radius: number) =>
        current.stream.isAreaReady(x, z, radius),
      ...(current.ambient !== undefined ? { ambient: current.ambient.handle } : {}),
      ...(current.vehicles !== undefined ? { vehicles: current.vehicles } : {}),
    });
    const actorDirector = new EarthActorDirector(
      {
        ...(options.figureStyle ? { figureStyle: options.figureStyle } : {}),
        toWorld: (latitude, longitude) => toWorld(latitude, longitude),
        toGeo: (x, z) => toLatLon(x, z),
        groundHeight: (x, z) => groundHeight(x, z),
        // Actors wade and swim as the viewer does; not in water over a tunnel they walk through.
        waterAt: (x, z, feet) => {
          const current = stack;
          if (current === undefined) return undefined;
          if (feet !== undefined && sampleTerrainTunnel(current.stream.object, x, feet, z))
            return null;
          return walkerWaterAt(x, z);
        },
        paceAt: snowPace,
        ...(content?.types !== undefined ? { types: content.types } : {}),
        prepare: (object) => {
          // Not waited for: the figure shows at once and warms as it does. Disposing the view
          // rejects warm-ups still queued, which must not surface as unhandled rejections.
          renderer.prepareObject(object).catch((error: unknown) => {
            if (!disposed) report(error, 'actor figure');
          });
        },
        emit: (change) => emit('actorchange', change),
        ownsVehicle: (id) => owned.has(id),
        cockpitFloor: (id) => stack?.aircraft?.cockpitFloor(id),
        // Actors ride the scenes' rides too (`kind: 'ride'`), on seats the view's rides hold.
        rides: {
          pick: (near) => rides.pick(near),
          hold: (seat, holder) => rides.hold(seat, holder),
          release: (holder) => rides.release(holder),
          seatPose: (seat) => rides.seatPose(seat),
        },
      },
      options.actors,
    );
    if (options.avatar !== undefined)
      actorDirector.setAvatar('figure' in options.avatar ? options.avatar.figure : options.avatar);
    actorDirector.attach(actorStack(stack));
    disposers.push(() => actorDirector.dispose());
    // Rings, splashes and wakes around the walker and the actors in water.
    const swimEffects = new SwimEffects();
    disposers.push(() => swimEffects.dispose());
    /** How far the walker has swum (for a ring as each stroke lands), and how fast it was falling. */
    let walkerStroke = 0;
    let walkerFall = 0;
    const updateSwimEffects = (current: EarthStack, dt: number): void => {
      // The effects live in the streamed frame: a new frame (a re-anchor) starts them afresh.
      if (swimEffects.group.parent !== current.stream.object) {
        swimEffects.clear();
        current.stream.object.add(swimEffects.group);
      }
      const subjects = actorDirector.swimmers();
      if (mode === 'walk' && walker.ready && rideNow === undefined && !underCanopy()) {
        const speed = Math.hypot(walker.velocity.x, walker.velocity.z);
        walkerStroke += speed * Math.max(0, dt);
        const surface = walker.waterSurface;
        subjects.push({
          id: PLAYER_ID,
          water: walker.water,
          ...(surface !== undefined ? { surface } : {}),
          x: walker.feet.x,
          z: walker.feet.z,
          speed,
          heading:
            speed > 0.1
              ? compass(Math.atan2(walker.velocity.x, -walker.velocity.z))
              : compass(look.yaw + Math.PI / 2),
          stroke: (walkerStroke / ((FIGURE_STROKE_LENGTH * walker.swimDepth) / 0.715)) % 1,
          fall: walkerFall,
        });
        walkerFall = walker.water === 'dry' ? Math.max(0, -walker.velocity.y) : 0;
      }
      for (const s of subjects)
        if (s.water !== 'dry') effects.disturbSwimmer(s.x, s.z, s.speed, s.fall);
      swimEffects.update(subjects, dt);
    };
    const dioramaDirector = new EarthDioramaDirector(
      {
        prepareObject: (object, signal, parent) => renderer.prepareObject(object, signal, parent),
        // Scenes by ref fall back to the content packs' scenes. Their demo placements are
        // never placed here: only the host's placements and overrides put a scene on the map.
        ...(content !== undefined ? { content } : {}),
        ...options.dioramas,
      },
      (error, id) => report(error, `diorama ${id}`),
    );
    disposers.push(() => dioramaDirector.dispose());
    // Scenes that stand in for placed landmarks near the viewer (`StructurePlacement.scene`).
    const landmarkScenes = new EarthLandmarkScenes(dioramaDirector);
    disposers.push(() => landmarkScenes.dispose());
    // Ghosts of overrides a host is about to set (override-preview.ts), on the same root.
    const overridePreviews = new EarthOverridePreviews({
      prepareObject: (object, signal, parent) => renderer.prepareObject(object, signal, parent),
      onError: (error) => {
        if (!disposed) report(error, 'override preview');
      },
    });
    disposers.push(() => overridePreviews.dispose());
    // Courses a host lays over the map (courses.ts), on the same root.
    const courses = new EarthCourseDirector({
      prepareObject: (object, signal, parent) => renderer.prepareObject(object, signal, parent),
      onError: (error) => {
        if (!disposed) report(error, 'course');
      },
    });
    disposers.push(() => courses.dispose());
    // Smoke, fire and water a host lets out (emitters.ts), on the same root.
    const emitters = new EarthEmitterDirector({
      prepareObject: (object, signal, parent) => renderer.prepareObject(object, signal, parent),
      onError: (error) => {
        if (!disposed) report(error, 'emitter');
      },
    });
    disposers.push(() => emitters.dispose());
    // Chairlifts and cable cars a host lays over the map (cableways.ts), on the same root.
    const cableways = new EarthCablewayDirector({
      prepareObject: (object, signal, parent) => renderer.prepareObject(object, signal, parent),
      onError: (error) => {
        if (!disposed) report(error, 'cableway');
      },
      riding: () => rides.status()?.seat,
      onArrive: () => {
        if (rides.status()?.leaving === false) rides.leave();
      },
      veil: (change) => rides.veil(change),
    });
    disposers.push(() => cableways.dispose());
    /** The simulation the course clock last read, and its tick then. */
    let courseTicks: { world: World; tick: number } | undefined;
    // Staging (stage.ts): sequences played over the map, their cameras after the crash camera.
    const stagePlayer = new EarthStage({
      types: content?.types,
      loadModel,
      prepare: (object) => renderer.prepareObject(object),
      scene: () => {
        const current = stack;
        return current === undefined || anchoring !== undefined
          ? undefined
          : {
              key: current,
              root: current.stream.object,
              toWorld,
              groundHeight: (x, z) => groundHeight(x, z),
              aspect: frameAspect(),
            };
      },
      emit: (event) => emit('stage', event),
      message: (text) => emit('message', { text }),
      prefetch: (points) => void prefetchPoints(points).catch(() => undefined),
      ended: () => follow.reset(),
      // Filming (stage-film.ts): the car or aircraft aboard, as a camera outside it sees it.
      subject: (id) => {
        const current = stack;
        if (id !== 'viewer' || current === undefined || pending !== undefined) return undefined;
        if (mode === 'walk') return walking() ? walkerSubject() : undefined;
        const raw =
          mode === 'fly'
            ? current.aircraft?.flybySubject()
            : mode === 'drive'
              ? current.vehicles?.flybySubject()
              : undefined;
        return raw !== undefined ? filmSubject(raw, mode === 'fly') : undefined;
      },
    });
    disposers.push(() => stagePlayer.dispose());
    /** Artificial light, 0 by day to 1 at night, from the sky's sun (or the fixed one). */
    const nightNow = (): number => {
      const sunY = renderer.sky?.frame.sunDirection[1];
      return sunY === undefined
        ? fixedNight
        : earthNightFactor((Math.asin(Math.max(-1, Math.min(1, sunY))) * 180) / Math.PI);
    };
    const NO_VIEWER: EarthActorViewer = {
      position: undefined,
      heading: 0,
      vehicle: undefined,
      eye: undefined,
    };
    /** The viewer as actors follow and look at it. */
    const actorViewer = (current: EarthStack): EarthActorViewer => {
      if (pending !== undefined) return NO_VIEWER;
      if (mode === 'walk' && rideNow !== undefined) {
        // On a ride: followers stand where they are and look at the seat, reporting the target
        // mounted (the seat id stands for the vehicle) so a host can have them ride along.
        return {
          position: [...rideNow.seat],
          heading: compass(rideYaw + Math.PI / 2),
          vehicle: rides.status()?.seat.id,
          eye: [...rideNow.eye],
        };
      }
      if (mode === 'walk') {
        if (!walker.ready) return NO_VIEWER;
        const feet: [number, number, number] = [walker.feet.x, walker.feet.y, walker.feet.z];
        return {
          position: feet,
          heading: compass(look.yaw + Math.PI / 2),
          vehicle: undefined,
          eye: [feet[0], feet[1] + WALK_EYE_HEIGHT - 0.1, feet[2]],
        };
      }
      if (mode === 'drive' || mode === 'fly') {
        const here = whereabouts(current);
        return {
          position: here.point,
          heading: here.heading,
          vehicle: current.world.get(PLAYER_ID, Mounted)?.vehicle,
          eye: current.world.get(PLAYER_ID, Transform)?.pos,
        };
      }
      return NO_VIEWER;
    };
    /** The viewer's own figure: on foot in third person, seated in a chase view. */
    const avatarFrame = (current: EarthStack): EarthAvatarFrame => {
      if (pending !== undefined) return { visible: false };
      if (mode === 'walk' && rideNow !== undefined)
        return {
          visible: rides.status()?.view === 'outside',
          seat: { pos: rideNow.seat, rot: rideNow.rotation },
        };
      if (mode === 'walk') {
        if (!walker.ready) return { visible: false };
        const surface = walker.waterSurface;
        return {
          // A directed scene's camera is not the walker's eyes: their body is in shot. With a wall
          // at their back the camera stands at their neck: the view is then their own.
          visible: (walkView === 'third' && !walkViewClose) || stagePlayer.showsViewer,
          feet: [walker.feet.x, walker.feet.y, walker.feet.z],
          velocity: [walker.velocity.x, walker.velocity.z],
          heading: compass(look.yaw + Math.PI / 2),
          // In water: a swimmer is drawn at the surface, riding its swell; a wader by its feet.
          ...(surface !== undefined
            ? {
                water: {
                  surface: surface + (walker.swimming ? walkerSwell(current) : 0),
                  swimming: walker.swimming,
                  depth: walker.immersion,
                },
              }
            : {}),
        };
      }
      if (mode === 'drive') return { visible: current.vehicles?.view === 'chase' };
      // Never a pilot alone in the sky: only once the aircraft around them is drawn.
      if (mode === 'fly')
        return {
          visible: current.aircraft?.view === 'chase' && current.aircraft?.mountedDrawn === true,
        };
      return { visible: false };
    };
    /** Nothing in the walker's collision neighbourhood between two points. */
    const lineOfSight = (
      from: readonly [number, number, number],
      to: readonly [number, number, number],
    ): boolean => {
      const a = new THREE.Vector3(
        from[0] - collision.origin.x,
        from[1],
        from[2] - collision.origin.z,
      );
      const b = new THREE.Vector3(to[0] - collision.origin.x, to[1], to[2] - collision.origin.z);
      const distance = a.distanceTo(b);
      if (distance < 1e-6) return true;
      const hit = collision.octree.rayIntersect(new THREE.Ray(a, b.sub(a).normalize()));
      return !hit || hit.distance >= distance - 0.15;
    };

    /** `walker.whenPlaced`: settled by the frame loop once the walker stands (see `ready`). */
    const walkerPlaced = new FrameWaiters<EarthWalkerPose>('whenPlaced', 60_000);
    disposers.push(() => walkerPlaced.dispose());
    /** The `buildingchange` event's tracker (buildings.ts). */
    const buildingWatch = new EarthBuildingWatch((change) => emit('buildingchange', change));
    // What the interact key would act on, looked at up to ten times a second for the
    // `interactablechange` event and the touch console's Use button (a host offer's title).
    let interactableAt = Number.NEGATIVE_INFINITY;
    let interactableKey = 'none';
    let walkConsole: ConsoleSubject = ON_FOOT;
    const walkerApi: EarthWalker = {
      place(at) {
        if (mode !== 'walk' || pending !== undefined || farFromFrame(at)) {
          setMode('walk', { at, force: true });
          return;
        }
        const [x, z] = toWorld(at.latitude, at.longitude);
        enterWalk(
          x,
          z,
          (at.heading ?? compass(look.yaw + Math.PI / 2)) - Math.PI / 2,
          at.heading === undefined,
        );
      },
      pose() {
        if (mode !== 'walk' || pending !== undefined) return undefined;
        const aboard = rides.status();
        if (aboard !== undefined) {
          // On a ride: where the seat is, not where the walker boarded.
          const [x, y, z] = aboard.position;
          const geo = toLatLon(x, z);
          return {
            latitude: geo.latitude,
            longitude: geo.longitude,
            altitude: y,
            heading: compass(rideYaw + Math.PI / 2),
            speed: 0,
            grounded: false,
            swimming: false,
            water: 'dry',
            immersion: 0,
          };
        }
        if (underCanopy() && chute !== undefined) {
          // Not on foot yet: where the pilot hangs under the canopy.
          const { position, velocity } = chute.parachute;
          const geo = toLatLon(position.x, position.z);
          return {
            latitude: geo.latitude,
            longitude: geo.longitude,
            altitude: position.y,
            heading: chute.parachute.compassHeading,
            speed: Math.hypot(velocity.x, velocity.z),
            grounded: false,
            swimming: false,
            water: 'dry',
            immersion: 0,
          };
        }
        const geo = toLatLon(walker.feet.x, walker.feet.z);
        return {
          latitude: geo.latitude,
          longitude: geo.longitude,
          altitude: walker.feet.y,
          heading: compass(look.yaw + Math.PI / 2),
          speed: Math.hypot(walker.velocity.x, walker.velocity.z),
          grounded: walker.grounded,
          swimming: walker.swimming,
          water: walker.water,
          immersion: walker.immersion,
        };
      },
      get ready() {
        return mode === 'walk' && pending === undefined && walker.ready;
      },
      whenPlaced(placedOptions = {}) {
        const placed = walkerApi.ready ? walkerApi.pose() : undefined;
        return placed !== undefined ? Promise.resolve(placed) : walkerPlaced.wait(placedOptions);
      },
      building(buildingOptions = {}) {
        if (!walkerApi.ready || underCanopy() || rides.riding) return undefined;
        return walkerBuildingAt(
          stack?.worldgen,
          [walker.feet.x, walker.feet.y, walker.feet.z],
          buildingOptions.reach ?? WALKER_BUILDING_REACH,
          toLatLon,
        );
      },
      setAvatar(avatar) {
        actorDirector.setAvatar(
          avatar === undefined ? undefined : 'figure' in avatar ? avatar.figure : avatar,
        );
        chute?.parachute.setFigure(actorDirector.avatarFigure);
      },
      setView(next) {
        if (next === walkView) return;
        walkView = next;
        follow.reset();
      },
      get view() {
        return walkView;
      },
    };

    // The frame loop's clock (`last`, below) is read by `ownedApi.spawn`, which the overrides
    // passed at mount reach before the frame loop is set up: declared here, so a vehicle such an
    // override brings is stamped with the mount time instead of throwing in the temporal dead zone.
    let last = performance.now();

    /** What is wrong with a placed owned vehicle, or undefined when it is whole (or not placed). */
    const ownedDamage = (
      current: EarthStack,
      entry: { id: string; kind: 'car' | 'boat' | 'aircraft' },
    ): EarthVehicleDamage | undefined => {
      if (entry.kind === 'aircraft') {
        const found = current.aircraft?.damage(entry.id);
        if (found === undefined || (found.broken === 0 && !found.crashed)) return undefined;
        const parts = current.aircraft?.damageState(entry.id)?.parts;
        return { ...found, overturned: false, ...(parts !== undefined ? { parts } : {}) };
      }
      const found = current.vehicles?.damage(entry.id);
      if (found === undefined || (found.broken === 0 && !found.overturned)) return undefined;
      const parts = current.vehicles?.damageState(entry.id)?.parts;
      return { ...found, crashed: false, ...(parts !== undefined ? { parts } : {}) };
    };

    /**
     * A stopped car onto the nearest road lane (within {@link RECOVER_ROAD_M}), nose along it, at
     * the lane's point or a few meters along it either way where the car fits. A car already on
     * its lane stays where it is unless `wedged` (blocked there). False when it did not move.
     */
    const toNearestRoad = (current: EarthStack, id: string, wedged: boolean): boolean => {
      const vehicles = current.vehicles;
      const at = vehicles?.pose(id)?.position;
      if (vehicles === undefined || at === undefined || current.ambient === undefined) return false;
      if (Math.abs(vehicles.speed) > 0.7) return false;
      const road = current.ambient.nearestRoad(at[0], at[2], RECOVER_ROAD_M);
      if (road === undefined) return false;
      if (!wedged && Math.hypot(road.position[0] - at[0], road.position[2] - at[2]) < 1.5)
        return false;
      const dx = Math.sin(road.yaw);
      const dz = Math.cos(road.yaw);
      for (const along of [0, 6, -6, 12, -12, 18, -18])
        if (
          vehicles.relocate(
            id,
            road.position[0] + dx * along,
            road.position[2] + dz * along,
            road.yaw,
          )
        )
          return true;
      return false;
    };

    /**
     * The recover key and `recover()`: an impacted aircraft back in the air, or a stopped car
     * righted and repaired and, when it was a wreck or is stuck (blocked against a wall or a kerb,
     * in a ditch, held by deep snow), put on the nearest road: righted where it lay, a wedged car
     * still drove off nowhere. An owned vehicle's `vehiclechange` says which (`recovered`,
     * `repaired`). False when there was nothing to do.
     */
    const recoverMounted = (current: EarthStack | undefined): boolean => {
      const facade =
        mode === 'drive' ? current?.vehicles : mode === 'fly' ? current?.aircraft : undefined;
      if (current === undefined || facade === undefined) return false;
      const id = facade.mountedId;
      let done = facade.recover();
      if (mode === 'drive' && id !== undefined && current.vehicles !== undefined) {
        const wedged = current.vehicles.blocked || current.vehicles.snow?.stuck === true;
        if ((done || wedged) && toNearestRoad(current, id, wedged)) done = true;
      }
      if (!done) return false;
      const entry = id === undefined ? undefined : owned.get(id);
      if (entry !== undefined) {
        syncOwnedEntry(current, entry);
        emit('vehiclechange', {
          id: entry.id,
          change: mode === 'fly' ? 'recovered' : 'repaired',
        });
      }
      return true;
    };

    const ownedApi: EarthOwnedVehicles = {
      spawn(spec) {
        const kind = ownedKind(spec.type);
        if (kind === undefined)
          throw new Error(`${spec.type} is not a car, boat or aircraft type in the content packs`);
        const id = spec.id ?? `owned-${kind}-${++ownedSequence}`;
        if (owned.has(id)) throw new Error(`Owned vehicle ${id} already exists`);
        if (spec.livery !== undefined) assertLivery(spec.type, spec.livery);
        owned.set(id, {
          id,
          type: spec.type,
          kind,
          geo: {
            latitude: spec.latitude,
            longitude: spec.longitude,
            heading: compass(spec.heading),
            altitude: undefined,
          },
          color: spec.color,
          livery: spec.livery,
          markings:
            spec.markings !== undefined && spec.markings.length > 0
              ? [...spec.markings]
              : undefined,
          airborne: spec.airborne,
          damage: spec.damage,
          placed: false,
          blocked: false,
          since: last,
          nextAttempt: 0,
          waiters: [],
        });
        if (stack !== undefined) placeOwned(stack, last);
        return id;
      },
      list() {
        return [...owned.keys()];
      },
      pose(id) {
        const entry = owned.get(id);
        if (entry === undefined) return undefined;
        const current = stack;
        if (entry.placed && current !== undefined) syncOwnedEntry(current, entry);
        const live =
          entry.placed && current !== undefined
            ? entry.kind !== 'aircraft'
              ? current.vehicles?.pose(id)
              : current.aircraft?.pose(id)
            : undefined;
        const damage =
          entry.placed && current !== undefined ? ownedDamage(current, entry) : undefined;
        return {
          kind: entry.kind,
          type: entry.type,
          latitude: entry.geo.latitude,
          longitude: entry.geo.longitude,
          altitude: entry.geo.altitude ?? 0,
          heading: entry.geo.heading,
          speed: live === undefined ? 0 : Math.abs(live.speed),
          occupied: live?.occupied ?? false,
          placed: entry.placed,
          ...(damage === undefined ? {} : { damage }),
        };
      },
      board(id, boardOptions = {}) {
        const entry = owned.get(id);
        if (entry === undefined) return false;
        return setMode(entry.kind !== 'aircraft' ? 'drive' : 'fly', {
          board: id,
          ...(boardOptions.force === true ? { force: true } : {}),
        });
      },
      release() {
        if (mode === 'drive' || mode === 'fly') setMode('walk', { force: true });
      },
      remove(id) {
        const entry = owned.get(id);
        if (entry === undefined) return;
        const current = stack;
        if (current !== undefined && entry.placed) {
          const aboard =
            (mode === 'drive' && current.vehicles?.mountedId === id) ||
            (mode === 'fly' && current.aircraft?.mountedId === id);
          if (aboard) setMode('walk', { force: true });
          if (entry.kind !== 'aircraft') current.vehicles?.remove(id);
          else current.aircraft?.remove(id);
        }
        owned.delete(id);
        settleOwned(entry, new Error(`Vehicle ${id} was removed`));
        emit('vehiclechange', { id, change: 'removed' });
      },
      repair(id) {
        const entry = owned.get(id);
        const current = stack;
        if (entry === undefined || !entry.placed || current === undefined) return false;
        const repaired =
          entry.kind === 'aircraft'
            ? (current.aircraft?.repair(id) ?? false)
            : (current.vehicles?.repair(id) ?? false);
        if (!repaired) return false;
        syncOwnedEntry(current, entry);
        emit('vehiclechange', { id, change: 'repaired' });
        return true;
      },
      liveries(id) {
        const entry = owned.get(id);
        return entry === undefined
          ? []
          : ((content?.types?.components(entry.type).livery as LiveryData | undefined)?.variants ??
              []);
      },
      setLivery(id, selected) {
        const entry = owned.get(id);
        if (entry === undefined) return;
        assertLivery(entry.type, selected);
        entry.livery = selected;
        entry.color = undefined;
        if (entry.placed) {
          if (entry.kind === 'aircraft') stack?.aircraft?.setLivery(id, selected);
          else stack?.vehicles?.setLivery(id, selected);
        }
        emit('vehiclechange', { id, change: 'painted' });
      },
      setColor(id, color) {
        const entry = owned.get(id);
        if (entry === undefined) return;
        entry.color = color;
        if (entry.kind !== 'aircraft' && entry.placed) stack?.vehicles?.setColor(id, color);
        emit('vehiclechange', { id, change: 'painted' });
      },
      setMarkings(id, markings) {
        const entry = owned.get(id);
        if (entry === undefined) return;
        entry.markings = markings !== undefined && markings.length > 0 ? [...markings] : undefined;
        if (entry.placed) {
          if (entry.kind === 'aircraft') stack?.aircraft?.setMarkings(id, entry.markings);
          else stack?.vehicles?.setMarkings(id, entry.markings);
        }
        emit('vehiclechange', { id, change: 'painted' });
      },
      markingRoles(id) {
        const entry = owned.get(id);
        const types = content?.types;
        if (entry === undefined || types === undefined) return [];
        // From the type's summary until it is loaded (an aircraft's is read when one is placed).
        if (!types.isLoaded(entry.type))
          return earthTypeLiveryRoles(types, entry.type, entry.livery);
        const livery = types.components(entry.type).livery as LiveryData | undefined;
        if (livery === undefined) return [];
        return liveryRoles(
          entry.livery !== undefined ? { ...livery, selected: entry.livery } : livery,
        );
      },
      whenPlaced(id, placeOptions = {}) {
        const entry = owned.get(id);
        if (entry === undefined) return Promise.reject(new Error(`No owned vehicle ${id}`));
        if (entry.placed) return Promise.resolve();
        if (entry.blocked) return Promise.reject(new Error(`Vehicle ${id} could not be placed`));
        return new Promise<void>((resolve, reject) => {
          const waiter = { resolve, reject };
          entry.waiters.push(waiter);
          placeOptions.signal?.addEventListener(
            'abort',
            () => {
              const index = entry.waiters.indexOf(waiter);
              if (index >= 0) entry.waiters.splice(index, 1);
              reject(new DOMException('whenPlaced aborted', 'AbortError'));
            },
            { once: true },
          );
        });
      },
    };

    /** Resolves once the tiles on screen show every change of overrides made so far. */
    const tilesApplied = async (): Promise<void> => {
      for (;;) {
        // A re-anchor builds its tiles from the overrides as they are by then.
        while (anchoring !== undefined) await anchoring;
        const current = stack;
        await current?.overrides.whenApplied();
        if (anchoring === undefined && stack === current) return;
      }
    };
    /** Changes whose `applied` event has not been emitted yet. */
    const announcements = new Set<Promise<void>>();
    const overridesApi: EarthOverrides = {
      features: EARTH_OVERRIDE_FEATURES,
      preview: (override, previewOptions) => overridePreviews.create(override, previewOptions),
      set: (override) => {
        // The set checks the map edit; the scene is the view's to check, first.
        checkEarthOverride(override);
        overrideSet.set(override);
      },
      remove: (id) => overrideSet.delete(id),
      get: (id) => overrideSet.get(id),
      list: () => overrideSet.list(),
      clear: () => overrideSet.replace([]),
      get revision() {
        return overrideSet.revision;
      },
      whenApplied(waitOptions = {}) {
        const applied = (async (): Promise<void> => {
          await tilesApplied();
          // After the `applied` events: a host that awaits this reads what they left behind.
          while (announcements.size > 0) await Promise.all([...announcements]);
        })();
        const waitSignal = waitOptions.signal;
        if (waitSignal === undefined) return applied;
        return new Promise<void>((resolve, reject) => {
          const abort = (): void => reject(new DOMException('Wait aborted', 'AbortError'));
          if (waitSignal.aborted) {
            abort();
            return;
          }
          waitSignal.addEventListener('abort', abort, { once: true });
          void applied
            .then(resolve, reject)
            .finally(() => waitSignal.removeEventListener('abort', abort));
        });
      },
    };
    /**
     * A point 1.5 m outside whichever building of the named overrides stands around world X/Z,
     * or undefined when none does: where to stand a walker a new building appeared around.
     */
    const outsideOverrideBuildings = (
      x: number,
      z: number,
      ids: readonly string[],
    ): [number, number] | undefined => {
      for (const id of ids)
        for (const building of overrideSet.resolved(id)?.buildings ?? []) {
          const ring = building.ring.map(([px, pz]): [number, number] => [
            px * metersPerUnit,
            pz * metersPerUnit,
          ]);
          const inside = (qx: number, qz: number): boolean => {
            let within = false;
            for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
              const [ax, az] = ring[i] as [number, number];
              const [bx, bz] = ring[j] as [number, number];
              if (az > qz !== bz > qz && qx < ((bx - ax) * (qz - az)) / (bz - az) + ax)
                within = !within;
            }
            return within;
          };
          if (!inside(x, z)) continue;
          let best:
            | { point: [number, number]; normal: [number, number]; distance: number }
            | undefined;
          for (let i = 0; i < ring.length; i++) {
            const [ax, az] = ring[i] as [number, number];
            const [bx, bz] = ring[(i + 1) % ring.length] as [number, number];
            const dx = bx - ax;
            const dz = bz - az;
            const length = Math.hypot(dx, dz);
            if (length === 0) continue;
            const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (length * length)));
            const point: [number, number] = [ax + t * dx, az + t * dz];
            const distance = Math.hypot(x - point[0], z - point[1]);
            if (best === undefined || distance < best.distance)
              best = { point, normal: [dz / length, -dx / length], distance };
          }
          if (best === undefined) continue;
          // The edge's normal, turned to point away from the building.
          const sign = inside(
            best.point[0] + best.normal[0] * 0.05,
            best.point[1] + best.normal[1] * 0.05,
          )
            ? -1
            : 1;
          return [
            best.point[0] + best.normal[0] * sign * 1.5,
            best.point[1] + best.normal[1] * sign * 1.5,
          ];
        }
      return undefined;
    };
    // Each task's changes are announced once: `pending` now, `applied` when the tiles on screen
    // show them. The view announces, not a stack: a change made while the view re-anchors (no
    // stack is bound then) or still pending when the old stack goes is told like any other.
    let announcing: { ids: Set<string>; tiles: boolean } | undefined;
    disposers.push(
      overrideSet.subscribe((change) => {
        if (announcing === undefined) {
          const batch = { ids: new Set<string>(), tiles: false };
          announcing = batch;
          let told!: () => void;
          const announcement = new Promise<void>((resolve) => {
            told = resolve;
          });
          announcements.add(announcement);
          const finish = (): void => {
            announcements.delete(announcement);
            told();
          };
          queueMicrotask(() => {
            announcing = undefined;
            if (disposed) {
              finish();
              return;
            }
            const ids = [...batch.ids];
            const revision = overrideSet.revision;
            emit('overridechange', { revision, state: 'pending', ids });
            void tilesApplied()
              .then(() => {
                if (disposed) return;
                emit('overridechange', { revision, state: 'applied', ids });
                if (!batch.tiles) return;
                // What stands there changed under the collision tree, and perhaps around the
                // walker. (Judged by the footprints declared: where a terrain package has no
                // map features to draw them on, a walker inside one is still stepped out.)
                collision.invalidate();
                if (mode !== 'walk' || pending !== undefined || !walker.ready) return;
                const clear = outsideOverrideBuildings(walker.feet.x, walker.feet.z, ids);
                if (clear !== undefined) enterWalk(clear[0], clear[1], look.yaw);
              })
              .finally(finish);
          });
        }
        for (const id of change.ids) announcing.ids.add(id);
        if (change.tiles) announcing.tiles = true;
      }),
    );
    const overrideEntities = bindMapOverrideEntities(
      overrideSet,
      { actors: actorDirector.api, vehicles: ownedApi, dioramas: dioramaDirector },
      {
        whenApplied: () => overridesApi.whenApplied(),
        onError: (error, context) => report(error, context),
      },
    );
    disposers.push(() => overrideEntities.dispose());

    /**
     * The viewer as courses judge them: their own point in the air or on the ground, never the
     * camera's. Undefined where they are not travelling by themselves (orbit, a ride, a staged
     * sequence, a mode still being entered).
     */
    const courseViewer = (current: EarthStack): EarthCourseViewer | undefined => {
      if (anchoring !== undefined || pending !== undefined || stagePlayer.holding) return undefined;
      if (mode === 'walk') {
        if (rides.riding) return undefined;
        const at = underCanopy() && chute !== undefined ? chute.parachute.position : walker.feet;
        return { x: at.x, y: at.y, z: at.z, mode };
      }
      if (mode !== 'drive' && mode !== 'fly') return undefined;
      const facade = mode === 'drive' ? current.vehicles : current.aircraft;
      const at = facade?.position;
      if (at === undefined) return undefined;
      const vehicle = facade?.mountedId;
      return {
        x: at[0],
        y: at[1],
        z: at[2],
        mode,
        ...(vehicle !== undefined ? { vehicle } : {}),
      };
    };
    /**
     * Run the course clock on by what this frame simulated: on foot the walker's own seconds, else
     * the world's ticks (vehicles stand exactly on one, and below 20 frames a second fewer run than
     * the frame took). Then stand the courses and report the gates passed.
     */
    const updateCourses = (current: EarthStack, dt: number): void => {
      const world = current.world;
      const ticks = courseTicks?.world === world ? world.tick - courseTicks.tick : 0;
      courseTicks = { world, tick: world.tick };
      courses.advance(mode === 'walk' ? Math.min(0.1, Math.max(0, dt)) : ticks * world.dt);
      if (courses.size === 0) return;
      courses.update({
        root: current.stream.object,
        toWorld,
        surfaceHeight: (x, z) => {
          const ground = groundHeight(x, z);
          const water = waterSurfaceAt(x, z);
          return water == null ? ground : Math.max(water, ground ?? water);
        },
      });
      if (listeners.coursecrossing.size > 0)
        for (const crossing of courses.watch(courseViewer(current)))
          emit('coursecrossing', crossing);
    };

    /** The craft the viewer is in, as smoke and water leave it: from the tail, and from below. */
    const emitterCraft = (current: EarthStack): EarthEmitterCraft | undefined => {
      if (mode !== 'drive' && mode !== 'fly') return undefined;
      const id = mode === 'drive' ? current.vehicles?.mountedId : current.aircraft?.mountedId;
      const at = id !== undefined ? current.world.get(id, Transform) : undefined;
      if (id === undefined || at === undefined) return undefined;
      const spec = current.world.get(id, Aircraft)?.spec;
      const [, middle, forward] = spec?.centerOfMass ?? [0, 0.4, 0];
      const point = (y: number, z: number): [number, number, number] =>
        vehicleLocalPoint(at, [0, y, z]);
      return {
        id,
        tail: point(middle, forward - (spec !== undefined ? spec.length * 0.55 : 2)),
        belly: point(spec !== undefined ? 0 : 0.5, forward),
        velocity: current.world.get(id, AircraftState)?.velocity ?? [
          Math.sin(current.vehicles?.heading ?? 0) * (current.vehicles?.speed ?? 0),
          0,
          -Math.cos(current.vehicles?.heading ?? 0) * (current.vehicles?.speed ?? 0),
        ],
      };
    };
    const emitterCamera = {
      position: new THREE.Vector3(),
      right: new THREE.Vector3(),
      up: new THREE.Vector3(),
    };
    const updateEmitters = (current: EarthStack, dt: number): void => {
      if (emitters.idle) return;
      const root = current.stream.object;
      root.worldToLocal(emitterCamera.position.setFromMatrixPosition(renderer.camera.matrixWorld));
      emitterCamera.right.setFromMatrixColumn(renderer.camera.matrixWorld, 0);
      emitterCamera.up.setFromMatrixColumn(renderer.camera.matrixWorld, 1);
      const wind = weather?.atmosphere?.windVelocity;
      emitters.update(
        {
          root,
          toWorld,
          surfaceHeight: (x, z) => {
            const ground = groundHeight(x, z);
            const water = waterSurfaceAt(x, z);
            return water == null ? ground : Math.max(water, ground ?? water);
          },
          wind: wind !== undefined ? [wind[0] ?? 0, wind[1] ?? 0, wind[2] ?? 0] : [0, 0, 0],
          craft: emitterCraft(current),
          camera: emitterCamera,
          budget: earthEmitterBudget(level, lowMemory),
        },
        dt,
      );
    };

    /** The frame event's view of the viewer. */
    const frameState = (current: EarthStack, dt: number, now: number): EarthFrame => {
      const here = whereabouts(current);
      const geo = toLatLon(here.point[0], here.point[2]);
      const speed =
        mode === 'walk'
          ? Math.hypot(walker.velocity.x, walker.velocity.z)
          : mode === 'drive'
            ? Math.abs(current.vehicles?.speed ?? 0)
            : mode === 'fly'
              ? (current.aircraft?.status()?.airspeed ?? 0)
              : 0;
      return {
        dt,
        now,
        mode,
        viewer: {
          latitude: geo.latitude,
          longitude: geo.longitude,
          altitude: mode === 'fly' ? here.point[1] + here.height : here.point[1],
          heading: here.heading,
          speed,
        },
      };
    };

    // Airfields read the current stack's traffic network; a re-anchor moves the version on so
    // waiters re-check against the new stack.
    let stackGeneration = 0;
    const airfields = new EarthAirfields({
      runways: () => stack?.ambient?.handle.network.runways() ?? [],
      aerodromes: () => stack?.ambient?.handle.network.aerodromes() ?? [],
      version: () => stackGeneration * 1_000_000 + (stack?.ambient?.handle.network.version ?? 0),
      toGeo: toLatLon,
      toWorld,
      toElevation: (x, z, y) => groundHeight(x, z) ?? y,
    });
    disposers.push(() => airfields.dispose());
    // The aircraft at an airport's stands that are not spawned: shapes, on the stream's root.
    const parkedAircraft = new EarthParkedAircraftLayer((object) => renderer.prepareObject(object));
    disposers.push(() => parkedAircraft.dispose());
    const turnrounds = airportOptions.turnrounds
      ? new EarthAirportTurnrounds(dioramaDirector)
      : undefined;
    const airportPopulation =
      options.airportTraffic !== false && content?.airports && content.types
        ? new EarthAirportPopulation(
            content.airports,
            content.types,
            {
              // A playback's clip holds the aircraft that were spawned; it shows the others.
              ...(player === undefined
                ? {
                    spawn: (stand) => {
                      if (!stack || stack.surface.stats().aprons === 0) return false;
                      ownedApi.spawn({
                        id: stand.id,
                        type: stand.type,
                        latitude: stand.latitude,
                        longitude: stand.longitude,
                        heading: stand.heading,
                        ...(stand.livery !== undefined ? { livery: stand.livery } : {}),
                      });
                      return true;
                    },
                  }
                : {}),
              remove: (id) => ownedApi.remove(id),
              pose: (id) => ownedApi.pose(id),
              blocked: (stand) => {
                // A map override has taken the ground: its buildings and props stand there now.
                const reach = stand.radius / 111_195;
                const across = reach / Math.max(0.05, Math.cos((stand.latitude * Math.PI) / 180));
                if (
                  overrideSet.query([
                    stand.longitude - across,
                    stand.latitude - reach,
                    stand.longitude + across,
                    stand.latitude + reach,
                  ]).length > 0
                )
                  return true;
                // The airport's own data puts this stand there, up against its terminal.
                if (stand.mapped === true) return false;
                // A building drawn there that the plan never saw (the layouts keep clear only what
                // OpenStreetMap maps on the aprons; a package's building detail can add others).
                const [x, z] = toWorld(stand.latitude, stand.longitude);
                const hits = stack?.worldgen?.buildingsNear(x, z, stand.radius) ?? [];
                if (hits.length === 0) return false;
                const outlines = hits.flatMap((hit) =>
                  hit.outlines.map((ring) =>
                    ring.map(([px, pz]): [number, number] => {
                      const { longitude, latitude } = toLatLon(px, pz);
                      return [longitude, latitude];
                    }),
                  ),
                );
                return !airportStandClear(stand, outlines);
              },
              // Admitted once the ground and buildings around the stand are drawn, so `blocked`
              // judges it by them: else a plane could park before the building it stands in.
              ready: (stand) => {
                if (!stack) return false;
                const [x, z] = toWorld(stand.latitude, stand.longitude);
                return stack.stream.isAreaReady(x, z, stand.radius);
              },
              show: (parked) => {
                parkedAircraft.set(parked);
                turnrounds?.set(parked);
              },
            },
            (error) => emit('message', { text: `Airport aircraft: ${String(error)}` }),
          )
        : undefined;
    disposers.push(() => airportPopulation?.dispose());
    /** What stands at the airports near the camera, and the scenes at their stands, a few times a second. */
    const updateAirportPopulation = (current: EarthStack, now: number, force = false): void => {
      airportPopulation?.update(now, toLatLon(pose.position[0], pose.position[2]), force);
      const { aircraft } = current;
      /** Whether a clip's aircraft is off its stand, which it leaves empty wherever it went. */
      const left = (id: string, x: number, z: number): boolean => {
        const at = player === undefined ? undefined : aircraft?.pose(id)?.position;
        return at !== undefined && Math.hypot(at[0] - x, at[2] - z) > 8;
      };
      parkedAircraft.update({
        root: current.stream.object,
        toWorld,
        groundHeight,
        viewer: { x: pose.position[0], z: pose.position[2] },
        drawn: (id, x, z) => aircraft?.modelShown(id) === true || left(id, x, z),
      });
    };

    // Adaptive quality: decided at the beginning, then kept. The view first calibrates with the
    // controller's quick recovery and cooldown (EARTH_CALIBRATION_QUALITY), so a slow device
    // settles on a level it can hold within seconds. Once a level has held for
    // EARTH_QUALITY_CALIBRATION_MS that is the level for the session: nothing a frame costs moves
    // it again, up or down (`setQuality('auto')` starts over). Calibration moves what the view is
    // drawn at. The world follows it up (a tablet that starts low and proves faster), and is never
    // built below the level the device started at: a busy first minute on a capable machine costs
    // resolution, not the city. Only the memory budget lowers the world (createEarthMemoryGuard),
    // at any time, and for good.
    const maxQualityLevel = qualityCeiling;
    if (automatic) {
      level = Math.min(level, maxQualityLevel);
      worldLevel = level;
    }
    const calibrationController = (): AdaptiveQualityController =>
      new AdaptiveQualityController({
        initialLevel: level,
        maxLevel: maxQualityLevel,
        ...EARTH_CALIBRATION_QUALITY,
        // From the level a desktop starts at, the one step up is predicted (earthUpgradeCost).
        ...(level >= 3 ? { increaseDelayMs: EARTH_UPGRADE_DELAY_MS } : {}),
      });
    let controller = calibrationController();
    let calibrated = false;
    /** The level Auto started at: slow frames do not take the world below it. */
    let firstLevel = level;
    /** The highest level the world may be built at: the host's ceiling, less what memory took. */
    let worldCeiling = maxQualityLevel;
    const memoryGuard = createEarthMemoryGuard();
    const worldFor = (drawn: number): number => Math.min(worldCeiling, Math.max(drawn, firstLevel));
    let levelSince = performance.now();
    let qualityReason: AdaptiveQualityReason | undefined;
    // A level change swaps resolution, terrain detail, building quality, surfaces, ambient life
    // and shadows. Applied together mid-flight, their one-off costs (a canvas reallocation, a
    // terrain visibility pass, surface rebuilds, a shadow map) stacked into one long frame; the
    // frame loop applies them a frame apart (`staged`). Surfaces rebuild only when their budgets
    // change: every surface tile is regenerated.
    const tierSteps: Array<() => void> = [];
    const appliedSurface = new WeakMap<object, string>();
    const applyTier = (staged = false): void => {
      tier = earthPerformanceTier(level);
      worldTier = earthPerformanceTier(worldLevel);
      const current = stack;
      const live = (): boolean => current !== undefined && current === stack;
      const steps: Array<() => void> = [
        () => {
          lodPolicy.maxPixelError = objectPixelError();
          resize();
        },
        () => {
          if (!live() || current === undefined) return;
          const budget = terrainBudget();
          current.stream.setBudget(budget);
          current.viewDistance = budget.viewDistance;
          orbit.setRangeLimits({ maxRange: earthOrbitMaxRange(budget.viewDistance) });
        },
        () => {
          if (!live()) return;
          current?.worldgen?.setQuality(quality());
          current?.worldgen?.setCacheBudget(worldgenCacheBytes());
        },
        () => {
          if (!live() || current === undefined) return;
          const budgets = surfaceBudgets(quality(), automatic ? worldTier.surfaceScale : 1);
          const key = JSON.stringify(budgets);
          if (appliedSurface.get(current.surface) === key) return;
          appliedSurface.set(current.surface, key);
          void current.surface
            .setOptions({
              style: 'modern',
              ...(ambientSettings?.drivingSide ? { drivingSide: ambientSettings.drivingSide } : {}),
              fonts: content?.fonts,
              routeShields: content?.roadSigns?.shields,
              details: {
                preferMappedProps: current.worldgen !== undefined,
                parkedVehicles: content?.parkedVehicles ?? [],
                railCars: content?.railCars ?? [],
                ...budgets,
              },
            })
            .catch((error: unknown) => report(error, 'surface detail'));
        },
        () => {
          if (!live()) return;
          current?.ambient?.setBudget(ambientBudget());
          current?.wildlife?.setBudget(ambientBudget());
          current?.harbors?.setBudget(ambientBudget());
          current?.vehicles?.setModelReach(parkedModelReach());
          // Rails in 3D as far as the level draws them (the shared material: every stack's).
          setTerrainPavementRailFootprint(pavementMaterial, tier.railFootprint);
        },
        () => {
          if (live()) renderer.setShadowQuality(shadowQuality());
        },
        () => {
          if (live()) {
            const next = earthPerformanceTier(level);
            renderer.setCloudQuality(next.clouds);
            effects.setLevel(level);
          }
        },
        () => {
          if (live()) applyCameraLens();
        },
        () => {
          // Lamps as points of light, as far as the tier's night budget reaches, and the
          // lamps and lit signs whose light lands.
          if (live()) {
            current?.surface.setNightGlow(
              nightGlowMaterial,
              earthNightBudget(tier.nightLights).glowReach,
            );
            current?.nightLighting.setBudget(earthNightBudget(tier.nightLights));
          }
        },
      ];
      tierSteps.length = 0;
      if (staged) tierSteps.push(...steps);
      else for (const step of steps) step();
    };
    // An export (a playback drawn frame by frame, `createClipVideoSource`) draws at a fixed size
    // in CSS pixels, at the quality's own ratio, whatever the canvas's layout, with the view's own
    // frame loop stopped.
    let exporting = false;
    let fixedSize: readonly [number, number] | undefined;
    const resize = (): void => {
      const [w, h] = fixedSize ?? viewport();
      const device = fixedSize !== undefined ? 1 : window.devicePixelRatio || 1;
      const ratio = automatic
        ? Math.min(maxPixelRatio, earthPixelRatio(level, w, h, device))
        : Math.min(maxPixelRatio, earthFixedPixelRatio(fixedQuality, w, h, device));
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h);
      lodPolicy.viewportHeight = canvas.height;
    };
    // The parts of the canvas the host covers (setViewInsets), eased, as the renderer's lens
    // shift. Exports draw at their own size, centred.
    const viewInsets = new ViewInsetsTransition();
    const applyViewInsets = (now: number): void => {
      if (fixedSize !== undefined) {
        renderer.setLensShift(0, 0);
        return;
      }
      const [w, h] = renderer.getViewportSize();
      const [x, y] = viewInsetShift(viewInsets.at(now), w, h);
      renderer.setLensShift(x, y);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    disposers.push(() => observer.disconnect());
    applyTier();

    // Re-anchoring rebuilds the terrain stack in a frame at the new latitude.
    let anchoring: Promise<void> | undefined;
    let queuedAnchor: Readonly<{ latitude: number; longitude: number }> | undefined;
    const reanchor = (target: Readonly<{ latitude: number; longitude: number }>): void => {
      if (anchoring !== undefined || stack === undefined) {
        queuedAnchor = target;
        return;
      }
      const previous = stack;
      anchoring = (async () => {
        try {
          const selected =
            options.terrainSource !== undefined
              ? await options.terrainSource(target, sourceAbort.signal)
              : source;
          if (disposed || sourceAbort.signal.aborted) return;
          sourceCheckedLatitude = target.latitude;
          sourceCheckedLongitude = target.longitude;
          const sameSource =
            selected.key !== undefined && source.key !== undefined
              ? selected.key === source.key
              : selected.terrain === source.terrain &&
                selected.baseUrl === source.baseUrl &&
                selected.archives === source.archives;
          if (sameSource && Math.abs(target.latitude - frameLatitude) <= REANCHOR_DEGREES) return;
          // A newer jump may have moved the orbit during the host request. Rebase its latest
          // position, then process the queued destination after this stack is ready.
          const center = orbit.state;
          const ground = toLatLon(center.target[0], center.target[2]);
          unplaceOwned(previous);
          actorDirector.detach();
          // A new frame: a clip never spans two.
          recorder?.detach();
          previous.dispose();
          stack = undefined;
          // Everything the old frame held is garbage now, and a new frame's worth is about to be
          // allocated beside it: where a host can have the browser give memory back, now is when.
          if (options.relieveMemory !== undefined) {
            try {
              await options.relieveMemory();
            } catch {
              // The host could not; build on as before.
            }
            if (disposed || sourceAbort.signal.aborted) return;
          }
          source = selected;
          pkg = streamedPackage(selected.terrain);
          frameLatitude = target.latitude;
          metersPerUnit = terrainPackageMetersPerUnit(pkg, { latitude: frameLatitude });
          const [x, z] = toWorld(ground.latitude, ground.longitude);
          orbit.set({ target: [x, center.target[1], z] });
          placeMarkers();
          pose = orbit.update(0, input.read(0), environment);
          const next = await createStack(frameLatitude, pose, selected);
          if (disposed) next.dispose();
          else {
            stack = next;
            stack.prefetcher?.setPaused(paused);
            recorder?.attach(next.world, { latitude: frameLatitude, metersPerUnit });
            stackGeneration++;
            actorDirector.attach(actorStack(next));
            emit('terrainchange', {
              ...(source.key !== undefined ? { key: source.key } : {}),
              credits: earthCredits([
                ...pkg.attribution,
                ...(content?.airports?.attribution ?? []),
                ...regionalEarthAttribution(content?.worldgen?.environment),
              ]),
            });
          }
        } catch (error) {
          report(error, 're-anchor');
        } finally {
          anchoring = undefined;
          if (queuedAnchor !== undefined && stack !== undefined && !disposed) {
            const next = queuedAnchor;
            queuedAnchor = undefined;
            reanchor(next);
          }
        }
      })();
    };

    let pendingAnchor: { latitude: number; longitude: number } | undefined;
    const camera = (): EarthCameraState => {
      // Through whereabouts, which knows the canopy: after an ejection the view is in walk mode
      // but the walker is not placed until touchdown, so its feet are stale (the world origin,
      // 0° 0°, when the viewer never walked in this view).
      const target =
        mode === 'orbit' || stack === undefined || pending !== undefined
          ? orbit.state.target
          : whereabouts(stack).point;
      const ground = toLatLon(target[0], target[2]);
      const orbitState = orbit.state;
      const dx = pose.position[0] - target[0];
      const dy = pose.position[1] - target[1];
      const dz = pose.position[2] - target[2];
      return {
        mode,
        latitude: ground.latitude,
        longitude: ground.longitude,
        altitude: pose.position[1],
        range: Math.hypot(dx, dy, dz),
        heading:
          mode === 'orbit' ? orbitState.heading : Math.atan2(pose.direction[0], -pose.direction[2]),
        pitch: mode === 'orbit' ? orbitState.pitch : -Math.asin(pose.direction[1]),
      };
    };

    // The frame loop.
    let paused = false;
    let manuallyPaused = false;
    let inactive = false;
    let frames = 0;
    // `last` (the frame clock) is declared above `ownedApi`; restart it now the loop is set up.
    last = performance.now();
    let streamTime = -Infinity;
    const tilePreloader = createEarthTilePreloader();
    let preloadStack: EarthStack | undefined;
    let streamed = { position: pose.position, direction: pose.direction };
    let lastEmit = 0;
    let lastEmitted = '';
    let bakingFor: EarthWorldgen | undefined;
    let frameHandle = 0;
    // A level change is held while the camera moves, since applying one rebuilds detail across
    // the view.
    // Frame work, where the browser can time the GPU: with both GPU and CPU work known, slow
    // frames while tiles stream in lower quality only when rendering itself is the cost. Without
    // GPU timing, CPU work alone would hide a GPU-bound device's overload, so neither is sent.
    // Only adaptive quality reads it: `setQuality` makes one, or lets it go, as it switches.
    let gpuTimer = automatic ? renderer.createGpuTimer?.() : undefined;
    disposers.push(() => gpuTimer?.dispose());
    let workMs = 0;
    const admissionGovernor = createEarthAdmissionGovernor(renderer.backend, lowMemory);
    /** Whose admission limits are in force: a covered view's, an arrival's, or the governor's. */
    let admissionPace: 'covered' | 'arriving' | 'live' = 'live';
    let coveredDrawAt = Number.NEGATIVE_INFINITY;
    let restAt = Number.NEGATIVE_INFINITY;
    let heldLevel: number | undefined;
    let heldReason: AdaptiveQualityReason | undefined;
    // The view's arrival (SETTLE_MAX_MS): which stack is settling, since when, and whether its
    // stream has started loading yet (an idle stream before its first request is not settled).
    let settleStack: EarthStack | undefined;
    let settleSince: number | undefined;
    let settleStarted = false;
    let settledAt = Number.NEGATIVE_INFINITY;
    // The world built again a level up (REBUILD_MAX_MS): settling as far as the level goes, but no
    // arrival, whose larger admission budget would slow a view in use.
    let rebuildSince: number | undefined;
    let rebuildStarted = false;
    let heldSince = 0;
    let movedAt = Number.NEGATIVE_INFINITY;
    let lastPose = pose;

    // `EarthView.setQuality`: the swap an adaptive level change makes (applyTier), on the live
    // view. A fixed quality holds its level; back to 'auto', the view starts again where a mount
    // would (the device's first level) and calibrates from there.
    const setQuality = (next: 'auto' | EarthFixedQuality): void => {
      if (disposed || next === requestedQuality) return;
      requestedQuality = next;
      automatic = next === 'auto';
      if (next !== 'auto') fixedQuality = next;
      heldLevel = undefined;
      heldReason = undefined;
      qualityReason = undefined;
      levelSince = performance.now();
      if (automatic) {
        level = Math.min(
          renderer.softwareRasterizer
            ? earthInitialQualityLevel({ softwareRasterizer: true })
            : profile.initialLevel,
          maxQualityLevel,
        );
        controller = calibrationController();
        calibrated = false;
        rebuildSince = undefined;
        firstLevel = level;
        worldCeiling = maxQualityLevel;
        worldLevel = level;
        memoryGuard.reset();
        gpuTimer ??= renderer.createGpuTimer?.();
      } else {
        level = earthQualityLevel(fixedQuality);
        worldLevel = level;
        gpuTimer?.dispose();
        gpuTimer = undefined;
        workMs = 0;
      }
      // A step a frame while it renders, as adaptive changes go; paused, there is no frame to spare.
      applyTier(!paused);
    };

    const orbitFrame = (dt: number, frameInput: NavigationInput): NavigationPose => {
      const wasFlying = orbit.flying;
      const next = orbit.update(dt, frameInput, environment);
      if (wasFlying && !orbit.flying && pendingAnchor !== undefined) {
        reanchor(pendingAnchor);
        pendingAnchor = undefined;
      } else if (!orbit.flying && anchoring === undefined) {
        const ground = toLatLon(next.lookAt[0], next.lookAt[2]);
        if (
          Math.abs(ground.latitude - frameLatitude) > REANCHOR_DEGREES * 1.5 ||
          (options.terrainSource !== undefined &&
            (Math.abs(ground.latitude - sourceCheckedLatitude) > SOURCE_CHECK_DEGREES ||
              Math.abs(ground.longitude - sourceCheckedLongitude) > SOURCE_CHECK_DEGREES))
        )
          reanchor(ground);
      }
      return next;
    };

    /**
     * The observer camera (observer.ts): where the host's poses put it this frame, turned by the
     * viewer's drag. A pose outside the metric frame re-anchors there first (the orbit camera holds
     * over it meanwhile); undefined (the orbit camera this frame) before the first pose and while
     * re-anchoring.
     */
    const observeFrame = (
      dt: number,
      now: number,
      frameInput: NavigationInput,
    ): EarthCameraPose | undefined => {
      observerRig.drag(frameInput.look[0], frameInput.look[1]);
      const at = observerRig.predicted(now);
      if (at === undefined) return undefined;
      if (farFromFrame(at)) {
        orbit.set(
          orbitTarget({
            latitude: at.latitude,
            longitude: at.longitude,
            range: 600,
            heading: at.heading,
            pitch: 0.5,
          }),
        );
        observerRig.invalidate();
        reanchor(at);
        return undefined;
      }
      const shot = observerRig.frame(dt, now, { toWorld, groundHeight });
      if (shot === undefined) return undefined;
      if (shot.cut) emit('observercut', { latitude: at.latitude, longitude: at.longitude });
      return {
        position: shot.position,
        lookAt: shot.lookAt,
        direction: shot.direction,
        ...(shot.rotation !== undefined ? { rotation: shot.rotation } : {}),
      };
    };

    const walkFrame = (
      dt: number,
      frameInput: NavigationInput,
      current: EarthStack,
    ): NavigationPose => {
      const turned = applyCameraLookDelta(
        look.yaw,
        look.pitch,
        frameInput.look[0],
        frameInput.look[1],
      );
      look.yaw = turned.yaw;
      look.pitch = turned.pitch;
      // A portal trip holds the walker (and keeps the ground placement below from running) until
      // the destination's floor is there; then the walker stands on it and walks on.
      const trip = portals.update(dt, walker);
      if (trip?.kind === 'ride') {
        // An elevator's cab ridden in view (portals.ts): the view key skips it. Outside, the
        // portal's camera watches the cab climb; inside, the walker looks where they like, turned
        // to the cab's front as the shot starts.
        if (frameInput.view > 0) portals.skip();
        if (trip.shot === 'inside') {
          if (trip.cut) {
            look.yaw = trip.yaw;
            look.pitch = -0.08;
          }
          const direction = cameraForward(look.yaw, look.pitch);
          return {
            position: trip.position,
            lookAt: [
              trip.position[0] + direction[0],
              trip.position[1] + direction[1],
              trip.position[2] + direction[2],
            ],
            direction,
          };
        }
        const dx = trip.lookAt[0] - trip.position[0];
        const dy = trip.lookAt[1] - trip.position[1];
        const dz = trip.lookAt[2] - trip.position[2];
        const span = Math.hypot(dx, dy, dz) || 1;
        return {
          position: trip.position,
          lookAt: trip.lookAt,
          direction: [dx / span, dy / span, dz / span],
        };
      }
      if (trip?.kind === 'hold') {
        const direction = cameraForward(look.yaw, look.pitch);
        return {
          position: trip.eye,
          lookAt: [
            trip.eye[0] + direction[0],
            trip.eye[1] + direction[1],
            trip.eye[2] + direction[2],
          ],
          direction,
        };
      }
      if (trip?.kind === 'arrived') {
        if (trip.yaw !== undefined) look.yaw = trip.yaw;
        collision.invalidate();
        follow.reset();
      }
      current.walkWater?.sync();
      walkerWater.x = Number.NaN;
      // A figure afloat hangs with the water at its collarbones, however tall it is.
      const figure = actorDirector.avatarFigure;
      if (figure !== swimFigure) {
        swimFigure = figure;
        walker.swimDepth = figureSwimDepth(figure, SWIM_DEPTH);
      }
      if (walker.ready) collision.update(current.stream.object, walker.feet.x, walker.feet.z);
      else landWalker(current);
      if (ride && current.worldgen?.requestStorey(ride.identity, ride.level)) {
        walker.feet.y = (ride.floors[ride.level] as number) + 0.02;
        walker.velocity.set(0, 0, 0);
        collision.invalidate();
        ride = undefined;
      }
      // The autopilot walks until the viewer takes a step of their own.
      let stride = {
        forward: frameInput.move.forward,
        right: frameInput.move.right,
        jump: frameInput.jump,
      };
      if (autopilot) {
        if (Math.abs(stride.forward) > 0.3 || Math.abs(stride.right) > 0.3) {
          endAutopilot('Autopilot off · you are walking');
        } else if (walker.ready) {
          stride = walkAutopilot.step(
            current.ambient?.handle.network,
            walker.feet,
            look,
            dt,
            frameInput.look[0] !== 0 || frameInput.look[1] !== 0,
          );
        }
      }
      walker.update(
        dt,
        {
          forward: stride.forward,
          right: stride.right,
          yaw: look.yaw,
          sprint: frameInput.sprint,
          jump: stride.jump,
        },
        collision,
        // Inside a bore, the hill above it is not the walker's support. Using the DEM here
        // makes streamed-ground recovery lift the walker through the tunnel ceiling.
        (x, z) =>
          sampleTerrainTunnel(current.stream.object, x, walker.feet.y, z)?.floor ??
          groundHeight(x, z),
      );
      const eyeY = walker.ready
        ? walker.feet.y + WALK_EYE_HEIGHT
        : (groundHeight(walker.feet.x, walker.feet.z) ?? 0) + WALK_EYE_HEIGHT;
      // V switches first and third person (with an avatar to look at).
      if (frameInput.view > 0 && actorDirector.hasAvatar) {
        walkView = walkView === 'first' ? 'third' : 'first';
        follow.reset();
      }
      // Afloat, a first-person eye settles low over the water and rides its swell (the walker's
      // own eye, for reach and doors, stays where it was: see walkerEye).
      const surface = walker.waterSurface;
      swimEye =
        walker.swimming && surface !== undefined
          ? Math.min(1, swimEye + Math.max(0, dt) / SWIM_EYE_EASE)
          : Math.max(0, swimEye - Math.max(0, dt) / SWIM_EYE_EASE);
      if (walkView === 'third') return thirdPersonPose(dt, frameInput, current, eyeY);
      const sink = swimEye * swimEye * (3 - 2 * swimEye);
      const eye =
        sink > 0 && surface !== undefined
          ? eyeY + (surface + SWIMMER_EYE + walkerSwell(current) - eyeY) * sink
          : eyeY;
      const position: [number, number, number] = [walker.feet.x, eye, walker.feet.z];
      current.worldgen?.updateInteriors(position);
      const direction = cameraForward(look.yaw, look.pitch);
      return {
        position,
        lookAt: [
          position[0] + direction[0],
          position[1] + direction[1],
          position[2] + direction[2],
        ],
        direction,
      };
    };

    /**
     * The third-person walk camera: behind the feet along the look heading, pulled in front of
     * anything solid between it and the walker. Look input turns the walker's heading (and so the
     * camera); vertical look tilts the chase camera, easing back when it stops.
     */
    const thirdPersonPose = (
      dt: number,
      frameInput: NavigationInput,
      current: EarthStack,
      eyeY: number,
    ): NavigationPose => {
      const feet: [number, number, number] = [walker.feet.x, eyeY - WALK_EYE_HEIGHT, walker.feet.z];
      const view = follow.update(
        dt,
        { position: feet, heading: compass(look.yaw + Math.PI / 2) },
        { ...frameInput, look: [0, frameInput.look[1]] },
        walkEnvironment,
      );
      let position = view.position;
      const from = new THREE.Vector3(
        view.lookAt[0] - collision.origin.x,
        view.lookAt[1],
        view.lookAt[2] - collision.origin.z,
      );
      const to = new THREE.Vector3(
        view.position[0] - collision.origin.x,
        view.position[1],
        view.position[2] - collision.origin.z,
      );
      const length = from.distanceTo(to);
      if (length > 1e-3) {
        const ray = to.sub(from).normalize();
        const hit = collision.octree.rayIntersect(new THREE.Ray(from, ray));
        if (hit && hit.distance < length) {
          const reach = Math.max(0.3, hit.distance - 0.25);
          position = [
            view.lookAt[0] + ray.x * reach,
            view.lookAt[1] + ray.y * reach,
            view.lookAt[2] + ray.z * reach,
          ];
        }
      }
      current.worldgen?.updateInteriors(position);
      const dx = view.lookAt[0] - position[0];
      const dy = view.lookAt[1] - position[1];
      const dz = view.lookAt[2] - position[2];
      const span = Math.hypot(dx, dy, dz) || 1;
      walkViewClose = span < (walkViewClose ? WALK_BODY_SHOWN : WALK_BODY_HIDDEN);
      return { position, lookAt: view.lookAt, direction: [dx / span, dy / span, dz / span] };
    };

    /** How many of a vehicle's or aircraft's parts have broken off. */
    const brokenParts = (damage: Readonly<Record<string, { detached?: boolean }>> | undefined) => {
      let broken = 0;
      for (const part of Object.values(damage ?? {})) if (part.detached === true) broken++;
      return broken;
    };
    /** The vehicle the crash camera watches: the car being driven or the aircraft being flown. */
    const crashSubject = (current: EarthStack): CrashCamSubject | undefined => {
      const facade =
        mode === 'drive' ? current.vehicles : mode === 'fly' ? current.aircraft : undefined;
      const id = facade?.mountedId;
      const t = id !== undefined ? current.world.get(id, Transform) : undefined;
      if (facade === undefined || id === undefined || t === undefined) return undefined;
      // The middle of its model, wherever it lies; before the model loads, a car's waist height.
      const shadow = facade.shadowSubject;
      const center = vehicleLocalPoint(
        t,
        shadow !== undefined ? [shadow.center[0], shadow.center[1], shadow.center[2]] : [0, 0.8, 0],
      );
      if (mode === 'drive') {
        const state = current.world.get(id, VehicleState);
        return {
          id,
          kind: 'vehicle',
          center,
          heading: current.vehicles?.heading ?? 0,
          radius: shadow?.radius ?? 2.6,
          broken: brokenParts(state?.damage),
        };
      }
      const state = current.world.get(id, AircraftState);
      return {
        id,
        kind: 'aircraft',
        center,
        heading: current.aircraft?.status()?.heading ?? 0,
        radius: shadow?.radius ?? 10,
        broken: brokenParts(state?.damage) + (state?.crashed === true ? 1 : 0),
      };
    };
    const crashWorld: CrashCamWorld = {
      groundHeight: (x, z) => groundHeight(x, z),
      blocked: (from, to) => {
        const current = stack;
        if (current === undefined) return undefined;
        crashCollision.update(current.stream.object, from[0], from[2], from[1]);
        const origin = crashCollision.origin;
        const a = new THREE.Vector3(from[0] - origin.x, from[1], from[2] - origin.z);
        const b = new THREE.Vector3(to[0] - origin.x, to[1], to[2] - origin.z);
        const length = a.distanceTo(b);
        if (length < 1e-3) return undefined;
        const hit = crashCollision.octree.rayIntersect(new THREE.Ray(a, b.sub(a).normalize()));
        return hit && hit.distance < length ? hit.distance : undefined;
      },
    };
    /** Give the vehicle its own view back after a crash shot, if the viewer is still aboard. */
    const resumeAfterCrash = (current: EarthStack | undefined): void => {
      const resume = crashCamResume;
      crashCamResume = undefined;
      if (resume === undefined || current === undefined) return;
      if (resume.kind === 'vehicle' && mode === 'drive' && current.vehicles)
        current.vehicles.view = resume.view;
      if (resume.kind === 'aircraft' && mode === 'fly' && current.aircraft)
        current.aircraft.view = resume.view;
    };
    /** The view key during a crash shot cuts back to the vehicle's own view instead of toggling it. */
    const crashCamInput = (frameInput: NavigationInput, current: EarthStack): NavigationInput => {
      if (!crashCam.active || frameInput.view <= 0) return frameInput;
      crashCam.cancel();
      resumeAfterCrash(current);
      emit('crashcam', { active: false });
      return { ...frameInput, view: 0 };
    };
    /** This frame's crash camera over the frame's own camera, while a shot runs. */
    const crashCamFrame = (
      dt: number,
      own: EarthCameraPose,
      current: EarthStack | undefined,
    ): EarthCameraPose => {
      const subject =
        current !== undefined &&
        anchoring === undefined &&
        pending === undefined &&
        (mode === 'drive' || mode === 'fly')
          ? crashSubject(current)
          : undefined;
      const frame = crashCam.update(dt, subject, crashWorld);
      if (frame.broke > 0 && subject !== undefined)
        emit('crash', {
          id: subject.id,
          kind: subject.kind,
          parts: frame.broke,
          broken: subject.broken,
        });
      if (frame.ended) {
        resumeAfterCrash(current);
        emit('crashcam', { active: false });
      }
      if (frame.started && subject !== undefined && current !== undefined) {
        // Seen from outside: the vehicle as the chase view draws it, whole.
        const facade = subject.kind === 'vehicle' ? current.vehicles : current.aircraft;
        if (facade !== undefined) {
          crashCamResume = { kind: subject.kind, view: facade.view };
          facade.view = 'chase';
        }
        emit('crashcam', { active: true });
      }
      if (frame.pose === undefined) return own;
      const { position, lookAt } = frame.pose;
      const dx = lookAt[0] - position[0];
      const dy = lookAt[1] - position[1];
      const dz = lookAt[2] - position[2];
      const span = Math.hypot(dx, dy, dz) || 1;
      return { position, lookAt, direction: [dx / span, dy / span, dz / span] };
    };

    /**
     * Tell `strike` handlers of the people on foot the driven vehicle has just run into
     * (strikes.ts): ambient pedestrians and actors, measured against its footprint.
     */
    const watchStrikes = (current: EarthStack): void => {
      const vehicles = current.vehicles;
      const id =
        mode === 'drive' && anchoring === undefined && pending === undefined
          ? vehicles?.mountedId
          : undefined;
      const outline = id !== undefined ? vehicles?.outline(id) : undefined;
      const driven = id !== undefined ? vehicles?.pose(id) : undefined;
      if (id === undefined || driven === undefined || outline === undefined) {
        strikeWatch.reset();
        return;
      }
      const vehicle = { ...outline, id, y: driven.position[1], speed: driven.speed };
      const radius = strikeSearchRadius(vehicle);
      const people = [
        ...actorDirector
          .pedestriansNear(vehicle.x, vehicle.z, radius)
          .map((p) => ({ ...p, kind: 'pedestrian' as const })),
        ...actorDirector
          .onFoot()
          .filter((a) => Math.hypot(a.x - vehicle.x, a.z - vehicle.z) <= radius)
          .map((a) => ({ ...a, kind: 'actor' as const })),
      ];
      for (const strike of strikeWatch.update(vehicle, people)) emit('strike', strike);
    };

    const driveFrame = (
      dt: number,
      frameInput: NavigationInput,
      current: EarthStack,
    ): NavigationPose => {
      const vehicles = current.vehicles as EarthVehicles;
      if ((frameInput.recover ?? 0) > 0 && !recoverMounted(current))
        emit('message', {
          text:
            current.trains?.trainOf(vehicles.mountedId) === undefined
              ? 'Stop the damaged vehicle before repairing (Backspace)'
              : 'No derailed cars at rest here to put back on the track',
        });
      // Any other vehicle has nothing to uncouple, and the key does nothing in it.
      if (
        (frameInput.uncouple ?? 0) > 0 &&
        current.trains?.trainOf(vehicles.mountedId) !== undefined &&
        !current.trains.uncouple()
      )
        emit('message', { text: current.trains.message });
      const switched = vehicles.switchHandling(frameInput.handling ?? 0);
      if (switched !== undefined) {
        handling = switched;
        emit('message', { text: vehicleHandlingLabel(switched) });
      }
      filmExterior(vehicles);
      stepVehicleView(vehicles, frameInput.view > 0);
      const zoom = zoomView(vehicles, frameInput.zoom);
      vehicles.lookYaw = Math.max(
        -1.45,
        Math.min(1.45, vehicles.lookYaw + frameInput.look[0] * 0.003),
      );
      vehicles.lookPitch = Math.max(
        -0.8,
        Math.min(0.8, vehicles.lookPitch - frameInput.look[1] * 0.003),
      );
      // The autopilot drives until the viewer steers or works a pedal themselves.
      let drive = {
        forward: frameInput.move.forward,
        right: frameInput.move.right,
        brake: frameInput.jump,
      };
      let piloted = false;
      if (autopilot) {
        if (Math.abs(drive.forward) > 0.3 || Math.abs(drive.right) > 0.3 || drive.brake) {
          endAutopilot('Autopilot off · you are driving');
        } else {
          const at = vehicles.position;
          const heading = vehicles.heading;
          const mounted = vehicles.mountedId;
          if (at !== undefined && heading !== undefined && mounted !== undefined) {
            // The route is a place on the Earth: its driver is made again for each world frame.
            if (driveRoute !== undefined && driveRoute.stack !== current) {
              const { route = [], ...pace } = driveRoute.hold;
              const spec = current.world.get(mounted, Vehicle)?.spec;
              driveRoute.stack = current;
              driveAutopilot.route = new RouteDriver(
                route.map(([longitude, latitude]) =>
                  wgs84ToWorld(current.metersPerUnit, longitude, latitude),
                ),
                pace,
                spec === undefined ? {} : routeVehicle(spec),
              );
            }
            const auto = vehicles.isBoat(mounted)
              ? boatAutopilot.step(
                  vehicles.boatEnvironment.waterAt,
                  {
                    x: at[0],
                    z: at[2],
                    heading,
                    speed: vehicles.speed,
                    beam: current.world.get(mounted, Vehicle)?.spec.width ?? 3,
                  },
                  dt,
                )
              : driveAutopilot.step(
                  current.ambient?.handle.network,
                  {
                    x: at[0],
                    z: at[2],
                    heading,
                    speed: vehicles.speed,
                    // A cycle keeps to the kerb and steers gently (autopilot.ts).
                    ...driveAutopilotBody(current.world.get(mounted, Vehicle)?.spec),
                  },
                  dt,
                  trafficAhead(current, mounted, at, heading),
                );
            drive = { forward: auto.throttle, right: auto.steering, brake: auto.brake };
            piloted = true;
            if (driveAutopilot.route?.done) endAutopilot();
          }
        }
      }
      // Auto hold: a car at rest with no throttle stays put, even parked on a slope.
      // (Not a skier digging their poles in to get going.)
      const holding =
        drive.forward === 0 &&
        Math.abs(vehicles.speed) < 0.6 &&
        !vehicles.pushingOff(frameInput.dig);
      if (frameInput.actuators) vehicles.toggleActuators(frameInput.actuators);
      // The driven car casts from a sun map of its own where there is one (WebGL). Without it,
      // from the driver's seat the car leaves a map too coarse for its cabin: last frame's. The
      // viewer's body casts into it too where it is drawn (a cycle's rider, seen from outside).
      const drivenId = vehicles.mountedId;
      const rider = actorDirector.avatarBody;
      vehicles.shadowTexel = renderer.setShadowSubject(
        drivenId === undefined
          ? undefined
          : vehicles.subjectOf(drivenId, rider === undefined ? undefined : [rider]),
      )
        ? undefined
        : renderer.shadowTexelSize;
      // A mapped brake pedal brakes as hard as it is pressed; the brake key brakes fully.
      const pedal = frameInput.brakePedal ?? 0;
      // Engineers drive the trains the viewer rides before the vehicles step.
      current.trains?.update(dt);
      vehicles.update(
        dt,
        {
          throttle: drive.forward,
          steering: drive.right,
          brake: drive.brake || holding || pedal > 0.02,
          ...(pedal > 0.02 && !drive.brake && !holding ? { brakePedal: pedal } : {}),
          // Sprint (Shift) doubles as the handbrake while driving.
          handbrake: frameInput.sprint,
          // On skis or a snowboard: C digs in, Z skids (Q/E, the lean, swing round a pole).
          ...(frameInput.dig ? { dig: true } : {}),
          ...(frameInput.skid !== undefined ? { skid: frameInput.skid } : {}),
          // The autopilot drives a car that keeps its line.
          ...(piloted ? { controlMode: 'assisted' as const } : {}),
        },
        frameInput.lean,
      );
      current.stepWorld(dt);
      vehicles.render();
      // This frame's camera (see flyFrame): parked cockpits beside the road draw their small parts
      // by their distance from it.
      const view = flybyPose(current) ?? vehicles.cameraPose();
      current.aircraft?.render(view?.position ?? pose.position, renderer.shadowTexelSize, zoom);
      // The street ahead of the car is where the buildings' detail goes (the renderers' viewer
      // focus); a walker's follows them through `updateInteriors`.
      const driven =
        vehicles.mountedId !== undefined ? vehicles.pose(vehicles.mountedId) : undefined;
      if (driven !== undefined) current.worldgen?.focusViewer(driven.position);
      if (view === undefined) return pose;
      const direction = new THREE.Vector3()
        .fromArray(view.lookAt)
        .sub(new THREE.Vector3().fromArray(view.position))
        .normalize()
        .toArray() as [number, number, number];
      look.yaw = Math.atan2(direction[2], direction[0]);
      return { position: view.position, lookAt: view.lookAt, direction };
    };

    const flyFrame = (
      dt: number,
      frameInput: NavigationInput,
      current: EarthStack,
    ): EarthCameraPose => {
      const aircraft = current.aircraft as EarthAircraft;
      const pilot = frameInput.pilot;
      if (pilot?.power !== undefined) aircraft.setPower(pilot.power);
      filmExterior(aircraft);
      stepVehicleView(aircraft, frameInput.view > 0);
      const zoom = zoomView(aircraft, frameInput.zoom);
      const reach = aircraft.view === 'chase' ? Math.PI : 1.45;
      aircraft.lookYaw = Math.max(
        -reach,
        Math.min(reach, aircraft.lookYaw + frameInput.look[0] * 0.003),
      );
      aircraft.lookPitch = Math.max(
        -0.8,
        Math.min(0.8, aircraft.lookPitch - frameInput.look[1] * 0.003),
      );
      if ((pilot?.recover ?? 0) > 0 && !recoverMounted(current))
        emit('message', { text: 'Recover (Backspace) works after an impact' });
      aircraft.input(dt, {
        ...(frameInput.actuators ? { actuators: frameInput.actuators } : {}),
        pitch: -frameInput.move.forward,
        roll: frameInput.move.right,
        yaw: pilot?.yaw ?? 0,
        throttle: pilot?.throttle ?? 0,
        brake: frameInput.jump,
        ...(pilot !== undefined
          ? {
              engine: pilot.engine,
              gear: pilot.gear,
              flaps: pilot.flaps,
              vector: pilot.vector,
              cyclic: pilot.cyclic,
              hardware: pilot,
              ...(pilot.trim !== undefined ? { trim: pilot.trim } : {}),
              ...(pilot.trimRate !== undefined ? { trimRate: pilot.trimRate } : {}),
              ...(pilot.parkingBrakeCommand !== undefined
                ? { parkingBrake: pilot.parkingBrakeCommand }
                : {}),
            }
          : {}),
      });
      if (autopilot && aircraft.autopilot === undefined) {
        // A view rebuilt on a long flight has a new aircraft object: it takes up the same hold.
        // Otherwise the airplane let go itself: the pilot moved the stick, or it is down.
        if (flightHold !== undefined && flightHold.aircraft !== aircraft) {
          if (aircraft.mountedId !== undefined) {
            if (aircraft.engageAutopilot(flightHold.hold))
              flightHold = { hold: flightHold.hold, aircraft };
            else endAutopilot(`Autopilot off · ${aircraft.message}`);
          }
        } else {
          endAutopilot('Autopilot off · you have the controls');
        }
      }
      // Cars hold still; the shared world step runs the flight model.
      current.trains?.update(dt);
      current.vehicles?.update(dt, { throttle: 0, steering: 0, brake: true });
      current.stepWorld(dt);
      current.vehicles?.render();
      // Pose the camera from this frame's state before drawing: a cockpit's parts too small to see
      // from the camera leave the frame (AircraftVisual.updateView), and `pose` trails a fast
      // aircraft by the ticks run since (2 m each at 120 m/s), so single dial numerals and screws
      // flashed in and out as frames ran 0, 1 or 2 ticks. The seat is posed in the flyby view too,
      // so the pilot's body under load is settled when the cockpit view returns.
      const seat = aircraft.cameraPose();
      const view = flybyPose(current) ?? seat;
      // As the driven car: a sun map of its own where there is one (WebGL), or out of last
      // frame's main map if that is too coarse for it.
      const ownShadow = renderer.setShadowSubject(aircraft.shadowSubject);
      aircraft.render(
        view?.position ?? pose.position,
        ownShadow ? undefined : renderer.shadowTexelSize,
        zoom,
        view?.rotation,
      );
      if (view === undefined) return pose;
      const direction = new THREE.Vector3()
        .fromArray(view.lookAt)
        .sub(new THREE.Vector3().fromArray(view.position))
        .normalize()
        .toArray() as [number, number, number];
      // The pilot's head rides the seat: the horizon tilts in a bank instead of the cockpit
      // turning around a level camera.
      return { position: view.position, lookAt: view.lookAt, direction, rotation: view.rotation };
    };

    let audio: EarthAudio | undefined;
    let audioStack: EarthStack | undefined;
    let audioTerrainSample: EarthAudioTerrainSample | undefined;
    let audioTerrainAt = -Infinity;
    /** Whether the camera is in a city, town or village, for city-only street beds. */
    let audioSettlement: SoundscapeSettlement | undefined;
    let audioSettlementAt = -Infinity;
    /** The camera is inside a tunnel bore: its walls ring. */
    let audioInTunnel = false;
    let audioSilentAt = Number.NEGATIVE_INFINITY;
    /** How fast the walker was falling last frame out of the water (its splash going in), m/s. */
    let audioFall = 0;
    if (options.audio !== false && content !== undefined) {
      void createEarthAudio(content.packs, renderer, options.audio ?? {})
        .then((started) => {
          if (disposed) started?.dispose();
          else if (started !== undefined) {
            audio = started;
            audio.layer.setSuspended(paused);
            emit('audioready', {});
          }
        })
        .catch((error: unknown) => report(error, 'audio'));
      disposers.push(() => audio?.dispose());
    }

    // The square the sun's shadow covers: around the orbit target and sized to the view, or a
    // little ahead of the walker, car or aircraft, where most of the frame is. A playback's camera
    // is a free camera wherever the view's own orbit stands: its shadow follows that camera, as a
    // flown aircraft's does, in a driven car's square near the ground. (Centred on the orbit
    // target, an exported film kept its shadows round wherever the view had been left, and a
    // camera kilometers off drew only the far map's.)
    const viewShadowFocus = (
      current: NavigationPose,
      playback: boolean,
    ): {
      center: [number, number, number];
      radius: number;
      near?: { center: [number, number, number]; radius: number };
      far: { center: [number, number, number]; radius: number };
    } => {
      // Only WebGL draws the finer map in front of a camera near the ground.
      const nested = renderer.backend === 'webgl';
      if (playback) {
        const [x, y, z] = current.position;
        const ground = groundHeight(x, z) ?? y;
        return earthShadowFocus(
          y - ground < PLAYBACK_GROUND_CAMERA ? 'drive' : 'fly',
          current.position,
          current.direction,
          ground,
          Math.hypot(current.lookAt[0] - x, current.lookAt[1] - y, current.lookAt[2] - z),
          nested,
        );
      }
      // A staged shot frames its subject, as a flown aircraft's camera does.
      const staged = stagePlayer.subjectDistance;
      if (staged !== undefined) {
        const [x, y, z] = current.position;
        return earthShadowFocus(
          'fly',
          current.position,
          current.direction,
          groundHeight(x, z) ?? y,
          staged,
          nested,
        );
      }
      if (mode === 'orbit' || pending !== undefined) {
        const state = orbit.state;
        const framed = state.range * 1.2;
        const radius = Math.min(2_500, Math.max(150, framed));
        return {
          center: [state.target[0], state.target[1], state.target[2]],
          radius,
          ...(nested && framed * 3 <= radius
            ? {
                near: {
                  center: [state.target[0], state.target[1], state.target[2]],
                  radius: framed,
                },
              }
            : {}),
          far: {
            center: [state.target[0], state.target[1], state.target[2]],
            radius: Math.min(6_000, Math.max(2_000, radius * 4)),
          },
        };
      }
      const [x, y, z] = current.position;
      const ground = groundHeight(x, z) ?? y;
      const walking = mode === 'walk' && !underCanopy();
      return earthShadowFocus(
        walking ? 'walk' : mode === 'drive' ? 'drive' : 'fly',
        current.position,
        current.direction,
        // High on a tower's deck, the walker's shadows are round the deck, not the street below.
        walking && walker.ready && walker.feet.y - ground > 20 ? walker.feet.y : ground,
        Math.hypot(current.lookAt[0] - x, current.lookAt[1] - y, current.lookAt[2] - z),
        nested,
      );
    };
    // At a quality drawn without a frame rate to keep (`earthFixedFarShadow`: 'cinema', or
    // 'ultra' while an export draws), the far map covers everything in view that casts a shadow
    // anyone could make out, so none comes in as the camera nears it.
    const shadowFocus = (
      current: NavigationPose,
      playback = false,
    ): {
      center: [number, number, number];
      radius: number;
      near?: { center: [number, number, number]; radius: number };
      far: { center: [number, number, number]; radius: number; mapSize?: number };
    } => {
      const focus = viewShadowFocus(current, playback);
      const wide = automatic ? undefined : earthFixedFarShadow(fixedQuality, exporting);
      if (wide === undefined) return focus;
      return {
        ...focus,
        far: {
          center: focus.far.center,
          radius: Math.max(focus.far.radius, wide.radius),
          mapSize: wide.mapSize,
        },
      };
    };

    /** Units of a driven vehicle's speedometer (a boat's read knots). */
    const speedUnit = options.speedUnit ?? 'km/h';
    /** What the vehicle console shows: the flown aircraft, the driven vehicle, or on foot. */
    const consoleSubject = (current: EarthStack | undefined): ConsoleSubject | undefined => {
      if (mode === 'fly')
        return current?.aircraft?.consoleSubject(
          options.console?.gauges !== false && current.aircraft.view === 'chase',
        );
      if (mode === 'drive')
        return current?.vehicles?.consoleSubject({
          gauges: options.console?.gauges !== false,
          speedUnit,
        });
      // On foot, the Use button takes a host offer's title while that is the target.
      return mode === 'walk' ? walkConsole : undefined;
    };
    // The flown aircraft's own instruments, or the driven vehicle's speedometer, in a host canvas
    // (setInstrumentCanvas), drawn after the frame, when the cockpit's world matrices are this
    // frame's.
    let instrumentCanvas: HTMLCanvasElement | undefined;
    let instrumentDisplay: AircraftInstrumentDisplay | undefined;
    disposers.push(() => instrumentDisplay?.dispose());
    // Unbound first: the bound stack holds its streamed root, which a disposed view lets go of.
    disposers.push(() => {
      bindPortals(undefined);
      portals.dispose();
      bindRides(undefined);
      rides.dispose();
    });

    // The scenery half of a frame, shared by the live frame and a playback (`playbackFrame`), so
    // a recording is drawn by exactly the steps that drew the live view.
    /**
     * The ground, buildings and landmarks for this frame's camera: tile morphs, landmark detail,
     * and the terrain stream's selection (every 100 ms, or at once when the view jumps), with
     * `preload` adding views to prepare ahead of the camera.
     */
    const sceneryView = (
      current: EarthStack,
      view: EarthCameraPose,
      now: number,
      preload: (streamView: TerrainPyramidView) => TerrainPyramidView[],
      operatingSeconds = weatherSeconds,
    ): void => {
      current.stream.updateTransitions(now);
      current.worldgen?.updateStructures(
        {
          position: view.position,
          direction: view.direction,
          // Degrees here: in radians every landmark measured some sixty times its size on
          // screen and asked for its finest level.
          verticalFov: lensFov,
          viewportHeight: canvas.height,
          maxPixelError: objectPixelError(),
        },
        operatingSeconds,
      );
      if (
        now - streamTime >= 100 ||
        viewNeedsImmediateUpdate(
          streamed.position,
          streamed.direction,
          view.position,
          view.direction,
          16,
          0.035,
        )
      ) {
        streamTime = now;
        // An export's own size, not the canvas's layout: a wide video from a narrow window
        // would otherwise leave the tiles at its edges unselected (and unwaited for).
        const [w, h] = fixedSize ?? viewport();
        const streamView: TerrainPyramidView = {
          position: view.position,
          verticalFov: THREE.MathUtils.degToRad(lensFov),
          viewportHeight: canvas.height || h,
          direction: view.direction,
          aspect: w / h,
        };
        current.stream.update(streamView, preload(streamView));
        streamed = { position: view.position, direction: view.direction };
      }
    };
    /**
     * Light for this frame: street signals at `signalSeconds`, surface detail, how dark it is
     * (from the sky's sun) for buildings, surfaces, aircraft and traffic, street lights, and fog.
     */
    const sceneryLight = (
      current: EarthStack,
      view: EarthCameraPose,
      signalSeconds: number,
    ): void => {
      current.surface.updateSignals(signalSeconds, current.ambient?.surfaceSignalColor);
      current.surface.updateDetail(renderer.camera.position);
      const sunY = renderer.sky?.frame.sunDirection[1];
      const night =
        sunY === undefined
          ? fixedNight
          : earthNightFactor((Math.asin(Math.max(-1, Math.min(1, sunY))) * 180) / Math.PI);
      // Screens change slides on the signals' clock (which playback and frozen views hold).
      renderer.setNight({ factor: night, seconds: signalSeconds });
      current.worldgen?.setNightFactor(night);
      effects.updateTunnels(current.stream, view.position, current.vehicles?.speed);
      if (lodPolicy.buildings && current.worldgen)
        updateEarthDetail(
          lodPolicy.buildings,
          current.stream,
          renderer.admission,
          night,
          performance.now(),
          memoryBudget,
          detailCamera.setFromMatrixPosition(renderer.camera.matrixWorld),
        );
      current.surface.setNightFactor(night);
      // Read by the next frame's aircraft and traffic, posed before this point.
      current.aircraft?.setNightFactor(night);
      current.ambient?.setNightFactor(night);
      current.nightLighting.update({
        camera: view.position,
        direction: view.direction,
        factor: night,
        drivenVehicleId: current.vehicles?.mountedId,
        hour: renderer.night.molenNight.value.y,
      });
      // A lit city's glow on its own horizon, haze and cloud bases.
      renderer.sky?.setSkyGlow(current.nightLighting.cityGlow);
      current.airportLights?.update(view.position, night);
      updateEarthFog(
        fog,
        current.viewDistance,
        view.position[1],
        hazed,
        options.style?.haze === false ? undefined : weather?.atmosphere?.relativeHumidity,
      );
    };
    /**
     * The camera's height over the lowest ground within 3 km, where the water lies: over a ridge
     * beside a reservoir the ground right below says little of how far off the lake is seen.
     */
    const heightOverLowGround = (current: EarthStack, x: number, z: number): number => {
      let low = groundHeight(x, z) ?? pose.position[1];
      for (let i = 0; i < 16; i++) {
        // Two rings, half a step apart: a gorge is easily missed by one.
        const around = (i % 2 === 0 ? 1500 : 3000) / current.metersPerUnit;
        const angle = (i / 16) * Math.PI * 2;
        const ground = groundHeight(x + around * Math.cos(angle), z + around * Math.sin(angle));
        if (ground !== undefined && ground < low) low = ground;
      }
      return Math.max(0, pose.position[1] - low);
    };
    /** Water on the world's clock, the ground's origin and snow line, then the frame itself. */
    const sceneryDraw = (current: EarthStack | undefined): void => {
      const origin = renderer.getWorldOrigin();
      if (waterTint !== undefined) {
        const now = performance.now();
        const seconds = Number.isNaN(waterTintAt) ? 0 : (now - waterTintAt) / 1000;
        waterTintAt = now;
        waterTint.update(
          current?.worldgen?.environment,
          pose.position[0],
          pose.position[2],
          seconds,
          // From high up the water in view lies farther off than the water below.
          (x, z) => current?.waterTone?.(x, z, heightOverLowGround(current, x, z)),
        );
      }
      updateEarthWaterSky(
        renderer,
        waterSky,
        (options.style?.sky || undefined)?.lighting?.skyLightSaturation ??
          EARTH_LIGHTING.skyLightSaturation,
      );
      const rain = weather?.precipitation;
      const intensity = rain?.kind === 'rain' ? (rain.intensity ?? 0) : 0;
      const seconds = current ? current.world.tick * current.world.dt : 0;
      effects.updateWater(seconds, pose.position, origin, current?.vehicles);
      effects.updateScreen();
      setTerrainWaterTime(water, seconds, [origin[0], origin[2]], intensity);
      setTerrainPavementRain(pavementMaterial, intensity, seconds);
      for (const material of groundMaterials) {
        setTerrainGroundOrigin(material, [origin[0], origin[2]]);
        // Every frame, as the origin is: the snow line is drawn in rendered height.
        setTerrainGroundSnow(material, weather?.snowCover, origin[1]);
      }
      const timing = gpuTimer?.begin() === true;
      viewer.renderFrame();
      if (timing) gpuTimer?.end();
    };
    /** Bake each frame anchor's building materials once, after its first frame has painted. */
    const bakeMaterials = (current: EarthStack | undefined): void => {
      const worldgen = current?.worldgen;
      if (worldgen !== undefined && worldgen !== bakingFor) {
        bakingFor = worldgen;
        // Let the first frame (of each frame anchor) paint before CPU-heavy material baking.
        setTimeout(() => {
          void worldgen
            .prepareMaterials()
            .catch((error: unknown) => report(error, 'worldgen materials'));
        }, 0);
      }
    };

    /** What the scenes (`view.dioramas`) need of this frame, live or a playback's. */
    const sceneFrame = (current: EarthStack): EarthDioramaFrame => ({
      root: current.stream.object,
      camera: renderer.camera,
      position: pose.position,
      timeMs: Date.now(),
      toWorld,
      groundHeight,
    });
    /**
     * Landmarks with a scene of their own (a wheel that turns): the scene stands in for the model
     * near the viewer, swapped in the frame it appears or goes.
     */
    const swapLandmarkScenes = (current: EarthStack, now: number): void => {
      const worldgen = current.worldgen;
      landmarkScenes.update({
        stack: current,
        now,
        position: pose.position,
        toGeo: (x, z) => toLatLon(x, z),
        ...(worldgen !== undefined
          ? {
              frames: (x: number, z: number, radius: number) =>
                worldgen.structureFrames(x, z, radius),
              setHidden: (id: string, hidden: boolean) => worldgen.setStructureHidden(id, hidden),
            }
          : {}),
      });
    };
    /**
     * The scenes and cableways of a playback's frame, at the moments the clip recorded them. A
     * scene the recording never had stands as it starts.
     */
    const presentScenes = (
      current: EarthStack,
      playing: ClipPlayer,
      now: number,
      dt: number,
    ): void => {
      const { clip, poseTime: t } = playing;
      dioramaDirector.present(sceneFrame(current), (id) => clip.scene(id, t) ?? { tick: 0 });
      swapLandmarkScenes(current, now);
      const { position } = pose;
      cableways.present(
        {
          root: current.stream.object,
          toWorld,
          groundHeight,
          viewer: { x: position[0], z: position[2] },
        },
        clip.cableways(t),
        dt,
      );
    };
    /**
     * A playback's frame (`options.playback`), in place of the live one: the clip's world at the
     * playback's time, drawn by the stack's visuals with nothing simulated or spawned, from the
     * playback's camera, then the same scenery steps as a live frame.
     */
    /**
     * The sky and weather clocks a clip was drawn at. A clip from a host with an astronomical sky
     * (the World Explorer's time of day) is drawn under the same sky at the recorded UTC time, so
     * a dusk flight replays at dusk and the street lights come on with it; the haze follows the
     * horizon's color as the host's does. Clouds and precipitation move on the recorded clock.
     */
    /**
     * The host's sky clock in a live frame (`setSkyClock`): moved on by the frame's time, then
     * drawn at that instant from the camera (`showClockedSky`). Without a clock, the style's
     * fixed sky (put back once when the clock is turned off).
     */
    const stepSkyClock = (dt: number): void => {
      if (skyClock === undefined) {
        if (skyClockShown) showFixedSky();
        return;
      }
      skyClock = advanceSkyClock(skyClock, dt);
      const where = toLatLon(pose.position[0], pose.position[2]);
      showClockedSky(
        skyClock.utcMs,
        skyObserverAt(where.latitude, where.longitude, pose.position[1]),
      );
    };
    const playbackSky = (environment: { sky?: number; weather?: number }): void => {
      if (environment.weather !== undefined) renderer.setWeatherTimeOverride(environment.weather);
      if (environment.sky === undefined) {
        if (skyClockShown) showFixedSky();
        return;
      }
      // As a live view with a sky clock draws it (the style's look, the physical sky's mesh
      // hidden, shadows re-armed), at the recorded UTC time, from the playback's camera.
      const where = toLatLon(pose.position[0], pose.position[2]);
      showClockedSky(
        environment.sky * 1000,
        skyObserverAt(where.latitude, where.longitude, pose.position[1]),
      );
    };
    /**
     * What a playback's listener hears from: the camera, in the vehicle the player rode (inside
     * it when the camera is), over the ground and weather the clip shows.
     */
    const playbackListener = (
      current: EarthStack,
      view: EarthCameraPose,
      nowMs: number,
    ): Parameters<EarthAudio['update']>[0] => {
      const world = current.world;
      const vehicle = world.get(PLAYER_ID, Mounted)?.vehicle;
      const at = vehicle !== undefined ? world.get(vehicle, Transform)?.pos : undefined;
      const [x, , z] = view.position;
      const ground = groundHeight(x, z);
      const recordedWeather = weatherOf(world);
      return {
        nowMs,
        position: view.position,
        forward: view.direction,
        mode: vehicle === undefined ? 'walk' : world.has(vehicle, Aircraft) ? 'pilot' : 'drive',
        ...(vehicle !== undefined ? { vehicle } : {}),
        // A camera within a few meters of what the player rode is in its seat.
        inVehicle:
          at !== undefined && Math.hypot(at[0] - x, at[1] - view.position[1], at[2] - z) < 4,
        location: toLatLon(x, z),
        terrain: current.audioTerrain.sample(x, z),
        surfaceAt: (sx, sz) => current.audioTerrain.sample(sx, sz).surface,
        ...(ground !== undefined ? { heightAboveGround: view.position[1] - ground } : {}),
        ...(recordedWeather !== undefined ? { weather: recordedWeather } : {}),
        ...(current.wildlife !== undefined
          ? { regionalAmbience: current.wildlife.ambience(view.position) }
          : {}),
      };
    };
    /**
     * The figures a playback draws, seated as the kernel seats them: anyone mounted at this sample
     * sits at their seat in the vehicle's pose at the same sample (the recorded figures come from
     * rendered frames, a few ticks from the samples, which at speed put a pilot metres off their
     * cockpit, a little differently every frame). Never someone sitting in the air: a rider whose
     * vehicle's model is not drawn (still loading) is kept hidden, as a live view does.
     */
    /**
     * Build the models of everything the player rides in a playback's clip before the playback
     * gets there (`preloadPresent`): a recording that starts before boarding showed the seconds
     * after it without the car or aircraft while its model loaded. Once per stack; readiness waits
     * for them, so a host that waits for it shows them from their first frame.
     */
    const preloadRidden = (current: EarthStack, clip: EarthClip): void => {
      const seen = new Set<string>();
      for (let t = 0; t <= clip.duration + 1e-6; t += 0.25) {
        const at = Math.min(clip.duration, t);
        const id = earthClipRidden(clip, at);
        if (id === undefined || seen.has(id)) continue;
        seen.add(id);
        const livery = clip.get(id, 'livery', at) as LiveryData | undefined;
        const aircraft = clip.get(id, 'aircraft', at) as { kind?: string } | undefined;
        if (typeof aircraft?.kind === 'string') {
          current.aircraft?.preloadPresent(id, aircraft.kind, livery);
          continue;
        }
        const vehicle = (clip.get(id, 'vehicle', at) ?? clip.get(id, 'boat', at)) as
          | (VehicleData & BoatData)
          | undefined;
        if (typeof vehicle?.kind === 'string')
          current.vehicles?.preloadPresent(
            id,
            vehicle,
            livery,
            clip.get(id, 'glass', at) as GlassData | undefined,
          );
      }
    };
    const seatPlaybackFigures = (
      current: EarthStack,
      figures: readonly WalkerView[],
    ): { figures: readonly WalkerView[]; unseated: ReadonlySet<string> } => {
      const world = current.world;
      const unseated = new Set<string>();
      let changed = false;
      const out = figures.map((view) => {
        const mounted = world.get(view.id, Mounted);
        if (mounted === undefined) return view;
        const t = world.get(mounted.vehicle, Transform);
        const seat = world
          .get(mounted.vehicle, Mountable)
          ?.seats.find((candidate) => candidate.id === mounted.seat);
        if (t === undefined || seat === undefined) return view;
        changed = true;
        const drawn =
          current.aircraft?.drawsModel(mounted.vehicle) === true ||
          current.vehicles?.drawsModel(mounted.vehicle) === true;
        if (!drawn) unseated.add(view.id);
        return {
          ...view,
          pos: vehicleLocalPoint(t, seat.position),
          rot: [t.rot[0], t.rot[1], t.rot[2], t.rot[3]] as [number, number, number, number],
          speed: 0,
          ...seatedPose(world, mounted, (id) => current.aircraft?.cockpitFloor(id)),
        };
      });
      return { figures: changed ? out : figures, unseated };
    };
    /** Bodies on foot measured as shadow subjects, one per drawn body. */
    const bodySubjects = new ShadowSubjects<THREE.Object3D>();
    /**
     * The player in a playback, casting from a sun map of its own as in the live view: the
     * vehicle or aircraft they ride with their seated body, or their body on foot. In the main
     * map, snapped to the ground, a rider's shadow changed outline every frame of an export (the
     * focus 280 m around the camera draws 14 cm texels).
     */
    const playbackShadowSubject = (current: EarthStack): ShadowSubject | undefined => {
      const body = playbackFigures?.bodyOf(EARTH_CLIP_PLAYER);
      const riders = body === undefined ? undefined : [body];
      const ridden = current.world.get(EARTH_CLIP_PLAYER, Mounted)?.vehicle;
      if (ridden !== undefined)
        return (
          current.vehicles?.subjectOf(ridden, riders) ?? current.aircraft?.subjectOf(ridden, riders)
        );
      return body === undefined ? undefined : bodySubjects.get(body, body);
    };
    const playbackFrame = (playing: ClipPlayer, now: number, dt: number): void => {
      // The pointer, read every frame so nothing piles up; acted on while interactive (a drag
      // turns the replay camera, the wheel or a pinch zooms it).
      const pointer = input.read(dt);
      if (playing.interactive) {
        const [dx, dy] = pointer.look;
        const zoom = pointer.zoom;
        if (dx !== 0 || dy !== 0 || zoom !== 0)
          playing.drag(dx * REPLAY_DRAG_DEGREES, dy * REPLAY_DRAG_DEGREES, Math.exp(zoom));
      }
      // A quality change (`setQuality`) is staged a step a frame, as in a live view.
      tierSteps.shift()?.();
      playing.advance(dt);
      const current = posePlayback(playing, now, dt);
      sceneryDraw(current);
      if (current === undefined) return;
      frames++;
      bakeMaterials(current);
    };
    /**
     * Pose a playback's world, camera and scenery at its current time, `dt` seconds after the
     * previous frame, without drawing. Undefined while there is no stack to draw. Everything is
     * taken at the sample in force (`poseTime`): the world holds no state between samples.
     */
    const posePlayback = (playing: ClipPlayer, now: number, dt: number): EarthStack | undefined => {
      const current = stack;
      if (current === undefined || anchoring !== undefined) return undefined;
      const clip = playing.clip;
      const t = playing.poseTime;
      clip.apply(t, current.world);
      if (preloadedFor !== current) {
        preloadedFor = current;
        preloadRidden(current, clip);
      }
      const recordedWeather = weatherOf(current.world);
      if (recordedWeather !== weather) {
        weather = recordedWeather;
        renderer.setWeather(recordedWeather);
        applyHaze(recordedWeather);
      }
      playbackSky(clip.environment(t));
      const next = playing.pose({ toWorld, groundHeight, aspect: frameAspect() });
      if (next !== undefined) pose = next;
      // The live view's near plane for this moment: never changing mode, the view kept the
      // orbit's 1 m, which cut a cockpit's panel out of a seat shot.
      const near = playing.near;
      if (renderer.camera.near !== near) renderer.setCameraClip(near, 500_000);
      // The replay camera's lens (a zoomed recorded view keeps its own), centred on the canvas.
      setLens(next?.fov ?? VERTICAL_FOV_DEGREES);
      renderer.setLensShift(0, 0);
      sceneryView(current, pose, now, () => [], t);
      current.vehicles?.present(pose.position, now);
      current.aircraft?.present(pose.position, renderer.shadowTexelSize, pose.rotation);
      current.ambient?.render(pose.position, dt);
      const wildlife = clip.wildlife(t);
      if (wildlife !== undefined) current.wildlife?.present(wildlife, pose.position);
      if (Math.abs(now - airfieldsTickAt) >= 200) {
        airfieldsTickAt = now;
        updateAirportPopulation(current, now);
      }
      presentScenes(current, playing, now, dt);
      if (playbackFigures === undefined) {
        playbackFigures = new AmbientFigures(
          (object) => renderer.prepareObject(object),
          options.figureStyle,
        );
        playbackFigures.setBudget({ skinned: 8, radius: 300, posesPerFrame: 8 });
      }
      if (playbackFigures.group.parent !== current.stream.object)
        current.stream.object.add(playbackFigures.group);
      const tick = clip.tickAt(t);
      // The player's body, hidden where the view did not draw it, shows to an outside camera.
      const seated = seatPlaybackFigures(current, clip.figures(t));
      playbackFigures.update(
        playbackFigureViews(seated.figures, pose.position, seated.unseated),
        pose.position,
        tick,
        clip.tickRate,
      );
      sceneryLight(current, pose, tick / clip.tickRate);
      if (shadowsOn) renderer.setShadowFocus(shadowFocus(pose, true));
      renderer.setShadowSubject(playbackShadowSubject(current));
      renderer.setReflectionSubject(undefined);
      viewer.setCamera(
        pose.rotation !== undefined
          ? { position: pose.position, rotation: pose.rotation }
          : { position: pose.position, lookAt: pose.lookAt },
      );
      return current;
    };
    if (player !== undefined) {
      /** The quality the view had before an export took it over, put back at its end. */
      let qualityBeforeExport: 'auto' | EarthFixedQuality | undefined;
      /** An export's own clock, ms: a frame a frame, never the wall's (see `pose`). */
      let exportNow = 0;
      /** Whether an airport's stands were judged on the ground this frame shows (`readiness`). */
      let standsJudged = false;
      player.offline = {
        canvas,
        begin(size) {
          exporting = true;
          cancelAnimationFrame(frameHandle);
          fixedSize = [Math.max(2, Math.round(size.width)), Math.max(2, Math.round(size.height))];
          exportNow = performance.now();
          const wanted = size.quality as EarthFixedQuality | 'auto' | undefined;
          if (wanted !== undefined && wanted !== requestedQuality) {
            qualityBeforeExport = requestedQuality;
            setQuality(wanted);
          }
          // Every staged step at once: there is no frame rate to protect, and the first frame
          // must be drawn at the export's quality.
          while (tierSteps.length > 0) tierSteps.shift()?.();
          resize();
          // Admit the renderer's work as at an arrival (a page short of memory keeps its pace).
          if (!lowMemory) renderer.admission.setLimits(earthArrivalAdmission(renderer.backend));
        },
        end() {
          if (!exporting) return;
          exporting = false;
          fixedSize = undefined;
          if (qualityBeforeExport !== undefined) {
            setQuality(qualityBeforeExport);
            qualityBeforeExport = undefined;
            while (tierSteps.length > 0) tierSteps.shift()?.();
          }
          if (!lowMemory) {
            admissionPace = 'live';
            renderer.admission.setLimits(earthAdmission(renderer.backend, admissionGovernor.spare));
          }
          resize();
          if (!disposed && !paused) {
            last = performance.now();
            frameHandle = requestAnimationFrame(frame);
          }
        },
        pose(dt) {
          // The frame's own clock: what eases on time (models chosen near the camera, water's
          // tint) moves by the video's time, not by how long a frame took to load.
          exportNow += Math.max(0, dt) * 1000;
          posePlayback(player, exportNow, dt);
        },
        refresh() {
          const current = stack;
          if (current === undefined || anchoring !== undefined) return;
          // Ask the stream again at once, for the same camera.
          streamTime = Number.NEGATIVE_INFINITY;
          sceneryView(current, pose, performance.now(), () => []);
          updateAirportPopulation(current, exportNow);
          presentScenes(current, player, exportNow, 0);
        },
        readiness() {
          const current = stack;
          if (current === undefined || anchoring !== undefined) {
            return {
              ready: false,
              tiles: 1,
              layers: 0,
              morphing: 0,
              incomplete: 0,
              admission: 0,
              structures: 0,
              models: 0,
              scenes: 0,
            };
          }
          const loading = current.stream.loading();
          let incomplete = 0;
          for (const band of current.stream.viewCoverage(EXPORT_COVERAGE_EDGES))
            incomplete += band.tiles - band.complete;
          const admission = renderer.admission.pending;
          const structureStats = current.worldgen?.structureStats();
          const structures = (structureStats?.loading ?? 0) + (structureStats?.queued ?? 0);
          const models =
            (current.vehicles?.presentPending ?? 0) + (current.aircraft?.presentPending ?? 0);
          const morphing = loading.morphing ?? 0;
          const drawn =
            loading.tiles === 0 &&
            loading.layers === 0 &&
            morphing === 0 &&
            incomplete === 0 &&
            admission === 0 &&
            structures === 0 &&
            models === 0;
          // What stands at an airport, and its scenes, are settled once the ground is.
          if (!drawn) standsJudged = false;
          else if (!standsJudged) {
            standsJudged = true;
            updateAirportPopulation(current, exportNow, true);
          }
          const scenes = dioramaDirector.loading + (airportPopulation?.planning === true ? 1 : 0);
          return {
            ready: drawn && scenes === 0,
            tiles: loading.tiles,
            layers: loading.layers,
            morphing,
            incomplete,
            admission,
            structures,
            models,
            scenes,
          };
        },
        render() {
          // A scene that finished loading since the last look stands at this frame's moment too.
          if (stack !== undefined && anchoring === undefined)
            presentScenes(stack, player, exportNow, 0);
          sceneryDraw(stack);
          frames++;
        },
        async settle() {
          const worldgen = stack?.worldgen;
          if (worldgen === undefined) return;
          bakingFor = worldgen;
          await worldgen
            .prepareMaterials()
            .catch((error: unknown) => report(error, 'worldgen materials'));
        },
        async recordAudio(fps, signal, span) {
          const current = stack;
          const packs = content?.packs;
          if (current === undefined || packs === undefined) return undefined;
          const clip = player.clip;
          const from = Math.max(0, Math.min(clip.duration, span?.from ?? 0));
          const to = Math.max(from, Math.min(clip.duration, span?.to ?? clip.duration));
          // The view's own sound rules, recording instead of playing; no music (a replay's
          // would not match the session's).
          const timeline = createTimelineBackend();
          const hearing = await createEarthAudio(packs, renderer, {
            ...(options.audio !== false ? options.audio : {}),
            backend: timeline,
            music: false,
            unlockTarget: new EventTarget(),
          });
          if (hearing === undefined) return undefined;
          try {
            hearing.attachWorld(current.world);
            // From `from` (the caller renders a lead-in before it, `start`) to `to`; the
            // timeline's clock starts at `from`.
            const frames = Math.floor((to - from) * fps + 1e-6) + 1;
            player.seek(from);
            // Events before the span are not heard again (at a clip's start, its first instant's).
            let heard = from > 0 ? from : Number.NEGATIVE_INFINITY;
            for (let k = 0; k < frames; k++) {
              signal.throwIfAborted();
              const t = Math.min(to, from + k / fps);
              player.setTime(t);
              const at = player.poseTime;
              clip.apply(at, current.world);
              // The recorded world's events since the last frame (boarding, impacts) are heard
              // again: the sound rules start doors and engines from them.
              for (const { event } of clip.events(heard, at))
                current.world.emit(event.type, event.payload);
              heard = at;
              const view = player.pose({ toWorld, groundHeight, aspect: frameAspect() }) ?? pose;
              timeline.setTime(t - from);
              hearing.update(playbackListener(current, view, t * 1000));
              // Let the page breathe on a long clip.
              if (k % 60 === 59) await new Promise((resolve) => setTimeout(resolve, 0));
            }
          } finally {
            hearing.dispose();
            player.seek(from);
          }
          return { batches: timeline.batches, provider: packs.assetProvider() };
        },
      };
    }

    const frame = (now: number): void => {
      if (disposed || paused || exporting) return;
      frameHandle = requestAnimationFrame(frame);
      const frameMs = now - last;
      const dt = Math.min(0.1, Math.max(0, frameMs / 1000));
      last = now;
      if (player !== undefined) {
        playbackFrame(player, now, dt);
        return;
      }
      const current = stack;
      // Portals belong to a stack's landmarks and streamed root: a rebuilt frame drops any trip.
      bindPortals(current);
      // So do rides: a rebuilt frame rebuilds the scenes, and a rider gets off where they boarded.
      bindRides(current);
      // A staged sequence holding the player swallows travel input (and skips on V or R).
      const frameInput = stagePlayer.input(input.read(dt));
      const workStart = performance.now();
      const gpuMs = gpuTimer?.poll();
      // stream.stats() walks every tile's objects; per frame, only the constant-time reads.
      const loading = current?.stream.loading();
      const streaming = loading !== undefined && (loading.tiles > 0 || loading.layers > 0);
      if (current !== undefined) {
        if (settleStack !== current) {
          settleStack = current;
          restDetail?.reset();
          settleSince = now;
          settleStarted = false;
          rebuildSince = undefined;
        }
        if (rebuildSince !== undefined) {
          if (streaming) rebuildStarted = true;
          const waited = now - rebuildSince;
          if (
            rebuildStarted ? !streaming || waited >= REBUILD_MAX_MS : waited >= REBUILD_START_MS
          ) {
            rebuildSince = undefined;
            settledAt = now;
          }
        }
        if (settleSince !== undefined) {
          if (streaming) settleStarted = true;
          if ((settleStarted && !streaming) || now - settleSince >= SETTLE_MAX_MS) {
            settleSince = undefined;
            settledAt = now;
          }
        }
      }
      if (automatic && current !== undefined) {
        // What is on show past the memory budget: the one thing that lowers the world, whenever
        // it happens, and it stays lowered. Applied at once, moving or not.
        const memoryPressure = current.stream.pressure().displayedBytes / memoryBudget;
        if (!document.hidden && memoryGuard.sample(frameMs, memoryPressure) && worldLevel > 0) {
          worldCeiling = worldLevel - 1;
          controller.setBounds(0, worldCeiling);
          level = Math.min(level, worldCeiling);
          worldLevel = worldFor(level);
          qualityReason = 'memory-pressure';
          heldLevel = undefined;
          levelSince = now;
          applyTier(true);
        }
        // What a frame costs moves the level only at the beginning (see the controller above).
        if (!calibrated) {
          const [width, height] = viewport();
          const upgradeCost = earthUpgradeCost(
            level,
            { width, height, deviceRatio: window.devicePixelRatio || 1, maxPixelRatio },
            memoryPressure,
          );
          const change = controller.sample(frameMs, {
            active: !document.hidden,
            loading: streaming,
            settling:
              settleSince !== undefined || rebuildSince !== undefined || covered !== undefined,
            ...(upgradeCost !== undefined ? { upgradeCost } : {}),
            ...(gpuTimer !== undefined && workMs > 0 ? { cpuFrameMs: workMs } : {}),
            ...(gpuMs !== undefined ? { gpuFrameMs: gpuMs } : {}),
          });
          if (change !== undefined) {
            if (heldLevel === undefined) heldSince = now;
            heldLevel = change.level;
            heldReason = change.reason;
          }
          if (
            heldLevel !== undefined &&
            (now - movedAt >= QUALITY_SETTLE_MS || now - heldSince >= QUALITY_HOLD_MAX_MS)
          ) {
            level = heldLevel;
            const built = worldLevel;
            worldLevel = worldFor(level);
            if (worldLevel > built) {
              rebuildSince = now;
              rebuildStarted = false;
            } else rebuildSince = undefined;
            qualityReason = heldReason;
            heldLevel = undefined;
            levelSince = now;
            applyTier(true);
          } else if (
            heldLevel === undefined &&
            settleSince === undefined &&
            rebuildSince === undefined &&
            covered === undefined &&
            now - Math.max(levelSince, settledAt) >= EARTH_QUALITY_CALIBRATION_MS
          ) {
            calibrated = true;
          }
        }
      }
      // One step of a level change per frame (see applyTier).
      tierSteps.shift()?.();
      if (deferredMode !== undefined && current !== undefined && anchoring === undefined) {
        const deferred = deferredMode;
        deferredMode = undefined;
        setMode(deferred.next, deferred.options);
      }
      if (pending !== undefined && current !== undefined) completeEntry(current, now);
      if (current !== undefined && anchoring === undefined) {
        placeOwned(current, now);
        syncOwned(current, now);
        if (now - airfieldsTickAt >= 200) {
          airfieldsTickAt = now;
          airfields.tick();
          updateAirportPopulation(current, now);
        }
      }
      if ((frameInput.boost ?? 0) % 2 === 1) {
        setBoostMode(!boostMode);
        emit('message', {
          text: boostMode ? 'Boost on · 4× travel speed' : 'Boost off · normal speed',
        });
      }
      if (current?.world.exists(PLAYER_ID)) setWorldBoostMode(current.world, PLAYER_ID, boostMode);
      if ((frameInput.autopilot ?? 0) % 2 === 1) {
        if (autopilot) endAutopilot('Autopilot off');
        else if (setAutopilot(true)) emit('message', { text: autopilotText() });
      }
      if (frameInput.interact > 0 && current !== undefined && pending === undefined)
        handleInteract(current);
      // A parachute belongs to the stack it opened in; a rebuilt frame has none.
      if (chute !== undefined && chute.stack !== current) dropParachute();
      const canopy = underCanopy() ? chute?.parachute : undefined;
      if (chute !== undefined && canopy === undefined) {
        // Down (or left behind by a mode switch): the canopy settles on the ground, then goes.
        chute.parachute.update(dt, { forward: 0, right: 0, flare: false });
        if (chute.parachute.phase === undefined) dropParachute();
      }
      // Scenes step before the camera (from last frame's place, which only picks the scenes that
      // play), so a rider's eyes are where the seat is drawn this frame.
      if (current !== undefined) {
        dioramaDirector.update({ ...sceneFrame(current), dt });
        swapLandmarkScenes(current, now);
      }
      if (cableways.size > 0) {
        const { x, z } =
          mode === 'walk' ? walker.feet : { x: pose.position[0], z: pose.position[2] };
        cableways.update(
          current && { root: current.stream.object, toWorld, groundHeight, viewer: { x, z } },
          Math.min(0.1, Math.max(0, dt)),
        );
      }
      // A ride carries the viewer in walk mode (rides.ts), after its scene has stepped.
      rideNow = undefined;
      const rideStep =
        mode === 'walk' && canopy === undefined && current !== undefined && pending === undefined
          ? rides.update(dt)
          : undefined;
      if (rideStep?.kind === 'riding') rideNow = rideStep;
      else if (rideStep?.kind === 'left') leaveRide(rideStep);
      if (mode === 'orbit' || current === undefined || pending !== undefined)
        pose = orbitFrame(dt, frameInput);
      else if (mode === 'observe')
        pose = observeFrame(dt, now, frameInput) ?? orbitFrame(dt, frameInput);
      else if (mode === 'walk')
        pose =
          canopy !== undefined
            ? chuteFrame(dt, frameInput, current, canopy)
            : rideNow !== undefined
              ? rideFrame(dt, frameInput, rideNow)
              : walkFrame(dt, frameInput, current);
      else if (mode === 'fly') pose = flyFrame(dt, crashCamInput(frameInput, current), current);
      else pose = driveFrame(dt, crashCamInput(frameInput, current), current);
      pose = crashCamFrame(dt, pose, current);
      // A staged shot takes the camera after the crash camera (stage.ts).
      const staged = stagePlayer.frame({ now, camera: pose.position, night: nightNow() });
      if (staged !== undefined) {
        const dx = staged.lookAt[0] - staged.position[0];
        const dy = staged.lookAt[1] - staged.position[1];
        const dz = staged.lookAt[2] - staged.position[2];
        const span = Math.hypot(dx, dy, dz) || 1;
        pose = { ...staged, direction: [dx / span, dy / span, dz / span] };
      }
      // The view aboard draws at the zoom its frame set; the crash camera, a staged shot and every
      // other mode at the plain lens. Off the vehicle, its zooms start again from the defaults.
      const aboard =
        (mode === 'drive' || mode === 'fly') && current !== undefined && pending === undefined;
      if (!aboard) viewZoom.update(undefined, undefined);
      setLens(
        staged?.fov !== undefined
          ? // A directed scene's own lens (stage.ts `direct`).
            Math.max(10, Math.min(100, staged.fov))
          : aboard && staged === undefined && !crashCam.active
            ? zoomedFov(VERTICAL_FOV_DEGREES, viewZoom.zoom)
            : VERTICAL_FOV_DEGREES,
      );
      // Centred on what the host's own interface leaves uncovered (setViewInsets); a directed
      // scene or a filming is composed for the whole canvas, so it draws centred (its host hides
      // its interface).
      if (stagePlayer.composing) renderer.setLensShift(0, 0);
      else applyViewInsets(now);
      // The host's sky clock, before the scenery's light reads the sun (sceneryLight).
      stepSkyClock(dt);
      // The weather's own clock runs at real time, whatever rate the host's sky clock runs at,
      // and holds while the view is paused (no frame runs).
      weatherSeconds += dt;
      renderer.setWeatherTimeOverride(weatherSeconds);

      if (current !== undefined) {
        sceneryView(current, pose, now, (streamView) => {
          if (preloadStack !== current) {
            tilePreloader.reset();
            preloadStack = current;
          }
          const steady =
            anchoring === undefined &&
            pending === undefined &&
            !(mode === 'orbit' && orbit.flying) &&
            portals.transit === undefined;
          return [
            ...tilePreloader.views(now, streamView, steady),
            // The ground the staged shots to come will see.
            ...stagePlayer.preloadPoses().map((view) => ({
              ...streamView,
              position: view.position,
              direction: view.direction,
            })),
          ];
        });
        if (anchoring === undefined) {
          // A fly-to or a vehicle entry moves the camera fast for a moment; that is not travel.
          const steady = pending === undefined && !(mode === 'orbit' && orbit.flying);
          current.prefetcher?.frame(now, pose.position, pose.direction, steady);
        }
        current.vehicles?.sync(now, pose.position);
        // Ambient cars stop for the walker, for actors on foot and for cars a driver left standing.
        current.ambient?.sync(now, pose, [
          ...(mode === 'walk' && !rides.riding
            ? [{ x: walker.feet.x, z: walker.feet.z, radius: 0.5 }]
            : []),
          ...actorDirector.solids(),
          ...(current.vehicles?.trafficSolids() ?? []),
        ]);
        if (pending !== undefined || (mode !== 'drive' && mode !== 'fly')) {
          current.trains?.update(dt);
          current.vehicles?.update(dt, { throttle: 0, steering: 0, brake: true });
          current.stepWorld(dt);
          current.vehicles?.render();
          current.aircraft?.render(pose.position, renderer.shadowTexelSize);
        }
        actorDirector.update(dt, now, pose.position, actorViewer(current), avatarFrame(current));
        updateSwimEffects(current, dt);
        cockpitPointer.update();
        current.ambient?.update(dt);
        current.ambient?.render(pose.position, dt);
        if (listeners.strike.size > 0) watchStrikes(current);
        current.wildlife?.update(dt, pose.position);
        // Boats under way heave to for the walker in the water, who can then board them.
        current.harbors?.update(
          dt,
          pose.position,
          mode === 'walk' && walker.swimming && !rides.riding
            ? [{ x: walker.feet.x, z: walker.feet.z }]
            : [],
        );
        if (overridePreviews.size > 0)
          overridePreviews.update({
            root: current.stream.object,
            metersPerUnit,
            groundHeight,
            buildings: (x, z, radius) =>
              (current.worldgen?.buildingsNear(x, z, radius) ?? []).filter(
                (hit) => hit.kind === 'building',
              ),
            now,
          });
        updateCourses(current, dt);
        updateEmitters(current, dt);
        if (listeners.frame.size > 0) emit('frame', frameState(current, dt, now));
        // The walker's arrival and building (walker.whenPlaced, the buildingchange event).
        if (walkerPlaced.waiting && walkerApi.ready) walkerPlaced.settle(walkerApi.pose());
        if (listeners.buildingchange.size > 0)
          buildingWatch.update(
            now,
            mode === 'walk' && walkerApi.ready && !underCanopy() && !rides.riding
              ? () => walkerApi.building()
              : undefined,
          );
        if (
          (listeners.interactablechange.size > 0 || vehicleConsole !== undefined) &&
          now - interactableAt >= 100
        ) {
          interactableAt = now;
          const found = interactable();
          // In water the stick swims and Jump climbs out: the console relabels them.
          const water = mode === 'walk' && walker.water !== 'dry' ? walker.water : undefined;
          const key = `${found.kind}|${found.id ?? ''}|${found.open ?? ''}|${found.title ?? ''}`;
          if (`${key}|${water ?? ''}` !== interactableKey) {
            const changed = !interactableKey.startsWith(`${key}|`);
            interactableKey = `${key}|${water ?? ''}`;
            const use =
              found.kind === 'host' && found.title !== undefined
                ? found.title
                : found.kind === 'ride'
                  ? found.riding === true
                    ? 'Get off'
                    : 'Ride'
                  : undefined;
            walkConsole =
              use === undefined && water === undefined
                ? ON_FOOT
                : {
                    kind: 'walk',
                    ...(use !== undefined ? { use } : {}),
                    ...(water !== undefined ? { water } : {}),
                  };
            if (changed && listeners.interactablechange.size > 0) emit('interactablechange', found);
          }
        }
        sceneryLight(
          current,
          pose,
          current.ambient
            ? current.ambient.world.tick / current.ambient.world.tickRate
            : now / 1000,
        );
      }
      for (const tap of frameInput.taps) {
        const id = markers.pick(tap.x, tap.y);
        if (id !== undefined) emit('markerclick', { id });
      }
      // A directed scene is filmed without the host's pins (stage.ts `direct`, `markers`).
      const markersShown = stagePlayer.showsMarkers;
      if (markersShown !== markersWereShown) {
        markersWereShown = markersShown;
        markers.setVisible(markersShown);
      }
      markers.update(pose.position);
      if (shadowsOn) renderer.setShadowFocus(shadowFocus(pose));
      if ((mode !== 'drive' && mode !== 'fly') || current === undefined || pending !== undefined)
        renderer.setShadowSubject(undefined);
      renderer.setReflectionSubject(reflectionSubject());
      if (lensWanted !== undefined) {
        // Depth of field comes in once the Orbit camera has rested, focused on what it looks at,
        // and leaves at once when it moves (the grade stays: see `cameraLens`).
        const resting =
          mode === 'orbit' &&
          pending === undefined &&
          !orbit.flying &&
          now - movedAt >= LENS_REST_MS;
        lensAmount = resting
          ? Math.min(1, lensAmount + frameMs / LENS_IN_MS)
          : Math.max(0, lensAmount - frameMs / LENS_OUT_MS);
        const focus = Math.hypot(
          pose.lookAt[0] - pose.position[0],
          pose.lookAt[1] - pose.position[1],
          pose.lookAt[2] - pose.position[2],
        );
        const overview = Math.min(
          1,
          Math.max(0, (focus - LENS_RANGE_FROM) / (LENS_RANGE_FULL - LENS_RANGE_FROM)),
        );
        const eased = lensAmount * overview;
        renderer.setLensFocus(focus, eased * eased * (3 - 2 * eased));
      }
      // The renderer takes a look-at target before a rotation, so a rotated pose sends only that.
      viewer.setCamera(
        pose.rotation !== undefined
          ? { position: pose.position, rotation: pose.rotation }
          : { position: pose.position, lookAt: pose.lookAt },
      );
      if (recorder !== undefined && current !== undefined && anchoring === undefined) {
        // A change of camera rig is a cut: playback does not blend the two cameras.
        // A door's or lift's trip (`portals.transit`) moves the camera through it: a cut too.
        const rig = `${mode}|${canopy !== undefined}|${walkView}|${current.vehicles?.view}|${current.aircraft?.view}|${flybyOf ?? ''}|${crashCam.active}|${staged !== undefined}|${stagePlayer.filming?.cuts ?? ''}|${pending !== undefined}|${rideNow !== undefined ? (rides.status()?.view ?? '') : ''}|${portals.transit?.phase ?? ''}`;
        recorder.frame({
          dt,
          camera: {
            position: [...pose.position],
            ...(pose.rotation !== undefined
              ? { rotation: [...pose.rotation] }
              : { lookAt: [...pose.lookAt] }),
            ...(lensFov !== VERTICAL_FOV_DEGREES ? { fov: lensFov } : {}),
          },
          cut: rig !== recordedRig,
          figures: actorDirector.drawn(),
          ...(current.wildlife !== undefined ? { wildlife: current.wildlife.drawn() } : {}),
          // The host's sky clock and the weather clock, so a replay is drawn under the sky the
          // player saw, with its clouds where they were and its rain falling as it fell.
          environment: {
            weather: weatherSeconds,
            ...(skyClock !== undefined ? { sky: skyClock.utcMs / 1000 } : {}),
          },
          scenes: dioramaDirector.moments(),
          cableways: cableways.moments(),
        });
        recordedRig = rig;
      }
      const audible = audio !== undefined && !audio.layer.muted && audio.layer.unlocked;
      if (audio !== undefined && (audible || now - audioSilentAt >= SILENT_AUDIO_MS)) {
        audioSilentAt = audible ? Number.NEGATIVE_INFINITY : now;
        if (audioStack !== current) {
          audioStack = current;
          audio.attachWorld(current?.world);
          audioTerrainAt = -Infinity;
          audioSettlementAt = -Infinity;
        }
        // The locator scans its place labels: a slow poll, as for a HUD.
        if (now - audioSettlementAt >= 1000) {
          audioSettlement = current
            ? soundscapeSettlement(
                current.locator.locate(pose.position[0], pose.position[2], { street: false })
                  .locality,
              )
            : undefined;
          audioSettlementAt = now;
        }
        if (now - audioTerrainAt >= 250) {
          audioTerrainSample = current?.audioTerrain.sample(pose.position[0], pose.position[2]);
          audioInTunnel =
            current !== undefined &&
            sampleTerrainTunnel(
              current.stream.object,
              pose.position[0],
              pose.position[1],
              pose.position[2],
            ) !== undefined;
          audioTerrainAt = now;
        }
        const audioVehicle =
          mode === 'drive'
            ? current?.vehicles?.mountedId
            : mode === 'fly'
              ? current?.aircraft?.mountedId
              : undefined;
        const ground = groundHeight(pose.position[0], pose.position[2]);
        const audioSky = renderer.sky?.frame.earth;
        const audioLocation = toLatLon(pose.position[0], pose.position[2]);
        const skyUtc = renderer.sky?.frame?.earth?.utcMs;
        audio.update({
          nowMs: now,
          location: {
            ...audioLocation,
            ...(audioSky
              ? {
                  utcMs: audioSky.utcMs,
                  sunAltitudeDeg: audioSky.sun.altitudeDeg,
                }
              : {}),
          },
          position: pose.position,
          forward: pose.direction,
          // The sound rules call flying an aircraft 'pilot', and hear the rushing air of the
          // free camera ('fly') under a parachute.
          mode:
            mode === 'fly' ? 'pilot' : underCanopy() ? 'fly' : mode === 'observe' ? 'orbit' : mode,
          inVehicle:
            stagePlayer.filming === undefined &&
            ((mode === 'drive' &&
              current?.vehicles?.view === 'cockpit' &&
              !current.vehicles.isBoat(current.vehicles.mountedId ?? '')) ||
              (mode === 'fly' && current?.aircraft?.view === 'cockpit')),
          ...(audioVehicle !== undefined ? { vehicle: audioVehicle } : {}),
          // The flyby camera waits by the path, and a filming camera stands off: the vehicle is
          // heard coming and going, not held near the ears.
          ...(audioVehicle !== undefined &&
          (audioVehicle === flybyOf || stagePlayer.filming !== undefined)
            ? { detached: true }
            : {}),
          ...(frameInput.horn ? { horn: true } : {}),
          ...(audioInTunnel ? { reverb: 'tunnel' as const } : {}),
          ...(audioTerrainSample ? { terrain: audioTerrainSample } : {}),
          ...(audioSettlement !== undefined ? { settlement: audioSettlement } : {}),
          surfaceAt: (x, z) => current?.audioTerrain.sample(x, z).surface,
          ...(skyUtc !== undefined
            ? { solarHour: (((skyUtc / 3600000 + audioLocation.longitude / 15) % 24) + 24) % 24 }
            : {}),
          ...(current?.wildlife !== undefined
            ? { regionalAmbience: current.wildlife.ambience(pose.position) }
            : {}),
          ...(ground !== undefined ? { heightAboveGround: pose.position[1] - ground } : {}),
          ...(mode === 'walk' ? { grounded: walker.grounded } : {}),
          // Wading steps splash, a swim is heard, and going in from above splashes.
          ...(mode === 'walk' && walker.ready && walker.water !== 'dry' && rideNow === undefined
            ? {
                water: {
                  state: walker.water,
                  depth: walker.immersion,
                  speed: Math.hypot(walker.velocity.x, walker.velocity.z),
                  fall: audioFall,
                },
              }
            : {}),
        });
        audioFall = walker.water === 'dry' ? Math.max(0, -walker.velocity.y) : 0;
      }
      // Under a host's cover nobody sees the frames: a few a second keep the sky, the markers and
      // what prepares in the first draws going, and the time goes to what the cover waits for.
      if (covered === undefined || frames === 0 || now - coveredDrawAt >= EARTH_COVERED_FRAME_MS) {
        coveredDrawAt = now;
        sceneryDraw(current);
      }
      instrumentDisplay?.update(
        mode === 'fly'
          ? current?.aircraft?.mountedInstruments()
          : mode === 'drive'
            ? current?.vehicles?.mountedInstruments(speedUnit)
            : undefined,
        now,
      );
      // After the frame: the console's dials copy the cockpit's world matrices.
      for (const shown of [vehicleConsole, keysConsole]) {
        if (shown === undefined) continue;
        shown.setSubject(consoleSubject(current));
        shown.showKeys(frameInput.progressive);
        shown.update(now);
      }
      frames++;
      workMs = performance.now() - workStart;
      const admission = admissionGovernor.sample(workMs, frameMs);
      // While a view arrives the scene is mostly waiting on admitted work, so the arrival budget
      // holds until it settles; the governor's measured choice applies again from then.
      const pace =
        covered !== undefined ? 'covered' : settleSince !== undefined ? 'arriving' : 'live';
      if (lowMemory) {
        if (admission !== undefined) renderer.admission.setLimits(admission);
      } else if (pace !== admissionPace) {
        admissionPace = pace;
        renderer.admission.setLimits(
          pace === 'covered'
            ? earthCoveredAdmission(renderer.backend)
            : pace === 'arriving'
              ? earthArrivalAdmission(renderer.backend)
              : earthAdmission(renderer.backend, admissionGovernor.spare),
        );
      } else if (admission !== undefined && pace === 'live')
        renderer.admission.setLimits(admission);
      if (
        Math.hypot(
          pose.position[0] - lastPose.position[0],
          pose.position[1] - lastPose.position[1],
          pose.position[2] - lastPose.position[2],
        ) > 0.05 ||
        pose.direction[0] * lastPose.direction[0] +
          pose.direction[1] * lastPose.direction[1] +
          pose.direction[2] * lastPose.direction[2] <
          0.99999
      )
        movedAt = now;
      lastPose = pose;
      if (restDetail !== undefined && current !== undefined && now - restAt >= REST_SAMPLE_MS) {
        restAt = now;
        const { target, range } = orbit.state;
        if (
          restDetail.sample({
            nowMs: now,
            orbiting:
              automatic &&
              worldLevel === 0 &&
              mode === 'orbit' &&
              pending === undefined &&
              covered === undefined &&
              staged === undefined,
            movedAtMs: movedAt,
            loading: streaming,
            displayedBytes: current.stream.pressure().displayedBytes,
            budgetBytes: memoryBudget,
            target: [target[0], target[2]],
            range,
          })
        )
          current.stream.setBudget(terrainBudget());
      }
      bakeMaterials(current);
      if (now - lastEmit > 100 && listeners.camerachange.size > 0) {
        const state = camera();
        const key = `${mode}:${state.latitude.toFixed(6)}:${state.longitude.toFixed(6)}:${state.range.toFixed(1)}:${state.heading.toFixed(3)}:${state.pitch.toFixed(3)}`;
        if (key !== lastEmitted) {
          lastEmitted = key;
          lastEmit = now;
          emit('camerachange', state);
        }
      }
    };
    frameHandle = requestAnimationFrame(frame);
    disposers.push(() => cancelAnimationFrame(frameHandle));
    // A view paused for a while (hidden by its host, or a background tab) gives back what it can
    // rebuild: ground the camera has left and generated buildings kept for a return. What is on
    // screen stays, so resuming shows the same view at once. A view left open in another tab held
    // over 3 GB while doing nothing, crowding the tab the reader was using.
    let releaseTimer: ReturnType<typeof setTimeout> | undefined;
    let released: EarthStack | undefined;
    const releaseMemory = (): void => {
      releaseTimer = undefined;
      const current = stack;
      if (!paused || disposed || current === undefined) return;
      released = current;
      current.stream.setBudget({ maxHiddenBytes: 0 });
      current.worldgen?.setCacheBudget(0);
    };
    const restoreMemory = (): void => {
      if (releaseTimer !== undefined) clearTimeout(releaseTimer);
      releaseTimer = undefined;
      const current = released;
      released = undefined;
      if (current === undefined || current !== stack) return;
      current.stream.setBudget({ maxHiddenBytes: terrainBudget().maxHiddenBytes });
      current.worldgen?.setCacheBudget(worldgenCacheBytes());
    };
    disposers.push(() => {
      if (releaseTimer !== undefined) clearTimeout(releaseTimer);
      // The frame loop's other references to a stack go with it (see the stack's disposer),
      // including the steps of a level change still being applied, which close over theirs.
      released = preloadStack = settleStack = audioStack = undefined;
      bakingFor = undefined;
      tierSteps.length = 0;
    });
    /** When the view last stopped, on the frames' clock. */
    let pausedAt = 0;
    /**
     * Nothing streams while the view is stopped (another tab, another window, a host's pause), so
     * the time away does not count against what waits for ground, roads, water or a model. Counted,
     * a viewer who looked elsewhere while a flight or a drive loaded came back to one that gave up
     * on its first frame ("The ground here has not loaded yet") and stood in orbit.
     */
    const skipPausedTime = (): void => {
      const away = Math.max(0, performance.now() - pausedAt);
      if (pending !== undefined) pending.since += away;
      for (const entry of owned.values()) if (!entry.placed) entry.since += away;
      if (settleSince !== undefined) settleSince += away;
      if (rebuildSince !== undefined) rebuildSince += away;
    };
    const updatePaused = (): void => {
      const next = manuallyPaused || inactive;
      if (next === paused || disposed) return;
      paused = next;
      if (paused) pausedAt = performance.now();
      else skipPausedTime();
      audio?.layer.setSuspended(paused);
      stack?.prefetcher?.setPaused(paused);
      renderer.admission.setPaused(paused);
      controller.sample(0, { active: false });
      if (paused) {
        cancelAnimationFrame(frameHandle);
        input.map.reset();
        // A page short of memory gives it back at once: its host pauses the view to make room
        // for something else (a dialog, a story player), and that needs the room now.
        releaseTimer ??= setTimeout(releaseMemory, lowMemory ? 0 : RELEASE_PAUSED_MS);
      } else {
        restoreMemory();
        last = performance.now();
        frameHandle = requestAnimationFrame(frame);
      }
    };
    if (options.pauseWhenInactive !== false)
      disposers.push(
        observePageActivity((active) => {
          inactive = !active;
          updatePaused();
        }),
      );

    /** Queue geographic points with the current stack's prefetcher (nothing without one). */
    const prefetchPoints = (
      points: readonly EarthPrefetchPoint[],
      prefetchSignal?: AbortSignal,
    ): Promise<EarthPrefetchResult> => {
      const current = stack;
      if (current?.prefetcher === undefined) {
        return Promise.resolve({ requested: 0, warmed: 0, failed: 0 });
      }
      const positions = points.map((point) => {
        const [x, z] = wgs84ToWorld(current.metersPerUnit, point.longitude, point.latitude);
        const y =
          point.altitude !== undefined ? point.altitude / current.metersPerUnit : pose.position[1];
        return [x, y, z];
      });
      return current.prefetcher.enqueue(positions, prefetchSignal);
    };
    // Trains (`trains: true`): put on the current stack's track, ridden in drive mode.
    let trainMessage = '';
    const trainOf = (id: string): EarthTrain | undefined =>
      stack?.trains?.list().find((train) => train.id === id);
    const trainsApi: EarthViewTrains | undefined =
      options.trains === true
        ? {
            get message() {
              return trainMessage;
            },
            async spawn(request) {
              trainMessage = '';
              const current = stack;
              const trains = current?.trains;
              const types = content?.types;
              if (current === undefined || trains === undefined || types === undefined) {
                trainMessage = 'This view has no trains yet (its vehicles have not loaded)';
                return undefined;
              }
              const kind = request.kind ?? 'freight';
              const seed = request.seed ?? 1;
              const cars = request.cars ?? EarthTrains.makeUp(kind, types, seed);
              // Rolling stock is read when a train is made up (a lazy library holds summaries).
              const unread = [...new Set(cars.map((car) => car.type))].filter(
                (type) => types.has(type) && !types.isLoaded(type),
              );
              if (unread.length) await types.ensure(unread);
              if (stack !== current) {
                trainMessage = 'The view moved while the train was made up';
                return undefined;
              }
              const [x, z] = toWorld(request.latitude, request.longitude);
              const train = trains.spawn(kind, x, z, {
                cars,
                seed,
                ...(request.radius !== undefined ? { radius: request.radius } : {}),
                // Kernel yaw 0 faces +Z (south); a compass heading 0 faces north.
                ...(request.heading !== undefined ? { yaw: Math.PI - request.heading } : {}),
              });
              if (train === undefined)
                trainMessage = trains.message || 'No train could be put on the track here';
              return train?.id;
            },
            ride(id, rideOptions = {}) {
              trainMessage = '';
              const current = stack;
              const train = trainOf(id);
              if (current?.trains === undefined || train === undefined) {
                trainMessage = 'No such train';
                return false;
              }
              if (leaveVehicle(current, true) === false) return false;
              if (!current.trains.board(train, rideOptions.role ?? 'passenger')) {
                trainMessage = current.trains.message || 'No seat on this train';
                if (mode === 'drive' || mode === 'fly') finishMode('walk');
                return false;
              }
              (current.vehicles as EarthVehicles).view = 'chase';
              return finishMode('drive');
            },
            remove(id) {
              const current = stack;
              const train = trainOf(id);
              if (current?.trains === undefined || train === undefined) return;
              if (mode === 'drive' && train.cars.includes(current.vehicles?.mountedId ?? ''))
                setMode('walk', { force: true });
              current.trains.remove(train);
            },
            uncouple() {
              const trains = stack?.trains;
              const done = trains?.uncouple() ?? false;
              trainMessage = done ? '' : (trains?.message ?? 'This view has no trains yet');
              return done;
            },
            list() {
              return stack?.trains?.list() ?? [];
            },
            status() {
              return stack?.trains?.status();
            },
          }
        : undefined;
    const view: EarthView = {
      viewer,
      input,
      controls,
      trains: trainsApi,
      get credits() {
        return earthCredits([
          ...pkg.attribution,
          ...(content?.airports?.attribution ?? []),
          ...regionalEarthAttribution(content?.worldgen?.environment),
        ]);
      },
      get mode() {
        return mode;
      },
      get boostMode() {
        return boostMode;
      },
      setBoostMode,
      get autopilot() {
        return autopilot;
      },
      setAutopilot,
      get pilotMotion() {
        return pilotMotion;
      },
      setPilotMotion(settings) {
        pilotMotion = pilotMotionTuning(settings, pilotMotion);
        // A stack built later (a re-anchor) starts from the same tuning.
        stack?.aircraft?.pilotMotion.configure(pilotMotion);
      },
      get crashCam() {
        return { enabled: crashCam.enabled, seconds: crashCam.seconds, active: crashCam.active };
      },
      setCrashCam(settings) {
        // Switched off mid-shot, the next frame cuts back (CrashCam.update).
        const next = crashCamSettings(settings, {
          enabled: crashCam.enabled,
          seconds: crashCam.seconds,
        });
        crashCam.enabled = next.enabled;
        crashCam.seconds = next.seconds;
      },
      get audio() {
        return audio?.layer;
      },
      get console() {
        return vehicleConsole;
      },
      setMode,
      setVehicleLivery(selected) {
        const current = stack;
        if (current === undefined || pending !== undefined) return false;
        const id =
          mode === 'fly'
            ? current.aircraft?.mountedId
            : mode === 'drive'
              ? current.vehicles?.mountedId
              : undefined;
        if (id === undefined) return false;
        try {
          // An owned vehicle remembers it through re-anchors (and reports `painted`).
          if (owned.has(id)) ownedApi.setLivery(id, selected);
          else if (mode === 'fly') current.aircraft?.setLivery(id, selected);
          else current.vehicles?.setLivery(id, selected);
        } catch {
          // The type carries no such variant (or no livery at all).
          return false;
        }
        return true;
      },
      vehicleStatus() {
        const current = stack;
        if (current === undefined) return undefined;
        if (mode === 'fly') {
          const flight = current.aircraft?.status();
          if (flight === undefined) return undefined;
          const livery = current.aircraft?.liveryOf(flight.id);
          return {
            kind: 'aircraft',
            ...flight,
            ...(flybyOf !== undefined && flybyOf === flight.id ? { view: 'flyby' as const } : {}),
            ...(livery !== undefined ? { livery } : {}),
          };
        }
        if (mode === 'drive' && current.vehicles?.mountedId !== undefined) {
          const vehicles = current.vehicles;
          return {
            kind: vehicles.isBoat(vehicles.mountedId as string) ? 'boat' : 'car',
            ...(vehicles.boatStatus(vehicles.mountedId as string)
              ? {
                  anchored: vehicles.boatStatus(vehicles.mountedId as string)?.anchored,
                  grounded: vehicles.boatStatus(vehicles.mountedId as string)?.grounded,
                }
              : {}),
            ...(vehicles.sailStatus(vehicles.mountedId as string) !== undefined
              ? { sails: vehicles.sailStatus(vehicles.mountedId as string) }
              : {}),
            label: vehicles.label(vehicles.mountedId as string),
            ...(vehicles.typeOf(vehicles.mountedId as string) !== undefined
              ? { type: vehicles.typeOf(vehicles.mountedId as string) as string }
              : {}),
            ...vehicles.genericIdentity(vehicles.mountedId as string),
            speed: vehicles.speed,
            heading: vehicles.heading ?? 0,
            view: flybyOf !== undefined && flybyOf === vehicles.mountedId ? 'flyby' : vehicles.view,
            waitingForTerrain: vehicles.waiting,
            ...(vehicles.driveline
              ? {
                  gear: vehicles.driveline.gear,
                  rpm: vehicles.driveline.rpm,
                  assist: vehicles.driveline.assist,
                  surfaceGrip: vehicles.driveline.surfaceGrip,
                }
              : {}),
            ...(vehicles.snow
              ? { snowDepth: vehicles.snow.depth, stuck: vehicles.snow.stuck }
              : {}),
            ...(vehicles.blocked ? { blocked: true } : {}),
            ...(vehicles.liveryOf(vehicles.mountedId as string) !== undefined
              ? { livery: vehicles.liveryOf(vehicles.mountedId as string) as string }
              : {}),
            // Its model loaded, the speedometer draws (`mountedInstruments`).
            instruments:
              vehicles.consoleSubject() !== undefined
                ? [
                    {
                      kind: 'speed',
                      unit: vehicles.isBoat(vehicles.mountedId as string) ? 'kt' : speedUnit,
                    },
                  ]
                : [],
          };
        }
        return undefined;
      },
      setThrottle(power) {
        stack?.aircraft?.setPower(power);
      },
      setInstrumentCanvas(canvas) {
        if (canvas === instrumentCanvas || disposed) return;
        instrumentDisplay?.dispose();
        instrumentCanvas = canvas;
        instrumentDisplay =
          canvas === undefined ? undefined : createAircraftInstrumentDisplay(canvas);
      },
      setMapDestination(destination) {
        mapDestination =
          destination === undefined ||
          !Number.isFinite(destination.latitude) ||
          !Number.isFinite(destination.longitude)
            ? undefined
            : {
                latitude: destination.latitude,
                longitude: destination.longitude,
                ...(destination.label !== undefined ? { label: destination.label } : {}),
              };
      },
      mapDestination: () => (mapDestination === undefined ? undefined : { ...mapDestination }),
      recover() {
        return recoverMounted(stack);
      },
      eject() {
        const current = stack;
        return current !== undefined && ejectFrom(current);
      },
      parachute() {
        return underCanopy() ? chute?.parachute.status() : undefined;
      },
      riding() {
        return ridingNow() ? toRiding(rides.status()) : undefined;
      },
      flyTo(target, flyOptions = {}) {
        deferredMode = undefined;
        if (mode !== 'orbit') setMode('orbit', { force: true });
        const far = Math.abs(target.latitude - frameLatitude) > REANCHOR_DEGREES;
        // Read the destination's terrain while the camera travels: same frame only (a far hop
        // re-anchors, and the new stack streams it), and only past what the view already holds.
        if (!far) {
          const from = camera();
          const [fx, fz] = toWorld(from.latitude, from.longitude);
          const [tx, tz] = toWorld(target.latitude, target.longitude);
          if (Math.hypot(tx - fx, tz - fz) * metersPerUnit > 1_000)
            void prefetchPoints([target]).catch(() => undefined);
        }
        pendingAnchor = far || options.terrainSource !== undefined ? target : undefined;
        orbit.flyTo(orbitTarget(target), flyOptions);
      },
      jumpTo(target) {
        deferredMode = undefined;
        // A new place arrives like a first view: hold the level until it has loaded.
        settleSince = performance.now();
        settleStarted = false;
        if (mode !== 'orbit') setMode('orbit', { force: true });
        orbit.set(orbitTarget(target));
        if (
          Math.abs(target.latitude - frameLatitude) > REANCHOR_DEGREES ||
          options.terrainSource !== undefined
        )
          reanchor(target);
      },
      getCamera: camera,
      project(point) {
        const [x, z] = toWorld(point.latitude, point.longitude);
        const ground = groundHeight(x, z);
        if (ground === undefined) return undefined;
        const screen = projectWorldToScreen(renderer, [x, ground + (point.altitude ?? 0), z]);
        return { x: screen.x, y: screen.y, visible: screen.visible };
      },
      lineOfSight(from, to) {
        const at = (point: EarthDirectedPoint): [number, number, number] | undefined => {
          const [x, z] = toWorld(point.latitude, point.longitude);
          const ground = groundHeight(x, z);
          return ground === undefined ? undefined : [x, ground + (point.altitude ?? 1.7), z];
        };
        const a = at(from);
        const b = at(to);
        return a === undefined || b === undefined || lineOfSight(a, b);
      },
      toWorld,
      toGeo: toLatLon,
      groundHeight(latitude, longitude) {
        const [x, z] = toWorld(latitude, longitude);
        return groundHeight(x, z);
      },
      waterAt(latitude, longitude) {
        const [x, z] = toWorld(latitude, longitude);
        // The drawn water is known only once the tiles there are on screen with their layers:
        // before that (and while a finer level replaces them) a lake not yet drawn read as dry.
        if (!options.waterAt && stack?.stream.isAreaReady(x, z, 0) !== true) return undefined;
        refreshWalkWater();
        return waterSurfaceAt(x, z);
      },
      groundAt(latitude, longitude) {
        const [x, z] = toWorld(latitude, longitude);
        return stack?.groundSurface.at(x, z);
      },
      walker: walkerApi,
      observer: {
        set: (next) => observerRig.set(next, performance.now()),
        pose: () => observerRig.pose(),
        get look() {
          return { heading: observerRig.look.heading, pitch: observerRig.look.pitch };
        },
        get looking() {
          return observerRig.looking;
        },
        recenter: () => observerRig.recenter(),
        clear: () => observerRig.clear(),
      },
      vehicles: ownedApi,
      actors: actorDirector.api,
      dioramas: dioramaDirector,
      overrides: overridesApi,
      courses,
      emitters,
      cableways,
      buildingAt({ latitude, longitude, radius = 6 }) {
        const [x, z] = toWorld(latitude, longitude);
        const hit = stack?.worldgen?.buildingsNear(x, z, radius, { limit: 1 })[0];
        return hit === undefined ? undefined : earthBuildingHit(hit, toLatLon, 1, [x, z]);
      },
      buildings: (query) => queryEarthBuildings(stack?.worldgen, query, toWorld, toLatLon),
      async findBuildings(query, findOptions = {}) {
        const signal = findOptions.signal;
        const timeoutMs = findOptions.timeoutMs ?? 20_000;
        const started = performance.now();
        // A re-anchor under way builds the stack this is answered from.
        while (anchoring !== undefined) {
          if (signal?.aborted) throw new DOMException('findBuildings aborted', 'AbortError');
          await Promise.race([anchoring, new Promise((resolve) => setTimeout(resolve, 250))]);
          if (performance.now() - started > timeoutMs)
            throw new DOMException(`findBuildings timed out after ${timeoutMs} ms`, 'TimeoutError');
        }
        const current = stack;
        if (current === undefined) return [];
        const search = current.buildingSearch;
        if (search === undefined)
          return queryEarthBuildings(current.worldgen, query, toWorld, toLatLon);
        const level = search.detail.level;
        return findEarthBuildings(
          {
            ...search,
            ...(current.worldgen !== undefined
              ? {
                  resident: {
                    has: (address) => current.worldgen?.hasBuildingTile(address) === true,
                    hits: (resident) => {
                      const [x, z] = toWorld(resident.latitude, resident.longitude);
                      const radius = resident.radius ?? 30;
                      return (
                        current.worldgen?.buildingsNear(x, z, radius, { minLevel: level }) ?? []
                      ).map((hit) => earthBuildingHit(hit, toLatLon, 1, [x, z]));
                    },
                  },
                }
              : {}),
          },
          query,
          {
            ...(signal !== undefined ? { signal } : {}),
            timeoutMs: Math.max(0, timeoutMs - (performance.now() - started)),
          },
        );
      },
      survey: (query) => surveyAt(query),
      fitSite(request) {
        const reach =
          request.radius ??
          Math.hypot(request.size?.max?.[0] ?? 0, request.size?.max?.[1] ?? 0) + 40;
        const [longitude, latitude] = request.seed.center;
        const survey = surveyAt({
          latitude,
          longitude,
          radius: Math.max(SURVEY_RADIUS, Math.min(SURVEY_MAX_RADIUS, reach)),
        });
        return fitSite(survey, {
          ...request,
          groundHeight:
            request.groundHeight ??
            ((lat, lon) => {
              const [x, z] = toWorld(lat, lon);
              return groundHeight(x, z);
            }),
        });
      },
      locate({ latitude, longitude, heading, streetRadius, street }) {
        if (stack === undefined) return {};
        const [x, z] = toWorld(latitude, longitude);
        const found = stack.locator.locate(x, z, {
          ...(heading !== undefined ? { heading } : {}),
          ...(streetRadius !== undefined ? { streetRadius } : {}),
          ...(street !== undefined ? { street } : {}),
        });
        const geo = ({ x: lx, z: lz, ...label }: LocatedLabel): EarthLocality => ({
          ...label,
          ...toLatLon(lx, lz),
        });
        return {
          ...(found.street !== undefined ? { street: found.street } : {}),
          ...(found.locality !== undefined ? { locality: geo(found.locality) } : {}),
          ...(found.district !== undefined ? { district: geo(found.district) } : {}),
        };
      },
      airfields,
      interactable,
      portals: {
        list: () => portals.list(),
        travel: (id, stop, travelOptions) =>
          mode === 'walk' && pending === undefined && !underCanopy()
            ? portals.travel(id, stop, travelOptions)
            : false,
        get transit() {
          return portals.transit;
        },
        cancel: () => portals.cancel(),
        skip: () => portals.skip(),
      },
      rides: {
        list: () => rides.list(walker.feet),
        board: (id) =>
          mode === 'walk' &&
          pending === undefined &&
          !underCanopy() &&
          walker.ready &&
          portals.transit === undefined
            ? rides.board(walker.feet, walkerEye(), id)
            : false,
        leave: (leaveOptions) => (ridingNow() ? rides.leave(leaveOptions) : false),
        setView: (next) => {
          if (next === 'outside' && !actorDirector.hasAvatar) return;
          rides.setView(next);
        },
      },
      stage: earthViewStage(stagePlayer, {
        runway: (id) => airfields.runway(id),
        types: content?.types,
      }),
      setViewInsets(insets, insetOptions) {
        // On the frame clock: the transition starts from the frame last drawn.
        viewInsets.set(insets, last, insetOptions);
      },
      get viewInsets() {
        return viewInsets.target;
      },
      setInteraction(settings) {
        interaction = {
          ...interaction,
          ...(settings.reach !== undefined ? { reach: settings.reach } : {}),
          ...(settings.pedestrians !== undefined ? { pedestrians: settings.pedestrians } : {}),
          ...(settings.pedestrianPresets !== undefined
            ? {
                pedestrianPresets:
                  settings.pedestrianPresets === null ? null : [...settings.pedestrianPresets],
              }
            : {}),
          ...(settings.offer !== undefined
            ? { offer: settings.offer === null ? null : { ...settings.offer } }
            : {}),
        };
      },
      setMarkers(next) {
        markerSpecs = next.map((spec) => ({ ...spec }));
        placeMarkers();
      },
      markerScreenPosition: (id) => markers.screenPosition(id),
      on(event, handler) {
        const set = listeners[event] as Set<typeof handler> | undefined;
        // A host feature-detects an event by subscribing: one this view lacks never fires.
        if (set === undefined) return () => {};
        set.add(handler);
        return () => {
          set.delete(handler);
        };
      },
      async whenIdle() {
        while (anchoring !== undefined) await anchoring;
        await stack?.stream.whenIdle();
      },
      readiness(readinessOptions = {}) {
        const current = stack;
        if (current === undefined || anchoring !== undefined)
          return { ready: false, viewer: false, tiles: 0, complete: 0, structures: 0, models: 0 };
        const radius = Math.max(1, readinessOptions.radius ?? 400);
        const near = current.stream.viewCoverage([radius])[0];
        const tiles = near?.tiles ?? 0;
        const complete = near?.complete ?? 0;
        const structures = current.worldgen?.structuresPending(radius) ?? 0;
        // A playback waits for its scenes as for the vehicle its player rides: both are in shot.
        const models =
          (current.vehicles?.presentPending ?? 0) +
          (current.aircraft?.presentPending ?? 0) +
          (player !== undefined
            ? dioramaDirector.loading + (airportPopulation?.planning === true ? 1 : 0)
            : 0);
        // A mode asked for and not yet entered waits in orbit (`pending`) for its ground; an
        // observer is in place once the host has fed it a pose.
        const viewer =
          pending === undefined &&
          (mode !== 'walk' || walker.ready) &&
          (mode !== 'observe' || observerRig.where() !== undefined);
        return {
          // No tiles selected yet is a stream that has not started, not a finished one.
          ready: viewer && tiles > 0 && complete === tiles && structures === 0 && models === 0,
          viewer,
          tiles,
          complete,
          structures,
          models,
        };
      },
      reserveMemory(bytes) {
        const release = renderer.admission.reserve(bytes);
        try {
          if (bytes > 0) stack?.stream.refreshMemoryUsage(new Set());
          return release;
        } catch (error) {
          release();
          throw error;
        }
      },
      stats(query) {
        const streamStats = stack?.stream.stats();
        const terrainMemory = stack?.stream.pressure();
        const renderStats = renderer.stats();
        return {
          mode,
          frames,
          qualityLevel: level,
          worldQualityLevel: worldLevel,
          regionalLook: {
            ...earthRegionalLook(stack?.worldgen?.environment, pose.position[0], pose.position[2]),
            water: `#${water.color.getHexString()}`,
          },
          qualityCalibrating: automatic && !calibrated,
          ...(qualityReason !== undefined ? { qualityReason } : {}),
          memoryPressure: (terrainMemory?.displayedBytes ?? 0) / memoryBudget,
          ...(terrainMemory ? { terrainMemory } : {}),
          ...(query?.resources
            ? {
                resources: earthResourceReport({
                  renderer,
                  canvas,
                  terrain: terrainMemory,
                  worldgenCacheBytes: stack?.worldgen?.stats().cache?.bytes,
                  materialLayerBytes: stack?.worldgen?.materialLayerBytes(),
                  semanticCache: sharedWorkers?.semanticCache,
                  buildings: lodPolicy.buildings,
                }),
              }
            : {}),
          displayedTiles: streamStats?.displayed ?? 0,
          loadingTiles: (streamStats?.loading ?? 0) + (streamStats?.loadingLayers ?? 0),
          preloadingTiles: streamStats?.preloading ?? 0,
          preloadedTiles: streamStats?.preloaded ?? 0,
          failedTiles: (streamStats?.failed ?? 0) + (streamStats?.failedLayers ?? 0),
          maxDisplayedLevel: streamStats?.maxDisplayedLevel,
          markers: markers.ids().length,
          drawCalls: renderStats.drawCalls,
          triangles: renderStats.triangles,
          frameLatitude,
          ...(stack?.ambient !== undefined ? { ambient: stack.ambient.stats() } : {}),
          ...(stack?.wildlife !== undefined ? { wildlife: stack.wildlife.stats() } : {}),
          ...(stack?.harbors !== undefined ? { harbors: stack.harbors.stats() } : {}),
          ...(stack?.worldgen?.structureStats()
            ? { structures: stack.worldgen.structureStats() }
            : {}),
          ...(overrideSet.list().length > 0 || (streamStats?.refreshingLayers ?? 0) > 0
            ? {
                overrides: {
                  count: overrideSet.list().length,
                  refreshing: streamStats?.refreshingLayers ?? 0,
                },
              }
            : {}),
          ...(stack?.worldgen !== undefined
            ? (() => {
                const generated = (stack.worldgen as EarthWorldgen).stats();
                return {
                  worldgen: {
                    tiles: generated.tiles,
                    buildings: generated.buildings,
                    standIns: generated.boxes,
                  },
                };
              })()
            : {}),
        };
      },
      cacheStats() {
        const prefetch = stack?.prefetcher?.stats();
        return {
          ...(options.byteCache !== undefined ? { cache: options.byteCache.stats() } : {}),
          ...(prefetch !== undefined ? { prefetch } : {}),
        };
      },
      prefetch: (points, prefetchOptions = {}) => prefetchPoints(points, prefetchOptions.signal),
      get ambientEnabled() {
        return ambientOn;
      },
      setAmbientEnabled(enabled) {
        if (ambientSettings === undefined) return;
        ambientOn = enabled;
        stack?.ambient?.setEnabled(enabled);
        stack?.wildlife?.setEnabled(enabled);
        stack?.harbors?.setEnabled(enabled);
      },
      get ambientDensity() {
        return ambientSettings === undefined ? 0 : ambientDensity(ambientSettings);
      },
      setAmbientDensity(density) {
        if (ambientSettings === undefined || !Number.isFinite(density)) return;
        ambientSettings.density = Math.max(0, Math.min(1, density));
        stack?.ambient?.setDensity(ambientSettings.density);
      },
      setTrafficClosures(closures) {
        if (disposed) return;
        trafficClosures = closures.map((closure) => ({ ...closure, line: [...closure.line] }));
        stack?.ambient?.setClosures(trafficClosures, toWorld);
        stack?.vehicles?.setCleared(closedToCars(toWorld));
      },
      get quality() {
        return requestedQuality;
      },
      setQuality,
      recorder,
      playback: player,
      get weather() {
        return weather;
      },
      get cameraLens() {
        return lensWanted === undefined ? undefined : { ...lensWanted };
      },
      setCameraLens(next) {
        lensWanted = next === false ? undefined : resolveLens(next);
        applyCameraLens();
      },
      setSkyClock(next) {
        skyClock = next === undefined ? undefined : resolveSkyClock(next);
      },
      skyClock() {
        if (skyClock === undefined) return undefined;
        return {
          utcMs: skyClock.utcMs,
          rate: skyClock.rate,
          sunAltitudeDeg: skyClockShown ? renderer.sky?.frame.earth?.sun.altitudeDeg : undefined,
        };
      },
      setWeather(next) {
        weather = next;
        renderer.setWeather(next);
        applyHaze(next);
        const world = stack?.world;
        if (world === undefined) return;
        if (next === undefined) {
          if (world.exists(WEATHER_ENTITY)) world.destroy(WEATHER_ENTITY);
        } else if (world.exists(WEATHER_ENTITY)) world.set(WEATHER_ENTITY, Weather, next);
        else world.spawnRaw({ weather: next }, WEATHER_ENTITY);
      },
      setCovered(cover) {
        const next = coverFocus(cover);
        if (next?.radius === covered?.radius) return;
        covered = next;
        // The frame it uncovers is drawn at once.
        coveredDrawAt = Number.NEGATIVE_INFINITY;
        stack?.stream.setFocus(covered);
      },
      setPaused(next) {
        manuallyPaused = next;
        updatePaused();
      },
      dispose: disposeAll,
    };
    handle = view;
    return view;
  } catch (error) {
    disposeAll();
    throw error;
  }
}
