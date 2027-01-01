/**
 * @bendyline/molen-figures/client — the three.js half: the `figure` renderable kind (procedural
 * skinned bodies posed by the shared kernel evaluator), plus the upload helpers hosts can use to
 * draw a body outside the entity pipeline.
 */

import { registerFiguresSchema } from './kernel/schema';

export type {
  FigureExpression,
  FigureFaceChannel,
  FigureFaceWeights,
} from './client/face-morphs';
export {
  applyFaceWeights,
  attachFaceMorphs,
  blinkAmount,
  easeFaceWeights,
  FIGURE_BLINK_MS,
  FIGURE_EXPRESSIONS,
  FIGURE_FACE_CHANNELS,
  faceMorphDeltas,
  faceWeightsOf,
} from './client/face-morphs';
export type { CachedFigureGeometry } from './client/geometry-cache';
export { FigureGeometryCache } from './client/geometry-cache';
export type { FigureKindOptions } from './client/kind';
export { figureKind } from './client/kind';
export { createFigureMaterial } from './client/material';
export type { FigureMesh } from './client/upload';
export { applyPose, figureBodyToSkinnedMesh, figureGeometry } from './client/upload';
// Pure, SES-free pose helpers for hosts that pose figures without the kernel figures systems
// (a main-thread world, where importing the kernel half would load the script host).
export type { FigureAnchor, FigureData, FigureMode, FigureStateData } from './kernel/components';
export { descriptorKey, resolveFigureDescriptor } from './kernel/descriptor';
export type { FigureFaceFrame } from './kernel/face';
export { figureStrideRate, strideRateFor } from './kernel/gait';
export type { FigureHusk, FigureHuskOptions } from './kernel/husk';
export { figureHusk } from './kernel/husk';
export type { FigurePose, PoseEvalOptions } from './kernel/pose';
export { evaluatePose, worldToFigure } from './kernel/pose';
export { cycleRiderPose, harnessPose } from './kernel/riding';
export type { FigureRig } from './kernel/rig';
export { figureSeed } from './kernel/seed';
export type { FigureTier } from './kernel/skinned-mesh-builder';
export { FIGURE_STROKE_LENGTH, figureStrokeRate } from './kernel/swim';
export type { FigureStyle, ResolvedFigureDescriptor } from './kernel/types';
export { FIGURE_STYLES } from './kernel/types';

// A browser page validates scenes before it mounts: registering here means importing the
// client half alone is enough for `validate('scene', ...)` to accept figures.
registerFiguresSchema();
