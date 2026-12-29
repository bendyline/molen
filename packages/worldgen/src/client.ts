export { BuildingDetailBudget, type BuildingDetailStats } from './client/building-detail';
export { createBuildingCellLod, createBuildingDetailLod } from './client/building-lod';
export type { BuildingObjectOptions } from './client/building-object';
export { createBuildingObject } from './client/building-object';
export {
  type BuildingMaterialDecorator,
  createBuildingWeathering,
  createBuildingWeatheringAsync,
} from './client/building-weathering';
export {
  CONTAINER_PAINTS,
  containerStackMaterial,
  TIER_OVER_WIDTH,
} from './client/container-stacks';
export type {
  WorldgenEntityClient,
  WorldgenEntityLayer,
  WorldgenEntityLayerOptions,
} from './client/entity-layer';
export { createWorldgenEntityLayer } from './client/entity-layer';
export {
  createGroundOpeningGuard,
  GROUND_OPEN_RECHECK,
  GroundOpeningGuard,
  type GroundOpenings,
  GroundOpeningsWatch,
} from './client/ground-openings';
export {
  boxWallsGeometry,
  buildingBoxGeometry,
  createInstancedPlacements,
  flatRoofGeometry,
  gableBoxGeometry,
  gableRoofGeometry,
  standInWallMaterial,
  standsInForBuildings,
  unitBoxGeometry,
} from './client/instanced-box';
export {
  createInstancedPlacementLod,
  type InstancedPlacementLodOptions,
  PlacementSetGroup,
} from './client/instanced-lod';
export type { ModelDetail, ModelLoader, PreparedModel } from './client/instanced-models';
export { ModelLibrary, mergeSceneGeometry } from './client/instanced-models';
export {
  type InteriorDoorQuery,
  type InteriorDoorState,
  type InteriorElevatorStop,
  type InteriorSiteDoor,
  type InteriorSiteState,
  InteriorStreamer,
  type InteriorStreamingOptions,
  type InteriorStreamingStats,
  interiorPublished,
} from './client/interior-streamer';
export type { ResolvedMaterialSet, ResolvedMaterialSetOptions } from './client/materials';
export {
  createResolvedMaterialSet,
  createVertexColorMaterialSet,
  TEXTURED_SURFACE_MEAN,
} from './client/materials';
export {
  createNearPlacements,
  isNearPlacementObject,
  type NearPlacementModel,
  NearPlacementObject,
  type NearPlacementOptions,
  nearPlacementReach,
} from './client/near-placements';
export {
  createModelNightExtras,
  createNightBeamGeometry,
  createNightSurfaceGeometry,
  NIGHT_EFFECT_STRIDE,
  type NightSurfaceSource,
  nightEffectKind,
  nightGlowLights,
} from './client/night-surfaces';
export {
  createNightWindowMaterial,
  createNightWindowMaterialAsync,
  type ModelNightLight,
  NIGHT_CELL_ATTRIBUTE,
  NIGHT_PANE_ATTRIBUTE,
  NIGHT_TINT_ATTRIBUTE,
  type NightShellWalls,
  type NightWindowGeometryOptions,
  NightWindowLighting,
  type NightWindowRange,
  nightCellKey,
  nightPaneSeed,
  nightShellShare,
  nightWindowHash,
} from './client/night-windows';
export { createPlantGeometry, createPlantModel, type PlantModel } from './client/plant-geometry';
export {
  createScatterMaterial,
  createScatterMaterialAsync,
  SCATTER_CANOPY_ATTRIBUTE,
  type ScatterMaterial,
  setScatterCanopy,
} from './client/scatter-material';
export { ScreenSpaceLod, type ScreenSpaceLodPolicy } from './client/screen-space-lod';
export {
  createSignAtlasTexture,
  createSignMaterial,
  createSignMaterialAsync,
  createStreamingSignMaterial,
  SIGN_INK_ATTRIBUTE,
  SIGN_PLATE_ATTRIBUTE,
  type SignAtlasPixels,
  type SignMaterial,
  signLettersMaterial,
} from './client/sign-material';
export {
  createSignMeshObject,
  SIGN_LETTER_PIXELS,
  SIGN_PLATE_PIXELS,
} from './client/sign-object';
export { STAND_LEVELS, type StandCrownLook, StandGeometries } from './client/stand-geometry';
export {
  createStand,
  isStandObject,
  prepareStand,
  StandObject,
  type StandOptions,
  type StandParts,
  type StandPlant,
} from './client/stands';
export {
  isOperatingWindModel,
  OperatingStructureClock,
  prepareWindStructure,
} from './client/structure-animation';
export {
  markModelWater,
  routeStructureModels,
  type StructureAcquireOptions,
  type StructureInstanceOptions,
  type StructureModel,
  StructureModelLibrary,
  type StructureModelLibraryOptions,
  type StructureModelRouteOptions,
  type StructureModelSource,
} from './client/structure-models';
export {
  type StructureLodManifest,
  StructureLodStreamer,
  type StructurePinLevel,
  type StructureStreamingBudget,
  type StructureStreamingOptions,
  type StructureStreamingStats,
  type StructureStreamingView,
  structureGeometryBytes,
  structureStreamingBudget,
  structureStreamingMobile,
} from './client/structure-streamer';
export type { LoadedStylePack, LoadStylePackOptions } from './client/stylepack-loader';
export { loadStylePack, withStylePackDocuments } from './client/stylepack-loader';
export type { SurfaceTextureArray, SurfaceTextureLayers } from './client/surface-materials';
export { createLayeredMaterialSet, type LayeredMaterialSet } from './client/surface-materials';
export {
  createTurf,
  isTurfObject,
  TurfObject,
  type TurfOptions,
  type TurfSource,
  turfReach,
} from './client/turf';
export { createTuftGeometry } from './client/turf-geometry';
export type { NumberedSurfaces, WorldgenMaterialSet } from './client/upload';
export { buffersToObject3D, disposeWorldgenObject } from './client/upload';
export { TURF_TUFT_MODEL } from './client/vegetation';
