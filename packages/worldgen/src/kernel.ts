/**
 * Public kernel surface of `@bendyline/molen-worldgen`.
 *
 * Only the contract belongs here: the generation entry points, the typed shapes of the shipped
 * JSON formats, and the types needed to name a kept signature. Internal helpers (rasterization,
 * polygon math, wall/roof/facade builders, recipe resolution, per-format schema registration)
 * stay module-level exports and are imported directly from `./kernel/<module>` by sibling
 * modules, the client half, and this package's tests.
 */

// Glyph atlases set storefront names (see StorefrontSign); re-exported for geographic adapters.
export {
  type AtlasTextLayout,
  createGlyphAtlasSet,
  type GlyphAtlasDoc,
  type GlyphAtlasSet,
} from '@bendyline/molen-materials/text';
export { validateArchStyle } from './kernel/archstyle-schema';
export type {
  ArchApplicability,
  ArchFacade,
  ArchFacadeDetails,
  ArchHeightRule,
  ArchLodFeature,
  ArchLodTier,
  ArchMassing,
  ArchMaterialChoice,
  ArchMaterialSpec,
  ArchPalette,
  ArchPaletteEntry,
  ArchProp,
  ArchPropAnchor,
  ArchRoof,
  ArchRoofChoice,
  ArchRoofFeatures,
  ArchRoofType,
  ArchStyleDoc,
  NumberRange,
} from './kernel/archstyle-types';
export type { WorldgenBatchDoc, WorldgenBatchGround } from './kernel/batch-schema';
export { groundSamplerForBatch, validateWorldgenBatch } from './kernel/batch-schema';
export type { PreparedBuildingCell } from './kernel/building-cells';
export { buildingCellTransferables, prepareBuildingCells } from './kernel/building-cells';
export type { FootprintAnalysis, FootprintKind, FootprintOptions, Frame } from './kernel/footprint';
export {
  analyzeFootprint,
  DEFAULT_FOOTPRINT_OPTIONS,
  directionToWorld,
  toLocal,
  toWorld,
} from './kernel/footprint';
export type { Bounds2 } from './kernel/geometry2d';
export { clipRingToRect, pointInRing, ringArea, ringCentroid } from './kernel/geometry2d';
export {
  BOARD_GRAPHIC_MAX_POINTS,
  boardFaceSchema,
  boardGraphicSchema,
} from './kernel/identity-schema';
export { resolveInteriorProfile, validateInteriorCatalog } from './kernel/interior-catalog';
export {
  buildInteriorDoorFrame,
  buildInteriorDoorLeaf,
  INTERIOR_DOOR_OPEN_ANGLE,
  INTERIOR_DOOR_THICKNESS,
  type InteriorDoor,
  type InteriorDoorLeaf,
  interiorDoors,
} from './kernel/interior-doors';
export {
  generateInteriorGeometry,
  generateInteriorGeometrySteps,
} from './kernel/interior-geometry';
export {
  createParkingSite,
  type ParkingSitePlan,
  planParkingSite,
} from './kernel/interior-parking-site';
export { generateInteriorPlan, generateInteriorPlanSteps } from './kernel/interior-plan';
export { interiorToLocal, interiorToWorld } from './kernel/interior-site';
export type {
  BuildingOpening,
  InteriorAlgorithm,
  InteriorCatalogDoc,
  InteriorFixture,
  InteriorFurniture,
  InteriorGenerateOptions,
  InteriorGeometry,
  InteriorPlan,
  InteriorProfile,
  InteriorRoom,
  InteriorRoomUse,
  InteriorSite,
  InteriorStair,
  InteriorStorey,
} from './kernel/interior-types';
export { resolveLandmarkCatalogDocuments } from './kernel/landmark-docs';
export {
  createLandmarkLibrary,
  type LandmarkDocs,
  type LandmarkLibrary,
} from './kernel/landmark-library';
export type { SignDesign } from './kernel/landmark-models';
export {
  generateLandmarkModel,
  generateSignModel,
  landmarkLamps,
} from './kernel/landmark-models';
export type {
  BoxLandmarkDoc,
  LandmarkBoxPart,
  LandmarkDefinitions,
  LandmarkDoc,
  LandmarkLamp,
  LandmarkPartLight,
  SignLandmarkDoc,
} from './kernel/landmark-types';
export type { LotBuildingPlan, LotPlanChoice, LotPlanKind } from './kernel/lot-plans';
export { createLotBuildingPlan, LOT_PLAN_KINDS } from './kernel/lot-plans';
export type { BuilderMark } from './kernel/mesh-buffers';
export { MeshBufferBuilder } from './kernel/mesh-buffers';
export type {
  ModelNight,
  ModelNightBeam,
  ModelNightEffect,
  ModelNightGlow,
  ModelNightSelect,
  ModelNightSurface,
} from './kernel/model-night';
export { MODEL_NIGHT_EFFECTS, MODEL_NIGHT_LIMITS } from './kernel/model-night';
export { type PlantSeason, seasonalPlantId, seasonalPlantPresets } from './kernel/plant-seasons';
export type { PlantPreset } from './kernel/plant-types';
export { isSoftPlant, plantPresetSchema } from './kernel/plant-types';
export type { Wing } from './kernel/rectangles';
export type { BuildingMetrics, SelectionWhen, StyleRule, StyleSelection } from './kernel/rules';
export {
  matchesWhen,
  selectStyle,
  styleRuleSchema,
  unreachableRuleIssues,
  whenIssues,
  whenSchema,
} from './kernel/rules';
export type {
  ScatterBudget,
  ScatterGroundCrowns,
  ScatterSample,
  ScatterSampleInput,
} from './kernel/scatter';
export {
  samplePlacements,
  samplePlacementsSteps,
  sampleScatter,
  sampleScatterSteps,
} from './kernel/scatter';
export {
  scatterRuleSchema,
  scatterSchema,
  scatterSurfaceSchema,
  validateScatter,
} from './kernel/scatter-schema';
export type {
  ScatterAltitude,
  ScatterAvoid,
  ScatterClustering,
  ScatterDoc,
  ScatterLod,
  ScatterPopulation,
  ScatterRule,
  ScatterStand,
  ScatterStandCrown,
  ScatterStreetTrees,
  ScatterSurfaceSeason,
  ScatterTint,
} from './kernel/scatter-types';
export { registerWorldgenSchemas } from './kernel/schema';
export { DOTTED_ID_RE, parseColor } from './kernel/schema-common';
export type { PackIdentity, VersionedId } from './kernel/seed';
export {
  aspectSeed,
  buildingSeedString,
  hashCoord,
  hashString,
  propSalt,
  quantizedIdentity,
  unit01,
  WORLDGEN_SEED_SCHEME,
} from './kernel/seed';
export type { StandCrown, StandPatch, StandSet } from './kernel/stands';
export {
  STAND_REGIONS,
  STAND_STRIDE,
  STAND_TYPES,
  standAcross,
  standBit,
  standCrownHash,
  standCrowns,
  standEdges,
  standGround,
  standPatchAt,
  standTurned,
} from './kernel/stands';
export type { Stoop } from './kernel/stoops';
export { validateStylePack } from './kernel/stylepack-schema';
export type {
  StylePackAttribution,
  StylePackDefaults,
  StylePackDoc,
  StylePackImport,
} from './kernel/stylepack-types';
export { hemisphereMonth, surfaceInMonth, surfaceSeason } from './kernel/surface-seasons';
export { readTurfRow, sampleTurfCover, turfCoverArea } from './kernel/turf';
export type {
  BoardFace,
  BoardGraphic,
  BoardMount,
  BoardRequest,
  BuildingAppearance,
  BuildingApproach,
  BuildingCrown,
  BuildingRecord,
  BuildingRequest,
  BuildingSignage,
  BuildingStack,
  BuildingYard,
  HeightSampler,
  KeepClearStretch,
  KnownSurface,
  MaterialSlot,
  MeshBuffers,
  MeshGroup,
  ModelPlacementRequest,
  NearPlacements,
  NightRow,
  PlacementSet,
  RGB,
  ScatterExclusion,
  ScatterFrame,
  ScatterPolygon,
  ScatterRequest,
  StorefrontRequest,
  StorefrontSign,
  StorefrontSignLine,
  StorefrontSignStyle,
  TurfCover,
  TurfRequest,
  TurfSward,
  Vec2,
  Vec3,
  WorldgenBudgets,
  WorldgenProgress,
  WorldgenStats,
  YardFenceKind,
} from './kernel/types';
export {
  BUILDING_CROWNS,
  emptyWorldgenStats,
  FLAT_GROUND,
  NIGHT_ROWS,
  PLACEMENT_STRIDE,
} from './kernel/types';
export { KEEP_CLEAR_MARGIN, leastRoom, wallRooms } from './kernel/wall-room';

import { registerWorldgenComponents } from './kernel/components';
import { registerWorldgenSchemas } from './kernel/schema';

// Register the worldgen formats and components on import so tooling can validate them.
registerWorldgenSchemas();
registerWorldgenComponents();

export type { QueuedBuilding, WorldgenBatchInput, WorldgenBatchOutput } from './kernel/batch';
export {
  coveredParts,
  generateWorldgenBatch,
  generateWorldgenBatchSteps,
  hashWorldgenOutput,
  queueBuildings,
  worldgenTransferables,
} from './kernel/batch';
export { buildBoardMesh } from './kernel/boards';
export { DEFAULT_WORLDGEN_BUDGETS, normalizeBudgets } from './kernel/budgets';
export type { BoxPlacement, BuildingGenerateInput, BuildingResult } from './kernel/building';
export { GABLE_BOX_EAVE, generateBuilding } from './kernel/building';
export type { BuildingSolid, BuildingSolids } from './kernel/building-solids';
export type { WorldgenBuildingData } from './kernel/components';
export {
  registerWorldgenComponents,
  WORLDGEN_BUILDING_COMPONENT,
  WorldgenBuilding,
} from './kernel/components';
export type { DistantLook, DistantPitch, DistantWindows } from './kernel/distant-look';
export {
  BUILDING_MATERIAL_MEANS,
  distantBuildingLook,
  distantRoofHeight,
  GLASS_SHEEN,
  PITCHED_STAND_IN,
  roofStandIn,
  SHARED_MATERIAL_MEANS,
  tintHueOnce,
} from './kernel/distant-look';
export type { FacadeBands, FacadeStats, FacadeWindows } from './kernel/facade';
export type { GlassTintName } from './kernel/glass-tint';
export { GLASS_TINTS, glassTone } from './kernel/glass-tint';
export type { GlbMaterialMeta, GlbSharedSurface } from './kernel/glb';
export { encodeGlb } from './kernel/glb';
export type { HeightGrid } from './kernel/heights';
export { createHeightSampler, heightGridFromSampler } from './kernel/heights';
export type {
  BuildingHit,
  PropHit,
  WorldgenIndex,
  WorldgenIndexOptions,
} from './kernel/index-query';
export { createWorldgenIndex } from './kernel/index-query';
export type { WorldgenHandle } from './kernel/install';
export { installWorldgen, worldgenIndexOf, worldgenScriptApi } from './kernel/install';
export type {
  PlateArt,
  PlateBox,
  PlateHolder,
  PlateLayer,
  PlateMesh,
  PlatePlacement,
  PlateSerialStyle,
  PlateText,
} from './kernel/plate-mesh';
export { buildPlateMesh } from './kernel/plate-mesh';
export type { PropPlacement } from './kernel/props';
export type { BuildingRecipe, RecipePart, RecipeProp, RecipeRoof } from './kernel/recipe';
export { buildingMetrics, MAX_PARAPET_HEIGHT } from './kernel/recipe';
export type { SignMeshBuffers, SignPlacement } from './kernel/sign-mesh';
export { buildSignMesh, SIGN_EMITTER_STRIDE, signMeshTransferables } from './kernel/sign-mesh';
export type {
  BoardLight,
  SignEffect,
  SignHours,
  SignLight,
  SignNightBytes,
} from './kernel/sign-night';
export {
  BOARD_GLOW,
  boardLight,
  SIGN_ANIMATED_SHARE,
  SIGN_CLOSING_SHARE,
  SIGN_GLOW,
  SIGN_GLOW_MAX,
  SIGN_HOURS,
  SIGN_HOURS_ORDER,
  SIGN_NEON_SHARE,
  SIGN_SLIDE_DWELL,
  SIGN_WASH_SHARE,
  signEffect,
  signEffectByte,
  signGlowByte,
  signInkByte,
  signLight,
  signOpenAt,
} from './kernel/sign-night';
export { type StandInOptions, standInPlacement } from './kernel/stand-in';
export type {
  ResolvedStylePack,
  ResolveStylePackOptions,
  StylePackDocumentReader,
} from './kernel/stylepack';
export {
  checkAssetSidecar,
  packIdentity,
  resolveStylePackDocuments,
  stylePackAssetIndex,
  stylePackMaterialRefs,
  validateStylePackBundle,
} from './kernel/stylepack';
export type { TowerTopForm } from './kernel/tower-tops';
export { TOWER_TOP_MIN_HEIGHT } from './kernel/tower-tops';
