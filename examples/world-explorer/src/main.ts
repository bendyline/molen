import {
  type AssetProvider,
  applyEnvironment,
  createIndexedDbMaterialStore,
  createMaterialLayers,
  createNightGlowMaterialAsync,
  createViewer,
  type MaterialLayers,
  type MolenClient,
  type NightUniforms,
  observePageActivity,
} from '@bendyline/molen-client';
import { bindAircraftCockpitPointer } from '@bendyline/molen-client/aircraft';
import { type ConsoleSubject, createVehicleConsole } from '@bendyline/molen-client/console';
import {
  applyCameraLookDelta,
  cameraForward,
  cameraPlanarForward,
  cameraRight,
  NavigationInputSource,
  ViewZoom,
  viewNeedsImmediateUpdate,
  WALK_EYE_HEIGHT,
  WALK_PLACEMENT_RADIUS,
  WalkCollision,
  WalkController,
  zoomedFov,
} from '@bendyline/molen-client/navigation';
import { exportVideo } from '@bendyline/molen-client/video';
import {
  airportStandClear,
  ambientContentFromTypes,
  composeEarthGroundGrading,
  createAirportTerrainGrading,
  createClipVideoSource,
  createEarthAdmissionGovernor,
  createEarthFleet,
  createEarthFog,
  createEarthHarborFleet,
  createEarthPlates,
  createEarthRecorder,
  createEarthRoadAlignments,
  createEarthRoadSigns,
  createEarthSiteGradingStages,
  createEarthSky,
  createEarthTilePreloader,
  createEarthWorldgen,
  createRegionalGrass,
  createRegionalGroundColor,
  createRegionalWaterTint,
  createSnowPace,
  EARTH_INDEPENDENT_LAYERS,
  EARTH_PLAYBACK_CAMERAS,
  EARTH_SHADOW_CASTER_HEIGHT,
  EARTH_WATER_COLOR,
  EARTH_WATER_CONDITIONS,
  EarthAirportLights,
  EarthAirportPopulation,
  EarthAmbient,
  type EarthAudio,
  EarthAudioTerrain,
  type EarthDioramaOptions,
  type EarthFleet,
  EarthGroundSurface,
  EarthHarbors,
  EarthMovingMap,
  EarthNightLighting,
  type EarthPlaybackCamera,
  EarthPortals,
  type EarthRoadSigns,
  EarthVehicles,
  type EarthView,
  EarthViewEffects,
  type EarthWalkerWater,
  EarthWildlife,
  type EarthWorldgen,
  earthClipStart,
  earthDetailPackage,
  earthDrawsOffscreen,
  earthFixedTerrainBudget,
  earthNightBudget,
  earthNightFactor,
  earthPerformanceTier,
  earthPixelRatio,
  earthPrevailingWind,
  earthQualityLevel,
  earthRegionalLook,
  earthRenderProfile,
  earthResourceReport,
  earthShadowCeiling,
  earthShadowFocus,
  earthShadowReservation,
  earthStreamDistance,
  earthTerrainBudget,
  earthTerrainCacheBudget,
  earthTerrainFades,
  earthTypicalWeather,
  earthWaterMeshOptions,
  earthWorldgenCacheBytes,
  mountEarthView,
  observeSemanticTiles,
  portalPrompt,
  regionalEarthAttribution,
  SemanticTileBuffer,
  selectEarthWaterFeatures,
  updateEarthDetail,
  updateEarthFog,
  withEarthAirports,
  withEarthLandcoverPatches,
  withEarthWaterShorelines,
} from '@bendyline/molen-earth/client';
import { weatherOf } from '@bendyline/molen-kernel/world';
import { type AircraftSpec, snowCoverAt, validateByKind } from '@bendyline/molen-schema';
import type { TerrainSurfaceRenderer } from '@bendyline/molen-terrain/client';
import {
  createDefaultTerrainSemanticRenderer,
  createProfiledTerrainPackageSemanticLayers,
  createTerrainGroundMaterialAsync,
  createTerrainGroundTextureMaterialAsync,
  createTerrainPackagePyramidStream,
  createTerrainPackageStream,
  createTerrainPavementMaterialAsync,
  createTerrainSemanticPyramidLayer,
  createTerrainWaterMaterialAsync,
  sampleTerrainTunnel,
  setTerrainGroundOrigin,
  setTerrainGroundSnow,
  setTerrainPavementRain,
  setTerrainWaterTime,
  type TerrainPackagePyramidStream,
  type TerrainPackageStream,
  type TerrainPyramidHeightSource,
  type TerrainPyramidStreamStats,
  type TerrainPyramidTileLayer,
  type TerrainPyramidView,
  type TerrainQualityPreset,
  type TerrainRoadGrading,
  type TerrainStreamStats,
  type TerrainTileArchive,
  type TerrainTileLayer,
  type TerrainWaterStages,
  terrainDescriptorFromPackage,
  terrainPyramidBudgetForQuality,
  terrainStreamBudgetForQuality,
  terrainTunnelCeiling,
} from '@bendyline/molen-terrain/client';
import {
  encodePng16,
  type TerrainPackageDescriptor,
  type TerrainWaterFeature,
  webMercatorScaleAtLatitude,
  webMercatorToWgs84,
  wgs84ToWebMercator,
} from '@bendyline/molen-terrain/kernel';
import {
  BuildingDetailBudget,
  type BuildingMaterialDecorator,
  createBuildingWeatheringAsync,
  createNightWindowMaterialAsync,
  createScatterMaterialAsync,
  createStreamingSignMaterial,
  type InteriorDoorState,
  type ScreenSpaceLodPolicy,
} from '@bendyline/molen-worldgen/client';
import type { WorldgenSemanticRenderers } from '@bendyline/molen-worldgen-earth/client';
import { isStructureViewingDate, type PlacesContent } from '@bendyline/molen-worldgen-earth/kernel';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { openReplayDialog } from '../../shared/replay-dialog';
import { airportStart } from './airport-start.js';
import { startExplorerAudio } from './audio.js';
import { autopilotOptions, autopilotPose } from './autopilot.js';
import {
  selectedAntialias,
  selectedLogarithmicDepth,
  selectedRendererBackend,
  selectedScreenEffects,
  selectedWebGpuOcclusion,
} from './backend-options.js';
import { type ExplorerWorldgenContent, loadExplorerContent } from './content.js';
import { createExplorerDioramas, DIORAMA_SITES, selectedDiorama } from './dioramas.js';
import { createExplorerControls } from './explorer-controls.js';
import { createExplorerFigure } from './explorer-figure.js';
import { selectedFigureStyle } from './figure-look.js';
import { createFlightInstrumentPanel } from './flight-instrument-panel.js';
import { drawFrameGraph, FrameMeter, frameRateHealth } from './frame-meter.js';
import { createGroundFlyby } from './ground-flyby.js';
import { createLiveryPicker, type LiverySubject } from './livery-picker.js';
import { formatCameraLocation } from './location-readout.js';
import { createExplorerOverrides } from './override-controls.js';
import { createPilotVision } from './pilot-vision.js';
import { createExplorerQualityController } from './quality-policy.js';
import {
  createRegionControls,
  DEFAULT_WORLD_REGION,
  regionPackagePath,
  selectedRegion,
} from './regions.js';
import { sceneComposition } from './scene-composition.js';
import { createSkyControls } from './sky-controls.js';
import { createSurfaceControls } from './surface-controls.js';
import { syntheticFeatureTile, syntheticLandcoverTile } from './synthetic-footprints.js';
import { ExplorerTrains, isTrainRequest, TRAIN_HELP, TRAIN_RIDE_HELP } from './trains.js';
import { collisionObstruction, WalkCamera } from './walk-camera.js';
import { createWeatherControls } from './weather-controls.js';
import { aircraftBlocks, Livery, WorldAircraft } from './world-aircraft.js';
import { PARACHUTE_HELP, WorldParachute } from './world-parachute.js';

const DEMO_LEVEL = 13;
const DEMO_MIN_LEVEL = 8;
const DEMO_RESOLUTION = 33;
type AircraftKind = string;

const DEMO_PACKAGE: TerrainPackageDescriptor = {
  format: 'molen/terrain-package@1',
  name: 'procedural-earth-architecture-demo',
  version: '1',
  coordinateSpace: {
    kind: 'geospatial',
    crs: 'EPSG:3857',
    ellipsoid: 'WGS84',
    bounds: [-180, -85.05112878, 180, 85.05112878],
  },
  tileMatrix: {
    scheme: 'xyz',
    minLevel: DEMO_MIN_LEVEL,
    maxLevel: DEMO_LEVEL,
    rootTiles: [1, 1],
    tileResolution: DEMO_RESOLUTION,
  },
  elevation: {
    source: { kind: 'pmtiles', path: 'procedural-memory.pmtiles' },
    encoding: 'png16',
    height: { min: -100, max: 900 },
  },
  surface: { seaLevel: 0 },
  attribution: [{ text: 'Procedural demonstration data', license: 'CC0-1.0' }],
  provenance: {
    compiler: 'world-explorer demo',
    compilerVersion: '1',
    sources: [{ id: 'procedural', release: '1' }],
  },
  files: [
    {
      path: 'procedural-memory.pmtiles',
      sha256: '0000000000000000000000000000000000000000000000000000000000000000',
      bytes: 0,
    },
  ],
};

class ProceduralElevationArchive implements TerrainTileArchive {
  async getHeader(): Promise<{ minZoom: number; maxZoom: number; tileType: number }> {
    return { minZoom: DEMO_MIN_LEVEL, maxZoom: DEMO_LEVEL, tileType: 2 };
  }

  async getZxy(
    level: number,
    x: number,
    y: number,
    signal?: AbortSignal,
  ): Promise<{ data: ArrayBuffer } | undefined> {
    if (signal?.aborted || level < DEMO_MIN_LEVEL || level > DEMO_LEVEL) return undefined;
    const edge = DEMO_RESOLUTION - 1;
    const detailScale = 2 ** (DEMO_LEVEL - level);
    const values = new Float32Array(DEMO_RESOLUTION * DEMO_RESOLUTION);
    for (let row = 0; row < DEMO_RESOLUTION; row++) {
      for (let column = 0; column < DEMO_RESOLUTION; column++) {
        // Global integer sample coordinates make adjacent tile borders byte-identical.
        const gx = (x * edge + column) * detailScale;
        const gy = (y * edge + row) * detailScale;
        const broad = Math.sin(gx * 0.018) * Math.cos(gy * 0.015);
        const ridge = Math.sin((gx + gy) * 0.047) * 0.5;
        const detail = Math.sin(gx * 0.13 - gy * 0.11) * 0.18;
        values[row * DEMO_RESOLUTION + column] = Math.max(
          0.05,
          Math.min(0.95, 0.38 + broad * 0.22 + ridge * 0.12 + detail * 0.08),
        );
      }
    }
    const png = encodePng16({
      width: DEMO_RESOLUTION,
      height: DEMO_RESOLUTION,
      data: values,
    });
    return { data: png.slice().buffer };
  }
}

/**
 * The driven car's gear and engine speed for the status line, with a note while traction or
 * stability control is working or the wheels are off the pavement. Vehicles without a gearbox
 * (cycles, trains) read Drive or Reverse.
 */
function drivelineStatus(vehicles: EarthVehicles): string {
  // Lying snow under the wheels or runners, and whether it has the vehicle held fast.
  const lying = vehicles.snow;
  const snow =
    lying === undefined
      ? ''
      : lying.stuck
        ? ' · stuck in snow'
        : ` · snow ${Math.round(lying.depth * 100)} cm`;
  return `${drivelineGear(vehicles)}${snow}`;
}

function drivelineGear(vehicles: EarthVehicles): string {
  const driveline = vehicles.driveline;
  if (driveline === undefined) return vehicles.speed < -0.1 ? 'Reverse' : 'Drive';
  // A CVT or a single-speed electric car has no gears to count.
  const gear = driveline.gear < 0 ? 'R' : driveline.gears > 1 ? `D${driveline.gear}` : 'D';
  const rpm = driveline.rpm >= 50 ? ` · ${Math.round(driveline.rpm / 50) * 50} rpm` : '';
  const aid = driveline.assist > 0.25 ? ' · traction control' : '';
  const ground = driveline.surfaceGrip < 0.95 ? ' · loose surface' : '';
  return `${gear}${rpm}${aid}${ground}`;
}

function random01(seed: number): number {
  let value = seed | 0;
  value = Math.imul(value ^ (value >>> 16), 0x45d9f3b);
  value = Math.imul(value ^ (value >>> 16), 0x45d9f3b);
  return ((value ^ (value >>> 16)) >>> 0) / 4_294_967_296;
}

const TREE_TRUNK_GEOMETRY = new THREE.CylinderGeometry(2.8, 4.2, 22, 6);
const TREE_TRUNK_MATERIAL = new THREE.MeshStandardMaterial({ color: '#604832', roughness: 1 });
const TREE_CANOPY_GEOMETRY = new THREE.ConeGeometry(14, 38, 7);
const TREE_CANOPY_MATERIAL = new THREE.MeshStandardMaterial({
  color: '#2f633d',
  roughness: 0.96,
});
const BUILDING_GEOMETRY = new THREE.BoxGeometry(1, 1, 1);
const BUILDING_MATERIAL = new THREE.MeshStandardMaterial({
  color: '#b9ab96',
  roughness: 0.82,
});
const ROAD_MATERIAL = new THREE.MeshStandardMaterial({ color: '#34383b', roughness: 0.93 });
const SHOULDER_MATERIAL = new THREE.MeshStandardMaterial({ color: '#827964', roughness: 1 });

function disposeFeatureTile(root: THREE.Object3D): void {
  root.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (mesh.isMesh && mesh.userData.terrainOwnedGeometry === true) mesh.geometry.dispose();
  });
}

const forestLayer: TerrainTileLayer = {
  id: 'land-classification',
  category: 'classification',
  visible: false,
  createTile({ address, descriptor, heightfield }): THREE.Object3D {
    const capacity = 180;
    const group = new THREE.Group();
    const trunks = new THREE.InstancedMesh(TREE_TRUNK_GEOMETRY, TREE_TRUNK_MATERIAL, capacity);
    const canopies = new THREE.InstancedMesh(TREE_CANOPY_GEOMETRY, TREE_CANOPY_MATERIAL, capacity);
    const matrix = new THREE.Matrix4();
    const color = new THREE.Color();
    const tileOriginX = descriptor.origin[0] + address.x * descriptor.chunkSize;
    const tileOriginZ = descriptor.origin[1] + address.z * descriptor.chunkSize;
    let placed = 0;
    for (let index = 0; index < capacity; index++) {
      const seed = (address.x * 73_856_093) ^ (address.z * 19_349_663) ^ (index * 83_492_791);
      const localX = random01(seed) * descriptor.chunkSize;
      const localZ = random01(seed ^ 0x9e3779b9) * descriptor.chunkSize;
      const worldX = tileOriginX + localX;
      const worldZ = tileOriginZ + localZ;
      const height = heightfield.sampleHeight(worldX, worldZ);
      const slope = heightfield.slopeAt(worldX, worldZ);
      const habitat =
        Math.sin(worldX * 0.00041) + Math.cos(worldZ * 0.00037) + random01(seed ^ 0x632be59b) * 0.9;
      if (height < 4 || slope > 0.16 || habitat < 0.15) continue;
      const scale = 0.65 + random01(seed ^ 0x85ebca6b) * 0.8;
      matrix.compose(
        new THREE.Vector3(localX, height + 11 * scale, localZ),
        new THREE.Quaternion(),
        new THREE.Vector3(scale, scale, scale),
      );
      trunks.setMatrixAt(placed, matrix);
      matrix.compose(
        new THREE.Vector3(localX, height + 41 * scale, localZ),
        new THREE.Quaternion(),
        new THREE.Vector3(scale, scale, scale),
      );
      canopies.setMatrixAt(placed, matrix);
      color.setHSL(0.32 + random01(seed ^ 0xc2b2ae35) * 0.05, 0.38, 0.27 + scale * 0.035);
      canopies.setColorAt(placed, color);
      placed++;
    }
    trunks.count = placed;
    canopies.count = placed;
    trunks.instanceMatrix.needsUpdate = true;
    canopies.instanceMatrix.needsUpdate = true;
    if (canopies.instanceColor !== null) canopies.instanceColor.needsUpdate = true;
    group.add(trunks, canopies);
    group.name = `forest:${address.x}_${address.z}`;
    return group;
  },
};

function roadLocalZ(address: { x: number; z: number }, chunkSize: number, u: number): number {
  const phase = (address.x + u) * 1.35 + address.z * 0.41;
  return chunkSize * (0.5 + Math.sin(phase) * 0.1 + Math.sin(phase * 0.37) * 0.045);
}

function createRoadRibbon(
  points: THREE.Vector3[],
  width: number,
  material: THREE.Material,
): THREE.Mesh {
  const positions = new Float32Array(points.length * 2 * 3);
  const normals = new Float32Array(points.length * 2 * 3);
  const indices: number[] = [];
  for (let index = 0; index < points.length; index++) {
    const previous = points[Math.max(0, index - 1)] as THREE.Vector3;
    const next = points[Math.min(points.length - 1, index + 1)] as THREE.Vector3;
    const dx = next.x - previous.x;
    const dz = next.z - previous.z;
    const length = Math.hypot(dx, dz) || 1;
    const sideX = (-dz / length) * (width / 2);
    const sideZ = (dx / length) * (width / 2);
    const point = points[index] as THREE.Vector3;
    const offset = index * 6;
    positions.set([point.x + sideX, point.y, point.z + sideZ], offset);
    positions.set([point.x - sideX, point.y, point.z - sideZ], offset + 3);
    normals.set([0, 1, 0, 0, 1, 0], offset);
    if (index < points.length - 1) {
      const left = index * 2;
      indices.push(left, left + 2, left + 1, left + 1, left + 2, left + 3);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geometry.setIndex(indices);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.userData.terrainOwnedGeometry = true;
  return mesh;
}

const humanFeatureLayer: TerrainTileLayer = {
  id: 'human-features',
  category: 'human-feature',
  visible: false,
  createTile({ address, descriptor, heightfield }): THREE.Object3D {
    const group = new THREE.Group();
    if (((address.z % 3) + 3) % 3 !== 0) return group;
    const tileOriginX = descriptor.origin[0] + address.x * descriptor.chunkSize;
    const tileOriginZ = descriptor.origin[1] + address.z * descriptor.chunkSize;
    const roadPoints: THREE.Vector3[] = [];
    for (let index = 0; index <= 32; index++) {
      const u = index / 32;
      const localX = u * descriptor.chunkSize;
      const localZ = roadLocalZ(address, descriptor.chunkSize, u);
      roadPoints.push(
        new THREE.Vector3(
          localX,
          heightfield.sampleHeight(tileOriginX + localX, tileOriginZ + localZ) + 2.2,
          localZ,
        ),
      );
    }
    const shoulderPoints = roadPoints.map(
      (point) => new THREE.Vector3(point.x, point.y - 0.8, point.z),
    );
    group.add(
      createRoadRibbon(shoulderPoints, 24, SHOULDER_MATERIAL),
      createRoadRibbon(roadPoints, 13, ROAD_MATERIAL),
    );

    const capacity = 24;
    const boxes = new THREE.InstancedMesh(BUILDING_GEOMETRY, BUILDING_MATERIAL, capacity);
    const matrix = new THREE.Matrix4();
    const rotation = new THREE.Quaternion();
    const color = new THREE.Color();
    let placed = 0;
    for (let index = 0; index < capacity; index++) {
      const seed = (address.x * 91_273) ^ (address.z * 130_363) ^ (index * 17_389);
      const u = 0.06 + random01(seed) * 0.88;
      const localX = u * descriptor.chunkSize;
      const side = random01(seed ^ 0x27d4eb2d) > 0.5 ? 1 : -1;
      const localZ =
        roadLocalZ(address, descriptor.chunkSize, u) +
        side * (34 + random01(seed ^ 0x165667b1) * 75);
      if (localZ < 20 || localZ > descriptor.chunkSize - 20) continue;
      const width = 24 + random01(seed ^ 0x165667b1) * 52;
      const depth = 22 + random01(seed ^ 0xd3a2646c) * 44;
      const height = 24 + random01(seed ^ 0xfd7046c5) * 88;
      const ground = heightfield.sampleHeight(tileOriginX + localX, tileOriginZ + localZ);
      const nextRoadZ = roadLocalZ(address, descriptor.chunkSize, Math.min(1, u + 0.01));
      const angle = -Math.atan2(
        nextRoadZ - roadLocalZ(address, descriptor.chunkSize, u),
        0.01 * descriptor.chunkSize,
      );
      rotation.setFromAxisAngle(new THREE.Vector3(0, 1, 0), angle);
      matrix.compose(
        new THREE.Vector3(localX, ground + height / 2, localZ),
        rotation,
        new THREE.Vector3(width, height, depth),
      );
      boxes.setMatrixAt(placed, matrix);
      color.setHSL(0.075 + random01(seed ^ 0x9e3779b9) * 0.035, 0.18, 0.5 + random01(seed) * 0.14);
      boxes.setColorAt(placed, color);
      placed++;
    }
    boxes.count = placed;
    boxes.instanceMatrix.needsUpdate = true;
    if (boxes.instanceColor !== null) boxes.instanceColor.needsUpdate = true;
    group.add(boxes);
    group.name = `human:${address.x}_${address.z}`;
    return group;
  },
  disposeTile: disposeFeatureTile,
};

/** Adaptive synthetic layers; the worldgen renderers take over when a style pack is loaded. */
function createSyntheticAdaptiveLayers(options: {
  lineup: boolean;
  /** The store review block's catalog; undefined when `?stores` is off or places did not load. */
  stores: PlacesContent | undefined;
  houses: boolean;
  parking: boolean;
  uses: boolean;
  surfaceRenderer: TerrainSurfaceRenderer;
  renderers: WorldgenSemanticRenderers | undefined;
  /** Applied to both layers' renderers: map overrides edit each tile before it is built. */
  wrap: (
    renderer: WorldgenSemanticRenderers['humanFeatures'],
  ) => WorldgenSemanticRenderers['humanFeatures'];
}): TerrainPyramidTileLayer[] {
  return [
    createTerrainSemanticPyramidLayer({
      id: forestLayer.id,
      category: forestLayer.category,
      visible: false,
      minLevel: DEMO_LEVEL - 1,
      source: {
        load: async (address) =>
          options.parking
            ? syntheticFeatureTile(address, { parking: true })
            : options.uses
              ? syntheticFeatureTile(address, { uses: true })
              : options.houses
                ? syntheticFeatureTile(address, { houses: true })
                : options.stores !== undefined && address.level === DEMO_LEVEL
                  ? syntheticFeatureTile(address, { stores: options.stores })
                  : syntheticLandcoverTile(address),
      },
      renderer: options.wrap(
        options.renderers?.classification ??
          createDefaultTerrainSemanticRenderer({
            renderWater: false,
            renderTransportation: false,
            renderBuildings: false,
            treesPerSquareKilometer: 70,
            maxTreesPerTile: 180,
            treeHeight: 28,
          }),
      ),
    }),
    createTerrainSemanticPyramidLayer({
      id: humanFeatureLayer.id,
      category: humanFeatureLayer.category,
      visible: false,
      minLevel: DEMO_LEVEL - 1,
      source: {
        load: async (address) =>
          syntheticFeatureTile(address, {
            lineup: options.lineup && address.level === DEMO_LEVEL,
            ...(options.stores !== undefined && address.level === DEMO_LEVEL
              ? { stores: options.stores }
              : {}),
            houses: options.houses,
            parking: options.parking,
            uses: options.uses,
          }),
      },
      renderer: options.wrap(
        options.renderers?.humanFeatures ??
          createDefaultTerrainSemanticRenderer({
            surfaceRenderer: options.surfaceRenderer,
            renderLandcover: false,
            renderWater: false,
          }),
      ),
    }),
  ];
}

type ExplorerWorldgen = EarthWorldgen;

/** Worldgen renderers over the style pack, atlas and places content loaded from the packs. */
async function loadWorldgen(options: {
  telemetry: GraphicsTelemetry;
  startupStage: (name: string) => void;
  prepareObject?: (
    object: THREE.Object3D,
    signal: AbortSignal,
    parent?: THREE.Object3D,
  ) => Promise<void>;
  prepareMaterialChange?: (current: THREE.Material, next: THREE.Material) => Promise<void>;
  /** Arrays that building surfaces share, where the renderer reads them. */
  materialLayers: MaterialLayers | undefined;
  content: ExplorerWorldgenContent;
  /** Every pack's assets: entity models, style-pack props and material documents. */
  assets: AssetProvider;
  /** Serves the models a map override places that no pack carries. */
  overrideAssets: AssetProvider;
  surfaceRenderer: TerrainSurfaceRenderer;
  metersPerUnit: number;
  viewingDate?: string;
  quality: TerrainQualityPreset;
  /** Compact scene for renderers without the WebGPU path's draw optimizations (WebGL). */
  compact: boolean;
  lowMemory: boolean;
  lodPolicy: ScreenSpaceLodPolicy;
  /** Generate tiles in a Worker by default; `?worker=0` enables in-thread diagnostics. */
  worker: boolean;
  groundMaterial?: THREE.Material;
  landcoverColors?: Readonly<Record<string, string>>;
  /** Land cover drawn as a texture on distant tiles: see `createEarthWorldgen`'s `farLandcover`. */
  farGroundMaterial?: THREE.Material;
  modelMaterial?: THREE.Material;
  /** Draws storefront signs that show mapped names; without it signs stay generic. */
  signMaterial?: THREE.Material;
  /** Lit windows at night, over the renderer's night uniforms. */
  nightWindowMaterial?: THREE.Material;
  night?: NightUniforms;
  buildingDecorator?: BuildingMaterialDecorator;
}): Promise<ExplorerWorldgen> {
  const params = new URLSearchParams(location.search);
  const structureProposal = params.get('proposal')?.trim();
  // Baked building materials persist across visits; ?materialCache=0 bakes every time.
  const materialStore =
    params.get('materialCache') !== '0' ? createIndexedDbMaterialStore() : undefined;
  const worldgen = createEarthWorldgen({
    ...(options.viewingDate !== undefined ? { viewingDate: options.viewingDate } : {}),
    ...(structureProposal ? { structureProposal } : {}),
    buildingInfill:
      params.get('buildingInfill') === '0'
        ? false
        : {
            seed: Number(params.get('infillSeed') ?? 0),
          },
    // ?streetTrees=0 leaves out the trees planted along built-up streets.
    ...(params.get('streetTrees') === '0' ? { streetTrees: false } : {}),
    // Freeze the sky's calendar for this mount. Explicit seasonal previews win.
    // ?month=0 selects neutral leaf-on appearance.
    ...(params.get('month') !== '0'
      ? {
          vegetationMonth: params.has('month')
            ? Number(params.get('month'))
            : new Date(params.get('date') ?? Date.now()).getUTCMonth() + 1,
        }
      : {}),
    content: options.content,
    assets: options.assets,
    overrideAssets: options.overrideAssets,
    surfaceRenderer: options.surfaceRenderer,
    metersPerUnit: options.metersPerUnit,
    quality: options.quality,
    compact: options.compact,
    lowMemory: options.lowMemory,
    lodPolicy: options.lodPolicy,
    ...(options.prepareObject ? { prepareObject: options.prepareObject } : {}),
    ...(options.prepareMaterialChange
      ? { prepareMaterialChange: options.prepareMaterialChange }
      : {}),
    materialLayers: options.materialLayers,
    // Shared texture work starts after the first camera frame; buildings gain textures as it finishes.
    // Vite bundles a worker only from the literal `new Worker(new URL(...))` pattern.
    workers: options.worker
      ? {
          worldgen: () =>
            new Worker(new URL('./worldgen-worker.ts', import.meta.url), { type: 'module' }),
          landcover: () =>
            new Worker(new URL('./landcover-worker.ts', import.meta.url), { type: 'module' }),
          ...(params.get('materialWorker') !== '0'
            ? {
                material: () =>
                  new Worker(new URL('./material-worker.ts', import.meta.url), {
                    type: 'module',
                  }),
              }
            : {}),
        }
      : {},
    ...(materialStore !== undefined ? { materialStore } : {}),
    ...(options.groundMaterial ? { groundMaterial: options.groundMaterial } : {}),
    ...(options.landcoverColors ? { landcoverColors: options.landcoverColors } : {}),
    // `?farGroundDepth=` and `?farGroundSize=` move where the texture starts and its resolution.
    ...(options.farGroundMaterial
      ? {
          farLandcover: {
            material: options.farGroundMaterial,
            ...(params.has('farGroundDepth')
              ? { minDepth: Number(params.get('farGroundDepth')) }
              : {}),
            ...(params.has('farGroundSize') ? { size: Number(params.get('farGroundSize')) } : {}),
          },
        }
      : {}),
    ...(options.modelMaterial ? { modelMaterial: options.modelMaterial } : {}),
    // Storefronts show mapped names; `?signs=generic` shows every sign's descriptor instead.
    ...(options.signMaterial ? { signMaterial: options.signMaterial } : {}),
    ...(options.nightWindowMaterial ? { nightWindowMaterial: options.nightWindowMaterial } : {}),
    ...(options.night ? { night: options.night } : {}),
    ...(params.get('signs') === 'generic' ? { signNames: 'generic' as const } : {}),
    ...(options.buildingDecorator ? { buildingDecorator: options.buildingDecorator } : {}),
    propLod: params.get('propLod') !== '0',
    // `?turf=0` leaves the grass as its painted ground, for a side-by-side look.
    ...(params.get('turf') === '0' ? { turf: false as const } : {}),
    interiors: params.get('interiors') !== '0',
    // A walker's surroundings are regenerated nearest first some seconds after they arrive.
    // Frozen captures compare frames from a still camera, so they keep the first choice;
    // `?focus=0` does the same for a side-by-side look.
    viewerFocus: !params.has('freeze') && params.get('focus') !== '0',
    onMaterialBakeTiming: (ms) => options.telemetry.record('material-bake', ms),
    onTileStats: (output, elapsed) => {
      options.telemetry.record('worldgen-total', elapsed);
      if (output.generationMs !== undefined)
        options.telemetry.record('worldgen-generation', output.generationMs);
      if (output.preparationMs !== undefined)
        options.telemetry.record('worldgen-preparation', output.preparationMs);
    },
    onMaterialFailures: (failures) => {
      for (const [ref, reason] of failures)
        console.warn(`[molen] worldgen material ${ref}: ${reason}`);
    },
  });
  let preparation: Promise<void> | undefined;
  return {
    ...worldgen,
    // Record the initial warm-up. Later visible surfaces bake on demand.
    prepareMaterials(): Promise<void> {
      preparation ??= (async () => {
        const status = document.getElementById('worldgen-status');
        if (status) status.hidden = false;
        options.startupStage('material-baking-start');
        try {
          await worldgen.prepareMaterials();
          options.startupStage('material-baking');
        } finally {
          if (status) status.hidden = true;
        }
      })();
      return preparation;
    },
  };
}

async function loadPackage(): Promise<{
  descriptor: TerrainPackageDescriptor;
  baseUrl?: string;
  archive?: TerrainTileArchive;
  label: string;
  synthetic: boolean;
}> {
  const params = new URLSearchParams(location.search);
  if (params.has('synthetic')) {
    return {
      descriptor: DEMO_PACKAGE,
      archive: new ProceduralElevationArchive(),
      label: 'Synthetic demo · not matched to real geography',
      synthetic: true,
    };
  }
  const manifestParam =
    params.get('package') ?? regionPackagePath(selectedRegion(params) ?? DEFAULT_WORLD_REGION);
  const manifestUrl =
    manifestParam === 'qualla' ? await quallaRelease() : new URL(manifestParam, location.href);
  const response = await fetch(manifestUrl);
  if (!response.ok) throw new Error(`terrain package failed: HTTP ${response.status}`);
  const parsed = validateByKind('terrain-package', await response.json());
  if (!parsed.ok) throw new Error(parsed.formatted);
  // Streamed down to the package's building detail level, as the Earth view does: a world package
  // that ends at zoom 13 is built in zoom-15 tiles near the camera. `?detailLevels=0` keeps the
  // package's own finest level, to compare the two.
  const descriptor = parsed.value as TerrainPackageDescriptor;
  return {
    descriptor: params.get('detailLevels') === '0' ? descriptor : earthDetailPackage(descriptor),
    baseUrl: new URL('.', manifestUrl).href,
    label: `${(parsed.value as TerrainPackageDescriptor).name} · PMTiles elevation`,
    synthetic: false,
  };
}

/**
 * qualla.com's current terrain release, through the examples dev server's `/qualla/` proxy
 * (examples/home/qualla-proxy.mjs): `current.json` names the release, relative to itself.
 */
async function quallaRelease(): Promise<URL> {
  const pointerUrl = new URL('/qualla/_data/terrain/current.json', location.href);
  const response = await fetch(pointerUrl);
  if (!response.ok)
    throw new Error(`Qualla terrain needs the examples dev server: HTTP ${response.status}`);
  const pointer = (await response.json()) as { package?: string };
  if (pointer.package === undefined) throw new Error('Qualla terrain pointer names no package');
  return new URL(pointer.package, pointerUrl);
}

function selectedLevel(pkg: TerrainPackageDescriptor): number {
  const raw = new URLSearchParams(location.search).get('level');
  if (raw === null) return pkg.tileMatrix.maxLevel;
  const level = Number(raw);
  if (!Number.isSafeInteger(level)) throw new Error(`invalid ?level=${raw}`);
  return level;
}

function selectedQuality(): TerrainQualityPreset {
  const value = new URLSearchParams(location.search).get('quality');
  return value === 'economy' || value === 'high' ? value : 'balanced';
}

function isPyramidStats(
  stats: TerrainStreamStats | TerrainPyramidStreamStats,
): stats is TerrainPyramidStreamStats {
  return 'fallbackLeaves' in stats;
}

function selectedStart(): { longitude: number; latitude: number; label: string } {
  const params = new URLSearchParams(location.search);
  const start = selectedRegion(params) ?? {
    ...DEFAULT_WORLD_REGION,
    longitude: -122.0356,
    latitude: 47.6163,
  };
  const place = selectedDiorama(params.get('diorama'));
  const framing = Math.max(1, window.innerHeight / window.innerWidth);
  const longitude = Number(
    params.get('lon') ??
      (place
        ? place.longitude + (0.0012 * place.overviewDistance * framing) / 134
        : start.longitude),
  );
  const latitude = Number(
    params.get('lat') ??
      (place ? place.latitude - (0.0009 * place.overviewDistance * framing) / 134 : start.latitude),
  );
  if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
    throw new Error('longitude must be finite and between -180 and 180');
  }
  if (!Number.isFinite(latitude) || latitude < -85.05112878 || latitude > 85.05112878) {
    throw new Error('latitude must fit the Web Mercator range');
  }
  return {
    longitude,
    latitude,
    label:
      params.has('lon') || params.has('lat') ? 'Custom coordinates' : (place?.title ?? start.label),
  };
}

function selectedCameraAngles(): { altitude: number; yaw: number; pitch: number } {
  const params = new URLSearchParams(location.search);
  const place = selectedDiorama(params.get('diorama'));
  // A first look from below the usual Seattle cloud base, still on Boeing Field's runway axis.
  // Keep custom poses and the other airports (some at elevation) at their original height.
  const seattle =
    !place &&
    selectedRegion(params) === DEFAULT_WORLD_REGION &&
    !['package', 'lat', 'lon', 'pitch', 'yaw', 'weather', 'autopilot'].some((key) =>
      params.has(key),
    );
  const altitude = Number(params.get('alt') ?? (place ? 200 : seattle ? 420 : 1_400));
  const yaw = Number(params.get('yaw') ?? (place ? -2.3 : -Math.PI / 2));
  const pitch = Number(params.get('pitch') ?? (place ? -0.55 : -0.35));
  if (!Number.isFinite(altitude) || altitude < -1_000 || altitude > 500_000) {
    throw new Error('altitude must be finite and between -1000 and 500000 meters');
  }
  if (!Number.isFinite(yaw)) throw new Error('yaw must be finite radians');
  if (!Number.isFinite(pitch) || pitch < -1.5 || pitch > 1.5) {
    throw new Error('pitch must be finite radians from -1.5 through 1.5');
  }
  return { altitude, yaw, pitch };
}

async function addAtmosphere(viewer: MolenClient): Promise<void> {
  applyEnvironment(viewer.renderer, {
    ambient: { sky: '#d7eaf2', ground: '#283b32', intensity: 0.48 },
    sun: { direction: [-6, 10, 4], color: '#fff0ce', intensity: 2.05 },
    background: '#8fbed3',
    toneMapping: 'agx',
    exposure: 0.9,
  });
  viewer.renderer.scene.fog = createEarthFog(viewer.renderer.backend);
  const sky = await createEarthSky(viewer.renderer.backend);
  viewer.renderer.scene.add(sky);
}

function createWaterSurface(size: number, seaLevel: number, material: THREE.Material): THREE.Mesh {
  const water = new THREE.Mesh(new THREE.PlaneGeometry(size, size), material);
  water.name = 'earth-water';
  water.rotation.x = -Math.PI / 2;
  water.position.y = seaLevel;
  water.renderOrder = 2;
  return water;
}

declare global {
  interface Window {
    /** The replay dialog's view while it is open, for tests and the console. */
    __explorerReplay?: EarthView;
  }
}

/** How the replay dialog names its cameras. */
const REPLAY_CAMERAS: Record<EarthPlaybackCamera, string> = {
  recorded: 'As played',
  cockpit: 'Cockpit',
  chase: 'Chase',
  front: 'Front',
  flyby: 'Fly-by',
  orbit: 'Orbit',
  cinematic: 'Cinematic',
};

async function main(): Promise<void> {
  createRegionControls(document.getElementById('region') as HTMLSelectElement);
  const graphics = new GraphicsTelemetry();
  const canvas = document.getElementById('view') as HTMLCanvasElement;
  const sourceLabel = document.getElementById('source') as HTMLParagraphElement;
  const locationLabel = document.getElementById('location') as HTMLElement;
  const attributionList = document.getElementById('attribution-list') as HTMLUListElement;
  const qualitySelect = document.getElementById('quality') as HTMLSelectElement;
  const status = document.getElementById('status') as HTMLPreElement;
  const performanceStatus = document.getElementById('performance-status') as HTMLPreElement;
  const navigationStatus = document.getElementById('navigation-status') as HTMLParagraphElement;
  const help = document.getElementById('help') as HTMLDivElement;
  // Milliseconds since navigation, exposed alongside the existing graphics diagnostics.
  const startupTimings: Record<string, number> = {};
  const startupStage = (name: string): void => {
    startupTimings[name] = performance.now();
    performanceStatus.dataset.startup = JSON.stringify(startupTimings);
  };
  startupStage('module-ready');
  const params = new URLSearchParams(location.search);
  const viewingDate = params.get('viewingDate') ?? undefined;
  if (viewingDate !== undefined && !isStructureViewingDate(viewingDate)) {
    throw new Error('viewingDate must be a valid ISO calendar date');
  }
  const styleId = params.has('nostyles') ? 'none' : (params.get('style') ?? 'default');
  // Content packs download while the terrain manifest loads; a region adds its own (its glyphs).
  const regionPacks = selectedRegion(params)?.packs;
  const contentLoad = loadExplorerContent(new URL('./', location.href), {
    styleId,
    ...(regionPacks !== undefined ? { packs: regionPacks } : {}),
  }).then((content) => {
    startupStage('content-packs');
    return content;
  });
  const loaded = await loadPackage();
  startupStage('terrain-manifest');
  const start = selectedStart();
  const cameraAngles = selectedCameraAngles();
  const figureStyle = selectedFigureStyle(params) ?? 'classic';
  if (params.get('proposal')?.trim()) {
    for (const title of document.querySelectorAll('#hud-titlebar h1, #mobile-title'))
      title.textContent = 'World explorer · Proposal view';
  }
  // ?aerialOrtho=<meters> draws a north-up orthographic frame that many meters tall, centered
  // under the camera, for comparison with orthophotos (scripts/aerial-color). Streaming and LOD
  // still follow the ordinary pose, so pair it with ?pitch=-1.5 and an altitude near the height.
  const aerialOrtho = Number(params.get('aerialOrtho') ?? 0);
  if (!Number.isFinite(aerialOrtho) || aerialOrtho < 0)
    throw new Error('aerialOrtho must be a finite, non-negative frame height in meters');
  let quality = selectedQuality();
  let automaticQuality =
    !params.has('level') && (!params.has('quality') || params.get('quality') === 'auto');
  // Auto's level is a guess from what the device reports, made once and kept (see
  // ExplorerQualityController).
  const profile = earthRenderProfile({
    backend: selectedRendererBackend(params),
    ...(params.has('lowMemory') ? { lowMemory: params.get('lowMemory') === '1' } : {}),
    ...(Number(params.get('memory')) > 0
      ? { memoryBudget: Number(params.get('memory')) * 1024 * 1024 }
      : {}),
    // `?release=0` keeps the page's copy of geometry the GPU has, to compare with.
    ...(params.get('release') === '0' ? { releaseUploadedGeometry: false } : {}),
  });
  const { lowMemory, memoryBudget, initialLevel: guessedLevel } = profile;
  const screenEffects = selectedScreenEffects(params);
  let performanceLevel = automaticQuality ? guessedLevel : earthQualityLevel(quality);
  // `?tier=N` holds one adaptive tier, for measurements that compare like with like.
  const pinnedTier = params.has('tier') ? Number(params.get('tier')) : undefined;
  if (pinnedTier !== undefined) performanceLevel = pinnedTier;
  // A pinned tier is the level outright: not even the memory budget moves it.
  const qualityController = createExplorerQualityController(
    pinnedTier ?? guessedLevel,
    pinnedTier !== undefined,
  );
  // The tier's object error; the frame loop scales it with height above the ground.
  let objectPixelError = automaticQuality
    ? earthPerformanceTier(performanceLevel).objectPixelError
    : 2;
  const lodPolicy: ScreenSpaceLodPolicy = {
    // As mountEarthView: window lights after dark on a constrained device, else with the cell.
    buildings: new BuildingDetailBudget({ lights: lowMemory ? 'night' : 'always' }),
    viewportHeight: window.innerHeight,
    maxPixelError: objectPixelError,
    // Not relaxed with height, unlike the above: see the frame loop.
    horizonPixelError: objectPixelError,
    // `?farPlants=apart` draws each species of distant plants by itself, to compare.
    mergeDistant: params.get('farPlants') !== 'apart',
  };
  /** The camera's position in the scene, for the window lights built nearest it first. */
  const detailCamera = new THREE.Vector3();
  const content = await contentLoad;
  const loadEntityModel = async (id: string, signal?: AbortSignal): Promise<THREE.Object3D> =>
    (
      await new GLTFLoader().parseAsync(
        await content.packs.readBytes(id, signal ? { signal } : undefined),
        '',
      )
    ).scene;
  const roadContent = ambientContentFromTypes(content.types, loadEntityModel);
  let fleet: EarthFleet | undefined;
  let roadSigns: EarthRoadSigns | undefined;
  const surfaceRenderer = createSurfaceControls(
    quality,
    content.parkedVehicles,
    (x, z) => fleet?.parkedAt(x, z) ?? content.parkedVehicles,
    content.fonts,
    (x, z) => roadSigns?.profileAt(x, z),
    content.roadSigns?.shields,
    content.railCars,
  );
  // Manual quality keeps automatic quality's preparation capacity (earthTerrainCacheBudget), and
  // ground just left stays warm up to the device budget, with ground a little past the view
  // loaded for a turn (earthTerrainBudget).
  const pyramidBudget = earthTerrainBudget(
    earthTerrainCacheBudget(
      automaticQuality
        ? earthPerformanceTier(performanceLevel).terrain
        : earthFixedTerrainBudget(quality, terrainPyramidBudgetForQuality),
      memoryBudget,
      lowMemory,
    ),
    memoryBudget,
    lowMemory,
  );
  const fixedBudget = terrainStreamBudgetForQuality(quality);
  // Adaptive coverage is the normal perspective path at every altitude. ?level=N intentionally
  // pins the old fixed-grid path for diagnostics and orthographic experiments.
  const adaptive = !params.has('level');
  const level = adaptive ? undefined : selectedLevel(loaded.descriptor);
  // Initialize the backend before constructing shader materials and opening semantic layers.
  const finestTileSize = terrainDescriptorFromPackage(
    loaded.descriptor,
    level ?? loaded.descriptor.tileMatrix.maxLevel,
  ).chunkSize;
  let deviceLost = false;
  const viewer = await createViewer({
    reflections: true,
    releaseUploadedGeometry: adaptive && profile.releaseUploads,
    admission: {
      ...profile.admission,
      onSample: (sample) => {
        graphics.total('admission-jobs', 1);
        graphics.total('admission-work-ms', sample.workMs);
        graphics.total(`admission-work-ms:${sample.label}`, sample.workMs);
        graphics.record(sample.label, sample.workMs);
        graphics.record(
          sample.background ? 'admission-wait-background' : 'admission-wait',
          sample.queueMs,
        );
        if (sample.overBudget) graphics.count('admission-overruns');
      },
    },
    backend: selectedRendererBackend(params),
    optimizeWebGpu: params.get('gpuOptimizations') !== '0',
    // `?cull=0` walks every tile on show every frame, in view or not, for comparison.
    cullRenderGroups: params.get('cull') !== '0',
    // `?drawLists=0` has three walk every tile in view every frame, instead of drawing settled
    // ones from the draws it last made of them, for comparison (WebGL).
    listRenderGroups: params.get('drawLists') !== '0',
    // `?hidden=0` draws what stands behind buildings too, for comparison (WebGL).
    cullHidden: params.get('hidden') !== '0',
    // `?shadowHold=0` draws the sun's shadow map every frame, however coarse or dark.
    holdShadows: params.get('shadowHold') !== '0',
    // Keep silhouette and surface-marking edges smooth when adaptive quality renders below the
    // display resolution. Three uses 4x MSAA on WebGPU and requests context MSAA on WebGL.
    antialias: selectedAntialias(params),
    canvas,
    width: window.innerWidth,
    height: window.innerHeight,
    clearColor: '#9fc4df',
    cameraNear: 1,
    cameraFar: 500_000,
    // `?depth=log` draws with logarithmic depth instead, for comparison.
    ...(selectedLogarithmicDepth(params)
      ? { logarithmicDepthBuffer: true }
      : {
          reverseDepthBuffer: true,
          offscreenFrame: earthDrawsOffscreen(
            pinnedTier ?? Math.max(profile.qualityCeiling, performanceLevel),
            lowMemory,
            screenEffects,
          ),
        }),
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
    onDeviceLost: (reason) => {
      deviceLost = true;
      status.id = 'error';
      status.textContent = `Graphics device lost: ${reason}. Reload with ?backend=webgl to continue.`;
    },
    autoWorldOrigin: {
      threshold: finestTileSize / 2,
      gridSize: finestTileSize / 4,
    },
  });
  startupStage('renderer');
  // Ambient occlusion on WebGPU: creases, corners and the ground at building and tree bases darken
  // a little. `?ao=1` turns it on: see selectedWebGpuOcclusion for why it is off otherwise. On
  // WebGL it comes with the level (`effects`, below).
  const occlusionWanted = viewer.renderer.backend === 'webgpu' && selectedWebGpuOcclusion(params);
  if (occlusionWanted) viewer.renderer.setAmbientOcclusion(true);
  let occlusionOn = occlusionWanted;
  // Wakes, the lamp-highlight cap, screen effects and deferred tunnel fittings, as Earth View has
  // them.
  const effects = new EarthViewEffects({
    renderer: viewer.renderer,
    lowMemory,
    level: performanceLevel,
    deferTunnelFittings: lowMemory && adaptive,
    screenEffects,
  });
  const wakes = effects.wakes;
  const waterMaterial = await createTerrainWaterMaterialAsync(
    {
      color: selectedRegion(params)?.water ?? EARTH_WATER_COLOR,
      swells: EARTH_WATER_CONDITIONS.waves ?? [],
      ...(wakes ? { wakes } : {}),
      waveScale: 0.028,
      waveStrength: 0.045,
      waveSpeed: 0.5,
    },
    viewer.renderer.backend,
  );
  const waterTint =
    selectedRegion(params)?.water === undefined
      ? createRegionalWaterTint(waterMaterial.color, EARTH_WATER_COLOR)
      : undefined;
  const hazed = params.get('sky') !== 'daylight';
  startupStage('water-material');
  // One ground material for terrain and landcover, with world-space variation; `?ground=flat`
  // keeps the solid vertex colors for comparison.
  const groundMaterial =
    params.get('ground') === 'flat'
      ? undefined
      : await createTerrainGroundMaterialAsync({}, viewer.renderer.backend);
  const fieldMaterial = groundMaterial
    ? await createTerrainGroundMaterialAsync({ agriculture: true }, viewer.renderer.backend)
    : undefined;
  // Distant tiles draw land cover, with their roads and roofs, as one texture each instead of the
  // draped mesh. `?farGround=mesh` drapes every tile, for comparison.
  const farGroundMaterial =
    groundMaterial && params.get('farGround') !== 'mesh'
      ? await createTerrainGroundTextureMaterialAsync({}, viewer.renderer.backend)
      : undefined;
  // Roads, sidewalks, markings and lots: asphalt wear, concrete slabs and worn paint from the
  // bands' own coordinates. `?ground=flat` keeps the plain vertex colors here too.
  const pavementMaterial = groundMaterial
    ? await createTerrainPavementMaterialAsync({}, viewer.renderer.backend)
    : undefined;
  surfaceRenderer.setMaterial(pavementMaterial);
  // Lamps far off as points of light, as far as the quality's night budget reaches.
  const nightGlowMaterial = await createNightGlowMaterialAsync(
    viewer.renderer.backend,
    viewer.renderer.night,
  );
  surfaceRenderer.setNightGlow(
    nightGlowMaterial,
    earthNightBudget(earthPerformanceTier(performanceLevel).nightLights).glowReach,
  );
  // Trees, shrubs and props: leaf speckle and crown occlusion (also off with `?ground=flat`).
  const scatterMaterial = groundMaterial
    ? await createScatterMaterialAsync(viewer.renderer.backend)
    : undefined;
  // Buildings: facade tone drift, rain streaks and weathered roofs (also off with `?ground=flat`).
  const buildingDecorator = groundMaterial
    ? await createBuildingWeatheringAsync(viewer.renderer.backend)
    : undefined;
  // Storefront names and number plates: one glyph atlas texture and one material for every sign
  // and plate. `?signs=generic` shows sign descriptors; `?plates=off` leaves plate holders blank.
  const signAtlas = content.worldgen?.signAtlas;
  const signGlyphs = content.worldgen?.places.signs?.glyphs;
  const wantNames = params.get('signs') !== 'generic';
  const wantPlates = params.get('plates') !== 'off' && content.plates !== undefined;
  const letteringMaterial =
    signAtlas !== undefined && signGlyphs !== undefined && (wantNames || wantPlates)
      ? await createStreamingSignMaterial(
          viewer.renderer.backend,
          signAtlas,
          signGlyphs.distanceRange,
          viewer.renderer.night,
          (error) => console.warn('Storefront lettering unavailable', error),
        )
      : undefined;
  const signMaterial = wantNames ? letteringMaterial : undefined;
  // Lit windows: one material over the renderer's night uniforms, so the hour sets how many.
  const nightWindowMaterial = await createNightWindowMaterialAsync(
    viewer.renderer.backend,
    viewer.renderer.night,
  );
  performanceStatus.dataset.backend = viewer.renderer.backend;
  performanceStatus.dataset.fallbackReason = viewer.renderer.fallbackReason ?? '';
  const semanticDemo = loaded.synthetic;
  const roadAlignments = createEarthRoadAlignments(content.roadAlignments, loaded.descriptor);
  // The package adapters pre-multiply the projected frame by cos(center latitude) so world XZ
  // is metric; camera positions, the status readout, and the region atlas use the same factor.
  const space = loaded.descriptor.coordinateSpace;
  const frameLatitude = space.kind === 'geospatial' ? (space.bounds[1] + space.bounds[3]) / 2 : 0;
  const metersPerUnit = space.kind === 'geospatial' ? webMercatorScaleAtLatitude(frameLatitude) : 1;
  const landcoverPatches =
    space.kind === 'geospatial' && loaded.descriptor.landcover?.encoding === 'mvt'
      ? content.landcoverPatches
      : undefined;
  const useWorker = params.get('worker') !== '0';
  // Map overrides (the "Replace building" controls): one set, read by every tile as it is built.
  const explorerOverrides = createExplorerOverrides({ params, metersPerUnit });
  if (content.roadSigns && space.kind === 'geospatial')
    roadSigns = createEarthRoadSigns(content.roadSigns, metersPerUnit);
  // Regional number plates on the cars drawn with full models (traffic, parked and driven).
  const plates =
    wantPlates && letteringMaterial !== undefined && signGlyphs !== undefined && content.plates
      ? createEarthPlates({
          library: content.plates,
          glyphs: signGlyphs,
          material: letteringMaterial,
          ...(roadSigns ? { regionAt: roadSigns.regionAt } : {}),
          policy: lodPolicy,
        })
      : undefined;
  if (content.fleet)
    fleet = createEarthFleet(
      content.fleet,
      roadContent.types.car ?? [],
      // Regional two-wheelers and auto-rickshaws park only where a fleet profile weights them.
      content.fleetParkedVehicles ?? content.parkedVehicles,
      metersPerUnit,
    );
  let worldgen: ExplorerWorldgen | undefined;
  let styleUnavailableReason: string | undefined = content.worldgenError;
  if (adaptive && content.worldgen !== undefined) {
    try {
      worldgen = await loadWorldgen({
        ...(viewingDate !== undefined ? { viewingDate } : {}),
        telemetry: graphics,
        startupStage,
        ...(params.get('warmup') !== '0'
          ? {
              prepareObject: (
                object: THREE.Object3D,
                signal: AbortSignal,
                parent?: THREE.Object3D,
              ) => viewer.renderer.prepareObject(object, signal, parent),
              prepareMaterialChange: (current: THREE.Material, next: THREE.Material) =>
                viewer.renderer.prepareMaterialChange(current, next),
            }
          : {}),
        // `?materialLayers=0` gives each building surface a material of its own, as on WebGPU;
        // `?materialSize=` sets the pixels along each side of a shared layer.
        materialLayers:
          params.get('materialLayers') === '0'
            ? undefined
            : createMaterialLayers(viewer.renderer, {
                size: Number(params.get('materialSize') ?? 512),
              }),
        // Without the landmarks an override clears, and with the models it places.
        content: explorerOverrides.worldgenContent({
          ...content.worldgen,
          structures:
            roadAlignments?.withStructures(content.worldgen.structures) ??
            content.worldgen.structures,
        }),
        assets: content.assets,
        overrideAssets: explorerOverrides.assets(content.assets),
        metersPerUnit,
        quality,
        // WebGL pays full price for every building and plant draw, so it keeps a compact scene.
        // `?compact=0` or `1` sets it on either backend, to compare them drawing the same scene.
        lowMemory,
        compact: params.has('compact')
          ? params.get('compact') !== '0'
          : lowMemory || viewer.renderer.backend === 'webgl',
        worker: useWorker,
        ...(landcoverPatches ? { landcoverColors: landcoverPatches.colors } : {}),
        ...(fieldMaterial ? { groundMaterial: fieldMaterial } : {}),
        ...(farGroundMaterial ? { farGroundMaterial } : {}),
        ...(scatterMaterial ? { modelMaterial: scatterMaterial } : {}),
        ...(signMaterial ? { signMaterial } : {}),
        nightWindowMaterial,
        night: viewer.renderer.night,
        ...(buildingDecorator ? { buildingDecorator } : {}),
        lodPolicy,
        surfaceRenderer,
      });
    } catch (error) {
      styleUnavailableReason = `Style pack "${styleId}" unavailable: ${(error as Error).message}`;
      console.warn(styleUnavailableReason);
    }
  }
  // Street lamps placed as models (the mapped ones) are points of light like the surface's own.
  worldgen?.setNightGlow(nightGlowMaterial);
  startupStage('worldgen');
  const declaredSemantics = [loaded.descriptor.landcover, loaded.descriptor.features].filter(
    (section) => section !== undefined,
  );
  let realSemanticLayers: TerrainPyramidTileLayer[] = [];
  let roadGrading: TerrainRoadGrading | undefined;
  let waterStages: TerrainWaterStages | undefined;
  const siteGrading = createEarthSiteGradingStages(
    content.siteGrades,
    loaded.descriptor,
    viewingDate,
  );
  let provideTunnelHeights!: (source: TerrainPyramidHeightSource) => void;
  const tunnelHeightsReady = new Promise<TerrainPyramidHeightSource>((resolve) => {
    provideTunnelHeights = resolve;
  });
  let semanticUnavailableReason: string | undefined;
  // Ambient life (NPC traffic, walkers, trains, aircraft) reads road tiles as they are built.
  // ?ambient=0 turns it off; frozen captures (?freeze, every golden) leave it off unless
  // ?ambient=1, because moving traffic would make their frames time-dependent.
  const ambientWanted = params.has('ambient')
    ? params.get('ambient') !== '0'
    : !params.has('freeze');
  const ambientTiles = ambientWanted ? new SemanticTileBuffer() : undefined;
  const audioTerrain = new EarthAudioTerrain();
  // What a wheel rolls on, read from the tiles the ground is painted from. (The audio terrain is
  // for footsteps: it puts grass within a few meters of a lane's middle, on the lane beside it.)
  const groundSurface = new EarthGroundSurface({
    ...(worldgen?.environment !== undefined
      ? { grassAt: createRegionalGrass(worldgen.environment) }
      : {}),
    paveBuiltUp: worldgen !== undefined,
  });
  let audioTerrainSample: ReturnType<EarthAudioTerrain['sample']> | undefined;
  let audioTerrainAt = -Infinity;
  /** The camera is inside a tunnel bore: its walls ring. */
  let audioInTunnel = false;
  const wildlifeWanted =
    ambientWanted &&
    params.get('wildlife') !== '0' &&
    (worldgen?.environment?.library.animals.size ?? 0) > 0;
  const wildlifeCover = wildlifeWanted ? new SemanticTileBuffer() : undefined;
  const wildlifeFeatures = wildlifeWanted ? new SemanticTileBuffer() : undefined;
  let wildlife: EarthWildlife | undefined;
  let ambient: EarthAmbient | undefined;
  // Boats moored at the mapped docks and marinas, and boats under way on open water: ?boats=0
  // leaves the water to the ferries.
  const harborTiles =
    ambientWanted && params.get('boats') !== '0' ? new SemanticTileBuffer() : undefined;
  let harbors: EarthHarbors | undefined;
  // The railway network trains run on, read from the same feature tiles.
  // Ambient life also keeps switchers working nearby yards; ?yard=0 leaves the yards still.
  // Monorail guideways are drawn from the same tiles, held level through the stations the
  // landmark placements declare.
  const explorerTrains = new ExplorerTrains({
    yard: ambientWanted && params.get('yard') !== '0',
    ...(content.worldgen?.structures !== undefined
      ? { structures: content.worldgen.structures }
      : {}),
    metersPerUnit,
  });
  // A driven car's centre screen shows the roads around it; ?gps=0 keeps the printed map.
  const movingMap = params.get('gps') !== '0' ? new EarthMovingMap() : undefined;
  const observeRoads = (
    renderer: WorldgenSemanticRenderers['humanFeatures'],
  ): WorldgenSemanticRenderers['humanFeatures'] => {
    const mapped =
      movingMap !== undefined ? observeSemanticTiles(renderer, movingMap.observer) : renderer;
    const railed = observeSemanticTiles(
      observeSemanticTiles(mapped, explorerTrains.rail),
      explorerTrains.guideways,
    );
    const watched =
      wildlifeFeatures !== undefined ? observeSemanticTiles(railed, wildlifeFeatures) : railed;
    const observed =
      harborTiles !== undefined ? observeSemanticTiles(watched, harborTiles) : watched;
    // Map overrides edit the tile inside the airport overlay (which would clear a host's
    // buildings off airport ground) and outside the observers, so traffic, rails and sound read
    // the edited map.
    return withEarthAirports(
      explorerOverrides.wrap(
        observeSemanticTiles(
          ambientTiles !== undefined ? observeSemanticTiles(observed, ambientTiles) : observed,
          audioTerrain.observer,
        ),
      ),
      content.airports,
    );
  };
  /** The land cover's tiles, for the ground's sounds and for what wheels roll on. */
  const observeGround = (
    renderer: WorldgenSemanticRenderers['classification'],
  ): WorldgenSemanticRenderers['classification'] =>
    observeSemanticTiles(
      observeSemanticTiles(renderer, audioTerrain.observer),
      groundSurface.observer,
    );
  const waterFeatures = selectEarthWaterFeatures(
    content.waterFeatures,
    viewingDate ?? params.get('date')?.slice(0, 10),
  );
  const waterMesh = earthWaterMeshOptions(waterFeatures, loaded.descriptor);
  if (adaptive && !semanticDemo && declaredSemantics.length > 0) {
    try {
      const opened = await createProfiledTerrainPackageSemanticLayers(loaded.descriptor, {
        ...profile.semanticCache,
        ...(roadAlignments ? { transformFeatures: roadAlignments.transformFeatures } : {}),
        admission: viewer.renderer.admission,
        // Map tiles decode in a worker: on the main thread a town tile took 10-18 ms of a frame.
        ...(useWorker && params.get('semanticWorker') !== '0'
          ? {
              decoderWorker: new Worker(new URL('./semantic-worker.ts', import.meta.url), {
                type: 'module',
              }),
            }
          : {}),
        distantCoverage: worldgen !== undefined,
        tunnels: {
          deferFittings: effects.deferTunnelFittings,
          heights: {
            load: async (address, signal) => (await tunnelHeightsReady).load(address, signal),
          },
          ...(siteGrading.correctReferenceGround !== undefined
            ? { correctReferenceGround: siteGrading.correctReferenceGround }
            : {}),
          ...(roadAlignments?.tunnelPortalAt ? { portalAt: roadAlignments.tunnelPortalAt } : {}),
        },
        // Level the ground under roads and stack bridges clear of what they cross, read with
        // each tile's neighbors. ?roadGrading=0 turns both off, ?earthworks=0 the leveling only.
        ...(params.get('roadGrading') !== '0'
          ? {
              roadGrading: {
                heights: {
                  load: async (address, signal) => (await tunnelHeightsReady).load(address, signal),
                },
                ...(siteGrading.correctReferenceGround !== undefined
                  ? { correctReferenceGround: siteGrading.correctReferenceGround }
                  : {}),
                earthworks: params.get('earthworks') !== '0',
                // The explorer draws monorail guideways itself: no embankments for them.
                monorails: 'host' as const,
              },
            }
          : {}),
        // One level for each lake in every tile, the ground under it leveled to it, as
        // mountEarthView stages it: much elevation is not flat under water (water-stages.ts).
        // Without it a lake stood at its tile's lower quartile, and Mōliʻi Fishpond at Kualoa,
        // a void filled from 60 to 130 m, stood 65 m above the sea beside it. Authored stages
        // stay theirs.
        waterStages: {
          heights: {
            load: async (address, signal) => (await tunnelHeightsReady).load(address, signal),
          },
          ...(loaded.descriptor.coordinateSpace.kind === 'geospatial' ||
          loaded.descriptor.surface?.seaLevel !== undefined
            ? { seaLevel: loaded.descriptor.surface?.seaLevel ?? 0 }
            : {}),
          ...(content.levelGround ? { levelGround: content.levelGround } : {}),
          ...(waterFeatures?.size
            ? {
                exclude: (feature: TerrainWaterFeature) =>
                  feature.id !== undefined && waterFeatures.has(String(feature.id)),
              }
            : {}),
        },
        // Streets fitted between the buildings along them; ?streetFit=0 draws class widths.
        ...(params.get('streetFit') === '0' ? { streetFit: false } : {}),
        ...(loaded.baseUrl !== undefined ? { baseUrl: loaded.baseUrl } : {}),
        waterLayer: {
          visible: true,
          renderer: withEarthWaterShorelines(
            observeSemanticTiles(
              createDefaultTerrainSemanticRenderer({
                renderLandcover: false,
                renderTransportation: false,
                renderBuildings: false,
                materials: { water: waterMaterial },
                waterOffset: 0.65,
                ...waterMesh,
                // The elevation carries Puget Sound bathymetry. Without a sea level each bay polygon
                // sits at its lower-quartile depth and shallower seabed shows through as ground, as
                // mountEarthView avoids the same way.
                ...(loaded.descriptor.coordinateSpace.kind === 'geospatial' ||
                loaded.descriptor.surface?.seaLevel !== undefined
                  ? { seaLevel: loaded.descriptor.surface?.seaLevel ?? 0 }
                  : {}),
              }),
              audioTerrain.observer,
            ),
            waterFeatures,
            loaded.descriptor,
          ),
        },
        ...(worldgen !== undefined
          ? {
              landcoverLayer: {
                renderer: withEarthAirports(
                  withEarthLandcoverPatches(
                    explorerOverrides.wrap(
                      observeGround(
                        wildlifeCover !== undefined
                          ? observeSemanticTiles(worldgen.classification, wildlifeCover)
                          : worldgen.classification,
                      ),
                    ),
                    landcoverPatches,
                    metersPerUnit,
                    'landcover',
                    viewingDate,
                  ),
                  content.airports,
                ),
              },
              featuresLayer: {
                renderer: withEarthLandcoverPatches(
                  observeRoads(worldgen.humanFeatures),
                  landcoverPatches,
                  metersPerUnit,
                  'features',
                  viewingDate,
                ),
              },
            }
          : {
              landcoverLayer: {
                renderer: withEarthAirports(
                  explorerOverrides.wrap(
                    observeGround(
                      createDefaultTerrainSemanticRenderer({
                        renderWater: false,
                        renderTransportation: false,
                        renderBuildings: false,
                      }),
                    ),
                  ),
                  content.airports,
                ),
              },
              featuresLayer: {
                renderer: observeRoads(
                  createDefaultTerrainSemanticRenderer({
                    surfaceRenderer,
                    renderLandcover: false,
                    renderWater: false,
                  }),
                ),
              },
            }),
      });
      realSemanticLayers = opened.layers;
      roadGrading = opened.roadGrading;
      waterStages = opened.waterStages;
    } catch (error) {
      semanticUnavailableReason = `Semantic sidecars unavailable: ${(error as Error).message}`;
      console.warn(semanticUnavailableReason);
    }
  } else if (!semanticDemo && declaredSemantics.length > 0 && !adaptive) {
    semanticUnavailableReason = 'Semantic sidecars require adaptive mode; remove ?level';
  }
  startupStage('semantic-layers');
  const adaptiveLayers = semanticDemo
    ? createSyntheticAdaptiveLayers({
        lineup: params.has('lineup'),
        stores: params.has('stores') ? content.worldgen?.places : undefined,
        houses: params.has('houses'),
        parking: params.has('parking'),
        uses: params.has('uses'),
        renderers: worldgen,
        surfaceRenderer,
        wrap: explorerOverrides.wrap,
      })
    : realSemanticLayers;
  const hasClassification =
    semanticDemo || adaptiveLayers.some((layer) => layer.category === 'classification');
  const hasHydrology = adaptiveLayers.some((layer) => layer.category === 'hydrology');
  const hasHumanFeatures =
    semanticDemo || adaptiveLayers.some((layer) => layer.category === 'human-feature');
  if (!adaptive || !hasHumanFeatures) {
    (document.getElementById('surface-controls') as HTMLFieldSetElement).disabled = true;
    (document.getElementById('surface-status') as HTMLElement).textContent =
      'Surface styles require adaptive Human layers.';
  }
  sourceLabel.textContent = `${loaded.label}${adaptive ? ' · adaptive LOD' : ''}${realSemanticLayers.length > 0 ? ' · semantic sidecars' : ''}${worldgen !== undefined ? ` · worldgen ${styleId}${useWorker ? ' (worker)' : ''}` : ''}`;
  sourceLabel.dataset.kind = loaded.synthetic ? 'synthetic' : 'package';
  sourceLabel.dataset.worldgen = worldgen !== undefined ? styleId : 'none';
  if (styleUnavailableReason !== undefined) sourceLabel.title = styleUnavailableReason;
  if (params.get('hud') === '0') {
    // Hide every DOM overlay, not just the panel: the camera readout and the key legend are text,
    // and text metrics differ between platforms, so leaving them in a golden frame makes the image
    // a font test as well as a render test. Opacity (not display) keeps `#status` and `#source`
    // readable for scenario probes.
    //
    // `#credit` is deliberately absent from this list. ODbL and the OSM Foundation attribution
    // guidelines require the map credit to be visible without a user interaction, and `hud=0` is
    // exactly the embed/capture path where a hidden credit would be a licence breach. It stays out
    // of the render tests' captures because those all run `?synthetic=1`, and the branch below
    // only shows the credit for real packages.
    for (const id of ['hud', 'hud-toggle', 'location', 'help']) {
      // Null-safe: losing an overlay to a refactor should not take the whole page down with it.
      const overlay = document.getElementById(id);
      if (overlay !== null) {
        overlay.style.opacity = '0';
        overlay.inert = true;
        overlay.setAttribute('aria-hidden', 'true');
      }
    }
  }
  qualitySelect.value = automaticQuality ? 'auto' : quality;
  const allAttribution = [
    ...loaded.descriptor.attribution,
    ...(content.airports?.attribution ?? []),
    ...regionalEarthAttribution(content.worldgen?.environment),
  ];
  for (const attribution of allAttribution) {
    const item = document.createElement('li');
    item.textContent = `${attribution.text} · ${attribution.license}`;
    attributionList.append(item);
  }
  // Always-visible corner credit. The synthetic fixture carries only 'Procedural demonstration
  // data', which nobody has to be credited for, so it keeps the frame clean. Each entry's `text`
  // is written source-first ("© OpenStreetMap contributors; Protomaps Basemap"), so the head up to
  // the first ';' is the party to credit; the full strings stay in the HUD's attribution list.
  const credit = document.getElementById('credit') as HTMLParagraphElement;
  if (!loaded.synthetic && allAttribution.length > 0) {
    const isOsm = (text: string): boolean => text.includes('OpenStreetMap');
    const entries = [...allAttribution].sort(
      (left, right) => Number(isOsm(right.text)) - Number(isOsm(left.text)),
    );
    credit.replaceChildren();
    for (const [index, entry] of entries.entries()) {
      if (index > 0) credit.append(' · ');
      const head = (entry.text.split(';')[0] ?? entry.text).trim();
      if (!isOsm(entry.text) && entry.sourceUrl === undefined) {
        credit.append(head);
        continue;
      }
      // The OSMF guidelines ask that the credit link to the licence explainer where it can.
      const link = document.createElement('a');
      link.href = entry.sourceUrl ?? 'https://www.openstreetmap.org/copyright';
      link.target = '_blank';
      link.rel = 'noreferrer';
      link.textContent = head;
      credit.append(link);
    }
    credit.hidden = false;
  }

  const region = loaded.synthetic ? undefined : selectedRegion(params);
  const startingAirport =
    region && content.airports
      ? await airportStart(region, content.airports, metersPerUnit)
      : undefined;
  const defaultAirportStart =
    startingAirport && !params.has('lat') && !params.has('lon') && !params.has('diorama')
      ? startingAirport
      : undefined;
  const [projectedStartX, projectedStartZ] = wgs84ToWebMercator(start.longitude, start.latitude);
  const startX = defaultAirportStart?.position[0] ?? projectedStartX * metersPerUnit;
  const startZ = defaultAirportStart?.position[1] ?? projectedStartZ * metersPerUnit;
  const camera = {
    pos: [startX, cameraAngles.altitude, startZ] as [number, number, number],
    yaw:
      defaultAirportStart && !params.has('yaw')
        ? Math.PI / 2 - defaultAirportStart.yaw
        : cameraAngles.yaw,
    pitch: cameraAngles.pitch,
  };
  const initialDirection = cameraForward(camera.yaw, camera.pitch);
  let parentFallbacks = 0;
  // The HUD rewrites #status every 250ms, so an error written straight into it flashes and is
  // gone. Keep the last message and let the readout below render it with the stream's own
  // missing/retrying/gave-up counts.
  let lastTileError: string | undefined;
  let lastLayerError: string | undefined;
  const fixedEarth: TerrainPackageStream | undefined =
    level === undefined
      ? undefined
      : await createTerrainPackageStream(loaded.descriptor, {
          level,
          ...(loaded.baseUrl !== undefined ? { baseUrl: loaded.baseUrl } : {}),
          ...(loaded.archive !== undefined ? { archive: loaded.archive } : {}),
          cameraPos: camera.pos,
          layers: semanticDemo ? [forestLayer, humanFeatureLayer] : [],
          ...fixedBudget,
          parentFallback: true,
          onParentFallback: () => {
            parentFallbacks++;
          },
          onError: (error) => {
            lastTileError = (error as Error).message;
          },
        });
  const shadowsWanted = params.get('shadows') !== '0';
  // Terrain is streamed to where the haze completes, not to the tier's full distance: the rest
  // is drawn in the sky's own color (see earthStreamDistance). `?hazeClamp=0` streams it all for
  // comparison; the fixed daylight rig keeps it all, since its haze does not match its sky.
  const clampToHaze = params.get('hazeClamp') !== '0' && params.get('sky') !== 'daylight';
  const hazedReach = (viewDistance: number): number =>
    clampToHaze
      ? earthStreamDistance(
          viewDistance,
          camera.pos[1],
          window.innerWidth / Math.max(1, window.innerHeight),
        )
      : viewDistance;
  let streamReach = hazedReach(pyramidBudget.viewDistance);
  // While the haze cuts the view short, a little under the tier's tiles. Ground past the haze
  // took about three selected tiles in ten. The surround takes most of those; the rest, spent
  // on nearer ground, displayed more geometry than the tier did before, and a device near its
  // memory budget would step down a tier for it. At four fifths the view lost detail instead.
  const hazedTiles = (tiles: number, viewDistance: number, reach: number): number =>
    reach <= viewDistance * 0.6 ? Math.max(8, Math.round(tiles * 0.92)) : tiles;
  let tierSelectedTiles = pyramidBudget.maxSelectedTiles;
  const regionalGroundColor = createRegionalGroundColor(worldgen?.environment);
  const groundGrading = composeEarthGroundGrading(
    roadGrading,
    content.airports ? createAirportTerrainGrading(content.airports) : undefined,
    siteGrading.afterRoads,
    siteGrading.beforeRoads,
    waterStages?.transformHeightfield,
  );
  const pyramidEarth: TerrainPackagePyramidStream | undefined = adaptive
    ? await createTerrainPackagePyramidStream(loaded.descriptor, {
        ...(regionalGroundColor !== undefined ? { surfaceColor: regionalGroundColor } : {}),
        ...(loaded.baseUrl !== undefined ? { baseUrl: loaded.baseUrl } : {}),
        ...(loaded.archive !== undefined ? { archive: loaded.archive } : {}),
        ...pyramidBudget,
        ...profile.heightCache,
        viewDistance: streamReach,
        maxSelectedTiles: hazedTiles(
          pyramidBudget.maxSelectedTiles,
          pyramidBudget.viewDistance,
          streamReach,
        ),
        // Water and land cover also load for ground outside the view, and show as each is ready.
        independentLayers: EARTH_INDEPENDENT_LAYERS,
        ...(siteGrading.minimumSurfaceResolution
          ? { minimumSurfaceResolution: siteGrading.minimumSurfaceResolution }
          : {}),
        ...(groundGrading ? { transformHeightfield: groundGrading } : {}),
        // Canal towns stand on their streets, not on their roofs (the water staging has them too).
        ...(content.levelGround ? { levelGround: content.levelGround } : {}),
        ...(useWorker && params.get('elevationWorker') !== '0'
          ? {
              elevationWorker: new Worker(new URL('./elevation-worker.ts', import.meta.url), {
                type: 'module',
              }),
            }
          : {}),
        onElevationTiming: (sample) =>
          graphics.record(`elevation-${sample.stage}`, sample.milliseconds),
        onLayerTiming: (sample) => {
          graphics.record(`${sample.layerId}-create`, sample.createMs);
          graphics.record(`${sample.layerId}-prepare`, sample.prepareMs);
          graphics.record(`${sample.layerId}-publish`, sample.publishMs);
        },
        ...(params.get('admission') !== '0' ? { admission: viewer.renderer.admission } : {}),
        ...(params.get('warmup') !== '0'
          ? {
              prepareObject: (
                object: THREE.Object3D,
                signal: AbortSignal,
                parent?: THREE.Object3D,
              ) => viewer.renderer.prepareObject(object, signal, parent),
            }
          : {}),
        createTileGroup: () => viewer.renderer.createRenderGroup(),
        ...(profile.pageCopies !== undefined && viewer.renderer.uploadRelease.active
          ? { pageCopies: profile.pageCopies }
          : {}),
        morphMilliseconds: params.has('freeze') ? 0 : 180,
        ...earthTerrainFades(lowMemory, params.has('freeze')),
        ...(groundMaterial ? { material: groundMaterial } : {}),
        // Ground, roads and buildings receive sun shadows; tall layer parts cast them.
        shadows: shadowsWanted,
        shadowCasterHeight: EARTH_SHADOW_CASTER_HEIGHT,
        layers: adaptiveLayers,
        onParentFallback: () => {
          parentFallbacks++;
        },
        initialView: {
          position: camera.pos,
          verticalFov: THREE.MathUtils.degToRad(60),
          viewportHeight: window.innerHeight,
          direction: initialDirection,
          aspect: window.innerWidth / window.innerHeight,
        },
        onError: (error, context) => {
          if (context.layerId !== undefined)
            lastLayerError = `${context.layerId}: ${(error as Error).message}`;
          else lastTileError = (error as Error).message;
        },
      })
    : undefined;
  startupStage('terrain-stream');
  if (pyramidEarth) provideTunnelHeights(pyramidEarth.source);
  const maybeStream = fixedEarth?.stream ?? pyramidEarth?.stream;
  if (maybeStream === undefined) throw new Error('terrain stream was not created');
  const stream = maybeStream;
  // `?probe=1` hands scripts/test-views what it poses, measures and draws with.
  if (params.get('probe') === '1')
    (globalThis as { molenExplorerProbe?: unknown }).molenExplorerProbe = {
      viewer,
      stream,
      camera,
    };
  const dioramasEnabled =
    !loaded.synthetic &&
    params.get('dioramas') !== '0' &&
    (!params.has('freeze') ||
      params.get('dioramas') === '1' ||
      selectedDiorama(params.get('diorama')) !== undefined);
  const prepareDiorama: EarthDioramaOptions['prepareObject'] =
    params.get('warmup') !== '0'
      ? (object, signal, parent) => viewer.renderer.prepareObject(object, signal, parent)
      : undefined;
  let dioramas = createExplorerDioramas(dioramasEnabled, prepareDiorama);
  const dioramaToggle = document.getElementById('dioramas-enabled') as HTMLInputElement;
  const dioramaStatus = document.getElementById('diorama-status') as HTMLParagraphElement;
  dioramaToggle.checked = dioramasEnabled;
  dioramaToggle.disabled = loaded.synthetic;
  dioramaToggle.addEventListener('change', () => {
    dioramas.dispose();
    dioramas = createExplorerDioramas(dioramaToggle.checked, prepareDiorama);
    // The scenes map overrides brought belong to the director that was just replaced.
    explorerOverrides.resyncScenes();
  });
  const requestedDiorama = selectedDiorama(params.get('diorama'));
  let fitDioramaCamera =
    requestedDiorama !== undefined &&
    !['lat', 'lon', 'alt', 'yaw', 'pitch'].some((key) => params.has(key));
  const dioramaSelect = document.getElementById('diorama-select') as HTMLSelectElement;
  for (const place of DIORAMA_SITES) dioramaSelect.add(new Option(place.title, place.scene));
  dioramaSelect.value = requestedDiorama?.scene ?? 'football';
  document.getElementById('visit-diorama')?.addEventListener('click', () => {
    const next = new URL(location.href);
    for (const key of [
      'lat',
      'lon',
      'alt',
      'yaw',
      'pitch',
      'synthetic',
      'freeze',
      'level',
      'package',
      'region',
      'navigation',
      'aircraft',
      'boat',
    ])
      next.searchParams.delete(key);
    next.searchParams.set('diorama', dioramaSelect.value);
    next.searchParams.set('dioramas', '1');
    next.searchParams.set('mode', 'human');
    location.assign(next);
  });
  let fogViewDistance = adaptive
    ? pyramidBudget.viewDistance
    : fixedBudget.loadRadius * finestTileSize;
  if (params.get('sky') === 'daylight') await addAtmosphere(viewer);
  // The star catalog comes from the sky pack; until it arrives the bundled stars show.
  void content.stars().then(
    (stars) => viewer.renderer.setStarCatalog(stars),
    (error) => console.warn(`[molen] star catalog unavailable: ${(error as Error).message}`),
  );
  const skyControls = createSkyControls(viewer.renderer, params);
  // The sky's sun, fog and reflections now rather than at the first frame: every shader prepared
  // while terrain loads is built for the scene's lighting, so none is rebuilt when it first draws.
  {
    const [longitude, latitude] = webMercatorToWgs84(
      camera.pos[0] / metersPerUnit,
      camera.pos[2] / metersPerUnit,
    );
    skyControls.update({ latitude, longitude, elevation: camera.pos[1] });
  }
  startupStage('environment-controls');
  viewer.renderer.worldRoot.add(stream.object);
  // Scenery past the focused shadow map is shadowed from a second, wider map (WebGL), so
  // buildings do not gain their shadows in a ring around an aircraft. `?farShadows=0` leaves it
  // out, for comparison.
  if (params.get('farShadows') !== '0') viewer.renderer.setFarShadowCasters(stream.object);
  // And near the ground from a finer map in front of the camera; `?nearShadows=0` leaves it out.
  const nearShadows = params.get('nearShadows') !== '0' && viewer.renderer.backend === 'webgl';
  const gpuTimer = viewer.renderer.createGpuTimer();
  // `?renderScale=1.5` draws more pixels than the tier asks for and lets the browser scale the
  // frame down: supersampling, to see what it does for thin distant edges that flicker.
  const renderScale = Math.min(2, Math.max(0.5, Number(params.get('renderScale') ?? 1) || 1));
  const resizeRenderer = (): void => {
    const ratio = automaticQuality
      ? earthPixelRatio(
          performanceLevel,
          window.innerWidth,
          window.innerHeight,
          window.devicePixelRatio,
        )
      : 1;
    viewer.renderer.setPixelRatio(ratio * renderScale);
    viewer.renderer.setSize(window.innerWidth, window.innerHeight);
    lodPolicy.viewportHeight = canvas.height;
  };
  // Sun shadows follow the performance tier; `?shadows=0` turns them off for comparison. Applied
  // in the frame loop whenever the tier changes.
  let shadowQuality = 'off' as 'off' | 'medium' | 'high';
  // The vehicle in hand reflects its surroundings from Balanced up (EarthPerformanceTier
  // .reflections); `?vehicleReflections=0` keeps the shared sky map for comparison.
  let surroundingReflections = false;
  let appliedShadowQuality: 'off' | 'medium' | 'high' | undefined;
  // Shadows on once, now that the sky's sun exists: lit shaders are then built for them from the
  // start, and a tier without shadows parks the map instead of rebuilding every shader in view.
  // WebGPU retains its first allocation. Constrained WebGL views can start small.
  const shadowReserve = earthShadowReservation(
    viewer.renderer.backend,
    lowMemory,
    earthPerformanceTier(Math.max(profile.qualityCeiling, performanceLevel)).shadows,
  );
  if (shadowsWanted) {
    viewer.renderer.setShadowQuality(shadowReserve);
    viewer.renderer.setShadowQuality('off');
    appliedShadowQuality = 'off';
  }
  // A level change swaps resolution, terrain detail, building quality, surfaces, ambient life and
  // shadows. Applied together mid-flight, their one-off costs (a canvas reallocation, a terrain
  // visibility pass, surface rebuilds, a shadow map) stacked into one long frame at every change;
  // the frame loop applies them a frame apart instead. Startup and the menu apply them at once.
  const levelSteps: Array<() => void> = [];
  // The night lighting's lamp budget, once it exists (it is made after the first level applies).
  let applyNightLampBudget: ((level: number) => void) | undefined;
  // How near parked cars take their full model, once the vehicles exist (made later still).
  let applyParkedCarReach: ((level: number) => void) | undefined;
  const applyPerformanceLevel = (staged = false): void => {
    const tier = earthPerformanceTier(performanceLevel);
    if (automaticQuality) quality = tier.quality;
    const stepQuality = quality;
    const level = automaticQuality ? performanceLevel : earthQualityLevel(stepQuality);
    const budget = automaticQuality
      ? tier.terrain
      : earthFixedTerrainBudget(stepQuality, terrainPyramidBudgetForQuality);
    const steps: Array<() => void> = [
      () => {
        objectPixelError = automaticQuality ? tier.objectPixelError : 2;
        lodPolicy.maxPixelError = objectPixelError;
        lodPolicy.horizonPixelError = objectPixelError;
        fogViewDistance = budget.viewDistance;
        resizeRenderer();
        performanceStatus.dataset.mode = automaticQuality ? 'auto' : 'manual';
        performanceStatus.dataset.level = String(performanceLevel);
        performanceStatus.dataset.maxPixels = automaticQuality ? String(tier.maxPixels) : '';
      },
      () => {
        streamReach = hazedReach(budget.viewDistance);
        tierSelectedTiles = budget.maxSelectedTiles;
        pyramidEarth?.stream.setBudget({
          ...earthTerrainBudget(
            earthTerrainCacheBudget(budget, memoryBudget, lowMemory),
            memoryBudget,
            lowMemory,
          ),
          viewDistance: streamReach,
          maxSelectedTiles: hazedTiles(tierSelectedTiles, budget.viewDistance, streamReach),
        });
      },
      () => {
        worldgen?.setQuality(stepQuality);
        worldgen?.setCacheBudget(
          earthWorldgenCacheBytes(
            automaticQuality ? tier.cacheBytes : 192 * 1024 * 1024,
            memoryBudget,
            lowMemory,
            viewer.renderer.uploadRelease.active,
          ),
        );
      },
      () => {
        void surfaceRenderer
          .setPerformanceScale(automaticQuality ? tier.surfaceScale : 1, stepQuality)
          .catch((error: unknown) => console.warn('Surface detail update failed:', error));
      },
      () => {
        ambient?.setBudget(earthPerformanceTier(level).ambient);
        wildlife?.setBudget(earthPerformanceTier(level).ambient);
        harbors?.setBudget(earthPerformanceTier(level).ambient);
        applyParkedCarReach?.(level);
      },
      () => {
        shadowQuality = shadowsWanted
          ? earthShadowCeiling(
              earthPerformanceTier(level).shadows,
              viewer.renderer.backend,
              shadowReserve,
            )
          : 'off';
        surroundingReflections =
          earthPerformanceTier(level).reflections === 'surroundings' &&
          params.get('vehicleReflections') !== '0';
        // `?treeShadows=all` has trees cast at their distant level too, so the ground past the
        // near trees carries tree shadows as well: 350 more draws and 0.85 million more
        // triangles a frame over a wooded town at High, and 1.9 ms more main thread.
        lodPolicy.distantShadows = shadowQuality === 'high' && params.get('treeShadows') === 'all';
      },
      // Uniform-driven like shadow parking: switching rebuilds no shader.
      () => {
        const next = earthPerformanceTier(level);
        viewer.renderer.setCloudQuality(next.clouds);
        effects.setLevel(level);
      },
      () => {
        surfaceRenderer.setNightGlow(
          nightGlowMaterial,
          earthNightBudget(earthPerformanceTier(level).nightLights).glowReach,
        );
        applyNightLampBudget?.(level);
      },
    ];
    levelSteps.length = 0;
    if (staged) levelSteps.push(...steps);
    else for (const step of steps) step();
  };
  qualitySelect.addEventListener('change', () => {
    const next = new URL(location.href);
    next.searchParams.set('quality', qualitySelect.value);
    if (!adaptive) {
      location.assign(next);
      return;
    }
    automaticQuality = qualitySelect.value === 'auto';
    if (!automaticQuality) {
      quality = qualitySelect.value as TerrainQualityPreset;
      performanceLevel = earthQualityLevel(quality);
    } else {
      // Choosing Auto makes its guess afresh, whatever lowered it earlier in the session.
      if (pinnedTier === undefined) qualityController.restart();
      performanceLevel = qualityController.getStats().level;
    }
    applyPerformanceLevel();
    history.replaceState(null, '', next);
  });
  if (adaptive) applyPerformanceLevel();
  else {
    qualitySelect.querySelector<HTMLOptionElement>('option[value="auto"]')?.remove();
    resizeRenderer();
  }
  window.addEventListener('pagehide', (event) => {
    if (!event.persisted) {
      gpuTimer?.dispose();
      worldgen?.dispose();
      dioramas.dispose();
    }
  });
  const seaLevel =
    loaded.descriptor.surface?.seaLevel ??
    (loaded.descriptor.elevation.height.min < 0 && loaded.descriptor.elevation.height.max > 0
      ? 0
      : loaded.descriptor.elevation.height.min);
  // Real packages use mapped hydrology. An unbounded plane turns missing terrain and low
  // inland ground into an invented ocean, whose apparent shoreline changes with terrain LOD.
  const water = semanticDemo
    ? createWaterSurface(
        Math.max(finestTileSize * 24, pyramidBudget.viewDistance * 3),
        seaLevel,
        waterMaterial,
      )
    : undefined;
  if (water !== undefined) {
    water.position.x = startX;
    water.position.z = startZ;
    viewer.renderer.worldRoot.add(water);
  }

  const setMode = (mode: 'bare' | 'classification' | 'human'): void => {
    if (mode === 'classification' && !hasClassification) return;
    if (mode === 'human' && !hasHumanFeatures) return;
    if (hasHydrology) stream.setLayerVisible('water-features', true);
    if (hasClassification) stream.setLayerVisible('land-classification', mode !== 'bare');
    if (hasHumanFeatures) stream.setLayerVisible('human-features', mode === 'human');
    for (const button of document.querySelectorAll<HTMLButtonElement>('[data-mode]')) {
      button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
    }
  };
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-mode]')) {
    const unavailable =
      (button.dataset.mode === 'classification' && !hasClassification) ||
      (button.dataset.mode === 'human' && !hasHumanFeatures);
    if (unavailable) {
      button.disabled = true;
      button.title =
        semanticUnavailableReason ?? 'This package does not declare this semantic layer';
    }
    button.addEventListener('click', () => {
      setMode(button.dataset.mode as 'bare' | 'classification' | 'human');
      canvas.focus();
    });
  }

  const input = new NavigationInputSource({ element: canvas, keyTarget: window, profile: 'fly' });
  let jumpRequested = false;
  input.map.onPress('nav-jump', () => {
    jumpRequested = true;
  });
  input.map.onReset(() => {
    jumpRequested = false;
  });
  // Touch devices (or `?touch=1`): the vehicle's own controls along the bottom, the plain stick
  // on foot. Left out of `hud=0` captures with the other overlays.
  const touchConsole =
    params.get('hud') !== '0' &&
    (params.get('touch') === '1' ||
      (typeof matchMedia === 'function' && matchMedia('(any-pointer: coarse)').matches))
      ? createVehicleConsole(document.body, { input: input.map, focusTarget: canvas })
      : undefined;
  if (touchConsole) document.body.dataset.console = '';
  // Without touch, the stick, wheel or pedals progressive keys move shows while they move it: at
  // the right (mirrored), since the panel and the location readout hold the left on a desktop.
  const keysConsole =
    touchConsole === undefined && params.get('hud') !== '0'
      ? createVehicleConsole(document.body, { input: input.map, display: 'keys', handed: 'left' })
      : undefined;
  if (keysConsole) document.body.dataset.keysConsole = '';
  // `?progressive=0` (or 1) overrides the saved choice: captures that drive by keys pin it off.
  const progressiveParam = params.get('progressive');
  // Keys and controllers per mode, saved in this browser; the screen opens from "Controls".
  const controllerControls = createExplorerControls(input, {
    container: document.getElementById('navigation') as HTMLElement,
    focusTarget: canvas,
    ...(progressiveParam === '0' || progressiveParam === '1'
      ? { progressiveKeys: progressiveParam === '1' }
      : {}),
    mode: () => {
      const profile = inputProfile();
      return profile === 'fly' ? 'camera' : profile;
    },
  });
  if (selectedDiorama(params.get('diorama')) !== undefined || params.get('mode') === 'human')
    setMode('human');
  /** A lift asked for a storey; the walker moves once the streamer has built it. */
  let ride: { identity: string; level: number; floors: number[] } | undefined;
  const liftStatus = (feet: { x: number; y: number; z: number }): string | undefined => {
    const stop = worldgen?.elevatorAt([feet.x, feet.y, feet.z]);
    if (!stop) return undefined;
    const floor =
      (ride?.level ?? stop.level) === 0 ? 'Lobby' : `Floor ${ride?.level ?? stop.level}`;
    return `Lift · ${floor} of ${stop.floors.length - 1} · R/C up · Z down`;
  };
  /** Step a lift one storey up or down, from where it is headed; false off a lift. */
  const rideLift = (step: 1 | -1): boolean => {
    const stop = worldgen?.elevatorAt([walker.feet.x, walker.feet.y, walker.feet.z]);
    if (!stop) return false;
    const count = stop.floors.length;
    const level = ((ride?.level ?? stop.level) + step + count) % count;
    ride = { identity: stop.identity, level, floors: stop.floors };
    return true;
  };
  const walker = new WalkController();
  // A full scan of the streamed scene each frame was the walk mode's largest fixed cost; 5 Hz
  // rescans still catch streamed changes, and placement forces one.
  const walkCollision = new WalkCollision({ rescanIntervalMs: 200 });
  // Landmark doors and lifts (a placement's `portals`): R at a stop takes the walker to the next.
  let portalMessage: { text: string; until: number } | undefined;
  const portals = new EarthPortals({
    ...(document.getElementById('portal-shade') instanceof HTMLElement
      ? { shade: document.getElementById('portal-shade') as HTMLElement }
      : {}),
    onMessage: (text) => {
      portalMessage = { text, until: performance.now() + 4000 };
    },
  });
  let portalWorldgen: ExplorerWorldgen | undefined;
  /** Show the current worldgen's landmarks to the portals, once each time it changes. */
  const bindPortals = (): void => {
    if (portalWorldgen === worldgen) return;
    portalWorldgen = worldgen;
    const bound = worldgen;
    portals.bind(
      bound === undefined
        ? undefined
        : {
            root: stream.object,
            frames: (x, z, radius) => bound.structureFrames(x, z, radius),
            groundHeight: (x, z) => sampleHeight(x, z),
            pin: (ref) => bound.pinStructure(ref, 'street'),
          },
    );
  };
  /** Off any trip and any held deck floor: the walker is being put somewhere else. */
  const leavePortals = (): void => {
    portals.cancel();
    portals.release();
  };
  // `&stop=<placement>/<portal>/<stop>` with `navigation=walk`: start standing at a portal stop.
  let startStop = params.get('stop')?.split('/');
  let navigation: 'fly' | 'walk' = 'fly';
  let aircraft: WorldAircraft | undefined;
  const sampleHeight = (x: number, z: number): number | undefined =>
    sampleTerrainTunnel(stream.object, x, camera.pos[1], z)?.floor ??
    aircraft?.groundHeight(x, z) ??
    stream.sampleHeight(x, z);
  // Cars and aircraft: definitions from the entities pack's types, models read from the same pack
  // the first time each is shown.
  /** The wind sails trim to: the weather's (the Weather control), else the prevailing breeze. */
  const sailingWind = (): readonly number[] =>
    weatherOf(vehicles.world)?.atmosphere?.windVelocity ??
    earthPrevailingWind(frameLatitude, vehicles.world.tick / vehicles.world.tickRate);
  const handling = params.get('handling');
  const vehicles: EarthVehicles = new EarthVehicles({
    root: stream.object,
    sampleHeight,
    loadModel: loadEntityModel,
    types: content.types,
    ...(water
      ? {
          waterAt: (x: number, z: number) => {
            const ground = sampleHeight(x, z);
            return ground === undefined
              ? undefined
              : ground < seaLevel
                ? { height: seaLevel, depth: seaLevel - ground }
                : null;
          },
        }
      : {}),
    obstacles: (box, except) =>
      aircraftBlocks(vehicles.world, box, except) ||
      (ambient?.blocks(box, except) ?? false) ||
      (harbors?.blocks(box) ?? false),
    // A boat moored in a harbor is boarded like a parked car: R beside it, from a dock or the water.
    moorings: () => harbors,
    // Sails trim to the weather's wind, else to the prevailing breeze at this latitude.
    wind: () => sailingWind(),
    // The people in a traffic car a walker takes step out onto the pavement.
    occupants: () => ambient,
    ...(plates ? { plates } : {}),
    track: explorerTrains.rail.network,
    ...(movingMap !== undefined ? { map: movingMap } : {}),
    // Cars grip, drag and shake by the road or land cover drawn under them.
    surfaceAt: (x, z) => groundSurface.at(x, z),
    // `?handling=assisted` keeps a car in line, `direct` drives it without any aids (G switches).
    ...(handling === 'assisted' || handling === 'direct' ? { handling } : {}),
    // `?tires=0` leaves no rubber, tracks, smoke or dust.
    ...(params.get('tires') === '0' ? { tireEffects: false as const } : {}),
  });
  applyParkedCarReach = (level) => {
    const { parkedCarReach, curbCarReach } = earthPerformanceTier(level).ambient;
    vehicles.setModelReach({
      ...(parkedCarReach !== undefined ? { parked: parkedCarReach } : {}),
      ...(curbCarReach !== undefined ? { crowd: curbCarReach } : {}),
    });
  };
  applyParkedCarReach(automaticQuality ? performanceLevel : earthQualityLevel(quality));
  explorerTrains.attach(vehicles, content.types);
  // The last seconds of play, kept to replay and export as a video: everything in the vehicles'
  // world (the player, cars, aircraft, trains, traffic), plus what each frame showed (see the
  // frame loop). `?record=0` turns it off; `?recordSeconds=` sets the window (default 30).
  const recorder =
    params.get('record') === '0'
      ? undefined
      : createEarthRecorder({
          seconds: Number(params.get('recordSeconds') ?? 30) || 30,
          onError: (error) => console.warn('[world-explorer] recording stopped', error),
        });
  recorder?.attach(vehicles.world, { latitude: frameLatitude, metersPerUnit });
  // The camera rig the recorder last saw: a change of it is a cut the replay does not blend.
  let recordedRig = '';
  // While the replay dialog is open this view's loop, streaming, sound and recording wait.
  let replaying = false;
  {
    // ?train=freight|commuter|ride|light-rail puts the viewer on a train near the start.
    const requested = params.get('train');
    if (isTrainRequest(requested)) explorerTrains.request(requested);
  }
  // Water as someone on foot finds it: map water's made-up bed (narrow water is waded, wide water
  // swum), and streams drawn as ribbons. Read once for the height and depth each step asks for.
  let walkerWater: { x: number; z: number; value: EarthWalkerWater | null | undefined } = {
    x: Number.NaN,
    z: Number.NaN,
    value: undefined,
  };
  const walkerWaterAt = (x: number, z: number): EarthWalkerWater | null | undefined => {
    if (x !== walkerWater.x || z !== walkerWater.z)
      walkerWater = { x, z, value: vehicles.walkerWaterAt(x, z) };
    return walkerWater.value;
  };
  walker.sampleWaterHeight = (x, z) => {
    if (sampleTerrainTunnel(stream.object, x, walker.feet.y, z)) return null;
    const water = walkerWaterAt(x, z);
    return water == null ? water : water.height;
  };
  walker.sampleWaterDepth = (x, z) => walkerWaterAt(x, z)?.depth;
  // Lying snow (the Snow level control) slows the walk, less on a ploughed road or footway.
  walker.paceAt = createSnowPace({
    snowCover: () => weatherControls.snowCover(),
    surfaceAt: (x, z) => audioTerrain.sample(x, z).surface,
  });
  let requestedBoat = params.get('boat') ?? undefined;
  let boatAttemptAt = 0;
  let boatSearchStarted = 0;
  const spawnBoat = (): void => {
    requestedBoat = requestedBoat ?? 'molen.entities.watercraft.speedboat';
    boatAttemptAt = 0;
    boatSearchStarted = 0;
  };
  const weatherRegion = selectedRegion(params);
  const regionSnowLevel = weatherRegion?.snowLevel;
  const weatherControls = createWeatherControls(viewer.renderer, params, vehicles.world, {
    ...(regionSnowLevel === undefined ? {} : { snowLevel: regionSnowLevel }),
    // The region's typical sky for the sky's date and hour (no live weather): its anchor
    // airport's place, the sky's UTC time, and `?skySeed=` to try another run of days.
    typical: () => {
      const utcMs = viewer.renderer.sky?.frame.earth?.utcMs;
      if (utcMs === undefined || !weatherRegion) return undefined;
      return earthTypicalWeather({
        latitude: weatherRegion.latitude,
        longitude: weatherRegion.longitude,
        utcMs,
        seed: Number(params.get('skySeed') ?? 1) || 1,
      });
    },
  });
  aircraft = new WorldAircraft(
    vehicles.world,
    stream.object,
    (x, z, y) =>
      y === undefined
        ? stream.sampleHeight(x, z)
        : (sampleTerrainTunnel(stream.object, x, y, z)?.floor ?? stream.sampleHeight(x, z)),
    camera.pos,
    loadEntityModel,
    content.types,
    params.get('warmup') !== '0' ? (object) => viewer.renderer.prepareObject(object) : undefined,
    loaded.synthetic ? 'practice' : startingAirport,
    startingAirport ? () => stream.isAreaReady(...startingAirport.position, 100) : undefined,
    // Under a footprint, the terrain and any bore's floor (the height above asks for either).
    (minX, minZ, maxX, maxZ) => {
      // A synthetic terrain's stream has none: its aircraft test every probe.
      const ground =
        'sampleHeightCeiling' in stream
          ? stream.sampleHeightCeiling(minX, minZ, maxX, maxZ)
          : undefined;
      const bores = terrainTunnelCeiling(stream.object, minX, minZ, maxX, maxZ);
      return ground === undefined || bores === undefined ? undefined : Math.max(ground, bores);
    },
  );
  const flight = aircraft;
  // The flown aircraft's map display shows the same roads as a car's screen.
  flight.showMap(movingMap);
  // E in flight: the seat fires and the pilot rides a canopy down, then walks from where it lands.
  const parachute = new WorldParachute(
    stream.object,
    {
      groundHeight: sampleHeight,
      waterHeight: (x, z) => vehicles.boatEnvironment.waterAt(x, z)?.height,
    },
    params.get('warmup') !== '0' ? (object) => viewer.renderer.prepareObject(object) : undefined,
  );
  // Climbing out of a wreck: the landing ray looks past aircraft, so the pilot stands beside it.
  const besideVehicles = new WalkCollision({ ignoreVehicles: true });
  // The viewer's own figure: on foot in the third-person view, and in the seat of what they drive
  // or fly while the camera is outside it.
  const figure = createExplorerFigure({
    params,
    world: vehicles.world,
    parent: stream.object,
    ...(params.get('warmup') !== '0'
      ? { prepare: (object: THREE.Object3D) => viewer.renderer.prepareObject(object) }
      : {}),
    cockpitFloor: (id) => flight.cockpitFloor(id),
    suspendInput: () => input.map.suspend(),
    focusTarget: canvas,
  });
  // On foot V steps through the walker's own eyes, the camera behind them and the flyby view;
  // `?walkView=first` starts in the first.
  let walkView: 'first' | 'third' =
    figure.enabled && params.get('walkView') !== 'first' ? 'third' : 'first';
  const walkCamera = new WalkCamera();
  const walkObstruction = collisionObstruction(walkCollision);
  const aircraftTypeIds = new Set(content.types.idsWith('aircraft'));
  const nightLighting = new EarthNightLighting({
    root: stream.object,
    world: vehicles.world,
    surface: surfaceRenderer,
    lampField: viewer.renderer.lampField,
    vehicleHeights: roadContent.heights,
    sampleHeight,
    // The flown and parked aircraft's lamps as drawn, and traffic's, light the world around them.
    aircraftLights: (id) => flight.lightsOf(id),
    // An aircraft's definition is read when one is built (`readTypeLibrary`): none until then.
    aircraftSpec: (type) =>
      aircraftTypeIds.has(type) && content.types.isLoaded(type)
        ? content.types.component<{ spec: AircraftSpec }>(type, 'aircraft').spec
        : undefined,
    // Lit signs spill their colour on the street round them.
    emitters: { visitNightEmitters: (visit) => worldgen?.visitNightEmitters(visit) },
    // Mapped street lamps, placed as models, light the street as the surface's own do.
    lamps: {
      visitStreetLights: (visit, wanted) => worldgen?.visitStreetLights(visit, wanted),
      streetLightCount: () => worldgen?.streetLightCount() ?? { lamps: 0, tiles: 0 },
    },
    // Traffic drawn in full lights its own lenses; its types' lamps place the rest.
    traffic: {
      modelled: (id) => ambient?.renderer.modelled(id) === true,
      lampsOf: (type) => ambient?.renderer.lampsOf(type),
    },
  });
  applyNightLampBudget = (level) =>
    nightLighting.setBudget(earthNightBudget(earthPerformanceTier(level).nightLights));
  applyNightLampBudget(performanceLevel);
  // Lit runways at night: edge, threshold, end, centreline and approach lights as points.
  const airportLights = content.airports
    ? new EarthAirportLights({
        airports: content.airports,
        material: nightGlowMaterial,
        project: (longitude, latitude) => {
          const [x, z] = wgs84ToWebMercator(longitude, latitude);
          return [x * metersPerUnit, z * metersPerUnit];
        },
        unproject: (x, z) => webMercatorToWgs84(x / metersPerUnit, z / metersPerUnit),
        sampleHeight,
      })
    : undefined;
  if (airportLights) stream.object.add(airportLights.object);
  const airportPopulation =
    content.airports && params.get('airportTraffic') !== '0'
      ? new EarthAirportPopulation(content.airports, content.types, {
          spawn: (stand) => {
            // Let the supporting airport pavement arrive before models compete for admission.
            if (surfaceRenderer.stats().aprons === 0) return false;
            const [x, z] = wgs84ToWebMercator(stand.longitude, stand.latitude);
            return flight.spawnApron(
              stand.id,
              stand.type,
              x * metersPerUnit,
              z * metersPerUnit,
              stand.heading,
            );
          },
          remove: (id) => flight.removeApron(id),
          pose: (id) => {
            const pose = flight.apronPose(id);
            if (!pose) return undefined;
            const [longitude, latitude] = webMercatorToWgs84(
              pose.position[0] / metersPerUnit,
              pose.position[2] / metersPerUnit,
            );
            return { longitude, latitude, occupied: pose.occupied, speed: pose.speed };
          },
          // A building drawn there that the plan never saw (the layouts keep clear only what
          // OpenStreetMap maps on the aprons).
          blocked: (stand) => {
            const [x, z] = wgs84ToWebMercator(stand.longitude, stand.latitude);
            const hits =
              worldgen?.buildingsNear(x * metersPerUnit, z * metersPerUnit, stand.radius) ?? [];
            if (hits.length === 0) return false;
            const outlines = hits.flatMap((hit) =>
              hit.outlines.map((ring) =>
                ring.map(([px, pz]) => webMercatorToWgs84(px / metersPerUnit, pz / metersPerUnit)),
              ),
            );
            return !airportStandClear(stand, outlines);
          },
          // Admitted once the ground and buildings around the stand are drawn, so `blocked`
          // judges it by them.
          ready: (stand) => {
            const [x, z] = wgs84ToWebMercator(stand.longitude, stand.latitude);
            return stream.isAreaReady(x * metersPerUnit, z * metersPerUnit, stand.radius);
          },
        })
      : undefined;
  // The flyby view: a camera beside the path ahead watches the aircraft, vehicle or walker go by.
  // V reaches it after the chase or third-person view. While piloting, F5 also toggles it over the
  // cockpit or chase view, which F5 returns to.
  let flyby = false;
  /** What the flyby view watches: the mounted entity, or `walker`. Another subject ends it. */
  let flybyOf: string | undefined;
  const flybySubject = (): string | undefined =>
    vehicles.mountedId ??
    (navigation === 'walk' && !parachute.active && figure.enabled ? 'walker' : undefined);
  const startFlyby = (): void => {
    flybyOf = flybySubject();
    flyby = flybyOf !== undefined;
  };
  // The lens zoom of the views from a vehicle or an aircraft: − and = held, or the wheel, each view
  // its own and the flyby from 2×. On foot and under a canopy the view stays at 1×.
  const viewZoom = new ViewZoom();
  const groundFlyby = createGroundFlyby({
    root: stream.object,
    world: vehicles.world,
    // The water's surface where it lies above the terrain (a sea's bed), or a boat's or a
    // swimmer's camera waits under the waves.
    groundHeight: (x, z) => {
      const terrain = sampleHeight(x, z);
      const water = vehicles.boatEnvironment.waterAt(x, z);
      if (water == null) return terrain;
      return terrain === undefined ? water.height : Math.max(terrain, water.height);
    },
    walkObstruction,
  });
  const flightInstruments = createFlightInstrumentPanel(params.get('hud') !== '0');
  // Tunnel vision and blackout under sustained g, redout under negative g.
  const pilotVision = createPilotVision(params.get('hud') !== '0');
  const cockpitPointer = bindAircraftCockpitPointer({
    element: canvas,
    camera: viewer.renderer.camera,
    session: () => (vehicles.view === 'cockpit' && !flyby ? flight.cockpitSession() : undefined),
  });
  if (ambientTiles !== undefined) {
    ambient = new EarthAmbient({
      figureStyle,
      world: vehicles.world,
      parent: stream.object,
      // ?occupants=0 leaves traffic cars empty, to compare a view with and without their people.
      settings: params.get('occupants') === '0' ? { occupants: false } : {},
      ...(roadSigns ? { drivingSideAt: roadSigns.drivingSideAt } : {}),
      ...(fleet ? { carsAt: fleet.carsAt } : {}),
      content: ambientContentFromTypes(content.types, async (id, signal) => {
        try {
          return await loadEntityModel(id, signal);
        } catch {
          return undefined;
        }
      }),
      prepare: (object) => viewer.renderer.prepareObject(object),
      admission: viewer.renderer.admission,
      ground: (x, z) => stream.sampleHeight(x, z),
      ...(plates ? { plates } : {}),
    });
    ambient.setBudget(
      earthPerformanceTier(automaticQuality ? performanceLevel : earthQualityLevel(quality))
        .ambient,
    );
    ambientTiles.attach(ambient);
  }
  if (
    wildlifeCover !== undefined &&
    wildlifeFeatures !== undefined &&
    worldgen?.environment !== undefined
  ) {
    wildlife = new EarthWildlife(
      worldgen.environment,
      stream.object,
      (object) => viewer.renderer.prepareObject(object),
      loaded.descriptor.surface?.seaLevel ?? 0,
      waterMesh.waterFeatureStyle,
    );
    wildlife.setBudget(
      earthPerformanceTier(automaticQuality ? performanceLevel : earthQualityLevel(quality))
        .ambient,
    );
    wildlifeCover.attach(wildlife.landcover);
    wildlifeFeatures.attach(wildlife.features);
  }
  if (harborTiles !== undefined) {
    const boats = ambientContentFromTypes(content.types, async (id, signal) => {
      try {
        return await loadEntityModel(id, signal);
      } catch {
        return undefined;
      }
    });
    const harborBoats = boats.types.boat ?? [];
    // Which of them moor and sail where: the Dutch canal launches keep to the Low Countries.
    const harborFleet = content.harborFleet
      ? createEarthHarborFleet(content.harborFleet, harborBoats, metersPerUnit)
      : undefined;
    harbors = new EarthHarbors({
      ...(wakes ? { wakes } : {}),
      parent: stream.object,
      boats: harborBoats,
      ...(harborFleet ? { boatsAt: harborFleet.boatsAt } : {}),
      // Hull paints: the body colors of each boat's livery variants.
      paints: (type) => {
        const livery = content.types.components(type).livery as
          | { variants?: { paints?: { body?: { color?: string } } }[] }
          | undefined;
        return (livery?.variants ?? [])
          .map((variant) => variant.paints?.body?.color)
          .filter((color): color is string => typeof color === 'string');
      },
      loadModel: (type, signal) => boats.loadModel(type, signal),
      // Sailboats under way trim to the same wind as the one the viewer sails.
      wind: sailingWind,
      prepare: (object) => viewer.renderer.prepareObject(object),
      seaLevel: loaded.descriptor.surface?.seaLevel ?? 0,
      ...(waterMesh.waterFeatureStyle !== undefined
        ? { waterFeatureStyle: waterMesh.waterFeatureStyle }
        : {}),
    });
    harbors.setBudget(
      earthPerformanceTier(automaticQuality ? performanceLevel : earthQualityLevel(quality))
        .ambient,
    );
    harborTiles.attach(harbors);
  }
  let visitingAircraft: AircraftKind | undefined;
  let visitingTransit: 'bus' | 'lightrail' | undefined;
  // Sound loads beside everything else; the explorer runs silent until (or unless) it arrives.
  let audio: EarthAudio | undefined;
  void startExplorerAudio(new URL('./', location.href), vehicles.world, viewer.renderer, params)
    .then((started) => {
      audio = started;
      audio?.layer.setSuspended(document.hidden || !document.hasFocus());
    })
    .catch((error: unknown) => console.warn('audio unavailable', error));
  const walkHelp = `WASD walk · Q/E sidestep · Shift run · Space jump · R open door / take lift / board vehicle · P personal ride · ${figure.enabled ? 'V view · ' : ''}click to look · Esc release mouse`;
  const swimHelp = `WASD swim · Shift swim faster · Return to shore to walk · R board vehicle · ${figure.enabled ? 'V view · ' : ''}click to look · Esc release mouse`;
  const boatHelp =
    'W/S thrust / reverse · A/D helm · Space opposing thrust · hold Shift to anchor slowly · R dockside exit · V view';
  const standAt = (feet: readonly [number, number, number]): void => {
    leavePortals();
    // Over a boat's side the driver lands in the water: afloat, or standing in the shallows.
    const water = walker.sampleWaterHeight?.(feet[0], feet[2]);
    const afloat = water != null && feet[1] <= water + 0.05;
    if (afloat) walker.float(feet[0], feet[2], water, walker.sampleWaterDepth?.(feet[0], feet[2]));
    else {
      walker.feet.fromArray(feet);
      walker.velocity.set(0, 0, 0);
      walker.ready = true;
      walker.grounded = true;
      walker.swimming = false;
      walker.waitingForTerrain = false;
    }
    camera.pos = [walker.feet.x, walker.feet.y + WALK_EYE_HEIGHT, walker.feet.z];
    camera.pitch = 0;
    input.map.reset();
    help.textContent = afloat ? swimHelp : walkHelp;
  };
  /**
   * Leave the mounted vehicle by the kernel's rules, or bail out of an aircraft that cannot be
   * left that way: a wreck at rest is climbed out of, and with `eject` (Ctrl+J in flight) the
   * seat fires.
   */
  const exitVehicle = (eject = false): boolean => {
    const feet = vehicles.exit();
    if (feet) {
      flight.message = '';
      standAt(feet);
      return true;
    }
    const leaving = flight.mountedKind ? flight.bailOut(eject) : undefined;
    if (!leaving) {
      if (flight.mountedKind) flight.exitHint();
      // Panel buttons bail out on a refused exit, before they would hand focus back themselves.
      canvas.focus();
      return false;
    }
    // Not the ordinary exit's complaint, now that the pilot is out.
    vehicles.message = '';
    if ('ejection' in leaving) {
      // The viewer's own figure rides the canopy down (the suited stand-in without one).
      parachute.setFigure(figure.seatedBody);
      parachute.eject(leaving.ejection);
      walker.ready = false;
      vehicles.view = 'chase';
      vehicles.lookYaw = 0;
      vehicles.lookPitch = 0;
      input.map.reset();
      help.textContent = PARACHUTE_HELP;
      return true;
    }
    const [x, y, z] = leaving.wreck;
    walker.reset(x, z);
    walkCollision.invalidate();
    walkCollision.update(stream.object, x, z);
    besideVehicles.update(stream.object, x, z);
    // Open ground at the level the wreck rests on: the raised practice runway or a roof counts.
    const level = (px: number, pz: number): number | undefined => {
      const ground = sampleHeight(px, pz);
      return ground === undefined ? undefined : Math.max(ground, y - 2);
    };
    if (walker.place(walkCollision, level, besideVehicles)) {
      standAt([walker.feet.x, walker.feet.y, walker.feet.z]);
      return true;
    }
    // Nothing open in reach yet: the walk mode keeps looking around the wreck.
    camera.pos = [x, y, z];
    camera.pitch = 0;
    input.map.reset();
    help.textContent = walkHelp;
    return true;
  };
  const inputProfile = (): 'pilot' | 'drive' | 'fly' | 'walk' =>
    flight.mountedKind ? 'pilot' : vehicles.mountedId || parachute.active ? 'drive' : navigation;
  /** The J of the Ctrl+J that left an aircraft is still held (see the key handler). */
  let ejectKeyHeld = false;
  window.addEventListener('pagehide', (event) => {
    if (!event.persisted) {
      audio?.dispose();
      ambient?.dispose();
      wildlifeCover?.detach();
      wildlifeFeatures?.detach();
      wildlife?.dispose();
      harborTiles?.detach();
      harbors?.dispose();
      effects.dispose();
      audioTerrain.clear();
      groundSurface.clear();
      controllerControls.dispose();
      input.dispose();
      airportPopulation?.dispose();
      flight.dispose();
      cockpitPointer.dispose();
      flightInstruments.dispose();
      pilotVision.dispose();
      nightLighting.dispose();
      parachute.dispose();
      portals.dispose();
      figure.dispose();
      besideVehicles.clear();
      explorerTrains.dispose();
      explorerOverrides.dispose();
      vehicles.dispose();
    }
  });
  const setNavigation = (mode: 'fly' | 'walk'): void => {
    if (vehicles.mountedId && !exitVehicle()) return;
    if (navigation === mode) {
      canvas.focus();
      return;
    }
    parachute.stop();
    leavePortals();
    navigation = mode;
    input.setProfile(mode);
    input.map.reset();
    if (mode === 'walk') {
      walker.reset(camera.pos[0], camera.pos[2]);
      camera.pitch = 0;
      if (hasHumanFeatures) setMode('human');
    } else {
      walkCollision.clear();
      camera.pos[1] = Math.max(
        camera.pos[1],
        (sampleHeight(camera.pos[0], camera.pos[2]) ?? camera.pos[1]) + 2,
      );
      if (document.pointerLockElement === canvas) document.exitPointerLock();
    }
    viewer.renderer.setCameraClip(mode === 'walk' ? 0.05 : 1, 500_000);
    for (const button of document.querySelectorAll<HTMLButtonElement>('[data-navigation]')) {
      button.setAttribute('aria-pressed', String(button.dataset.navigation === mode));
    }
    help.textContent =
      mode === 'walk'
        ? walkHelp
        : 'WASD travel · Q/E altitude · drag look · Shift boost · R reset origin · B launch boat nearby';
    document.body.dataset.navigation = mode;
    canvas.focus();
  };
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-navigation]')) {
    button.addEventListener('click', () =>
      setNavigation(button.dataset.navigation as 'fly' | 'walk'),
    );
  }
  const visitAircraft = (kind: AircraftKind): void => {
    if (vehicles.mountedId && !exitVehicle()) return;
    if (!loaded.synthetic && !startingAirport) {
      help.textContent = 'This terrain package has no starting airport';
      return;
    }
    visitingAircraft = kind;
    void flight.request(kind).catch((error) => {
      help.textContent = String(error);
      visitingAircraft = undefined;
    });
    setNavigation('fly');
    if (startingAirport) {
      if (hasHumanFeatures) setMode('human');
      camera.yaw = Math.PI / 2 - startingAirport.yaw;
      camera.pitch = -0.2;
    }
    camera.pos = [flight.center[0], camera.pos[1], flight.center[1] - (loaded.synthetic ? 330 : 0)];
    help.textContent = startingAirport
      ? `Loading aircraft at ${startingAirport.label}…`
      : 'Loading practice airfield…';
  };
  const aircraftCatalog = document.querySelector<HTMLSelectElement>('#aircraft-catalog');
  if (aircraftCatalog) {
    for (const choice of flight.choices) {
      const option = document.createElement('option');
      option.value = choice.kind;
      option.textContent = choice.label;
      aircraftCatalog.append(option);
    }
    aircraftCatalog.addEventListener('change', () => {
      if (aircraftCatalog.value) visitAircraft(aircraftCatalog.value);
    });
  }
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-aircraft]')) {
    button.addEventListener('click', () => visitAircraft(button.dataset.aircraft as AircraftKind));
  }
  // Livery, under the vehicle picker: the aircraft being flown, else the car or boat being driven,
  // else the aircraft chosen to visit. The HUD refreshes it with the status line.
  const liveryRow = document.querySelector<HTMLElement>('#livery-row');
  const liveryVehicle = document.querySelector<HTMLElement>('#livery-vehicle');
  const liverySelect = document.querySelector<HTMLSelectElement>('#livery-picker');
  const liveryPicker =
    liveryRow && liveryVehicle && liverySelect
      ? createLiveryPicker(
          { row: liveryRow, name: liveryVehicle, select: liverySelect },
          (): LiverySubject | undefined => {
            // The Mounted vehicle of an aircraft is `aircraft-<kind>`: check aircraft first.
            const kind =
              flight.mountedKind ??
              (vehicles.mountedId === undefined ? flight.selectedKind : undefined);
            if (kind !== undefined) {
              const livery = flight.livery(kind);
              return livery === undefined
                ? undefined
                : {
                    key: `aircraft:${kind}`,
                    name: flight.label(kind),
                    livery,
                    apply: (selected) => flight.setLivery(kind, selected),
                  };
            }
            const id = vehicles.mountedId;
            const livery = id === undefined ? undefined : vehicles.world.get(id, Livery);
            return id === undefined || livery === undefined
              ? undefined
              : {
                  key: `vehicle:${id}`,
                  name: vehicles.label(id),
                  livery,
                  apply: (selected) => vehicles.setLivery(id, selected),
                };
          },
          () => canvas.focus(),
        )
      : undefined;
  // The pilot's body under g. `pilotMotion=0` starts with it off; any other number scales it
  // (`pilotMotion=3` exaggerates it for a look at what moves). The checkbox switches it live, and
  // `molenPilotMotion` in the console is the model itself: its `tuning` takes effect at once, and
  // `load` and `pose` are what the pilot feels and where their eyes are.
  const pilotMotionParam = params.get('pilotMotion');
  if (pilotMotionParam !== null) {
    const intensity = Number(pilotMotionParam);
    flight.pilotMotion.configure(
      Number.isFinite(intensity) && intensity > 0 ? { enabled: true, intensity } : false,
    );
  }
  (globalThis as { molenPilotMotion?: unknown }).molenPilotMotion = flight.pilotMotion;
  const pilotMotionToggle = document.querySelector<HTMLInputElement>('#pilot-motion');
  if (pilotMotionToggle) {
    pilotMotionToggle.checked = flight.pilotMotion.tuning.enabled;
    pilotMotionToggle.addEventListener('change', () => {
      flight.pilotMotion.configure(pilotMotionToggle.checked);
    });
  }
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-transit]')) {
    button.addEventListener('click', () => {
      if (vehicles.mountedId && !exitVehicle()) return;
      // Light rail runs on a real line when one is in reach; otherwise on the practice track.
      if (
        button.dataset.transit === 'lightrail' &&
        explorerTrains.hasTrack('light-rail', camera.pos[0], camera.pos[2])
      ) {
        explorerTrains.request('light-rail');
        help.textContent = explorerTrains.message;
        canvas.focus();
        return;
      }
      visitAircraft('p51d');
      visitingTransit = button.dataset.transit as 'bus' | 'lightrail';
    });
  }
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-train]')) {
    button.addEventListener('click', () => {
      if ((vehicles.mountedId || flight.mountedKind) && !exitVehicle()) return;
      const request = button.dataset.train;
      if (isTrainRequest(request)) explorerTrains.request(request);
      help.textContent = explorerTrains.message;
      canvas.focus();
    });
  }
  // P on foot: a personal ride from the walker's bag (a skateboard, an electric board, a shared
  // kick scooter), set down a step ahead and boarded. Each press brings the next one. Standing
  // on lying snow the bag holds skis, a snowboard and a snowmobile instead.
  const streetRides = [
    'molen.entities.cycle.skateboard',
    'molen.entities.cycle.electric_skateboard',
    'molen.entities.cycle.kick_scooter',
  ].filter((kind) => content.types?.has(kind));
  const snowRides = [
    'molen.entities.cycle.skis',
    'molen.entities.cycle.snowboard',
    'molen.entities.vehicle.snowmobile',
  ].filter((kind) => content.types?.has(kind));
  let personalRide = 0;
  // `?ride=skis` (or snowboard, snowmobile, skateboard, kick_scooter…): start on that ride once
  // the walker stands on the ground.
  let requestedRide = [...snowRides, ...streetRides].find(
    (kind) => kind.split('.').at(-1) === params.get('ride'),
  );
  const takePersonalRide = (requested?: string): void => {
    if (navigation !== 'walk' || parachute.active || !walker.ready) return;
    if (vehicles.mountedId || flight.mountedKind) return;
    const onSnow = snowCoverAt(weatherControls.snowCover(), walker.feet.y).coverage >= 0.5;
    const personalRides = onSnow && snowRides.length > 0 ? snowRides : streetRides;
    const kind = requested ?? personalRides[personalRide++ % Math.max(1, personalRides.length)];
    if (kind === undefined) return;
    if (vehicles.world.exists('personal-ride')) vehicles.remove('personal-ride');
    const [fx, , fz] = cameraForward(camera.yaw, 0);
    const x = walker.feet.x + fx * 0.8,
      z = walker.feet.z + fz * 0.8;
    const id = vehicles.spawn(
      kind,
      [x, sampleHeight(x, z) ?? walker.feet.y, z],
      Math.PI / 2 - camera.yaw,
      { id: 'personal-ride', retain: true },
    );
    if (id !== undefined && vehicles.board(id)) {
      input.map.reset();
      vehicles.view = 'chase';
      help.textContent = snowRides.includes(kind)
        ? kind.endsWith('.snowmobile')
          ? 'W throttle · S brake, then reverse · A/D steer · Space brake · L headlight · R step off · V change view'
          : kind.endsWith('.skis')
            ? 'Point downhill to slide · A/D carve · Q/E plant a pole and turn hard · C dig the poles in to speed up · Z skid sideways to slow down · S stop, then back up · Space stop · W push along the flat · R step off · V change view'
            : 'Point downhill to slide · A/D carve · Q/E hand down and turn hard · C kick to speed up · Z skid sideways to slow down · S stop, then back up · Space stop · W push along the flat · R step off · V change view'
        : 'W ride (push on a skateboard) · S brake · A/D or Q/E steer and lean · R step off · V change view · drag to look';
    } else help.textContent = vehicles.message || 'No room to set a ride down here';
    canvas.focus();
  };
  /** The building door the walker faces within reach, if any. */
  const doorAhead = (): InteriorDoorState | undefined =>
    navigation === 'walk' && walker.ready && !vehicles.mountedId && !flight.mountedKind
      ? worldgen?.doorAt(camera.pos, { facing: cameraForward(camera.yaw, 0) })
      : undefined;
  const doorPrompt = (door: InteriorDoorState): string =>
    door.locked
      ? 'The door is locked'
      : door.waiting
        ? 'Opening the door…'
        : door.open
          ? 'R · Close the door'
          : 'R · Open the door';
  /** Open or shut the door ahead; false when there is none. */
  const operateDoor = (): boolean => {
    const door = doorAhead();
    if (!door) return false;
    worldgen?.setDoor(door.id, !door.open, [walker.feet.x, walker.feet.y, walker.feet.z]);
    return true;
  };
  const interact = (): void => {
    if (navigation !== 'walk' || parachute.active || (!vehicles.mountedId && !walker.ready)) return;
    // On the way through a portal the key does nothing; the trip ends by itself.
    if (portals.transit) return;
    // Standing in a lift, R takes it up a storey rather than reaching for a vehicle.
    if (!vehicles.mountedId && rideLift(1)) return;
    // At a landmark's door or lift, R goes through it.
    if (!vehicles.mountedId && portals.use(walker.feet)) return;
    // A door in front of the walker comes before a car behind them; an aircraft's prompt wins.
    if (!vehicles.mountedId && !flight.nearest(camera.pos) && operateDoor()) return;
    if (vehicles.mountedId) {
      const car = vehicles.mountedId;
      // Out through the door, which shuts once the walker moves off. Never by the seat: an
      // aircraft in flight is left with Ctrl+J (see the key handler below).
      if (exitVehicle()) vehicles.openDoor(camera.pos, car);
    } else if (
      flight.enter(camera.pos) ||
      // A car takes two presses: the first opens the door beside the walker, the next gets in.
      (!vehicles.openDoor(camera.pos) && vehicles.enter(camera.pos))
    ) {
      if (flight.mountedKind) airportPopulation?.claim(flight.mountedKind);
      input.map.reset();
      vehicles.view = 'cockpit';
      // Straight ahead from the seat: the cockpit's wide lens (`ViewZoom`) already takes in the
      // panel below the windscreen.
      vehicles.lookYaw = 0;
      vehicles.lookPitch = 0;
      const trainHelp = flight.mountedKind ? undefined : explorerTrains.boarded();
      help.textContent = flight.mountedKind
        ? flight.help
        : trainHelp !== undefined
          ? trainHelp
          : vehicles.mountedId && vehicles.isBoat(vehicles.mountedId)
            ? boatHelp
            : 'W/S accelerate / brake / reverse · A/D steer · Space brake · Shift handbrake · G handling · 1–4 doors · 5 hood · 6 rear access · K wipers · L lights · R exit · V change view · drag to look';
    }
  };
  // The "Replace building" controls act on the scene from here on: its stream, its vehicles and
  // scenes, and where the viewer stands and looks.
  explorerOverrides.attach({
    ...(!adaptive || !hasHumanFeatures || pyramidEarth === undefined
      ? { unavailable: 'Replacing buildings needs adaptive Human layers.' }
      : { stream: pyramidEarth.stream }),
    layers: adaptiveLayers,
    ...(worldgen !== undefined ? { worldgen } : {}),
    vehicles,
    dioramas: () => dioramas,
    viewer: () => ({
      position: camera.pos,
      yaw: camera.yaw,
      pitch: camera.pitch,
      ...(navigation === 'walk' && walker.ready
        ? { feet: { x: walker.feet.x, z: walker.feet.z } }
        : {}),
      busy: Boolean(vehicles.mountedId || flight.mountedKind || parachute.active),
    }),
    sampleHeight,
    moveWalker: (x, z) => walker.reset(x, z),
    onApplied: () => walkCollision.invalidate(),
    showBuildings: () => {
      if (hasHumanFeatures) setMode('human');
    },
    focus: () => canvas.focus(),
  });
  window.addEventListener('keyup', (event) => {
    if (event.code === 'KeyJ') ejectKeyHeld = false;
  });
  window.addEventListener('blur', () => {
    ejectKeyHeld = false;
  });
  window.addEventListener('keydown', (event) => {
    if (event.defaultPrevented) return;
    if (event.code === 'F9' && !event.repeat) {
      event.preventDefault();
      openReplay();
      return;
    }
    // Not a reload in mid-flight, wherever focus is; Ctrl+F5 still reloads.
    if (
      event.code === 'F5' &&
      flight.mountedKind &&
      !(event.ctrlKey || event.altKey || event.metaKey || event.shiftKey)
    ) {
      event.preventDefault();
      if (event.repeat) return;
      if (flyby) flyby = false;
      else startFlyby();
      return;
    }
    // Ctrl+J leaves an aircraft by whatever way is open, the seat in flight; J alone works a
    // powered-lift aircraft's nozzles. The browser (its downloads list) never gets it while an
    // aircraft is flown, under the canopy afterwards, or while the J that did it is still down (a
    // held key repeats). It was Ctrl+R until December 2026, which reloaded the page on a slip.
    if (
      event.code === 'KeyJ' &&
      event.ctrlKey &&
      !(event.altKey || event.metaKey || event.shiftKey) &&
      (flight.mountedKind || parachute.active || ejectKeyHeld)
    ) {
      event.preventDefault();
      if (!event.repeat && flight.mountedKind) {
        ejectKeyHeld = true;
        exitVehicle(true);
      }
      return;
    }
    if (event.repeat || event.ctrlKey || event.altKey || event.metaKey) return;
    if (
      event.target instanceof HTMLElement &&
      (event.target.closest('input, select, textarea, button, a, summary, dialog') ||
        event.target.isContentEditable)
    )
      return;
    if (event.code === 'KeyB' && !flight.mountedKind && !vehicles.mountedId) spawnBoat();
    if (event.code === 'KeyP') takePersonalRide();
    // Z takes a lift down a storey and C up one, as they lower and raise an aircraft's power (R,
    // the interact key, goes up too); walk binds no other action to either.
    if (
      (event.code === 'KeyZ' || event.code === 'KeyC') &&
      navigation === 'walk' &&
      walker.ready &&
      !vehicles.mountedId &&
      !rideLift(event.code === 'KeyC' ? 1 : -1)
    )
      portals.use(walker.feet, event.code === 'KeyC' ? 1 : -1);
    // Only in the free camera: on foot R is the interact key.
    if (event.code === 'KeyR' && navigation === 'fly' && !flight.mountedKind && !vehicles.mountedId)
      viewer.renderer.setWorldOrigin([camera.pos[0], 0, camera.pos[2]]);
    // N replaces the building ahead with the picked sample; U takes the last one back. No
    // navigation profile binds either key.
    if (event.code === 'KeyN') explorerOverrides.replace();
    if (event.code === 'KeyU') explorerOverrides.undo();
    if (
      event.code === 'KeyL' &&
      ambient !== undefined &&
      !flight.mountedKind &&
      !vehicles.mountedId
    ) {
      ambient.setEnabled(!ambient.isEnabled);
      wildlife?.setEnabled(ambient.isEnabled);
      harbors?.setEnabled(ambient.isEnabled);
    }
  });
  document.getElementById('hud')?.addEventListener('focusin', () => input.map.reset());
  window.addEventListener('resize', resizeRenderer);

  let suggestHeading =
    params.get('navigation') === 'walk' && !params.has('yaw') && !params.has('stop');
  if (params.get('navigation') === 'walk') setNavigation('walk');
  if (flight.choices.some((choice) => choice.kind === params.get('aircraft')))
    visitAircraft(params.get('aircraft') as AircraftKind);
  let lastTime = performance.now();
  let statusTime = 0;
  let graphicsTime = 0;
  let streamTime = -Infinity;
  const tilePreloader = createEarthTilePreloader();
  let streamedPosition: [number, number, number] = [...camera.pos];
  let streamedDirection: [number, number, number] = [...initialDirection];
  const immediateStreamMove = Math.max(8, finestTileSize / 8);
  const immediateStreamTurn = THREE.MathUtils.degToRad(2);
  let frameTotal = 0;
  let frameCount = 0;
  let frameMax = 0;
  let previousCpuMs = 0;
  const admissionGovernor = createEarthAdmissionGovernor(viewer.renderer.backend, lowMemory);
  // `?admissionMs=<ms>` (with `admissionMiB=`, default 16) holds one streaming budget a frame,
  // for measuring what a budget costs and buys; without it the governor chooses, and the budget
  // grows while work backs up (see earthAdmission).
  const pinnedAdmission =
    Number(params.get('admissionMs')) > 0
      ? {
          maxMilliseconds: Number(params.get('admissionMs')),
          maxBytes: (Number(params.get('admissionMiB')) || 16) * 1024 * 1024,
          backlog: undefined,
        }
      : undefined;
  if (pinnedAdmission !== undefined) viewer.renderer.admission.setLimits(pinnedAdmission);
  let lastGpuMs: number | undefined;
  let lastGpuTime = -Infinity;
  let surfaceGeometryRevision = -1;
  let memoryRefreshTime = Number.NEGATIVE_INFINITY;
  let streamingBusy = true;
  // The ground in view within 2 km, as the stream last counted it (see the Performance panel).
  let nearGround: { tiles: number; complete: number; drawnLevel: number | undefined } | undefined;
  // Quality adapts once the first view has finished loading (or after 20 s). Until then frames
  // carry one-time work: the first ground refining under the camera, collision trees rebuilt
  // for each refinement, models and materials arriving. Measured as overload, it stepped a fast
  // desktop down to the lowest level before the visitor had moved.
  let qualitySettled = false;
  const qualityGraceUntil = performance.now() + 20_000;
  const autopilot = autopilotOptions(params);
  const autopilotOrigin: [number, number, number] = [...camera.pos];
  const autopilotYaw = camera.yaw;
  let autopilotClock: number | undefined;
  if (autopilot !== undefined) {
    // What a measurement reads from the page, a few times a second.
    const probe = globalThis as { molenFlightProbe?: unknown; molenFlightReport?: unknown };
    // Light enough to run four times a second without changing what it measures.
    probe.molenFlightProbe = () => ({
      position: [...camera.pos],
      tier: performanceLevel,
      tierReason: qualityController.getStats().reason,
      rendered: viewer.renderer.stats(),
      farShadow: viewer.renderer.farShadowInfo,
      reflections: viewer.renderer.reflectionSubjectInfo,
      loading: pyramidEarth?.stream.loading(),
      pressure: pyramidEarth?.stream.pressure(),
      coverage: pyramidEarth?.stream.viewCoverage([2_000, 5_000, 10_000, 20_000]),
    });
    // Walks every resident object: for the start and end of a flight, not during it.
    probe.molenFlightReport = () => ({
      resources: earthResourceReport({
        renderer: viewer.renderer,
        canvas,
        terrain: pyramidEarth?.stream.pressure(),
        worldgenCacheBytes: worldgen?.stats().cache?.bytes,
        materialLayerBytes: worldgen?.materialLayerBytes(),
        buildings: lodPolicy.buildings,
      }),
      stats: pyramidEarth?.stream.stats(),
      regionalLook: {
        ...earthRegionalLook(worldgen?.environment, camera.pos[0], camera.pos[2]),
        water: `#${waterMaterial.color.getHexString()}`,
      },
      worldgen: worldgen?.stats(),
      graphics: graphics.snapshot(),
      scene: sceneComposition(viewer.renderer.scene),
    });
  }
  canvas.addEventListener('webglcontextlost', () => {
    lastGpuMs = undefined;
  });
  if (profile.releaseUploads && pyramidEarth && viewer.renderer.backend === 'webgl') {
    // Rebuild the tiles whose vertex data was released after upload: it cannot be uploaded again.
    canvas.addEventListener('webglcontextrestored', () => {
      void pyramidEarth.stream
        .refreshLayers({ bounds: [-1e12, -1e12, 1e12, 1e12] })
        .catch(() => undefined);
    });
  }
  let pageActive = true;
  let frameHandle = 0;
  let frameDisposed = false;
  // The panel's frame rate: `#fps` in its title bar, and the graph and figures under Performance.
  const frameMeter = new FrameMeter();
  const fpsBadge = document.getElementById('fps') as HTMLOutputElement;
  const performancePanel = document.getElementById('performance') as HTMLDetailsElement;
  const frameGraph = document.getElementById('frame-graph') as HTMLCanvasElement;
  const frameGraphContext = frameGraph.getContext('2d');
  const PERFORMANCE_OPEN_KEY = 'molen.world-explorer.performance-open';
  try {
    const stored = localStorage.getItem(PERFORMANCE_OPEN_KEY);
    if (stored !== null) performancePanel.open = stored === '1';
  } catch {
    // Private windows may refuse storage; the section starts open.
  }
  performancePanel.addEventListener('toggle', () => {
    try {
      localStorage.setItem(PERFORMANCE_OPEN_KEY, performancePanel.open ? '1' : '0');
    } catch {
      // The choice just does not persist.
    }
  });
  const resetFrameTiming = (): void => {
    frameMeter.reset();
    qualityController.sample(0, { active: false });
    lastGpuMs = undefined;
    previousCpuMs = 0;
    frameTotal = 0;
    frameCount = 0;
    frameMax = 0;
    lastTime = performance.now();
  };
  function frame(now: number): void {
    frameHandle = 0;
    if (!pageActive || frameDisposed || replaying) return;
    const firstFrame = startupTimings['first-frame'] === undefined;
    if (firstFrame) startupStage('frame-start');
    pyramidEarth?.stream.updateTransitions(now);
    if (deviceLost) return;
    const cpuStarted = performance.now();
    const frameMs = now - lastTime;
    // Not the first frame, whose interval runs from page load.
    if (!firstFrame) frameMeter.add(frameMs);
    const completedGpuMs = gpuTimer?.poll();
    if (completedGpuMs !== undefined) {
      lastGpuMs = completedGpuMs;
      lastGpuTime = now;
    } else if (now - lastGpuTime > 2000) lastGpuMs = undefined;
    if (automaticQuality) {
      const pressure = pyramidEarth?.stream.pressure();
      if (!qualitySettled && (!streamingBusy || now > qualityGraceUntil)) {
        qualitySettled = true;
      }
      const change = qualityController.sample(frameMs, {
        active: !document.hidden && qualitySettled,
        loading: streamingBusy,
        cpuFrameMs: previousCpuMs,
        ...(completedGpuMs === undefined ? {} : { gpuFrameMs: completedGpuMs }),
        // What is on show, not the warm cache (which can be reclaimed), against the fixed device
        // budget, as EarthView does: each level's own byte cap is smaller, so a dense city's
        // buildings cascaded every step down to Low. The one thing Auto still answers to.
        memoryPressure: (pressure?.displayedBytes ?? 0) / memoryBudget,
      });
      if (change) {
        performanceLevel = change.level;
        applyPerformanceLevel(true);
      }
    }
    // One step of a level change per frame (see applyPerformanceLevel).
    levelSteps.shift()?.();
    frameTotal += frameMs;
    frameCount++;
    frameMax = Math.max(frameMax, frameMs);
    const dt = Math.max(0, Math.min(0.1, (now - lastTime) / 1000));
    lastTime = now;
    input.setProfile(inputProfile());
    input.map.setEnabled(!document.hidden && document.hasFocus());
    let frameInput = input.read(dt);
    frameInput.jump ||= jumpRequested;
    jumpRequested = false;
    if (frameInput.interact > 0) {
      interact();
      input.setProfile(inputProfile());
      frameInput = input.read(0);
    }
    // Boarding, leaving or a parachute ends the flyby view: it watched what was there before.
    if (flyby && flybyOf !== flybySubject()) flyby = false;
    if (!flyby) groundFlyby.reset();
    if (frameInput.view % 2 === 1) {
      if (vehicles.mountedId || parachute.active) {
        // V steps cockpit → chase → flyby and round again; under a canopy, cockpit and chase. The
        // flyby view overlays chase, so F5 from there returns to chase.
        if (flyby) {
          flyby = false;
          vehicles.view = 'cockpit';
        } else if (vehicles.view === 'chase' && vehicles.mountedId) startFlyby();
        else vehicles.view = vehicles.view === 'cockpit' ? 'chase' : 'cockpit';
      } else if (navigation === 'walk' && figure.enabled) {
        // On foot: the walker's own eyes → behind them → flyby.
        if (flyby) {
          flyby = false;
          walkView = 'first';
        } else if (walkView === 'third') startFlyby();
        else walkView = 'third';
      }
    }
    const zoom = viewZoom.update(
      parachute.active ? undefined : vehicles.mountedId,
      flyby ? 'flyby' : vehicles.view,
      frameInput.zoom,
    );
    const lensFov = zoomedFov(60, zoom);
    if (vehicles.mountedId || parachute.active) {
      // Under a canopy the view turns all the way round, and down to the landing.
      const turn = parachute.active ? Math.PI : 1.45;
      vehicles.lookYaw = Math.max(
        -turn,
        Math.min(turn, vehicles.lookYaw + frameInput.look[0] * 0.003),
      );
      vehicles.lookPitch = Math.max(
        parachute.active ? -1.1 : -0.8,
        Math.min(0.8, vehicles.lookPitch - frameInput.look[1] * 0.003),
      );
    } else {
      if (frameInput.look[0] !== 0 || frameInput.look[1] !== 0) suggestHeading = false;
      const orientation = applyCameraLookDelta(camera.yaw, camera.pitch, ...frameInput.look);
      camera.yaw = orientation.yaw;
      camera.pitch = orientation.pitch;
    }
    const sprint = frameInput.sprint;
    const tunnelBefore = sampleTerrainTunnel(stream.object, ...camera.pos);
    const previousFlyPosition: [number, number, number] = [...camera.pos];
    const groundBelow = sampleHeight(camera.pos[0], camera.pos[2]);
    const altitudeAGL = Math.max(0, camera.pos[1] - (groundBelow ?? camera.pos[1] - 850));
    const speed = Math.max(12, Math.min(850, altitudeAGL * 1.2)) * (sprint ? 3.5 : 1) * dt;
    let viewDirection = cameraForward(camera.yaw, camera.pitch);
    const forward = cameraPlanarForward(camera.yaw);
    const right = cameraRight(camera.yaw);
    const move = (direction: [number, number, number], amount: number): void => {
      camera.pos[0] += direction[0] * amount;
      camera.pos[1] += direction[1] * amount;
      camera.pos[2] += direction[2] * amount;
    };
    worldgen?.updateInteriors(camera.pos);
    if (visitingAircraft && startingAirport) {
      // Request ground-level detail before placing the aircraft or pilot. Coarse overview
      // heights can differ by tens of meters and would drop them through a refining runway.
      const height = stream.sampleHeight(...startingAirport.position);
      if (height !== undefined) camera.pos[1] = height + 8;
    }
    // Only the synthetic fixture creates a practice field; real regions use existing pavement.
    if (loaded.synthetic || visitingAircraft !== undefined || visitingTransit !== undefined)
      flight.sync();
    if (visitingAircraft && flight.ready && flight.has(visitingAircraft)) {
      const position = flight.visitPosition(visitingAircraft);
      setNavigation('walk');
      camera.pos = position;
      const aircraftPosition =
        flight.apronPose(visitingAircraft)?.position ?? flight.spawnPosition(visitingAircraft);
      camera.yaw = Math.atan2(aircraftPosition[2] - position[2], aircraftPosition[0] - position[0]);
      camera.pitch = 0;
      walker.feet.set(position[0], position[1] - WALK_EYE_HEIGHT, position[2]);
      walker.velocity.set(0, 0, 0);
      walker.ready = true;
      walker.grounded = true;
      walker.swimming = false;
      visitingAircraft = undefined;
    }
    if (visitingTransit && flight.ready) {
      const kind = visitingTransit,
        id = `practice-${kind}`;
      const x = flight.center[0] + (kind === 'lightrail' ? -38 : 37);
      const z = flight.center[1] - 150;
      const existing = vehicles.world.exists(id);
      const spawned = existing
        ? id
        : vehicles.spawn(
            `molen.entities.transit.${kind}`,
            [x, flight.groundHeight(x, z) ?? 0, z],
            0,
            { id, retain: true },
          );
      if (spawned && vehicles.board(spawned)) {
        vehicles.view = 'cockpit';
        help.textContent =
          kind === 'lightrail'
            ? 'W/S traction / reverse · Space brake · R exit when stopped · V view'
            : 'W/S throttle / reverse · A/D steer · Space brake · R exit · V view';
        canvas.focus();
      }
      visitingTransit = undefined;
    }
    vehicles.sync(now, camera.pos);
    if (requestedBoat && now >= boatAttemptAt && !vehicles.mountedId && !flight.mountedKind) {
      boatSearchStarted ||= now;
      boatAttemptAt = now + 2000;
      if (
        now - boatSearchStarted >
        (vehicles.message === 'Water is still loading' ? 60000 : 12000)
      ) {
        requestedBoat = undefined;
        vehicles.message = 'Move near open water and press B to launch';
      }
      const kind =
        !requestedBoat || requestedBoat === '1'
          ? 'molen.entities.watercraft.speedboat'
          : requestedBoat;
      if (EarthVehicles.boatTypeIds(content.types).includes(kind)) {
        const boat = vehicles.spawnNear(
          kind,
          camera.pos[0],
          camera.pos[2],
          Math.PI / 2 - camera.yaw,
          { radius: 160 },
        );
        if (boat && vehicles.board(boat)) {
          requestedBoat = undefined;
          navigation = 'walk';
          viewer.renderer.setCameraClip(0.05, 500_000);
          document.body.dataset.navigation = 'walk';
          help.textContent = boatHelp;
        }
      } else requestedBoat = undefined;
    }
    // Traffic stops for the walker and for cars a driver left standing, a taken traffic car too.
    ambient?.sync(now, { position: camera.pos, direction: viewDirection }, [
      ...(navigation === 'walk' &&
      vehicles.mountedId === undefined &&
      flight.mountedKind === undefined
        ? [{ x: camera.pos[0], z: camera.pos[2], radius: 0.5 }]
        : []),
      ...vehicles.trafficSolids(),
    ]);
    // Visiting or spawning a vehicle can change the mode after the frame began.
    const activeProfile = inputProfile();
    if (input.map.activeProfile !== activeProfile) {
      input.setProfile(activeProfile);
      frameInput = input.read(0);
    }
    flight.input(dt, frameInput);
    {
      const boarded = explorerTrains.update(dt, now, camera.pos, Math.PI / 2 - camera.yaw);
      // On foot near a monorail station, a train waits at its platform.
      if (navigation === 'walk' && walker.ready && !vehicles.mountedId && !flight.mountedKind)
        explorerTrains.serve(now, [walker.feet.x, walker.feet.y, walker.feet.z]);
      if (boarded) {
        parachute.stop();
        navigation = 'walk';
        viewer.renderer.setCameraClip(0.05, 500_000);
        document.body.dataset.navigation = 'walk';
        vehicles.view = 'cockpit';
        vehicles.lookYaw = 0;
        vehicles.lookPitch = 0;
        input.map.reset();
        help.textContent =
          boarded === 'driver' ? TRAIN_HELP : (explorerTrains.boarded() ?? TRAIN_RIDE_HELP);
      } else if (explorerTrains.searching) help.textContent = explorerTrains.message;
    }
    if (frameInput.actuators) vehicles.toggleActuators(frameInput.actuators);
    if ((frameInput.recover ?? 0) > 0) vehicles.recover();
    if ((frameInput.uncouple ?? 0) > 0) explorerTrains.uncouple();
    // G steps a car through sport, assisted and direct handling; the status line names it.
    vehicles.switchHandling(frameInput.handling ?? 0);
    // The driven car or the flown aircraft casts from a sun map of its own where there is one
    // (WebGL). Without it, from the seat it leaves a map too coarse for its cabin: last frame's.
    const ownShadow = viewer.renderer.setShadowSubject(
      flight.shadowSubject ?? vehicles.shadowSubject,
    );
    // The same subject reflects its own surroundings on its metal, glass and gloss, as does an
    // aircraft the walker stands beside.
    const drivingSubject = vehicles.shadowSubject;
    const companion =
      surroundingReflections && !lowMemory && drivingSubject
        ? flight.subjectNear(camera.pos, 18)
        : undefined;
    viewer.renderer.setReflectionSubject(
      !surroundingReflections
        ? undefined
        : (flight.shadowSubject ??
            (drivingSubject && companion ? { ...drivingSubject, companion } : drivingSubject) ??
            (navigation === 'walk' && walker.ready
              ? flight.subjectNear(
                  [walker.feet.x, walker.feet.y + WALK_EYE_HEIGHT, walker.feet.z],
                  30,
                )
              : undefined)),
    );
    const shadowTexel = ownShadow ? undefined : viewer.renderer.shadowTexelSize;
    vehicles.shadowTexel = shadowTexel;
    // A mapped brake pedal brakes as hard as it is pressed; the brake key brakes fully.
    const brakePedal = frameInput.brakePedal ?? 0;
    const fullBrake = frameInput.jump || document.hidden || !document.hasFocus();
    vehicles.update(
      dt,
      {
        throttle: frameInput.move.forward,
        steering: frameInput.move.right,
        brake: fullBrake || brakePedal > 0.02,
        ...(!fullBrake && brakePedal > 0.02 ? { brakePedal } : {}),
        handbrake: frameInput.sprint,
        // On skis or a snowboard: C digs in, Z skids (Q/E, the lean, swing round a pole).
        ...(frameInput.dig ? { dig: true } : {}),
        ...(frameInput.skid !== undefined ? { skid: frameInput.skid } : {}),
      },
      frameInput.lean,
    );
    // A figure designed or drawn anew during the descent takes over the pilot too.
    if (parachute.active) parachute.setFigure(figure.seatedBody);
    const landing = parachute.update(dt, {
      forward: frameInput.move.forward,
      right: frameInput.move.right,
      flare: frameInput.jump,
    });
    if (landing) standAt(landing);
    // Parked and distant aircraft draw without their cockpits, and a cockpit's parts too small to
    // see from the camera leave the frame (AircraftVisual.updateView). Flying, that needs this
    // frame's camera: last frame's trailed the aircraft by the ticks run since (2 m each at
    // 120 m/s), so single dial numerals and screws flashed as frames ran 0, 1 or 2 ticks. Without
    // a sun map of its own, the flown aircraft leaves last frame's map if it is too coarse for it.
    const flightCamera = flight.cameraPose(
      flyby ? 'flyby' : vehicles.view,
      vehicles.lookYaw,
      vehicles.lookPitch,
    );
    flight.render(flightCamera?.position ?? camera.pos, shadowTexel, zoom, flightCamera?.rotation);
    cockpitPointer.update();
    // On a touch console the dials are the console's.
    flightInstruments.update(
      flight.instrumentSource(),
      (flyby || vehicles.view === 'chase') && touchConsole === undefined,
      now,
    );
    pilotVision.update(flight.state);
    surfaceRenderer.updateSignals(
      params.has('freeze') ? 0 : vehicles.world.tick / vehicles.world.tickRate,
      ambient?.surfaceSignalColor,
    );
    surfaceRenderer.updateDetail(viewer.renderer.camera.position);
    if (ambient !== undefined) {
      const ambientStarted = performance.now();
      ambient.render(camera.pos, dt);
      graphics.record('ambient-render', performance.now() - ambientStarted);
    }
    wildlife?.update(params.has('freeze') ? 0 : dt, camera.pos);
    // Boats under way heave to for the walker in the water, who can then board them.
    harbors?.update(
      params.has('freeze') ? 0 : dt,
      camera.pos,
      navigation === 'walk' && walker.ready && walker.swimming && !vehicles.mountedId
        ? [{ x: walker.feet.x, z: walker.feet.z }]
        : [],
    );
    bindPortals();
    if (startStop !== undefined && navigation === 'walk' && worldgen !== undefined) {
      const [placement, portal, stop] = startStop;
      startStop = undefined;
      if (placement && portal && stop)
        portals.travel(`${placement}/${portal}`, stop, { instant: true, timeout: 180 });
    }
    // A portal trip holds the walker until the destination's floor is there (portals.ts).
    let portalHold: [number, number, number] | undefined;
    if (navigation === 'walk' && !vehicles.mountedId && !parachute.active) {
      const trip = portals.update(dt, walker);
      if (trip?.kind === 'hold') portalHold = trip.eye;
      else if (trip?.kind === 'arrived') {
        if (trip.yaw !== undefined) camera.yaw = trip.yaw;
        camera.pitch = 0;
        walkCollision.invalidate();
      }
    }
    const vehicleCamera =
      flightCamera ??
      (flyby && vehicles.mountedId && !flight.mountedKind
        ? groundFlyby.vehicle(vehicles.mountedId, vehicles.speed)
        : undefined) ??
      vehicles.cameraPose() ??
      parachute.cameraPose(vehicles.view, vehicles.lookYaw, vehicles.lookPitch);
    if (vehicleCamera) {
      camera.pos = vehicleCamera.position;
      camera.yaw = vehicleCamera.yaw;
      camera.pitch = vehicleCamera.pitch;
      const direction = new THREE.Vector3()
        .fromArray(vehicleCamera.lookAt)
        .sub(new THREE.Vector3().fromArray(camera.pos))
        .normalize();
      viewDirection = direction.toArray();
    } else if (navigation === 'walk' && portalHold !== undefined) {
      // On the way through a portal: the walker waits where they are, the eyes where the trip says.
      camera.pos = [...portalHold];
    } else if (navigation === 'walk') {
      walkCollision.update(stream.object, camera.pos[0], camera.pos[2]);
      if (!walker.ready) {
        const ground = sampleHeight(camera.pos[0], camera.pos[2]);
        if (ground !== undefined) camera.pos[1] = ground + WALK_EYE_HEIGHT;
        // Land once ground-level detail around the landing spot is on screen, buildings included,
        // not the whole view: that took minutes on slow devices. Rescan collision then, not in
        // every frame of the wait.
        if (stream.isAreaReady(walker.feet.x, walker.feet.z, WALK_PLACEMENT_RADIUS)) {
          walkCollision.invalidate();
          walkCollision.update(stream.object, camera.pos[0], camera.pos[2]);
          if (walker.place(walkCollision, sampleHeight) && suggestHeading) {
            camera.yaw = walker.openHeading(walkCollision, camera.yaw);
            suggestHeading = false;
          }
        }
      }
      if (ride && worldgen?.requestStorey(ride.identity, ride.level)) {
        walker.feet.y = (ride.floors[ride.level] as number) + 0.02;
        walker.velocity.set(0, 0, 0);
        walkCollision.invalidate();
        ride = undefined;
      }
      // The water list changes as tiles stream: read the water afresh each frame.
      walkerWater = { x: Number.NaN, z: Number.NaN, value: undefined };
      walker.update(
        dt,
        {
          forward: frameInput.move.forward,
          right: frameInput.move.right,
          yaw: camera.yaw,
          sprint,
          jump: frameInput.jump,
        },
        walkCollision,
        sampleHeight,
      );
      if (walker.ready) {
        camera.pos[0] = walker.feet.x;
        camera.pos[1] = walker.feet.y + WALK_EYE_HEIGHT;
        camera.pos[2] = walker.feet.z;
      }
      const onFootHelp = walker.swimming ? swimHelp : walkHelp;
      if (help.textContent !== onFootHelp) help.textContent = onFootHelp;
    } else {
      move(forward, speed * frameInput.move.forward);
      move(right, speed * frameInput.move.right);
      move([0, 1, 0], speed * frameInput.move.up);
      // Probe at the previous height so raising the camera cannot jump through a bore's roof.
      const tunnel = sampleTerrainTunnel(
        stream.object,
        camera.pos[0],
        tunnelBefore ? Math.min(camera.pos[1], tunnelBefore.ceiling - 0.1) : camera.pos[1],
        camera.pos[2],
      );
      if (tunnel)
        camera.pos[1] = Math.max(
          tunnel.floor + Math.min(2, (tunnel.ceiling - tunnel.floor) / 2),
          Math.min(tunnel.ceiling - 0.3, camera.pos[1]),
        );
      else {
        const ground = sampleHeight(camera.pos[0], camera.pos[2]);
        if (tunnelBefore && ground !== undefined && camera.pos[1] < ground) {
          camera.pos = previousFlyPosition;
        } else if (ground !== undefined && camera.pos[1] < ground + 2) camera.pos[1] = ground + 2;
      }
    }
    if (autopilot !== undefined && navigation === 'fly') {
      autopilotClock ??= now;
      const pose = autopilotPose(
        autopilot,
        autopilotOrigin,
        autopilotYaw,
        (now - autopilotClock) / 1000,
      );
      camera.pos = pose.position;
      camera.yaw = pose.yaw;
      camera.pitch = pose.pitch;
      viewDirection = cameraForward(camera.yaw, camera.pitch);
    }
    // `camera.pos` stays the walker's eye, which prompts, doors, streaming budgets and readouts work
    // from; in the third-person view the camera itself stands behind it.
    const onFoot = navigation === 'walk' && !vehicleCamera && walker.ready;
    // The flyby view watches the walker from beside the way ahead; the mouse still turns them.
    const watching =
      onFoot && flyby
        ? groundFlyby.walker(
            [walker.feet.x, walker.feet.y, walker.feet.z],
            [walker.velocity.x, 0, walker.velocity.z],
            cameraForward(camera.yaw, 0),
          )
        : undefined;
    if (watching) {
      const [x, y, z] = watching.position;
      const [tx, ty, tz] = watching.lookAt;
      const length = Math.hypot(tx - x, ty - y, tz - z) || 1;
      viewDirection = [(tx - x) / length, (ty - y) / length, (tz - z) / length];
    }
    const behind =
      onFoot && walkView === 'third' && !watching
        ? walkCamera.update(
            dt,
            camera.pos,
            viewDirection,
            walkObstruction,
            // In water, keep the camera above it too (nothing is drawn under the surface).
            walker.waterSurface !== undefined ? walker.waterSurface + 0.3 : undefined,
          )
        : undefined;
    const viewPosition = watching?.position ?? behind?.position ?? camera.pos;
    figure.update(
      dt,
      {
        seated: vehicles.mountedId !== undefined,
        visible: onFoot
          ? watching !== undefined || (behind?.distance ?? 0) > 0
          : vehicles.mountedId !== undefined && (flyby || vehicles.view === 'chase'),
        ...(onFoot
          ? {
              feet: [walker.feet.x, walker.feet.y, walker.feet.z] as const,
              velocity: [walker.velocity.x, walker.velocity.z] as const,
              heading: camera.yaw + Math.PI / 2,
              // In water: a swimmer is drawn swimming at the surface, a wader by its feet.
              ...(walker.waterSurface !== undefined
                ? {
                    water: {
                      surface: walker.waterSurface,
                      swimming: walker.swimming,
                      depth: walker.immersion,
                    },
                  }
                : {}),
            }
          : {}),
      },
      viewPosition,
    );
    // Keep the inexpensive 10 Hz cadence while the view barely changes, but refresh before this
    // frame renders if a drag or movement could outrun the selector's view guard band. Otherwise
    // the camera can briefly face resident-but-hidden terrain and expose a horizon-sized hole.
    worldgen?.updateStructures({
      position: viewPosition,
      direction: viewDirection,
      verticalFov: lensFov,
      viewportHeight: canvas.height,
      maxPixelError: lodPolicy.maxPixelError,
    });
    const terrainViewChanged =
      adaptive &&
      viewNeedsImmediateUpdate(
        streamedPosition,
        streamedDirection,
        viewPosition,
        viewDirection,
        immediateStreamMove,
        immediateStreamTurn,
      );
    if (now - streamTime >= 100 || terrainViewChanged) {
      streamTime = now;
      if (fixedEarth !== undefined) fixedEarth.stream.update(viewPosition);
      else {
        const streamView: TerrainPyramidView = {
          position: viewPosition,
          verticalFov: THREE.MathUtils.degToRad(lensFov),
          viewportHeight: canvas.height,
          direction: viewDirection,
          aspect: window.innerWidth / window.innerHeight,
        };
        pyramidEarth?.stream.update(
          streamView,
          tilePreloader.views(now, streamView, portals.transit === undefined),
        );
      }
      streamedPosition = [...viewPosition];
      streamedDirection = [...viewDirection];
    }

    if (
      water !== undefined &&
      Math.hypot(camera.pos[0] - water.position.x, camera.pos[2] - water.position.z) >
        finestTileSize * 4
    ) {
      water.position.x = camera.pos[0];
      water.position.z = camera.pos[2];
    }
    if (aerialOrtho > 0)
      viewer.renderer.setTopDownOrtho({
        center: [camera.pos[0], camera.pos[2]],
        viewHeight: aerialOrtho,
        cameraHeight: camera.pos[1],
      });
    else {
      viewer.setCamera({
        position: viewPosition,
        ...(flightCamera
          ? { rotation: flightCamera.rotation }
          : {
              lookAt: [
                viewPosition[0] + viewDirection[0],
                viewPosition[1] + viewDirection[1],
                viewPosition[2] + viewDirection[2],
              ],
            }),
      });
      const lens = viewer.renderer.camera;
      if (lens instanceof THREE.PerspectiveCamera && lens.fov !== lensFov)
        viewer.renderer.setFov(lensFov);
    }
    const waterOrigin = viewer.renderer.getWorldOrigin();
    if (airportPopulation) {
      const [longitude, latitude] = webMercatorToWgs84(
        camera.pos[0] / metersPerUnit,
        camera.pos[2] / metersPerUnit,
      );
      airportPopulation.update(now, { longitude, latitude });
    }
    dioramas.update({
      root: stream.object,
      camera: viewer.renderer.camera,
      position: camera.pos,
      dt: params.has('freeze') ? 0 : dt,
      timeMs: Date.now(),
      toWorld: (latitude, longitude) => {
        const [x, z] = wgs84ToWebMercator(longitude, latitude);
        return [x * metersPerUnit, z * metersPerUnit];
      },
      groundHeight: (x, z) => stream.sampleHeight(x, z),
    });
    const activePlaces = DIORAMA_SITES.filter((place) => dioramas.status(place.id) === 'playing');
    const statusPlace =
      requestedDiorama ??
      activePlaces[0] ??
      DIORAMA_SITES.find((place) => dioramas.status(place.id) === 'loading');
    const dioramaState = statusPlace
      ? dioramas.status(statusPlace.id)
      : dioramaToggle.checked
        ? 'idle'
        : 'off';
    dioramaStatus.dataset.state = dioramaState ?? 'off';
    dioramaStatus.dataset.active = activePlaces.map((place) => place.scene).join(',');
    const dioramaText =
      dioramaState === 'playing'
        ? `${statusPlace?.title} · ${statusPlace?.description}`
        : dioramaState === 'loading'
          ? `Loading ${statusPlace?.title}…`
          : dioramaState === 'failed'
            ? `${statusPlace?.title} unavailable · toggle living places to retry`
            : dioramaState === 'idle'
              ? 'Living places appear as you approach.'
              : 'Living places off';
    if (dioramaStatus.textContent !== dioramaText) dioramaStatus.textContent = dioramaText;
    // Fit the visit once local terrain has arrived. Explicit camera parameters and navigation win.
    if (fitDioramaCamera && requestedDiorama) {
      if (
        input.map.activeActions().size > 0 ||
        camera.pos[0] !== startX ||
        camera.pos[2] !== startZ
      )
        fitDioramaCamera = false;
      else if (dioramaState === 'playing') {
        const [mx, mz] = wgs84ToWebMercator(requestedDiorama.longitude, requestedDiorama.latitude);
        const x = mx * metersPerUnit,
          z = mz * metersPerUnit;
        const heights: number[] = [];
        for (const dx of [-1, 0, 1])
          for (const dz of [-1, 0, 1]) {
            const px = dx * requestedDiorama.groundFootprint[0];
            const pz = dz * requestedDiorama.groundFootprint[1];
            const yaw = requestedDiorama.yaw;
            const height = stream.sampleHeight(
              x + px * Math.cos(yaw) + pz * Math.sin(yaw),
              z - px * Math.sin(yaw) + pz * Math.cos(yaw),
            );
            if (height !== undefined) heights.push(height);
          }
        if (heights.length === 9) {
          camera.pos[1] =
            Math.max(...heights) +
            requestedDiorama.lookHeight +
            Math.hypot(camera.pos[0] - x, camera.pos[2] - z) * Math.tan(-camera.pitch);
          fitDioramaCamera = false;
        }
      }
    }
    waterTint?.update(worldgen?.environment, camera.pos[0], camera.pos[2], dt);
    const rain = weatherControls.weather().precipitation;
    const rainIntensity = rain?.kind === 'rain' ? (rain.intensity ?? 0) : 0;
    const waterTime = params.has('freeze') ? 0 : vehicles.world.tick * vehicles.world.dt;
    if (onFoot && walker.water !== 'dry')
      effects.disturbSwimmer(
        walker.feet.x,
        walker.feet.z,
        Math.hypot(walker.velocity.x, walker.velocity.z),
      );
    effects.updateWater(waterTime, camera.pos, waterOrigin, vehicles);
    effects.updateScreen();
    setTerrainWaterTime(waterMaterial, waterTime, [waterOrigin[0], waterOrigin[2]], rainIntensity);
    // The pattern stays fixed to the ground across rebases, and the weather's lying snow (the
    // Snow level control) whitens it above the snow line, drawn in rendered height.
    const snowCover = weatherControls.snowCover();
    if (pavementMaterial) {
      setTerrainPavementRain(
        pavementMaterial,
        rainIntensity,
        vehicles.world.tick * vehicles.world.dt,
      );
    }
    for (const material of [groundMaterial, fieldMaterial, farGroundMaterial, pavementMaterial]) {
      if (!material) continue;
      setTerrainGroundOrigin(material, [waterOrigin[0], waterOrigin[2]]);
      setTerrainGroundSnow(material, snowCover, waterOrigin[1]);
    }
    const skyLocation = webMercatorToWgs84(
      camera.pos[0] / metersPerUnit,
      camera.pos[2] / metersPerUnit,
    );
    skyControls.update({
      latitude: skyLocation[1],
      longitude: skyLocation[0],
      elevation: camera.pos[1],
    });
    const sunY = viewer.renderer.sky?.frame.sunDirection[1];
    const night =
      sunY === undefined
        ? 0
        : earthNightFactor((Math.asin(Math.max(-1, Math.min(1, sunY))) * 180) / Math.PI);
    // Screens change slides on the world's clock; frozen captures hold them still.
    viewer.renderer.setNight({
      factor: night,
      seconds: params.has('freeze') ? 0 : vehicles.world.tick * vehicles.world.dt,
    });
    worldgen?.setNightFactor(night);
    if (pyramidEarth) effects.updateTunnels(pyramidEarth.stream, camera.pos, vehicles.speed);
    if (lodPolicy.buildings && worldgen && pyramidEarth)
      updateEarthDetail(
        lodPolicy.buildings,
        pyramidEarth.stream,
        viewer.renderer.admission,
        night,
        now,
        memoryBudget,
        detailCamera.setFromMatrixPosition(viewer.renderer.camera.matrixWorld),
      );
    surfaceRenderer.setNightFactor(night);
    // Read by the next frame's aircraft and traffic, posed before this point.
    flight.setNightFactor(night);
    ambient?.setNightFactor(night);
    nightLighting.update({
      camera: camera.pos,
      direction: viewDirection,
      factor: night,
      drivenVehicleId: vehicles.mountedId,
      hour: viewer.renderer.night.molenNight.value.y,
    });
    // A lit city's glow on its own horizon, haze and cloud bases.
    viewer.renderer.sky?.setSkyGlow(nightLighting.cityGlow);
    airportLights?.update(camera.pos, night);
    if (appliedShadowQuality !== shadowQuality) {
      viewer.renderer.setShadowQuality(shadowQuality);
      appliedShadowQuality = shadowQuality;
    }
    // Aircraft also occupy Mounted.vehicle. Resolve them before the shared vehicle field
    // so a close aircraft view doesn't stretch its shadow map over the driving radius.
    const shadowMode = flight.mountedKind ? 'fly' : vehicles.mountedId ? 'drive' : navigation;
    if (shadowQuality !== 'off' && aerialOrtho > 0) {
      // The orthophoto frame is centered under the camera; cover exactly it.
      viewer.renderer.setShadowFocus({
        center: [camera.pos[0], sampleHeight(camera.pos[0], camera.pos[2]) ?? 0, camera.pos[2]],
        radius: (aerialOrtho / 2) * Math.max(1, window.innerWidth / window.innerHeight) * 1.05,
      });
    } else if (shadowQuality !== 'off') {
      viewer.renderer.setShadowFocus(
        earthShadowFocus(
          shadowMode,
          camera.pos,
          viewDirection,
          // High on a tower's deck, the walker's shadows are round the deck, not the street below.
          navigation === 'walk' &&
            walker.ready &&
            walker.feet.y - (sampleHeight(camera.pos[0], camera.pos[2]) ?? walker.feet.y) > 20
            ? walker.feet.y
            : (sampleHeight(camera.pos[0], camera.pos[2]) ?? 0),
          flightCamera
            ? Math.hypot(
                flightCamera.lookAt[0] - camera.pos[0],
                flightCamera.lookAt[1] - camera.pos[1],
                flightCamera.lookAt[2] - camera.pos[2],
              )
            : 0,
          nearShadows,
        ),
      );
    }
    const above = camera.pos[1] - (sampleHeight(camera.pos[0], camera.pos[2]) ?? 0);
    // From high up a two-pixel error budget buys detail nobody can see, paid for on the GPU. Above
    // 100 m over the ground the budget grows with height (up to four times), so the trees and
    // buildings below hand over to their coarser levels sooner; street and rooftop views keep it.
    // The handover to a conifer's horizon cone keeps the tier's own budget (horizonPixelError):
    // both levels are opaque and cheap, and at four times the budget every fir under an aircraft
    // was that cone.
    lodPolicy.maxPixelError = objectPixelError * Math.min(4, Math.max(1, above / 100));
    // Ambient occlusion darkens creases a meter or two across, under shrubs and along wall bases:
    // it grounds what a walker or driver sees up close. From rooftop height up the same creases
    // are small, while the passes cost a full-screen share of the frame (about 3 ms of 44 on an
    // Apple M2 at High, which put a rooftop view behind the explorer's frame rate before this
    // detail). Suspended above 24 m over the ground, back on below 18 m. Suspending keeps drawing
    // into the occlusion target: switching it off and on changed the target every object's shaders
    // were built for, and a takeoff or landing rebuilt everything in view mid-frame.
    if (occlusionWanted) {
      const on = occlusionOn ? above < 24 : above < 18;
      if (on !== occlusionOn) {
        viewer.renderer.suspendAmbientOcclusion(!on);
        occlusionOn = on;
      }
    }
    if (firstFrame) startupStage('sky');
    const fog = viewer.renderer.scene.fog;
    if (fog instanceof THREE.Fog)
      updateEarthFog(
        fog,
        fogViewDistance,
        camera.pos[1],
        hazed,
        weatherControls.weather().atmosphere?.relativeHumidity,
      );
    // Follow the haze as the camera climbs or the window changes shape: reach farther at once,
    // and give ground up only once the reach has shrunk by two steps, so a camera bobbing across
    // a step does not replan each time.
    if (adaptive) {
      const reach = hazedReach(fogViewDistance);
      if (reach > streamReach || reach <= streamReach - 4_000) {
        streamReach = reach;
        pyramidEarth?.stream.setBudget({
          viewDistance: reach,
          maxSelectedTiles: hazedTiles(tierSelectedTiles, fogViewDistance, reach),
        });
      }
    }
    const audioGround = audio ? sampleHeight(camera.pos[0], camera.pos[2]) : undefined;
    const audioSky = viewer.renderer.sky?.frame.earth;
    if (audio && now - audioTerrainAt >= 250) {
      audioTerrainSample = audioTerrain.sample(camera.pos[0], camera.pos[2]);
      audioInTunnel =
        sampleTerrainTunnel(stream.object, camera.pos[0], camera.pos[1], camera.pos[2]) !==
        undefined;
      audioTerrainAt = now;
    }
    // The entity the listener rides: its sound profile's cabin and interior layers apply.
    const audioVehicle = flight.mountedKind ? `aircraft-${flight.mountedKind}` : vehicles.mountedId;
    audio?.update({
      location: {
        latitude: skyLocation[1],
        longitude: skyLocation[0],
        ...(space.kind === 'geospatial' && audioSky
          ? {
              utcMs: audioSky.utcMs,
              sunAltitudeDeg: audioSky.sun.altitudeDeg,
            }
          : {}),
      },
      ...(wildlife !== undefined ? { regionalAmbience: wildlife.ambience(camera.pos) } : {}),
      nowMs: now,
      ...(audioTerrainSample ? { terrain: audioTerrainSample } : {}),
      surfaceAt: (x, z) => audioTerrain.sample(x, z).surface,
      ...(viewer.renderer.sky?.frame?.earth
        ? {
            solarHour:
              (((viewer.renderer.sky.frame.earth.utcMs / 3600000 + skyLocation[0] / 15) % 24) +
                24) %
              24,
          }
        : {}),
      ...(audioGround !== undefined ? { heightAboveGround: camera.pos[1] - audioGround } : {}),
      position: [camera.pos[0], camera.pos[1], camera.pos[2]],
      forward: [viewDirection[0], viewDirection[1], viewDirection[2]],
      // Under a canopy: the rushing air of flight, not footsteps.
      mode: parachute.active ? 'fly' : inputProfile(),
      inVehicle:
        vehicles.view === 'cockpit' &&
        !flyby &&
        (!!flight.mountedKind || (!!vehicles.mountedId && !vehicles.isBoat(vehicles.mountedId))),
      ...(audioVehicle !== undefined ? { vehicle: audioVehicle } : {}),
      // The flyby camera waits by the path: hear the vehicle come and go, not held at the ear.
      ...(flyby ? { detached: true } : {}),
      ...(frameInput.horn ? { horn: true } : {}),
      ...(audioInTunnel ? { reverb: 'tunnel' as const } : {}),
      ...(navigation === 'walk' && !vehicleCamera ? { grounded: walker.grounded } : {}),
      ...(viewer.renderer.weather ? { weather: viewer.renderer.weather.data } : {}),
    });
    gpuTimer?.begin();
    // Simulation time, the clock the flight model's air is sampled at: the lift a pilot feels is
    // under the cloud drawn above them.
    weatherControls.update(vehicles.world.tick * vehicles.world.dt);
    if (requestedRide !== undefined && navigation === 'walk' && walker.ready) {
      const kind = requestedRide;
      requestedRide = undefined;
      takePersonalRide(kind);
    }
    if (recorder !== undefined && aerialOrtho <= 0) {
      const rig = `${navigation}|${parachute.active}|${walkView}|${vehicles.mountedId ?? ''}|${flight.mountedKind ?? ''}|${vehicles.view}|${flyby}`;
      const utcMs = viewer.renderer.sky?.frame.earth?.utcMs;
      const position: [number, number, number] = [
        viewPosition[0],
        viewPosition[1],
        viewPosition[2],
      ];
      recorder.frame({
        dt,
        camera: flightCamera
          ? {
              position,
              rotation: [
                flightCamera.rotation[0],
                flightCamera.rotation[1],
                flightCamera.rotation[2],
                flightCamera.rotation[3],
              ],
            }
          : {
              position,
              lookAt: [
                position[0] + viewDirection[0],
                position[1] + viewDirection[1],
                position[2] + viewDirection[2],
              ],
            },
        cut: rig !== recordedRig,
        figures: figure.drawn(),
        ...(wildlife !== undefined ? { wildlife: wildlife.drawn() } : {}),
        environment: {
          ...(utcMs !== undefined ? { sky: utcMs / 1000 } : {}),
          weather: weatherControls.seconds(),
        },
      });
      recordedRig = rig;
    }
    viewer.renderFrame();
    const shownConsole = touchConsole ?? keysConsole;
    if (shownConsole) {
      // After the frame: the console's dials copy the cockpit's world matrices. Dials show in an
      // outside view (chase or flyby): an aircraft's airspeed and altitude, a driven vehicle's
      // (car, cycle, boat, train) speedometer.
      const outside = flyby || vehicles.view === 'chase';
      const subject: ConsoleSubject | undefined = flight.mountedKind
        ? flight.consoleSubject(outside)
        : vehicles.mountedId
          ? vehicles.consoleSubject({ gauges: outside })
          : parachute.active
            ? undefined
            : { kind: navigation === 'walk' ? 'walk' : 'free' };
      shownConsole.setSubject(subject);
      shownConsole.showKeys(frameInput.progressive);
      shownConsole.update(now);
    }
    if (firstFrame) {
      startupStage('first-frame');
      // Let the first frame paint before starting CPU-heavy fallback bakes (?materialWorker=0).
      setTimeout(() => {
        void worldgen
          ?.prepareMaterials()
          .catch((error: unknown) => console.warn('Building materials unavailable:', error));
      }, 0);
    }
    gpuTimer?.end();

    // Match the rendered camera every frame, including movement and floating-origin resets.
    // This readout stays visible in Walk mode and when the diagnostic HUD is hidden.
    const locationText = formatCameraLocation(camera, {
      label: loaded.synthetic ? `Synthetic · ${loaded.descriptor.name}` : loaded.descriptor.name,
      metersPerUnit,
      geospatial: space.kind === 'geospatial',
    });
    if (locationLabel.textContent !== locationText) locationLabel.textContent = locationText;

    if (now - statusTime > 250) {
      statusTime = now;
      liveryPicker?.refresh();
      // The tracked byte estimate: the measured totals walk every resident tile's objects, a
      // stall four times a second over a warm cache.
      const stats: TerrainStreamStats | TerrainPyramidStreamStats =
        pyramidEarth?.stream.stats({ geometry: 'tracked' }) ?? stream.stats();
      status.dataset.preloading = String(isPyramidStats(stats) ? stats.preloading : 0);
      status.dataset.preloaded = String(isPyramidStats(stats) ? stats.preloaded : 0);
      const rendered = viewer.renderer.stats();
      const surfaceStats = surfaceRenderer.stats();
      streamingBusy =
        stats.loading > 0 ||
        stats.loadingLayers > 0 ||
        (isPyramidStats(stats) && stats.retryingLayers > 0) ||
        surfaceStats.loading > 0;
      // How the ground within 2 km stands, for the panel.
      if (isPyramidStats(stats)) nearGround = pyramidEarth?.stream.viewCoverage([2_000])[0];
      // Surface detail changes in place on tiles in view; the rest of the cache is counted. The
      // recount walks every displayed mesh (4-6 ms in a city), so a pan's constant surface changes
      // recount every two seconds rather than at every status update.
      if (
        surfaceStats.loading === 0 &&
        surfaceStats.geometryRevision !== surfaceGeometryRevision &&
        now - memoryRefreshTime >= 2000
      ) {
        pyramidEarth?.stream.refreshMemoryUsage('displayed');
        surfaceGeometryRevision = surfaceStats.geometryRevision;
        memoryRefreshTime = now;
      }
      const nearVehicle =
        navigation === 'walk' && walker.ready ? vehicles.nearest(camera.pos) : undefined;
      const nearAircraft =
        navigation === 'walk' && walker.ready ? flight.nearest(camera.pos) : undefined;
      const nearDoor = nearAircraft ? undefined : doorAhead();
      const transit = navigation === 'walk' ? portals.transit : undefined;
      const nearPortal =
        navigation === 'walk' && walker.ready && !vehicles.mountedId && !nearAircraft
          ? portals.reach(walker.feet)
          : undefined;
      if (portalMessage !== undefined && now > portalMessage.until) portalMessage = undefined;
      const portalText = transit
        ? transit.phase === 'in'
          ? transit.to.title
          : `${transit.title} to ${transit.to.title}…`
        : (portalMessage?.text ??
          (nearPortal !== undefined ? `R · ${portalPrompt(nearPortal)}` : undefined));
      // The building a walker faces, read from the map only when the walker moved.
      const replacePrompt = explorerOverrides.tick();
      const navigationText = flight.mountedKind
        ? flight.status()
        : parachute.status() ||
          portalText ||
          (nearAircraft
            ? `R · Board ${flight.label(nearAircraft)} · I starts the engine`
            : flight.message ||
              (vehicles.mountedId
                ? ((vehicles.waiting ? undefined : explorerTrains.status()) ??
                  `${vehicles.label(vehicles.mountedId)} · ${Math.abs(vehicles.speed * 3.6).toFixed(0)} km/h · ${drivelineStatus(vehicles)}${vehicles.carHandling === undefined ? '' : ` · ${vehicles.carHandling}`} · ${flyby ? 'flyby' : vehicles.view} · ${vehicles.waiting ? 'Waiting for terrain…' : vehicles.message || 'R exit · V view'}`)
                : vehicles.message ||
                  (nearDoor
                    ? doorPrompt(nearDoor)
                    : nearVehicle
                      ? (explorerTrains.boardPrompt(nearVehicle) ??
                        (vehicles.closedDoor(nearVehicle, camera.pos)
                          ? `R · Open the ${vehicles.label(nearVehicle)} door`
                          : vehicles.isBoat(nearVehicle)
                            ? `R · Board ${vehicles.label(nearVehicle)}`
                            : `R · Enter ${vehicles.label(nearVehicle)}`))
                      : navigation === 'walk'
                        ? !walker.ready
                          ? 'Finding open ground nearby… Switch to Fly to choose another spot.'
                          : walker.waitingForTerrain
                            ? 'Waiting for terrain…'
                            : walker.swimming
                              ? 'Swimming · Return to shore to walk'
                              : walker.water === 'wading'
                                ? `Wading · ${walker.immersion.toFixed(1)}m deep`
                                : (liftStatus(walker.feet) ??
                                  `Walk mode · ${WALK_EYE_HEIGHT.toFixed(1)}m eye height · ${walker.grounded ? 'On ground' : 'In air'}${replacePrompt !== undefined ? ` · ${replacePrompt}` : ''}`)
                        : 'Fly mode · Explore from above')));
      if (navigationStatus.textContent !== navigationText)
        navigationStatus.textContent = navigationText;
      navigationStatus.dataset.vehicle = vehicles.mountedId ?? '';
      navigationStatus.dataset.train = explorerTrains.current() ?? '';
      navigationStatus.dataset.parachute = parachute.phase ?? '';
      navigationStatus.dataset.portal = nearPortal?.id ?? '';
      navigationStatus.dataset.transit = transit?.phase ?? '';
      navigationStatus.dataset.standingOn = portals.standingOn ?? '';
      navigationStatus.dataset.feetY = walker.ready ? walker.feet.y.toFixed(2) : '';
      // On foot: dry, wading or swimming, and how deep the feet are under the water.
      navigationStatus.dataset.water = navigation === 'walk' && walker.ready ? walker.water : '';
      navigationStatus.dataset.immersion =
        navigation === 'walk' && walker.ready ? walker.immersion.toFixed(2) : '';
      const waterHere = vehicles.boatEnvironment.waterAt(camera.pos[0], camera.pos[2]);
      navigationStatus.dataset.waterHeight = waterHere ? String(waterHere.height) : '';
      navigationStatus.dataset.boat = String(
        Boolean(vehicles.mountedId && vehicles.isBoat(vehicles.mountedId)),
      );
      navigationStatus.dataset.anchored = String(
        vehicles.mountedId ? (vehicles.boatStatus(vehicles.mountedId)?.anchored ?? false) : false,
      );
      navigationStatus.dataset.speed = (flight.state?.airspeed ?? vehicles.speed).toFixed(3);
      navigationStatus.dataset.aircraft = flight.mountedKind ?? '';
      // Report the applied sun projection for browser regressions, not just the UI quality label.
      const sunShadow = viewer.renderer.sky?.sunLight.shadow;
      navigationStatus.dataset.shadowMode = shadowMode;
      navigationStatus.dataset.shadowSpan = sunShadow
        ? (sunShadow.camera.right - sunShadow.camera.left).toFixed(2)
        : '0';
      navigationStatus.dataset.shadowMap = String(sunShadow?.map?.width ?? 0);
      // The finer map nested in it near the ground, as last drawn: meters a texel, '' without one.
      navigationStatus.dataset.shadowNearTexel =
        viewer.renderer.nearShadowInfo?.texel.toFixed(4) ?? '';
      navigationStatus.dataset.apronAircraft = String(flight.apronCount);
      navigationStatus.dataset.apronLoading = String(flight.apronPending);
      navigationStatus.dataset.agl = (flight.state?.altitudeAGL ?? 0).toFixed(2);
      navigationStatus.dataset.crashed = String(flight.state?.crashed ?? false);
      navigationStatus.dataset.power = String(Math.round(flight.power * 100));
      navigationStatus.dataset.flightState = !flight.state
        ? ''
        : flight.state.crashed
          ? 'crashed'
          : !flight.state.grounded
            ? 'airborne'
            : flight.mountedKind !== 'oh6' &&
                !flight.guidedFlight &&
                flight.state.airspeed >= (flight.mountedKind === 'airliner' ? 65 : 42)
              ? 'rotation'
              : 'grounded';
      navigationStatus.dataset.view = flyby ? 'flyby' : vehicles.view;
      navigationStatus.dataset.walkView = flyby && flybyOf === 'walker' ? 'flyby' : walkView;
      navigationStatus.dataset.figure = String(figure.shown);
      navigationStatus.dataset.entities = String(vehicles.world.query({ name: 'vehicle' }).count());
      const ambientStats = ambient?.stats();
      navigationStatus.dataset.ambientCars = String(ambientStats?.cars ?? 0);
      navigationStatus.dataset.ambientPedestrians = String(ambientStats?.pedestrians ?? 0);
      navigationStatus.dataset.ambientDetailedCars = String(ambientStats?.detailedCars ?? 0);
      navigationStatus.dataset.ambientOccupants = String(ambientStats?.occupants ?? 0);
      navigationStatus.dataset.ambientTrains = String(ambientStats?.trains ?? 0);
      navigationStatus.dataset.ambientAircraft = String(ambientStats?.aircraft ?? 0);
      const wildlifeStats = wildlife?.stats();
      navigationStatus.dataset.wildlifeAnimals = String(wildlifeStats?.animals ?? 0);
      navigationStatus.dataset.wildlifeCandidates = String(wildlifeStats?.candidates ?? 0);
      navigationStatus.dataset.wildlifeTriangles = String(wildlifeStats?.triangles ?? 0);
      const harborStats = harbors?.stats();
      navigationStatus.dataset.harborMoorings = String(harborStats?.moorings ?? 0);
      navigationStatus.dataset.harborMoored = String(harborStats?.moored ?? 0);
      navigationStatus.dataset.harborModels = String(harborStats?.models ?? 0);
      navigationStatus.dataset.harborCruising = String(harborStats?.cruising ?? 0);
      navigationStatus.dataset.state = flight.mountedKind
        ? 'piloting'
        : vehicles.mountedId
          ? 'driving'
          : navigation === 'fly'
            ? 'fly'
            : !walker.ready
              ? 'placing'
              : walker.waitingForTerrain
                ? 'waiting'
                : walker.swimming
                  ? 'swimming'
                  : walker.grounded
                    ? 'grounded'
                    : 'airborne';
      navigationStatus.dataset.x = camera.pos[0].toFixed(3);
      navigationStatus.dataset.y = camera.pos[1].toFixed(3);
      navigationStatus.dataset.z = camera.pos[2].toFixed(3);
      const [longitude, latitude] = webMercatorToWgs84(
        camera.pos[0] / metersPerUnit,
        camera.pos[2] / metersPerUnit,
      );
      const origin = viewer.renderer.getWorldOrigin();
      const adaptiveStats = isPyramidStats(stats) ? stats : undefined;
      const levelSummary =
        adaptiveStats === undefined
          ? `level ${level} fixed · tile edge ${(finestTileSize / 1000).toFixed(1)}km`
          : `levels ${adaptiveStats.minDisplayedLevel ?? '–'}–${adaptiveStats.maxDisplayedLevel ?? '–'} adaptive · SSE ${adaptiveStats.effectiveScreenSpaceError.toFixed(1)}px`;
      const fallbackSummary =
        adaptiveStats === undefined
          ? `${parentFallbacks} parent fallbacks`
          : `${adaptiveStats.fallbackLeaves} selected leaves awaiting coverage · ${parentFallbacks} ancestor fallbacks`;
      const unavailableTiles = stats.failed - stats.missing;
      status.id = unavailableTiles > 0 ? 'error' : 'status';
      const worldgenStats = worldgen?.stats();
      const landmarkStats = worldgen?.structureStats();
      status.dataset.sharedTextureBytes = String(landmarkStats?.sharedTextureBytes ?? 0);
      const worldgenSummary =
        worldgenStats === undefined
          ? `worldgen off${styleUnavailableReason !== undefined ? ' (pack unavailable)' : ''}`
          : `worldgen ${worldgenStats.buildings} buildings · ${worldgenStats.boxes} boxes · ${worldgenStats.tiles} tiles · gen ${worldgenStats.generateMs.mean.toFixed(1)}ms avg / ${worldgenStats.generateMs.max.toFixed(0)}ms max · ${(worldgenStats.geometryBytes / 1_048_576).toFixed(1)}MiB`;
      status.textContent = [
        `lat ${latitude.toFixed(5)}  lon ${longitude.toFixed(5)}  altitude ${camera.pos[1].toFixed(0)}m`,
        `${levelSummary} · quality ${quality}`,
        `tiles ${stats.resident} resident · ${stats.loading} loading terrain · ${stats.loadingLayers} loading layers · ${stats.failed} failed`,
        ...(stats.missing + stats.retrying + unavailableTiles > 0
          ? [
              `tile state: ${stats.missing} missing · ${stats.retrying} retrying · ${unavailableTiles} gave up${
                lastTileError === undefined ? '' : ` · last error: ${lastTileError}`
              }`,
            ]
          : []),
        `${fallbackSummary} · ${stats.evictions} evicted · ${(stats.decodedSamples / 1_000_000).toFixed(2)}M samples`,
        ...(adaptiveStats === undefined
          ? []
          : [
              `ahead ${adaptiveStats.aheadReady}/${adaptiveStats.aheadTiles} tiles built · ${adaptiveStats.rebuiltTiles}/${adaptiveStats.builtTiles} rebuilt · ${adaptiveStats.cameraSpeed.toFixed(0)} m/s, finest level ${adaptiveStats.speedLevel}`,
            ]),
        `geometry ${(stats.geometryBytes / 1_048_576).toFixed(1)}MiB · ${(stats.triangles / 1_000).toFixed(0)}k triangles`,
        `${stats.drawCalls} draws · ${stats.instances} instances`,
        `layers ${stats.layerObjects} objects · ${adaptiveStats?.retryingLayers ?? 0} retrying · ${stats.failedLayers} failed · origin ${origin[0].toFixed(0)}, ${origin[2].toFixed(0)}m`,
        // Shown while layers retry too, as tile errors are: a layer that times out every attempt
        // spends minutes "retrying" before it counts as failed.
        ...(stats.failedLayers + (adaptiveStats?.retryingLayers ?? 0) > 0 &&
        lastLayerError !== undefined
          ? [`layer error: ${lastLayerError}`]
          : []),
        worldgenSummary,
        ...(wildlifeStats === undefined
          ? []
          : [
              `wildlife ${wildlifeStats.animals} visible · ${wildlifeStats.candidates} active · ${wildlifeStats.triangles} triangles`,
            ]),
        ...(harborStats === undefined
          ? []
          : [
              `boats ${harborStats.moored} moored (${harborStats.models} models) of ${harborStats.moorings} berths · ${harborStats.cruising} under way`,
            ]),
        ...(landmarkStats
          ? [
              `landmarks ${landmarkStats.assets} assets · ${landmarkStats.loading} loading · ${(landmarkStats.gpuBytes / 1_000_000).toFixed(1)} MB geometry · ${((landmarkStats.sharedTextureBytes ?? 0) / 1_000_000).toFixed(1)} MB shared textures`,
            ]
          : []),
        ...(worldgenStats?.interiors
          ? [
              `interiors ${worldgenStats.interiors.resident} resident / ${worldgenStats.interiors.sites} available · ${worldgenStats.interiors.pending} generating · ${(worldgenStats.interiors.bytes / 1_048_576).toFixed(1)}MiB · ${worldgenStats.interiors.failed} failed`,
            ]
          : []),
        (() => {
          const s = surfaceStats;
          return `surfaces ${s.style} · airport fragments: ${s.runways} runway / ${s.taxiways} taxiway / ${s.aprons} apron · ${s.parkingAreas} lots · ${s.parkingBays} bays · ${s.junctions} junctions · ${s.streetlights} lights · ${s.parkedCars} cars`;
        })(),
        ...(ambient === undefined
          ? []
          : [
              (() => {
                const a = ambient.stats();
                return ambient.isEnabled
                  ? `ambient ${a.cars} cars · ${a.pedestrians} people · ${a.trains} rail cars · ${a.aircraft} aircraft · ${a.detailedCars} detailed · ${a.tiles} road tiles (L hides)`
                  : 'ambient off (L shows)';
              })(),
            ]),
      ].join('\n');
      const control = qualityController.getStats();
      const pressure = pyramidEarth?.stream.pressure();
      // Frame rate: in the title bar (it shows with the panel folded, and in every mode), and
      // with the frame graph under Performance.
      const frameStats = frameMeter.stats();
      const fpsText = frameStats.frames === 0 ? '' : `${frameStats.fps.toFixed(0)} fps`;
      if (fpsBadge.textContent !== fpsText) fpsBadge.textContent = fpsText;
      fpsBadge.dataset.health = frameRateHealth(frameStats.fps);
      performanceStatus.dataset.fps = frameStats.fps.toFixed(1);
      performanceStatus.dataset.lowFps = frameStats.lowFps.toFixed(1);
      if (performancePanel.open && frameGraphContext !== null && frameGraph.clientWidth > 0) {
        const ratio = Math.min(2, window.devicePixelRatio || 1);
        const width = Math.round(frameGraph.clientWidth * ratio);
        const height = Math.round(frameGraph.clientHeight * ratio);
        if (frameGraph.width !== width || frameGraph.height !== height) {
          frameGraph.width = width;
          frameGraph.height = height;
        }
        drawFrameGraph(frameGraphContext, frameMeter, width, height);
      }
      // What streaming is waiting for: a frame's turn (the queue), or the workers (buildings).
      const queueWait = graphics.recentMean('admission-wait', 64);
      const buildingMs = graphics.recentMean('worldgen-generation', 16);
      const heap = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
      performanceStatus.textContent = [
        `${viewer.renderer.backend === 'webgpu' ? 'WebGPU' : 'WebGL2'}${viewer.renderer.fallbackReason ? ` · fallback: ${viewer.renderer.fallbackReason}` : ''}`,
        automaticQuality
          ? `Auto · ${earthPerformanceTier(performanceLevel).name} · ${control.reason === 'memory-pressure' ? 'lowered for memory, kept (choose Auto again to restore)' : 'device guess, kept'}`
          : `Manual · ${quality}`,
        `${frameStats.fps.toFixed(0)} fps · slowest 1% ${frameStats.lowFps.toFixed(0)} fps · ${frameStats.longFrames} of last ${frameStats.frames} frames over 33ms`,
        `frame ${(frameTotal / frameCount).toFixed(1)}ms avg / ${frameMax.toFixed(0)}ms max · p90 ${control.p90FrameMs?.toFixed(1) ?? '–'}ms`,
        `CPU ${previousCpuMs.toFixed(1)}ms · GPU ${lastGpuMs?.toFixed(1) ?? 'unavailable'}ms · resolution ${canvas.width}×${canvas.height}`,
        `rendered ${rendered.drawCalls} draws / ${(rendered.triangles / 1_000).toFixed(0)}k triangles`,
        `streaming ${stats.loading} tiles · ${stats.loadingLayers} layers${
          stats.loading + stats.loadingLayers > 0 && queueWait !== undefined
            ? ` · ${queueWait < 1000 ? `${queueWait.toFixed(0)}ms` : `${(queueWait / 1000).toFixed(1)}s`} in the frame queue`
            : ''
        }${buildingMs === undefined ? '' : ` · buildings ${(buildingMs / 1000).toFixed(1)}s a tile`}`,
        // Whether coarse ground near the camera is late (not finished) or all the view asks for
        // (finished, at a level short of the finest: the quality level, height or speed).
        ...(nearGround !== undefined && nearGround.tiles > 0
          ? [
              `ground within 2km ${Math.round((nearGround.complete / nearGround.tiles) * 100)}% finished${
                nearGround.drawnLevel === undefined
                  ? ''
                  : ` · level ${nearGround.drawnLevel.toFixed(1)} of ${loaded.descriptor.tileMatrix.maxLevel}`
              }`,
            ]
          : []),
        ...(pressure
          ? [
              `resident buffers ${(pressure.residentBytes / 1_048_576).toFixed(1)}MiB${automaticQuality ? ` / ${((pressure.maxResidentBytes ?? 0) / 1_048_576).toFixed(0)}MiB` : ''} · shown ${(pressure.displayedBytes / 1_048_576).toFixed(0)}MiB`,
            ]
          : []),
        ...(heap ? [`script heap ${(heap.usedJSHeapSize / 1_048_576).toFixed(0)}MiB`] : []),
      ].join('\n');
      frameTotal = 0;
      // The distributions sort every stage's samples: a few milliseconds, so every two seconds.
      if (now - graphicsTime >= 2000) {
        graphicsTime = now;
        performanceStatus.dataset.graphics = JSON.stringify(graphics.snapshot());
      }
      frameCount = 0;
      frameMax = 0;
    }
    previousCpuMs = performance.now() - cpuStarted;
    graphics.record(streamingBusy ? 'loading-frame-cpu' : 'steady-frame-cpu', previousCpuMs);
    // A larger streaming budget only while frames have time to spare (see earthAdmission).
    const admission = admissionGovernor.sample(previousCpuMs, frameMs);
    if (admission !== undefined && pinnedAdmission === undefined)
      viewer.renderer.admission.setLimits(admission);
    frameHandle = requestAnimationFrame(frame);
  }
  const removeActivity = observePageActivity((active) => {
    pageActive = active;
    cancelAnimationFrame(frameHandle);
    frameHandle = 0;
    viewer.renderer.admission.setPaused(!active || replaying);
    audio?.layer.setSuspended(!active || replaying);
    input.map.reset();
    resetFrameTiming();
    if (active && !frameDisposed && !deviceLost && !replaying)
      frameHandle = requestAnimationFrame(frame);
  });
  // The replay (F9 or the Replay button): the last seconds in a second view at Ultra, built by
  // mountEarthView over this page's terrain package, content packs and workers, while this view
  // waits. Its "Replace" overrides are not carried into the replay yet.
  const setReplaying = (next: boolean): void => {
    replaying = next;
    recorder?.setPaused(next);
    cancelAnimationFrame(frameHandle);
    frameHandle = 0;
    viewer.renderer.admission.setPaused(next || !pageActive);
    audio?.layer.setSuspended(next || !pageActive);
    input.map.reset();
    resetFrameTiming();
    if (!next && pageActive && !frameDisposed && !deviceLost)
      frameHandle = requestAnimationFrame(frame);
  };
  const openReplay = (): void => {
    if (replaying || recorder === undefined) return;
    const clip = recorder.snapshot();
    if (clip === undefined) return;
    setReplaying(true);
    if (document.pointerLockElement !== null) document.exitPointerLock();
    openReplayDialog({
      cameras: EARTH_PLAYBACK_CAMERAS.map((id) => ({ id, label: REPLAY_CAMERAS[id] })),
      mount: (replayCanvas) =>
        mountEarthView({
          canvas: replayCanvas,
          ...(viewingDate !== undefined ? { viewingDate } : {}),
          figureStyle,
          terrain: loaded.descriptor,
          // Already streamed down to its building detail level (see loadPackage).
          detailLevels: false,
          ...(loaded.baseUrl !== undefined ? { baseUrl: loaded.baseUrl } : {}),
          ...(loaded.archive !== undefined ? { archives: { elevation: loaded.archive } } : {}),
          content,
          ambient: ambient !== undefined ? {} : false,
          quality: 'ultra',
          audio: false,
          camera: earthClipStart(clip),
          playback: { clip },
          // Vite bundles a worker only from the literal `new Worker(new URL(...))` pattern.
          workers: {
            elevation: () =>
              new Worker(new URL('./elevation-worker.ts', import.meta.url), { type: 'module' }),
            landcover: () =>
              new Worker(new URL('./landcover-worker.ts', import.meta.url), { type: 'module' }),
            surface: () =>
              new Worker(new URL('./surface-worker.ts', import.meta.url), { type: 'module' }),
            worldgen: () =>
              new Worker(new URL('./worldgen-worker.ts', import.meta.url), { type: 'module' }),
            material: () =>
              new Worker(new URL('./material-worker.ts', import.meta.url), { type: 'module' }),
            semantic: () =>
              new Worker(new URL('./semantic-worker.ts', import.meta.url), { type: 'module' }),
          },
        }).then((view) => {
          window.__explorerReplay = view;
          return view;
        }),
      exportVideo: async (replay, settings, signal, onProgress) => {
        const source = createClipVideoSource(replay, {
          width: settings.width,
          height: settings.height,
          fps: 30,
          credits: settings.credits,
        });
        try {
          const result = await exportVideo(source, {
            quality: settings.quality,
            signal,
            onProgress,
          });
          if (source.incompleteFrames.length > 0)
            console.warn(
              `${source.incompleteFrames.length} replay frames were drawn before their scene finished loading`,
            );
          return result.blob;
        } finally {
          source.dispose();
        }
      },
      fileName: `world-replay-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.mp4`,
      onClose: () => {
        window.__explorerReplay = undefined;
        setReplaying(false);
        canvas.focus();
      },
    });
  };
  {
    const replayButton = document.createElement('button');
    replayButton.type = 'button';
    replayButton.textContent = 'Replay';
    replayButton.title = 'Replay the last seconds (F9)';
    replayButton.hidden = recorder === undefined;
    replayButton.addEventListener('click', openReplay);
    document.getElementById('navigation')?.append(replayButton);
  }
  window.addEventListener('pagehide', (event) => {
    if (event.persisted) return;
    frameDisposed = true;
    removeActivity();
    cancelAnimationFrame(frameHandle);
  });
}

const hud = document.getElementById('hud') as HTMLElement;
const hudToggle = document.getElementById('hud-toggle') as HTMLButtonElement;
const setControlsOpen = (open: boolean): void => {
  hud.toggleAttribute('data-open', open);
  hudToggle.setAttribute('aria-expanded', String(open));
  hudToggle.textContent = open ? 'Hide controls' : 'Show controls';
};
hudToggle.addEventListener('click', () => setControlsOpen(!hud.hasAttribute('data-open')));
hud.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && hud.hasAttribute('data-open')) {
    setControlsOpen(false);
    hudToggle.focus();
  }
});

// On a wide viewport the panel folds down to its title bar. The narrow layout ignores this (its CSS
// hides #hud-collapse and never hides #hud-body) because #hud-toggle already hides the whole panel.
const HUD_COLLAPSED_KEY = 'molen.world-explorer.hud-collapsed';
const hudCollapse = document.getElementById('hud-collapse') as HTMLButtonElement;
const setControlsCollapsed = (collapsed: boolean): void => {
  hud.toggleAttribute('data-collapsed', collapsed);
  hudCollapse.setAttribute('aria-expanded', String(!collapsed));
  const label = collapsed ? 'Expand controls' : 'Collapse controls';
  hudCollapse.setAttribute('aria-label', label);
  hudCollapse.title = label;
};
// With the touch console (touch screens, `?touch=1`) it starts folded: open, it covers the stick.
const touchControls =
  new URLSearchParams(location.search).get('touch') === '1' ||
  (typeof matchMedia === 'function' && matchMedia('(any-pointer: coarse)').matches);
try {
  const stored = localStorage.getItem(HUD_COLLAPSED_KEY);
  setControlsCollapsed(stored === null ? touchControls : stored === '1');
} catch {
  // Private windows may refuse storage; the panel starts as the device suggests.
  setControlsCollapsed(touchControls);
}
// The whole bar is the hit target, not just the chevron; the button stays the keyboard control.
document.getElementById('hud-titlebar')?.addEventListener('click', () => {
  if (!hudCollapse.checkVisibility()) return;
  const collapsed = !hud.hasAttribute('data-collapsed');
  setControlsCollapsed(collapsed);
  try {
    localStorage.setItem(HUD_COLLAPSED_KEY, collapsed ? '1' : '0');
  } catch {
    // The setting just does not persist.
  }
});

void main().catch((error: unknown) => {
  setControlsOpen(true);
  setControlsCollapsed(false);
  const source = document.getElementById('source') as HTMLParagraphElement;
  source.id = 'error';
  source.textContent = (error as Error).message;
});

import { GraphicsTelemetry } from './graphics-telemetry';
