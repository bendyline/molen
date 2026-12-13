// @bendyline/molen-kernel/world — the ECS `World` and core components without the scripting
// runtime. The package root also exports script Compartments, which load SES and lock down the
// host realm's intrinsics on import; a page that embeds molen next to other code (running
// vehicles or figures on the main thread, say) imports from here instead so the host page is
// never hardened. Everything here is also re-exported from the root.

export type { JsonObject, JsonPrimitive, JsonValue } from '@bendyline/molen-schema';
export type {
  AudioMusicPayload,
  AudioPlayOptions,
  AudioPlayPayload,
  AudioScriptApi,
  AudioStopPayload,
} from './audio';
export {
  AUDIO_MUSIC,
  AUDIO_PLAY,
  AUDIO_STOP,
  AudioEnvironment,
  AudioSource,
  AudioZone,
  audioEnvironmentOf,
  audioScriptApi,
} from './audio';
export { BoostMode, type BoostModeData, isBoostMode, setBoostMode } from './boost';
export type { ComponentType, LifetimeData, TransformData } from './component';
export {
  componentDefaults,
  componentHandle,
  defineComponent,
  Lifetime,
  Transform,
} from './component';
// The hierarchy's components: capability packages (figures) attach and parent entities with them.
export { LocalTransform, Parent, type ParentData } from './gameplay';
export type { Rng } from './rng';
export { createRng, rngFromState, seedToInt } from './rng';
// The tape records a main-thread world's entities for replay cameras and video (no SES).
export {
  createWorldTape,
  estimateJsonBytes,
  type WorldTape,
  type WorldTapeApplyOptions,
  type WorldTapeData,
  type WorldTapeEvent,
  type WorldTapeLifeData,
  type WorldTapeOptions,
  type WorldTapeSlice,
  worldTapeSliceFromData,
} from './tape';
export type { AtmosphereSample } from './weather';
export { sampleAtmosphere, Weather, weatherOf } from './weather';
export type { WindField } from './wind';
export { sampleWind, terrainSlope, windField } from './wind';
export type {
  EventHandler,
  Phase,
  QueryResult,
  System,
  SystemInfo,
  TickContext,
  Unsubscribe,
  WorldOptions,
} from './world';
export { restoreRng, World } from './world';
