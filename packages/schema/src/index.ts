import './pack';
import './source-bundle';
import './controllers';

export * from './actuators';
export * from './aircraft';
export * from './aircraft-gear';
export * from './aircraft-lights';
export type {
  AssetBounds,
  AssetCollision,
  AssetHull,
  AssetRuntimeLod,
  AssetRuntimeLods,
  AssetSidecar,
  AssetStats,
  AssetTrimeshHeader,
} from './assets';
export { decodeCollisionTrimesh, encodeCollisionTrimesh } from './assets';
export type {
  AudioAmbienceLayer,
  AudioCondition,
  AudioEnvironmentData,
  AudioEventRule,
  AudioFootsteps,
  AudioMusicSpec,
  AudioScalar,
  AudioSignalBinding,
  AudioSignalDrive,
  AudioSourceData,
  AudioTrigger,
  AudioWhen,
  AudioZoneData,
  SoundbankDoc,
  SoundEntry,
  SoundProfile,
  SoundProfileCabin,
  SoundProfileLayer,
  SoundProfileMatch,
  SoundProfilePerspective,
  SoundProfilesDoc,
  SoundSource,
  SoundSpatial,
} from './audio';
export {
  AUDIO_BUS_PATTERN,
  AUDIO_BUSES,
  AUDIO_SIGNALS,
  audioEnvironmentSchema,
  audioSignalBindingSchema,
  audioSignalBindings,
  audioSignalDriveSchema,
  audioSignalIssues,
  audioSignalRefs,
  audioSoundRefs,
  audioSourceSchema,
  audioWhenSchema,
  audioZoneSchema,
  resolveSoundProfile,
  SOUND_ID_PATTERN,
  SOUND_PROFILES_EXAMPLE,
  SOUNDBANK_EXAMPLE,
  soundbankSchema,
  soundProfilesSchema,
  validateSoundbank,
  validateSoundProfiles,
} from './audio';
export type {
  BoatData,
  BoatInputData,
  BoatSpec,
  BoatStateData,
  WaterSettings,
  WaterWave,
} from './boats';
export { waterSettingsSchema } from './boats';
export { BOOST_SPEED_MULTIPLIER, boostSpeedMultiplier } from './boost';
export type { CameraTrackDoc, CameraTrackKeyframe, SceneCameraTrack } from './camera-track';
export { cameraTrackSchema, sceneCameraTrackSchema } from './camera-track';
export type { PayloadCheck } from './commands';
export { commandPayloadValidator, compileCommandPayload } from './commands';
export type {
  ComponentEntry,
  ComponentMeta,
  ComponentRegistry,
  ComponentSummary,
  ComponentValidateOptions,
  DeclaredComponent,
  RegisterComponentOptions,
  RenderableKindMeta,
} from './components';
export {
  componentIssues,
  componentMapIssues,
  componentNames,
  createComponentRegistry,
  getComponent,
  listComponents,
  listRenderableKinds,
  registerComponent,
  registerDeclaredComponents,
  registerRenderableKind,
  unregisterComponent,
} from './components';
export type {
  ControllerControl,
  ControllerControlType,
  ControllerDescriptor,
  ControllerHidUsage,
  ControllerKind,
  ControllerLayout,
  ControllerMatch,
  ControllerRole,
  InputControlBinding,
  InputControlCalibration,
  InputDeviceSettings,
  InputKeyboardSettings,
  InputModeSettings,
  InputSettings,
} from './controllers';
export {
  CONTROLLER_ROLES,
  controllerControlReadsAxis,
  controllerControlSchema,
  controllerDescriptorIssues,
  controllerDescriptorSchema,
  controllerLayoutSchema,
  inputSettingsIssues,
  inputSettingsSchema,
} from './controllers';
export type { ConvectionCell, ConvectionColumn, ConvectionSample } from './convection';
export {
  CONVECTION_MODULATION,
  CONVECTION_WAVES,
  cloudPatternOffset,
  convectionAt,
  convectionCells,
  convectionCellsNear,
  convectionField,
  convectionModulation,
  convectionThreshold,
  convectionThresholdSlope,
  convectionTopMin,
} from './convection';
export type { EnvironmentPresetName, EnvironmentPresetValues } from './environment-presets';
export {
  ENVIRONMENT_PRESET_NAMES,
  ENVIRONMENT_PRESETS,
  resolveEnvironmentPreset,
} from './environment-presets';
export type { SchemaKind, SchemaKindMap, ValidateOptions } from './formats';
export { detectKind, validate, validateByKind } from './formats';
export type {
  GlassData,
  GlassImpact,
  GlassImpactEvent,
  GlassMaterial,
  GlassRelease,
  GlassStateData,
  GlassSurfaceSpec,
  GlassSurfaceState,
} from './glass';
export { glassImpactSchema, glassSchema, glassStateSchema, glassSurfaceSchema } from './glass';
export type {
  GamepadAxisBinding,
  GamepadButtonBinding,
  InputDevice,
  InputHatDirection,
  InputProfile,
} from './input';
export { inputProfileIssues, inputProfileSchema } from './input';
export type {
  ValidationFailure,
  ValidationIssue,
  ValidationResult,
  ValidationSuccess,
} from './issues';
export { blockingIssues, formatIssues, noticeIssues } from './issues';
export type { JsonObject, JsonPrimitive, JsonValue } from './json';
export * from './livery';
export { deepMergeJson } from './merge';
export type {
  ModelSignalExpression,
  ModelSignalOperand,
  ModelSignalOperator,
} from './model-signal-expressions';
export { modelSignalDerivedSchema, modelSignalExpressionSchema } from './model-signal-expressions';
export type { ModelSignalBinding, ModelSignalSource, ModelSignalSpec } from './model-signals';
export { modelSignalSpecSchema, modelSignalsSchema } from './model-signals';
export type {
  PackBlock,
  PackEntry,
  PackIndex,
  PackIndexEntry,
  PackManifest,
  PackSourceConfig,
} from './pack';
export { PACK_MANIFEST_ENTRY, PACK_RESERVED_PREFIX } from './pack';
export type {
  ControllerData,
  CueEntry,
  CuesData,
  HudCaption,
  HudData,
  HudItem,
  HudMessage,
  MoverData,
  PathData,
  PathStart,
  PlayAction,
  PlayCondition,
  PlayTrigger,
  PlayVec3,
  RuleEntry,
  RulesData,
  TriggerData,
  TweenStart,
  VarsData,
} from './play';
export {
  controllerSchema,
  cuesSchema,
  hudSchema,
  moverSchema,
  parseValueRef,
  pathSchema,
  playActionSchema,
  playTriggerSchema,
  rulesSchema,
  SELECT_OPS,
  selectConditionSchema,
  triggerSchema,
  varsSchema,
} from './play';
export type {
  CommandMessage,
  ControlAction,
  ControlMessage,
  DeltaMessage,
  DiagMessage,
  KernelInbound,
  KernelOutbound,
  KeyframeMessage,
  MessageLink,
  ReadyMessage,
} from './protocol';
export type { LegacySchemaVersion, SchemaEntry, SchemaMeta, SchemaSummary } from './registry';
export {
  getLegacySchema,
  getSchema,
  jsonSchemaId,
  listSchemas,
  registerLegacySchema,
  registerSchema,
  SCHEMA_ID_BASE,
  schemaKinds,
} from './registry';
export type { ResolvedEntityType, ResolvedTypes, SceneResolveOptions } from './scene-resolve';
export { resolveEntityComponents, resolvePrefab } from './scene-resolve';
export type {
  CustomSkyData,
  EarthObserver,
  EarthSkyData,
  SkyAppearance,
  SkyBodyData,
  SkyData,
  SkyPalette,
  SkyTime,
} from './sky';
export { skySchema } from './sky';
export type {
  SourceBundle,
  SourceBundleModel,
  SourceBundleNamedFile,
} from './source-bundle';
export type { TypeIndex, TypeIndexEntry } from './type-registry';
export {
  buildTypeIndex,
  checkTypes,
  findReservation,
  namespaceCovers,
  resolveAllTypes,
  resolveType,
  sceneTypeRefIssues,
} from './type-registry';
export type {
  Assertion,
  AssertionDoc,
  Command,
  CommandQueueState,
  ComponentMap,
  ContentIdentity,
  ContentIdentityEntry,
  CustomComponentDecl,
  Delta,
  EngineEvent,
  EntityId,
  EntityTypeDef,
  EventAssertion,
  InputEmitRule,
  Keyframe,
  NamespaceReservation,
  Prefab,
  ProjectManifest,
  ProjectPackRef,
  Quat,
  ReplayFixture,
  RngState,
  SceneAmbient,
  SceneAmbientKind,
  SceneCamera,
  SceneCommandDef,
  SceneEntity,
  SceneInput,
  SceneManifest,
  ScenePhysics,
  SceneTerrainRef,
  ScriptRef,
  SelectAssertion,
  SelectOp,
  TypesDoc,
  Vec3,
} from './types';
export {
  parseIgnoringUnknownKeys,
  removeUnknownKeys,
  safeParseIgnoringUnknownKeys,
} from './unknown-keys';
export type { VehicleInteriorBinding, VehicleInteriorSpec } from './vehicle-interior';
export { vehicleInteriorSchema } from './vehicle-interior';
export type {
  CycleSpec,
  CycleStance,
  HandlebarSpec,
  RailVehicleProfile,
  RailVehicleSpec,
  RunnerSpec,
  VehicleBodyStyle,
  VehicleCollisionPart,
  VehicleDamageState,
  VehicleData,
  VehicleKind,
  VehiclePlacement,
  VehiclePlateMount,
  VehiclePowertrainSpec,
  VehicleSpec,
  VehicleVisualSpec,
} from './vehicles';
export type {
  CloudSheetData,
  CloudType,
  HighCloudType,
  MiddleCloudType,
  ResolvedCloudSheet,
  ResolvedClouds,
  ResolvedSnowCover,
  ResolvedWeather,
  SnowCoverData,
  SnowCoverSample,
  WeatherData,
  WeatherProfile,
} from './weather';
export {
  cumulusBaseAltitude,
  resolveSnowCover,
  resolveWeather,
  snowCoverAt,
  snowWalkingPace,
  weatherProfile,
  weatherSchema,
} from './weather';
export { nearest, nearestWithDistance } from './zod-issues';
