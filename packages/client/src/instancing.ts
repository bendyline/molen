/**
 * What streamed content is built from, without the rest of the client: instanced meshes that
 * share one WebGPU shader build per material (`InstanceBatch`), the bounds a render group
 * states so the renderer can leave it out of scene walks it cannot be seen in (`RENDER_BOUNDS`),
 * the solids standing in it and the parts of its large meshes, so what they hide is not drawn
 * (`RENDER_SOLIDS`, `RENDER_PARTS`), the small things that cast near the camera only
 * (`SMALL_CASTER`), the moving ones that cast only into maps drawn every frame (`castMoving`) and
 * the shapes that nothing but a shadow map draws (`castOnly`),
 * the marks that let a renderer free vertex data once it is on the GPU (`markUploadOnly`), and
 * screen-door fades for levels of detail and streamed content changing hands (`LodFade`), and
 * points of light at night (`createNightGlow`).
 */

export { RENDER_SOLIDS, type RenderSolids, SOLID_HEADER } from './three/hidden-culling';
export {
  disposeInstancedLater,
  INSTANCE_BATCH_COLOR,
  INSTANCE_BATCH_MATRIX_COLUMNS,
  InstanceBatch,
  InstanceMatrixAttribute,
  isInstanceBatch,
  isInstanceBatchGeometry,
} from './three/instance-batch';
export {
  injectLodFade,
  isLodFading,
  keepsViewLevels,
  keepViewLevels,
  LOD_FADE_DEFINE,
  LOD_FADE_MILLISECONDS,
  LOD_FADE_UNIFORM,
  LodFade,
  type LodFadeReadyOptions,
  lodFadeOriginal,
  lodFadeReady,
  lodFadeValue,
  markLodFadeVariants,
  setLodFadeMaterial,
} from './three/lod-fade';
export { castMoving, MOVING_CASTERS } from './three/moving-casters';
export {
  createNightGlow,
  createNightGlowGeometry,
  createNightGlowMaterial,
  createNightGlowMaterialAsync,
  NIGHT_GLOW_AT,
  NIGHT_GLOW_STRIDE,
  NIGHT_GLOW_TINT,
} from './three/night-glow';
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
export { castOnly, SHADOW_ONLY_LAYER } from './three/shadow-only';
export { SMALL_CASTER } from './three/small-casters';
export { createStaticVisibility, type StaticVisibility } from './three/static-visibility';
export {
  armUploadRelease,
  deriveRecoverable,
  discardGeometry,
  geometryBufferBytes,
  isRecoverable,
  isRecoverableFromGpu,
  isReleasedArray,
  isUploadOnly,
  isUploadReleased,
  markIndexUploadOnly,
  markOverlayUploadOnly,
  markRecoverable,
  markUploadOnly,
  type RecoverableRelease,
  recoverGeometry,
  releaseRecoverable,
  releaseUploaded,
  type UploadReadback,
} from './three/upload-release';
