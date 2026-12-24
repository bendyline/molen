// Escape hatch: the exact pinned three.js, so consumers drop to raw three without a second,
// possibly-mismatched install. See docs-src/guide/three-surface.md.

export type {
  CloudType,
  CustomSkyData,
  EarthObserver,
  EarthSkyData,
  ResolvedWeather,
  SkyAppearance,
  SkyBodyData,
  SkyData,
  SkyPalette,
  SkyTime,
  WeatherData,
  WeatherProfile,
} from '@bendyline/molen-schema';
export { resolveWeather, weatherProfile } from '@bendyline/molen-schema';
export * as THREE from 'three';
export type {
  AdaptiveQualityChange,
  AdaptiveQualityOptions,
  AdaptiveQualityReason,
  AdaptiveQualitySample,
  AdaptiveQualityStats,
} from './adaptive-quality';
export { AdaptiveQualityController } from './adaptive-quality';
export type { AssetProvider, LoadedGltf, UrlAssetProviderOptions } from './assets';
export { AssetCache, createUrlAssetProvider } from './assets';
export type {
  AssetOptions,
  ClientOptions,
  MolenClient,
  MountExperienceOptions,
  MountedExperience,
} from './client';
export {
  createClient,
  createSnapshotViewer,
  createViewer,
  localCommand,
  mountExperience,
} from './client';
export type {
  ClientCore,
  ClientCoreOptions,
  ClientDiagCode,
  ClientError,
  Unsubscribe,
} from './client-core';
export { createClientCore } from './client-core';
export type {
  AdmissionBacklog,
  AdmissionOptions,
  AdmissionSample,
  FrameAdmissionOptions,
  SceneAdmission,
} from './frame-admission';
export { FrameAdmissionQueue } from './frame-admission';
export type { InputBindings, InputGamepad, InputKeyEvent, InputMapOptions } from './input';
export {
  InputMap,
  inputHatPoints,
  inputHatPosition,
  normalizeInputAxis,
  resolveAction,
} from './input';
export type { InterpTransform } from './interpolation';
export { InterpolationBuffer } from './interpolation';
export { applyLivery, type LiveryVisual, liveryGraphicTexture } from './livery';
export { createIndexedDbMaterialStore } from './material-store';
export { lerp3, nlerp4 } from './math';
export type { ModelSignals, ModelSignalVisual } from './model-signals';
export { createModelSignalVisual, readModelSignals } from './model-signals';
export { observePageActivity } from './page-activity';
export type { CameraTarget, InputRuleOptions } from './scene-bindings';
export { applyInputRules, applySceneCamera, followCameraPose } from './scene-bindings';
export type { CelestialPosition, EarthSkyState } from './sky/astronomy';
export { evaluateEarthSky, skyTimeMs, starDirection } from './sky/astronomy';
export {
  decodeStarCatalog,
  decodeStarCatalogRows,
  encodeStarCatalog,
  type StarCatalogRow,
} from './sky/star-catalog';
export type { SkyFrame, SkyStar, SkyVisualOptions } from './sky/visual';
export { defaultSkyPalette, SkyVisual } from './sky/visual';
export type { LightData, Renderable, SceneBackend } from './sync';
export { SceneMirror } from './sync';
export type { SceneOptimizationOptions } from './three/backend';
export { computeClipTime, ThreeSceneBackend } from './three/backend';
export type { EnvironmentData } from './three/environment';
export { applyEnvironment, defaultEnvironment } from './three/environment';
export type { FarShadowInfo } from './three/far-shadow';
export type { BloomSettings, ContactShadowSettings } from './three/frame-effects';
export {
  BLOOM_DEFAULTS,
  CONTACT_SHADOW_DEFAULTS,
  resolveBloom,
  resolveContactShadows,
} from './three/frame-effects';
export type { GpuFrameTimer, GpuFrameTimerOptions } from './three/gpu-frame-timer';
export { createGpuFrameTimer } from './three/gpu-frame-timer';
export type { GradeSettings } from './three/grade';
export { GRADE_DEFAULTS, resolveGrade } from './three/grade';
export type { GroupDrawListInfo } from './three/group-draw-lists';
export type { HazeSettings } from './three/haze';
export { HAZE_DEFAULTS } from './three/haze';
export {
  type HiddenCullingInfo,
  RENDER_SOLIDS,
  type RenderSolids,
  SOLID_HEADER,
} from './three/hidden-culling';
export {
  INSTANCE_BATCH_COLOR,
  INSTANCE_BATCH_MATRIX_COLUMNS,
  InstanceBatch,
  InstanceMatrixAttribute,
  isInstanceBatch,
  isInstanceBatchGeometry,
} from './three/instance-batch';
export type {
  KindContext,
  KindHandle,
  KindView,
  MirrorReader,
  RenderableKind,
} from './three/kinds';
export type {
  LampFieldBeam,
  LampFieldOptions,
  LampFieldTone,
  LampFieldUniforms,
  LampFieldView,
} from './three/lamp-field';
export {
  LAMP_FIELD_ACCENT_NEAR,
  LAMP_FIELD_ACCENT_SLOTS,
  LAMP_FIELD_BEAM_VECTORS,
  LAMP_FIELD_FIRST_ACCENT,
  LAMP_FIELD_KIND_STEP,
  LAMP_FIELD_KINDS,
  LAMP_FIELD_MAX_BEAMS,
  LAMP_FIELD_MAX_LAMPS,
  LampField,
  lampFieldStrength,
} from './three/lamp-field';
export type { LensSettings } from './three/lens';
export { LENS_DEFAULTS, resolveLens } from './three/lens';
export type { DecoderConfig } from './three/loaders';
export { createGltfLoader } from './three/loaders';
export { MaterialResolver, materialFromBaked } from './three/materials';
export { castMoving, MOVING_CASTERS } from './three/moving-casters';
export type { NearShadowInfo } from './three/near-shadow';
export type {
  NightScheduleClass,
  NightState,
  NightUniforms,
} from './three/night';
export {
  createNightUniforms,
  NIGHT_SCHEDULE_CLASSES,
  NIGHT_SCHEDULE_SLOTS,
  NIGHT_SCHEDULES,
  nightScheduleAt,
  nightScheduleIndex,
  writeNightUniforms,
} from './three/night';
export {
  createNightGlow,
  createNightGlowGeometry,
  createNightGlowMaterial,
  createNightGlowMaterialAsync,
  NIGHT_GLOW_AT,
  NIGHT_GLOW_STRIDE,
  NIGHT_GLOW_TINT,
} from './three/night-glow';
export type { ReflectionProbeInfo, ReflectionSubject } from './three/reflection-probe';
export { reflectsSurroundings } from './three/reflection-probe';
export {
  boxOutsideView,
  expandRenderBounds,
  markRenderBoundsChanged,
  RENDER_BOUNDS,
  RENDER_BOUNDS_STALE,
  RENDER_MATRICES_STALE,
  viewProjection,
} from './three/render-bounds';
export {
  castStructure,
  type PartitionOptions,
  partitionIndex,
  partsBounds,
  partsOf,
  RENDER_PARTS,
  type RenderLevel,
  type RenderParts,
  type ShadowLevel,
} from './three/render-parts';
export type {
  AutoWorldOriginOptions,
  CameraPose,
  RendererBackend,
  RendererBackendPreference,
  RendererOptions,
  ThreeRenderer,
  TopDownOrtho,
} from './three/renderer';
export { nextWorldOrigin, orthoFrustum, Renderer } from './three/renderer';
export type { ScreenReflectionSettings, ScreenReflectionSurface } from './three/screen-reflections';
export {
  enableScreenReflections,
  resolveScreenReflections,
  SCREEN_REFLECTION_DEFAULTS,
} from './three/screen-reflections';
export type { ShadowFocus, ShadowQuality } from './three/shadow-focus';
export { castOnly, SHADOW_ONLY_LAYER } from './three/shadow-only';
export type { SkyReflectionFilter, SkyReflectionState } from './three/sky-reflections';
export {
  createWebGlSkyReflectionFilter,
  mirroredSky,
  reflectionStateFromLights,
  SKY_MIRROR_GRADIENT,
  SkyReflections,
} from './three/sky-reflections';
export {
  SMALL_CASTER,
  type SmallCastersInfo,
  type SmallCastersSetInfo,
} from './three/small-casters';
export type { StaticBatchOptions } from './three/static-batches';
export type { ShadowSubject, SubjectShadowInfo } from './three/subject-shadow';
export { measureShadowSubject } from './three/subject-shadow';
export type {
  MaterialLayers,
  TextureLayerFormat,
  TextureLayersOptions,
} from './three/texture-layers';
export {
  createMaterialLayers,
  supportsTextureLayers,
  TextureLayers,
} from './three/texture-layers';
export type { AmbientOcclusionOptions } from './three/webgpu-ambient-occlusion';
export type { CloudPeak } from './weather/cloud-formations';
export type { CloudQuality } from './weather/clouds';
export {
  CLEAR_CLOUD_LIGHT,
  type CloudLight,
  type CloudLightGains,
  type CloudLightLayer,
  cloudExposure,
  cloudLight,
  cloudLightGains,
} from './weather/light';
export type { WeatherVisualOptions } from './weather/visual';
export { WeatherVisual } from './weather/visual';
