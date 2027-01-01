export {
  applyAgricultureGrid,
  decodeAgricultureGrid,
  type TerrainAgricultureGrid,
  type TerrainAgricultureSource,
} from './agriculture-grid';
export {
  TERRAIN_AIRFIELD_GROUND_CLASSES,
  TERRAIN_AIRFIELD_PAVING,
  type TerrainAirfieldPaving,
  type TerrainAirfieldPavingOptions,
  terrainAirfieldPaving,
  terrainRunwayStripHalfWidth,
  terrainTaxiwayReach,
} from './airfield-ground';
export {
  createTerrainArchiveSetRouter,
  encodeTerrainArchiveSetCells,
  encodeTerrainArchiveSetPartitions,
  parseTerrainArchiveSetPartitions,
  type TerrainArchiveSetBase,
  type TerrainArchiveSetDescriptor,
  type TerrainArchiveSetEntry,
  type TerrainArchiveSetGeohashTier,
  type TerrainArchiveSetRoute,
  type TerrainArchiveSetRouter,
  type TerrainArchiveSetTileType,
  terrainArchiveSetTierCells,
} from './archive-set';
export {
  TERRAIN_BRIDGE_OUTLINE_MARGIN,
  TERRAIN_BRIDGE_OUTLINE_SHARE,
  terrainBridgeDeckShares,
  withoutTerrainBridgeOutlines,
} from './bridge-outlines';
export { type BridgeDeckOptions, bridgeDeckHeightFn } from './bridge-profile';
export {
  BUILT_UP_LAND_FLOOR,
  blurTerrainBuildingCoverage,
  sampleTerrainBuildingCoverage,
  TERRAIN_BUILDING_COVERAGE_SIZE,
  TERRAIN_BUILT_UP_CALIBRATION,
  TERRAIN_SHADED_GROUND,
  TERRAIN_URBAN_GROUND_CLASSES,
  TERRAIN_URBAN_GROUND_CLASSIFIED_CLASSES,
  TERRAIN_URBAN_GROUND_COVERAGE,
  TERRAIN_URBAN_GROUND_RAMPS,
  TERRAIN_WORKING_GROUND,
  TERRAIN_YARD_GROUND,
  type TerrainBuildingCoverage,
  type TerrainUrbanGroundRamp,
  terrainBuildingCoverage,
  terrainBuiltUpFloor,
  terrainUrbanGroundCoverage,
  terrainUrbanGroundPaved,
  terrainUrbanGroundRamp,
  terrainWorkingGround,
} from './building-coverage';
export {
  implausibleTerrainBuildingMeasures,
  TERRAIN_BUILDING_MAX_HEIGHT,
  TERRAIN_BUILDING_MAX_LEVELS,
  TERRAIN_BUILDING_MAX_SLENDERNESS,
  TERRAIN_LEVELS_FROM_HEIGHT_TAG,
  type TerrainBuildingMeasure,
  withPlausibleTerrainBuildingHeights,
} from './building-heights';
export {
  decodeBuiltUpGrid,
  decodeTerrainShareGrid,
  emptyTerrainBuiltUpCoverage,
  sampleTerrainBuiltUp,
  type TerrainBuiltUpCoverage,
  type TerrainBuiltUpGrid,
  type TerrainBuiltUpSource,
  type TerrainShareGrid,
  terrainBuiltUpCoverage,
  terrainBuiltUpCovers,
  terrainBuiltUpSurroundings,
  withTerrainBuiltUp,
} from './built-up-grid';
export {
  decodeCanopyGrid,
  decodeCanopyHeights,
  emptyTerrainCanopyCoverage,
  interpolateTerrainCanopy,
  interpolateTerrainCanopyHeight,
  sampleTerrainCanopy,
  type TerrainCanopyCoverage,
  type TerrainCanopyGrid,
  type TerrainCanopyHeights,
  type TerrainCanopySource,
  terrainCanopyCoverage,
  terrainCanopyHeights,
  withTerrainCanopy,
} from './canopy-grid';
export {
  CLASSIFIED_COVER_CLASSES,
  prepareTerrainClassifiedCover,
  type TerrainClassifiedCover,
  type TerrainClassifiedCoverOptions,
  type TerrainClassifiedFillOptions,
  terrainClassifiedCoverFor,
  terrainClassifiedFillFor,
  withTerrainClassifiedCover,
} from './classified-cover';
export {
  TERRAIN_CLIFF_GROUND,
  TERRAIN_CLIFF_REACH,
  type TerrainCliffField,
  terrainCliffField,
} from './cliff-lines';
export {
  decodeCoverGrid,
  isTerrainCoverGridFeature,
  TERRAIN_COVER_CLASSES,
  type TerrainCoverGrid,
  type TerrainCoverSource,
  terrainCoverFeatures,
} from './cover-grid';
export {
  CURB_PARKING_AXIS,
  CURB_PARKING_LANE,
  CURB_TRAFFIC_LANE,
  curbCarsNear,
  curbParkingCurbs,
  curbParkingEdgeSide,
  curbParkingLineSide,
  curbParkingReserve,
  curbParkingSide,
} from './curb-parking';
export type {
  TerrainDescriptor,
  TerrainLayer,
  TerrainStreamingOptions,
} from './descriptor-types';
export { generateHeightmap, generateHeightmapPng, type HeightmapGenOptions } from './gen';
export {
  encodeGeohash,
  GEOHASH_MAX_PRECISION,
  geohashBounds,
  geohashFromIndex,
  geohashIndex,
  terrainTileGeohash,
} from './geohash';
export {
  projectedToWorld,
  WEB_MERCATOR_EARTH_RADIUS_METERS,
  WEB_MERCATOR_HALF_WORLD_METERS,
  WEB_MERCATOR_MAX_LATITUDE,
  type WebMercatorTileAddress,
  webMercatorScaleAtLatitude,
  webMercatorTileBounds,
  webMercatorToWgs84,
  wgs84ToWebMercator,
  wgs84ToWebMercatorTile,
  wgs84ToWorld,
  worldToProjected,
  worldToWgs84,
} from './geospatial';
export {
  type GradeSeparationOptions,
  gradeTransportSeparationSteps,
  gradeTransportSeparations,
  TERRAIN_GRADE_SEPARATION,
  type TerrainGradeFamily,
} from './grade-separation';
export {
  TERRAIN_GROUND_CROWN_FULL,
  TERRAIN_GROUND_CROWNS,
  TERRAIN_GROUND_LATTICE_SIZE,
  type TerrainGroundCrown,
  terrainGroundCell,
  terrainGroundCrown,
  terrainGroundLattice,
} from './ground-crowns';
export {
  decodeGroundToneGrid,
  sampleTerrainGroundTone,
  TERRAIN_FIELD_TONE_SHARE,
  TERRAIN_GROUND_TONE,
  type TerrainGroundTone,
  type TerrainGroundToneGrid,
  type TerrainGroundToneSource,
  terrainGroundTone,
  terrainGroundToneShare,
  withTerrainGroundTone,
} from './ground-tone-grid';
export { Heightfield, type HeightfieldCollider, type HeightfieldOptions } from './heightfield';
export { gradeHighwayBridges } from './highway-grading';
export {
  keepTerrainFeatures,
  type TerrainFeatureGeometry,
  type TerrainKeptFeatures,
  type TerrainPackedLines,
} from './kept-features';
export {
  landcoverAppearance,
  landcoverColorLabel,
  orderLandcover,
  TERRAIN_RIVERBANK_CLASS,
  TERRAIN_VERGE_CLASS,
  woodsOverParks,
} from './landcover-appearance';
export {
  joinTerrainLines,
  lineSegmentIndex,
  pathBounds,
  sampleTerrainLine,
  type TerrainLinePath,
  type TerrainLineSample,
  terrainLinePath,
} from './line-path';
export {
  createProtomapsTerrainMvtDecoder,
  createTerrainMvtSemanticDecoder,
  PROTOMAPS_CLASSIFIED_LANDCOVER_MAX_LEVEL,
  type TerrainMvtSemanticDecoderLimits,
  type TerrainMvtSemanticDecoderOptions,
  type TerrainMvtSemanticLayerNames,
  type TerrainMvtSemanticPropertyNames,
} from './mvt-semantic-decoder';
export { terrainPackageFrameLatitude, terrainPackageMetersPerUnit } from './package-frame';
export type {
  TerrainArchiveHeader,
  TerrainArchiveTile,
  TerrainPackageArchiveSource,
  TerrainPackageAttribution,
  TerrainPackageCoordinateSpace,
  TerrainPackageDescriptor,
  TerrainPackageFileRecord,
  TerrainPackageFrame,
  TerrainPackageSemanticContent,
  TerrainPackageSemanticProfile,
  TerrainPackageSourceRecord,
  TerrainSemanticTileDecodeContext,
  TerrainSemanticTileDecoder,
  TerrainTileArchive,
} from './package-types';
export {
  buildPmtilesDirectories,
  createPmtilesPrefix,
  PMTILES_HEADER_BYTES,
  type PmtilesArchiveOptions,
  type PmtilesDirectories,
  type PmtilesDirectoryEntry,
  type PmtilesPrefixOptions,
  type PmtilesTileCompression,
  type PmtilesTileRecord,
  type PmtilesTileType,
  type PmtilesWriterTile,
  pmtilesTileId,
  serializePmtilesDirectory,
  writePmtilesArchive,
} from './pmtiles-writer';
export { decodePng16, encodePng16, type Gray16 } from './png16';
export {
  clampBounds,
  DEGENERATE_RING_AREA,
  isDegenerateRing,
  normalizeRing,
  pointInPolygon,
  pointInRing,
  polygonArea,
  polygonBounds,
  polygonPointTest,
  ringArea,
  ringSignedArea,
  type TerrainSemanticBounds,
} from './polygon';
export { clipPolygonToBox } from './polygon-box-clip';
export {
  assertTerrainPyramidAddress,
  type TerrainPyramidDescriptor,
  type TerrainPyramidTileAddress,
  terrainPyramidAddressAt,
  terrainPyramidAncestor,
  terrainPyramidParent,
  terrainPyramidTileCount,
  terrainPyramidTileKey,
  terrainPyramidTileOrigin,
  terrainPyramidTileSize,
} from './pyramid-types';
export { placeTerrainYardCars, type TerrainYardCarInput } from './rail-cars';
export {
  isTerrainMonorail,
  TERRAIN_RAIL_HEIGHT,
  type TerrainRailElectrification,
  type TerrainRailMode,
  type TerrainRailService,
  type TerrainRailTrack,
  terrainRailElectrified,
  terrainRailOffset,
  terrainRailTrack,
} from './rail-features';
export {
  type RenderedGroundSource,
  renderedGroundSampler,
  terrainCellHeight,
  terrainCellSplitNwSe,
} from './rendered-ground';
export { TERRAIN_RIVERSIDES, terrainRiversidePolygons, withTerrainRiversides } from './riversides';
export {
  beginRoadEarthworks,
  clipRoadLine,
  gradeRoadEarthworks,
  isRoadEarthworkGraded,
  ROAD_PROFILE_WINDOW,
  type RoadEarthworkLine,
  type RoadEarthworkOptions,
  type RoadEarthworkPass,
  type RoadProfiles,
  roadCarriagewayKey,
  roadEarthworkLines,
  roadGradedHalfWidth,
  roadOpenEnds,
  roadProfileHeight,
  roadProfiles,
} from './road-earthworks';
export {
  TERRAIN_ROADSIDES,
  TERRAIN_ROADSIDES_WIDE,
  type TerrainRoadsideFrame,
  type TerrainRoadsideWidths,
  terrainRoadsidePolygons,
  withTerrainRoadsides,
} from './roadsides';
export { registerTerrainSchemas } from './schema';
export {
  composeTerrainBuildingDetail,
  composeTerrainBuildingDetailSteps,
  createBuildingDetailTerrainSemanticSource,
  type TerrainBuildingDetailChild,
  type TerrainBuildingDetailOptions,
} from './semantic-building-detail';
export {
  createOverzoomTerrainSemanticSource,
  overzoomTerrainSemanticTile,
  type TerrainSemanticOverzoomOptions,
  type TerrainSemanticOverzoomSourceOptions,
  type TerrainSemanticTileLoader,
} from './semantic-overzoom';
export {
  createRoadDetailTerrainSemanticSource,
  type TerrainRoadDetailOptions,
} from './semantic-road-detail';
export {
  assertTerrainSemanticTile,
  createEmptyTerrainSemanticTile,
  type TerrainAgricultureObservation,
  type TerrainBridgeProfileSample,
  type TerrainBuildingAppearance,
  type TerrainBuildingFeature,
  type TerrainCultivation,
  type TerrainLandcoverFeature,
  type TerrainPlaceFeature,
  type TerrainPoiFeature,
  type TerrainSemanticLine,
  type TerrainSemanticPoint,
  type TerrainSemanticPolygon,
  type TerrainSemanticRing,
  type TerrainSemanticTile,
  type TerrainStructureIdentity,
  type TerrainTransportationFeature,
  type TerrainWaterFeature,
} from './semantic-types';
export { carriagewayWidth, roadWidth, waterwayWidth } from './semantic-widths';
export {
  TERRAIN_STREET_WALL_CLEARANCE,
  type TerrainStreetFitSlicing,
  terrainStreetWidthFloor,
  withTerrainStreetsFitted,
  withTerrainStreetsFittedSliced,
} from './street-fit';
export {
  createStreetFrontage,
  frontageStretches,
  frontageThreshold,
  type TerrainStreetFrontage,
  terrainWalkReach,
} from './street-frontage';
export {
  planStreetTrees,
  STREET_TREE_DEFAULTS,
  type StreetTreeClass,
  type StreetTreeFrame,
  type StreetTreeOptions,
  type StreetTreeSite,
} from './street-trees';
export {
  TERRAIN_STREET_WIDTHS,
  TERRAIN_STREET_WIDTHS_NORTH_AMERICA,
  type TerrainRoadSettingRow,
  type TerrainStreetWidthRow,
  type TerrainStreetWidths,
  terrainRoadSettingRows,
  terrainStreetWidthRows,
} from './street-widths';
export {
  heightfieldSubtileFromPng,
  heightfieldTileFromPng,
  type TerrainTileAddress,
  terrainTileKey,
  terrainTileOrigin,
} from './tile';
export {
  BRIDLEWAY_WIDTH,
  FIELD_PATH_WIDTH,
  type TerrainTrailGround,
  TRAIL_WIDTH,
  terrainTrailGround,
  WOODS_WAY_TONE,
  withTerrainTrails,
} from './trails';
export {
  BRIDGE_SURFACE_LIFT,
  groupTransportationFeatures,
  inferLaneCount,
  isAeroway,
  isArterialRoad,
  isPaintedTransport,
  isTrackTransport,
  isTransportLink,
  isUnpavedTransport,
  PATH_SURFACE_LIFT,
  ROAD_SURFACE_LIFT,
  TRACK_WIDTH,
  type TransportKind,
  transportKind,
  transportSurfaceLift,
  transportWidth,
  WATERWAY_SURFACE_LIFT,
} from './transport-features';
export {
  findTerrainTunnelPortals,
  isInferredTerrainTunnel,
  TERRAIN_TUNNEL_COVER,
  TERRAIN_TUNNEL_CUTTING_REACH,
  TERRAIN_TUNNEL_GRADE,
  TERRAIN_TUNNEL_INWARD_REACH,
  TERRAIN_TUNNEL_PORTAL_ZONE,
  type TerrainTunnelBoreProfile,
  type TerrainTunnelCutting,
  type TerrainTunnelFamily,
  type TerrainTunnelPortalSeed,
  type TerrainTunnelPortalSource,
  type TerrainTunnelWay,
  terrainTunnelBoreProfile,
  terrainTunnelClearance,
  terrainTunnelCutStart,
  terrainTunnelCutting,
  terrainTunnelCuttingDepths,
  terrainTunnelCuttingLines,
  terrainTunnelFamily,
  terrainTunnelTrough,
  terrainTunnelTroughEnd,
  terrainTunnelTroughLength,
  terrainTunnelWays,
  withTerrainTunnelApproaches,
} from './tunnel-portals';
export { TERRAIN_UNDERPASS_REACH, withTerrainUnderpasses } from './underpasses';

import type { TerrainDescriptor } from './descriptor-types';
import { Heightfield } from './heightfield';
import { decodePng16 } from './png16';
import { registerTerrainSchemas } from './schema';

// Register the terrain schema on import so tooling can validate descriptors.
registerTerrainSchemas();

/** Build a Heightfield covering the whole terrain from a single decoded heightmap PNG. */
export function heightfieldFromPng(descriptor: TerrainDescriptor, png: Uint8Array): Heightfield {
  const grid = decodePng16(png);
  const worldW = descriptor.chunkSize * descriptor.gridSize[0];
  const worldH = descriptor.chunkSize * descriptor.gridSize[1];
  return new Heightfield(grid.data, grid.width, grid.height, {
    origin: descriptor.origin,
    worldSize: [worldW, worldH],
    height: descriptor.height,
  });
}

export {
  DEFAULT_ROAD_SIGN_PROFILE,
  type TerrainRoadSignCatalog,
  type TerrainRoadSignProfile,
  terrainRoadSignCatalogSchema,
  terrainRoadSignProfileSchema,
  terrainRoadSignProfilesSchema,
} from './road-sign-styles';
export {
  resolveTerrainRouteMarker,
  type TerrainRouteMarker,
  type TerrainRouteShieldLibrary,
  terrainRouteShieldLibrarySchema,
} from './route-shields';
export {
  deriveOverzoomTerrainSemanticTilePacket,
  deriveTerrainSemanticTileContentHash,
  deriveTerrainSemanticTilePacket,
  keepTerrainSemanticTile,
  packTerrainSemanticTile,
  type TerrainSemanticTileEdit,
  type TerrainSemanticTilePacket,
  terrainSemanticTileFromPacket,
  terrainSemanticTilePacket,
  unpackTerrainSemanticTile,
} from './semantic-packet';
