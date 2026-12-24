// Styled buildings, landcover and street props for an Earth view: worldgen renderers over the
// style pack, region atlas and places content, with optional worker offload. Building materials
// are baked lazily after the first frame; geometry streams immediately and gains textures in place.

import {
  AssetCache,
  type AssetProvider,
  MaterialResolver,
  type NightUniforms,
} from '@bendyline/molen-client';
import {
  type BakedMaterialStore,
  bakeMatGraph,
  bakePixelGrid,
  createMaterialBakeWorkerPool,
  type MaterialBaker,
  type MatGraphDoc,
  type PixelGridDoc,
  withBakedMaterialStore,
} from '@bendyline/molen-materials';
import { sha256 } from '@bendyline/molen-pack';
import type { AssetSidecar, SnowCoverData } from '@bendyline/molen-schema';
import {
  createTerrainLandcoverWorkerBridge,
  retireTerrainObjects,
  type TerrainLandcoverGenerator,
  type TerrainLandcoverRasterOptions,
  type TerrainQualityPreset,
  type TerrainSurfaceRenderer,
} from '@bendyline/molen-terrain/client';
import {
  type BuildingMaterialDecorator,
  createLayeredMaterialSet,
  createResolvedMaterialSet,
  ModelLibrary,
  NightWindowLighting,
  OperatingStructureClock,
  prepareWindStructure,
  type ResolvedMaterialSet,
  type ResolvedMaterialSetOptions,
  routeStructureModels,
  type ScreenSpaceLodPolicy,
  StructureLodStreamer,
  StructureModelLibrary,
  type StructureModelLibraryOptions,
  type StructurePinLevel,
  type StructureStreamingOptions,
  type StructureStreamingStats,
  type StructureStreamingView,
  type SurfaceTextureLayers,
  structureStreamingBudget,
  structureStreamingMobile,
  type TurfOptions,
} from '@bendyline/molen-worldgen/client';
import { checkAssetSidecar } from '@bendyline/molen-worldgen/kernel';
import {
  createRegionResolver,
  createWorldgenSemanticRenderers,
  createWorldgenTileCache,
  createWorldgenWorkerPool,
  type StructureTerrainSampler,
  type WorldgenSemanticRenderers,
} from '@bendyline/molen-worldgen-earth/client';
import {
  type BuildingInfillOptions,
  createPlacesContent,
  createRegionalEnvironment,
  isStructureViewingDate,
  type RegionalEnvironment,
  type WorldgenTileOutput,
} from '@bendyline/molen-worldgen-earth/kernel';
import type * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import type { EarthWorldgenContent } from './content';
import { createGarageFurnisher } from './garage-cars';
import { hasOnlyEmbeddedImages } from './structure-image-ownership';

/** Factories for module workers; each is optional and its work runs in-thread without it. */
export interface EarthViewWorkers {
  /** A worker importing `@bendyline/molen-earth/workers/elevation`. */
  elevation?: () => Worker;
  /** A worker importing `@bendyline/molen-earth/workers/landcover`. */
  landcover?: () => Worker;
  /** A worker importing `@bendyline/molen-earth/workers/surface`. */
  surface?: () => Worker;
  /** A worker importing `@bendyline/molen-earth/workers/worldgen`. */
  worldgen?: () => Worker;
  /** A worker importing `@bendyline/molen-earth/workers/material` (two are started). */
  material?: () => Worker;
  /** A worker importing `@bendyline/molen-earth/workers/semantic`: map tiles decode there. */
  semantic?: () => Worker;
  /**
   * A worker importing `@bendyline/molen-earth/workers/shared`: every role above in one worker.
   * The view uses it in its low-memory profile (`EarthViewOptions.lowMemory`) in place of the
   * role factories: in WebKit each worker is its own heap, compiled code and garbage, and a
   * worker per role took a phone's page past its memory limit (see `sharedEarthWorkers`).
   *
   * It may return a `SharedWorker` made from the same file
   * (`new SharedWorker(url, { type: 'module', name })`, with the `name` it is called with). An
   * iOS web view on a custom-scheme origin (a Capacitor app) runs a `SharedWorker` in a process
   * of its own, so the worker's heap no longer counts against the page's limit there. If the
   * worker fails to start, throws or stops answering, the view says so through `onError` with
   * the context `shared worker`, and the host should mount a new view with a `Worker`.
   */
  shared?: (name: string) => Worker | SharedWorker;
}

export interface EarthWorldgen extends WorldgenSemanticRenderers {
  /** Fade building/model lights and placed street lamps with a 0 (day) to 1 (night) factor. */
  setNightFactor(factor: number): void;
  readonly environment: RegionalEnvironment | undefined;
  /** Wait for the initial requested surfaces; later visible buildings request textures on demand. */
  prepareMaterials(): Promise<void>;
  updateStructures(view: StructureStreamingView, operatingSeconds?: number): void;
  structureStats(): StructureStreamingStats | undefined;
  /** GPU bytes of the texture arrays building surfaces share, 0 where they have none. */
  materialLayerBytes(): number;
  /** Landmark models still to load within `radius` meters of the view. */
  structuresPending(radius: number): number;
  /**
   * Hold a landmark model at `level` or finer while a viewer stands on it (see
   * `StructureLodStreamer.pin`); returns the release. Models drawn at one level ignore it.
   */
  pinStructure(ref: string, level?: StructurePinLevel): () => void;
  /**
   * The detail level drawn now for a landmark model: `closeup` for one drawn at a single level,
   * undefined while a streamed one has not loaded.
   */
  structureLevel(ref: string): 'skyline' | 'district' | 'street' | 'closeup' | undefined;
}

export interface CreateEarthWorldgenOptions {
  /** Seeded synthetic homes in streets with missing map coverage (default true). */
  buildingInfill?: boolean | BuildingInfillOptions;
  /** Trees along built-up streets, from the regional ecology (default true). */
  streetTrees?: boolean;
  /** Bounded, progressive landmark LODs by default; false opts into legacy full models. */
  landmarkStreaming?: StructureStreamingOptions | false;
  /** Explicit YYYY-MM-DD date for archival landmarks; omitted keeps them unloaded. */
  viewingDate?: string;
  /** Placement ID of the proposal to display at its planned location. */
  structureProposal?: string;
  /**
   * Explicit month (1..12) for regional deciduous foliage and ground seasons (`surface.seasons`).
   * Omitted means neutral leaf-on, with the ground in its growing-season colors.
   */
  vegetationMonth?: number;
  /** Ground heights in this terrain's vertical reference; may retrieve neighboring tiles. */
  sampleStructureTerrain?: StructureTerrainSampler;
  content: EarthWorldgenContent;
  assets: AssetProvider;
  /**
   * Loads the models a map override places that the style pack does not carry: `load(ref)`
   * returns a GLB's bytes (default `assets`, which serves a host's own content pack). Such a
   * model is drawn at one detail level: static meshes in meters, +Y up, its origin on the ground
   * and its front toward +Z, without Draco, meshopt or KTX2 compression.
   */
  overrideAssets?: AssetProvider;
  /**
   * Largest model `overrideAssets` may bring in: file bytes (default 32 MiB) and triangles
   * (default 300,000). A larger one is not drawn, and says so once on the console.
   */
  overrideModelLimits?: { maxBytes?: number; maxTriangles?: number };
  surfaceRenderer: TerrainSurfaceRenderer;
  metersPerUnit: number;
  quality: TerrainQualityPreset;
  /** A compact scene (see `compact` on the semantic renderers); for WebGL. */
  compact?: boolean;
  /** Keep the closest furnished rooms on constrained devices. */
  lowMemory?: boolean;
  lodPolicy: ScreenSpaceLodPolicy;
  workers?: EarthViewWorkers;
  /**
   * `workers` all run in one shared worker (`sharedEarthWorkers`): one of each role is started,
   * since more would only take turns on its thread.
   */
  sharedWorkers?: boolean;
  prepareObject?: (
    object: THREE.Object3D,
    signal: AbortSignal,
    parent?: THREE.Object3D,
  ) => Promise<void>;
  /**
   * Build a baked building material's shaders before it upgrades its flat stand-in in place,
   * usually the renderer's `prepareMaterialChange`.
   */
  prepareMaterialChange?: (current: THREE.Material, next: THREE.Material) => Promise<void>;
  /**
   * Texture arrays for building surfaces, `createMaterialLayers(renderer)` from
   * `@bendyline/molen-client`: buildings then draw with two shared materials, their textures
   * twice as sharp for the same memory. Undefined, as that is for WebGPU and for phones, each
   * surface has a material of its own. The worldgen disposes them.
   */
  materialLayers?: SurfaceTextureLayers | undefined;
  /** Called with material failures after baking (ref → reason). */
  onMaterialFailures?: (failures: ReadonlyMap<string, string>) => void;
  /** Generate building interiors near the walker (default true). */
  interiors?: boolean;
  /**
   * Detail the buildings nearest a viewer on the ground first, regenerating the tiles round them
   * as they walk (default true). Off, a tile keeps the buildings it first chose, largest first:
   * for captures that compare frames from a still camera.
   */
  viewerFocus?: boolean;
  /** Landcover class colors (forest, grass, park, urban_area…) over the style pack's palette. */
  landcoverColors?: Readonly<Record<string, string>>;
  /** `landcoverColors` for ground in the listed RESOLVE biomes instead (see `EarthViewStyle`). */
  landcoverColorsByBiome?: ReadonlyArray<{
    biomes: readonly number[];
    colors: Readonly<Record<string, string>>;
  }>;
  /**
   * Material for landcover ground, usually `createTerrainGroundMaterialAsync` from
   * `@bendyline/molen-terrain/client` so flat classes gain world-space variation. Shared with the
   * terrain surface; the host owns and disposes it.
   */
  groundMaterial?: THREE.Material;
  /**
   * Draw land cover on distant tiles as one texture a tile, with the tile's mapped roads and
   * building footprints painted in, instead of the draped mesh: a fraction of its triangles,
   * memory and build time, where its crop rows and soft class edges are too small to see.
   * `material` is `createTerrainGroundTextureMaterialAsync` from `@bendyline/molen-terrain/client`
   * for the renderer's backend (keep its origin current with `setTerrainGroundOrigin` like the
   * ground's), owned by the host. The rest are `TerrainLandcoverRasterOptions`: by default tiles two or more levels
   * coarser than the finest, 256 texels across.
   */
  farLandcover?: { material: THREE.Material } & TerrainLandcoverRasterOptions;
  /**
   * Material for scatter (trees, shrubs, ground cover) and props, usually
   * `createScatterMaterialAsync` from `@bendyline/molen-worldgen/client` for the renderer's
   * backend: leaf speckle and crown occlusion. Caller-owned. Default: the WebGL variant.
   */
  modelMaterial?: THREE.Material;
  /**
   * Material for storefront signs that show mapped names, usually `createSignMaterialAsync` from
   * `@bendyline/molen-worldgen/client` over `content.signAtlas()`, for the renderer's backend.
   * Caller-owned. Without it every sign keeps its generic descriptor text.
   */
  signMaterial?: THREE.Material;
  /**
   * Material for lit windows at night, usually `createNightWindowMaterialAsync` from
   * `@bendyline/molen-worldgen/client` over the renderer's `night` uniforms, for its backend.
   * Caller-owned. Default: the WebGL material over `night`.
   */
  nightWindowMaterial?: THREE.Material;
  /**
   * Material for points of glow at night (landmarks' authored glows), usually
   * `createNightGlowMaterialAsync` from `@bendyline/molen-client` over the renderer's `night`
   * uniforms, for its backend. Caller-owned. Without it landmarks show no glows.
   */
  nightGlowMaterial?: THREE.Material;
  /**
   * The renderer's night uniforms (`Renderer.night`): the local hour sets how many windows are
   * lit. Default: a set of the view's own, at 21:00.
   */
  night?: NightUniforms;
  /**
   * `real` (the default) shows mapped place names on storefront signs when the content carries
   * sign looks and a glyph atlas; `generic` shows every sign's descriptor text instead.
   */
  signNames?: 'real' | 'generic';
  /**
   * Detail for generated building materials, usually `createBuildingWeatheringAsync` from
   * `@bendyline/molen-worldgen/client` for the renderer's backend: facade tone drift, rain
   * streaks and weathered roofs. Default: none.
   */
  buildingDecorator?: BuildingMaterialDecorator;
  /** Distance LOD for street props and landmarks (default true). */
  propLod?: boolean;
  /**
   * Tufts of grass stood around the camera on lawns, meadows, verges and airfields at Balanced
   * and High quality (default on): how far they reach and how thick (`TurfOptions` of
   * `@bendyline/molen-worldgen/client`), or `false` for none.
   */
  turf?: TurfOptions | false;
  /** The snow lying on the ground now, if any: grass sinks into it. */
  snowCover?: () => SnowCoverData | undefined;
  /** Per-tile generation telemetry. */
  onTileStats?: (output: WorldgenTileOutput, elapsedMs: number) => void;
  /** Milliseconds each material bake took in a worker. */
  onMaterialBakeTiming?: (milliseconds: number) => void;
  /**
   * Keep baked building materials across visits, e.g. `createIndexedDbMaterialStore()` from
   * `@bendyline/molen-client`. A later visit reads them instead of baking.
   */
  materialStore?: BakedMaterialStore;
}

/** The resolver's own synchronous bake, behind the baker interface a material store wraps. */
const inThreadBaker: MaterialBaker = {
  async bake(format: 'matgraph' | 'pixelgrid', doc: MatGraphDoc | PixelGridDoc) {
    return format === 'matgraph'
      ? bakeMatGraph(doc as MatGraphDoc)
      : bakePixelGrid(doc as PixelGridDoc);
  },
};

/** Worldgen renderers for an Earth view's classification and human-feature layers. */
export function createEarthWorldgen(options: CreateEarthWorldgenOptions): EarthWorldgen {
  if (options.viewingDate !== undefined && !isStructureViewingDate(options.viewingDate))
    throw new Error('viewingDate must be a valid ISO calendar date');
  if (
    options.vegetationMonth !== undefined &&
    (!Number.isInteger(options.vegetationMonth) ||
      options.vegetationMonth < 1 ||
      options.vegetationMonth > 12)
  )
    throw new Error('vegetationMonth must be an integer from 1 through 12');
  const { pack, atlas, structures } = options.content;
  // Names need a material to draw them; without one, or when the host asks, signs stay generic.
  const named =
    options.content.places.signs !== undefined &&
    options.signNames !== 'generic' &&
    options.signMaterial !== undefined;
  const placesDocs = named
    ? options.content.placesDocs
    : { ...options.content.placesDocs, signNames: 'generic' as const };
  const places =
    named || options.content.places.signs === undefined
      ? options.content.places
      : createPlacesContent(placesDocs);
  const workers = options.workers ?? {};
  const regions = createRegionResolver(atlas, { metersPerUnit: options.metersPerUnit });
  const environment =
    options.content.environment !== undefined
      ? createRegionalEnvironment(
          {
            ...options.content.environment,
            ...(options.vegetationMonth !== undefined
              ? { vegetationMonth: options.vegetationMonth }
              : {}),
          },
          options.metersPerUnit,
          regions,
        )
      : undefined;
  const assets = new AssetCache(options.assets, new GLTFLoader());
  const models = new ModelLibrary(
    async (ref) => (await assets.instance(ref)).scene,
    places.landmarks.definitions,
    false,
    environment?.library.plants,
    options.content.fonts,
    options.modelMaterial,
  );
  // Geographic assets are loaded only when a visible tile asks for them. Their source glTF
  // resources leave memory when the last tile using the asset is evicted. Keep the original
  // hierarchy and PBR materials: flattening prop geometry would discard landmark textures.
  const pool =
    workers.material !== undefined
      ? createMaterialBakeWorkerPool(
          // Two bake in parallel; one where every role shares a worker (a second handler there
          // would only take turns with the first).
          Array.from({ length: options.sharedWorkers === true ? 1 : 2 }, () =>
            (workers.material as () => Worker)(),
          ),
          options.onMaterialBakeTiming !== undefined
            ? { onTiming: options.onMaterialBakeTiming }
            : {},
        )
      : undefined;
  const baker =
    options.materialStore === undefined
      ? pool
      : withBakedMaterialStore(pool ?? inThreadBaker, options.materialStore);
  const streamingOptions = options.landmarkStreaming || {};
  const mobile = streamingOptions.mobile ?? structureStreamingMobile();
  const resolver = new MaterialResolver(options.assets, baker);
  const materialOptions: ResolvedMaterialSetOptions = {
    progressive: true,
    prepareOnUse: true,
    concurrency: 2,
    ...(options.buildingDecorator !== undefined ? { decorate: options.buildingDecorator } : {}),
    ...(options.prepareMaterialChange !== undefined
      ? { prepareChange: options.prepareMaterialChange }
      : {}),
    maxTextureBytes:
      streamingOptions.budget?.maxTextureBytes ?? structureStreamingBudget(mobile).maxTextureBytes,
  };
  const layered =
    options.materialLayers !== undefined
      ? createLayeredMaterialSet(resolver, options.materialLayers, materialOptions)
      : undefined;
  const materials: ResolvedMaterialSet =
    layered ?? createResolvedMaterialSet(resolver, materialOptions);
  // Landmarks bring plain colors: close by they take the same grain the generated walls have.
  const finishSurface = layered !== undefined ? { finishSurface: layered.grainModel } : {};
  const nightWindows = new NightWindowLighting({
    ...(options.nightWindowMaterial !== undefined ? { material: options.nightWindowMaterial } : {}),
    ...(options.night !== undefined ? { uniforms: options.night } : {}),
  });
  materials.nightWindows = nightWindows;
  const sharedRefs = new Set(Object.entries(pack.materials).map(([ref, kind]) => `${kind}:${ref}`));
  const structureLoader = new GLTFLoader();
  const ownedImageScenes = new WeakSet<THREE.Object3D>();
  const operatingClock = new OperatingStructureClock();
  const libraryOptions: StructureModelLibraryOptions = {
    nightWindows,
    operatingClock,
    ownsImageBitmaps: (scene) => ownedImageScenes.has(scene),
    resolveSurface: ({ ref, slot }) =>
      sharedRefs.has(ref) ? materials.materialFor(slot, ref) : undefined,
    ...finishSurface,
  };
  const parseCatalogStructure = async (
    ref: string,
    bytes: ArrayBuffer,
  ): Promise<THREE.Object3D> => {
    const parsed = await structureLoader.parseAsync(bytes, '');
    // Embedded images get fresh blob URLs per parse. URI/data-URI images may be borrowed
    // from Three's host-global cache, even when this GLTFParser is new.
    if (hasOnlyEmbeddedImages(parsed.parser.json)) ownedImageScenes.add(parsed.scene);
    prepareWindStructure(ref, parsed.scene, parsed.animations);
    return parsed.scene;
  };
  // A host's own models, placed by map overrides: any ref the style pack does not carry. They
  // come whole, without the catalog's source-derived detail levels, so each is bounded here.
  const hostModelLimits = {
    maxBytes: options.overrideModelLimits?.maxBytes ?? 32 * 1024 * 1024,
    maxTriangles: options.overrideModelLimits?.maxTriangles ?? 300_000,
  };
  const loadHostModel = async (ref: string): Promise<THREE.Object3D> => {
    const bytes = await (options.overrideAssets ?? options.assets).load(ref);
    if (bytes.byteLength > hostModelLimits.maxBytes)
      throw new Error(
        `override model is ${bytes.byteLength} bytes; the limit is ${hostModelLimits.maxBytes}`,
      );
    const parsed = await structureLoader.parseAsync(bytes, '');
    let triangles = 0;
    parsed.scene.traverse((object) => {
      const { isMesh, geometry } = object as THREE.Mesh;
      if (isMesh) triangles += (geometry.index ?? geometry.getAttribute('position')).count / 3;
    });
    if (triangles > hostModelLimits.maxTriangles) {
      parsed.scene.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry.dispose();
        for (const material of [mesh.material].flat()) material.dispose();
      });
      throw new Error(
        `override model has ${Math.round(triangles)} triangles; the limit is ${hostModelLimits.maxTriangles}`,
      );
    }
    if (hasOnlyEmbeddedImages(parsed.parser.json)) ownedImageScenes.add(parsed.scene);
    return parsed.scene;
  };
  const isCatalogModel = (ref: string): boolean => pack.assets[ref] !== undefined;
  const legacyStructures =
    options.landmarkStreaming === false
      ? new StructureModelLibrary(async (ref) => {
          if (!isCatalogModel(ref)) return loadHostModel(ref);
          return parseCatalogStructure(ref, await options.assets.load(ref));
        }, libraryOptions)
      : undefined;
  const structureManifests = new Map<string, AssetSidecar>();
  const streamingStructures =
    options.landmarkStreaming === false
      ? undefined
      : new StructureLodStreamer(
          async (ref) => {
            // Read once: a distant tile asks for the size of every landmark on it, then loads some.
            const known = structureManifests.get(ref);
            if (known?.runtimeLods) return { bounds: known.bounds, runtimeLods: known.runtimeLods };
            const path = pack.assets[ref];
            if (!path) throw new Error(`Unknown landmark asset: ${ref}`);
            // The style pack resolved with `assets: 'listed'` (content.ts): this is the sidecar's
            // first read, so it is checked here.
            const sidecar = checkAssetSidecar(
              JSON.parse(await options.assets.loadText(`pack:${options.content.styleId}/${path}`)),
              ref,
              path,
            );
            if (!sidecar.runtimeLods || sidecar.runtimeLods.masterHash !== sidecar.hash)
              throw new Error(`Landmark ${ref} needs current source-derived runtime LODs`);
            structureManifests.set(ref, sidecar);
            return { bounds: sidecar.bounds, runtimeLods: sidecar.runtimeLods };
          },
          async (ref, level, signal) => {
            const path = pack.assets[ref];
            if (!path || !structureManifests.has(ref) || !/^[a-zA-Z0-9_.-]+\.glb$/.test(level.file))
              throw new Error(`Invalid runtime landmark path: ${ref}`);
            const directory = path.slice(0, path.lastIndexOf('/') + 1);
            const bytes = await options.assets.load(
              `pack:${options.content.styleId}/${directory}${level.file}`,
              { signal },
            );
            if (signal.aborted) throw new DOMException('Landmark load cancelled', 'AbortError');
            if (
              bytes.byteLength !== level.bytes ||
              (await sha256(new Uint8Array(bytes))) !== level.hash
            )
              throw new Error(`Runtime landmark hash mismatch: ${ref}/${level.name}`);
            return parseCatalogStructure(ref, bytes);
          },
          {
            ...options.landmarkStreaming,
            nightWindows,
            operatingClock,
            ...(options.prepareObject ? { prepareObject: options.prepareObject } : {}),
            // A level swapped out leaves the terrain's lists: its tagged pool water, its ground
            // opening (see `retireTerrainObjects`).
            retireObject: retireTerrainObjects,
            ownsImageBitmaps: (scene) => ownedImageScenes.has(scene),
            resolveSurface: ({ ref, slot }) =>
              sharedRefs.has(ref) ? materials.materialFor(slot, ref) : undefined,
            ...finishSurface,
          },
        );
  // The streamer knows only the style pack's landmarks; a plain library beside it loads the rest.
  const hostStructures =
    streamingStructures !== undefined
      ? new StructureModelLibrary(loadHostModel, libraryOptions)
      : undefined;
  const routedStructures =
    streamingStructures !== undefined && hostStructures !== undefined
      ? routeStructureModels({
          primary: streamingStructures,
          isPrimary: isCatalogModel,
          secondary: hostStructures,
        })
      : undefined;
  const structureObjects = routedStructures ?? legacyStructures;
  if (!structureObjects) throw new Error('No structure model source');
  let preparation: Promise<void> | undefined;
  let disposed = false;
  const prepareMaterials = (): Promise<void> => {
    if (disposed) return Promise.resolve();
    preparation ??= (async () => {
      try {
        await materials.prepare([]);
        if (!disposed && materials.failures.size > 0)
          options.onMaterialFailures?.(materials.failures);
      } finally {
        if (disposed) materials.dispose();
      }
    })();
    return preparation;
  };
  const generator =
    workers.worldgen !== undefined
      ? createWorldgenWorkerPool(
          Array.from(
            { length: options.sharedWorkers === true ? 1 : generationWorkers() },
            workers.worldgen,
          ),
          {
            pack,
            atlas,
            metersPerUnit: options.metersPerUnit,
            places: placesDocs,
            ...(environment !== undefined ? { environment: environment.docs } : {}),
          },
        )
      : undefined;
  // The renderers leave the landcover generator's lifetime to us: its workers end with the view.
  const landcoverGenerator =
    workers.landcover !== undefined
      ? landcoverPool(
          Array.from({ length: options.sharedWorkers === true ? 1 : surfaceWorkers() }, () =>
            createTerrainLandcoverWorkerBridge((workers.landcover as () => Worker)()),
          ),
        )
      : undefined;
  const renderers = createWorldgenSemanticRenderers(pack, {
    distantBuildings: true,
    buildingInfill: options.buildingInfill ?? true,
    ...(options.streetTrees === false ? { streetTrees: false } : {}),
    places,
    structures,
    ...(options.viewingDate !== undefined ? { viewingDate: options.viewingDate } : {}),
    ...(options.structureProposal !== undefined
      ? { structureProposal: options.structureProposal }
      : {}),
    ...(options.sampleStructureTerrain
      ? { sampleStructureTerrain: options.sampleStructureTerrain }
      : {}),
    ...(options.prepareObject ? { prepareObject: options.prepareObject } : {}),
    atlas,
    regions,
    ...(environment !== undefined ? { environment } : {}),
    models,
    ...(named ? { signMaterial: options.signMaterial } : {}),
    ...(options.nightGlowMaterial !== undefined
      ? { nightGlowMaterial: options.nightGlowMaterial }
      : {}),
    structureObjects,
    materials,
    ...(options.buildingDecorator !== undefined
      ? { materialDecorator: options.buildingDecorator }
      : {}),
    metersPerUnit: options.metersPerUnit,
    quality: options.quality,
    ...(options.compact === true ? { compact: true } : {}),
    lodPolicy: options.lodPolicy,
    interiors:
      (options.interiors ?? true)
        ? {
            ...(options.lowMemory ? { loadDistance: 25, unloadDistance: 40, maxResident: 4 } : {}),
            furnish: createGarageFurnisher(options.content.parkedVehicles ?? []),
          }
        : false,
    ...(options.viewerFocus === false ? { viewerFocus: false } : {}),
    propLod: options.propLod ?? true,
    ...(options.turf !== undefined ? { turf: options.turf } : {}),
    ...(options.snowCover !== undefined ? { snowCover: options.snowCover } : {}),
    ...(options.landcoverColorsByBiome !== undefined
      ? { landcoverColorsByBiome: options.landcoverColorsByBiome }
      : {}),
    ...(options.landcoverColors !== undefined ||
    options.groundMaterial !== undefined ||
    options.farLandcover !== undefined
      ? {
          landcover: {
            ...(options.landcoverColors !== undefined
              ? { landcoverColors: options.landcoverColors }
              : {}),
            ...(options.groundMaterial !== undefined || options.farLandcover !== undefined
              ? {
                  materials: {
                    ...(options.groundMaterial !== undefined
                      ? { landcover: options.groundMaterial }
                      : {}),
                    ...(options.farLandcover !== undefined
                      ? { landcoverRaster: options.farLandcover.material }
                      : {}),
                  },
                }
              : {}),
            ...(options.farLandcover !== undefined
              ? { landcoverRaster: farLandcoverRaster(options.farLandcover) }
              : {}),
          },
        }
      : {}),
    ...(options.onTileStats !== undefined ? { onTileStats: options.onTileStats } : {}),
    ...(landcoverGenerator !== undefined ? { landcoverGenerator } : {}),
    roads: { surfaceRenderer: options.surfaceRenderer },
    ...(generator !== undefined ? { generator } : {}),
    cache: createWorldgenTileCache({ maxEntries: 512, maxBytes: 192 * 1024 * 1024 }),
  });
  return {
    ...renderers,
    setNightFactor: (factor) => {
      nightWindows.setNightFactor(factor);
      renderers.setNightFactor(factor);
    },
    environment,
    prepareMaterials,
    updateStructures: (view, operatingSeconds) => {
      if (operatingSeconds !== undefined) operatingClock.setTime(operatingSeconds);
      streamingStructures?.update(view);
    },
    pinStructure: (ref, level) =>
      streamingStructures !== undefined && isCatalogModel(ref)
        ? streamingStructures.pin(ref, level)
        : () => {},
    structureLevel: (ref) =>
      streamingStructures !== undefined && isCatalogModel(ref)
        ? streamingStructures.levelOf(ref)
        : 'closeup',
    structuresPending: (radius) => streamingStructures?.pendingNear(radius) ?? 0,
    materialLayerBytes: () => {
      const layers = options.materialLayers;
      return layers === undefined ? 0 : layers.color.bytes + layers.normal.bytes;
    },
    structureStats: () =>
      streamingStructures
        ? { ...streamingStructures.stats(), sharedTextureBytes: materials.textureBytes ?? 0 }
        : undefined,
    dispose() {
      if (disposed) return;
      disposed = true;
      pool?.dispose();
      renderers.dispose();
      operatingClock.dispose();
      landcoverGenerator?.dispose();
      generator?.dispose();
      routedStructures?.dispose();
      streamingStructures?.dispose();
      hostStructures?.dispose();
      legacyStructures?.dispose();
      nightWindows.dispose();
      materials.dispose();
      models.dispose();
      assets.dispose();
    },
  };
}

function logicalCores(): number {
  return typeof navigator !== 'undefined' ? (navigator.hardwareConcurrency ?? 4) : 4;
}

/**
 * World generation workers: a quarter of the logical cores, at most two, up to 15 cores. One
 * worked through a city's tiles one at a time; four, beside as many for land cover and road
 * surfaces, took the cores the frame needs: on a 12-core laptop a jet's frames drew the same
 * scene up to twice as slowly while a town streamed in, and a frame over 33 ms came every few
 * seconds. Two halved those for a tile generated ~170 ms later (most of it hidden by the
 * predicted views loading ahead).
 *
 * A workstation has the cores to spare: three from 16 logical cores, five from 20. On 32 (with
 * three land cover and three surface workers, see `surfaceWorkers`) four built a tile's
 * buildings in 0.41 s on average over a 250 m/s circle at Balanced instead of three's 0.63 s,
 * and missed fewer frames (9 over 20 ms instead of 32) rather than more.
 *
 * A dense city asks for more than a suburb does. Over Osaka at High a tile's buildings take
 * 1.2-1.5 s of a worker on average (4-5 s at the 95th percentile) against about 0.5 s for a
 * Seattle tile. On a 20-core laptop three workers ran flat out (98% busy each) while the other pools
 * idled and half the cores stood free, each tile waited 7.4 s on average for its turn and its
 * build, and the first view took 93 s to finish. Five finished it in 64 s, a tile in 4.3 s, with
 * fewer long frames (36 over 100 ms instead of 87) and the same frame rate while loading.
 * 16-19 keeps three: sixteen logical cores are often eight with two threads each.
 */
export function generationWorkers(cores: number = logicalCores()): number {
  if (cores >= 20) return 5;
  if (cores >= 16) return 3;
  return Math.max(1, Math.min(2, Math.floor(cores / 4)));
}

/**
 * Land cover and road surface workers: one each up to 15 logical cores. Their jobs are short
 * beside world generation's, and a second of each still took the frame's cores on a 12-core
 * laptop: with two, panning low over Kyoto, Sydney or Seattle drew the same scene up to three
 * times as slowly in some frames (a few a minute over 50 ms, at about 80-90 fps); with one, none,
 * at 100+ fps. A low flight streamed just as fast; the first view loaded about a fifth later.
 *
 * With cores to spare one is the bottleneck instead: land cover is the layer a tile waits for
 * longest. On 32 logical cores, one worker took 1.7 s a tile on average over a 250 m/s circle
 * (8.0 s at the 95th percentile) and the first view took 23 s to finish; three took 0.5 s (1.7 s)
 * and 13 s, with fewer missed frames. Two from 16 cores, three from 24.
 */
export function surfaceWorkers(cores: number = logicalCores()): number {
  return cores >= 24 ? 3 : cores >= 16 ? 2 : 1;
}

/** Landcover tiles go to whichever worker has the fewest in flight. */
/**
 * The raster options alone: the material travels separately, and never to a worker. Plants are
 * placed on tiles up to two levels coarser than the finest (see the classification layer), so
 * woods take the canopy tint from the third.
 */
function farLandcoverRaster({
  material: _material,
  ...raster
}: { material: THREE.Material } & TerrainLandcoverRasterOptions): TerrainLandcoverRasterOptions {
  return { canopy: { minDepth: 3 }, ...raster };
}

function landcoverPool(members: readonly TerrainLandcoverGenerator[]): TerrainLandcoverGenerator {
  const busy = members.map(() => 0);
  return {
    generate(tile, context, options) {
      let index = 0;
      for (let i = 1; i < members.length; i++)
        if ((busy[i] as number) < (busy[index] as number)) index = i;
      busy[index] = (busy[index] as number) + 1;
      return (members[index] as TerrainLandcoverGenerator)
        .generate(tile, context, options)
        .finally(() => {
          busy[index] = (busy[index] as number) - 1;
        });
    },
    dispose(): void {
      for (const member of members) member.dispose();
    },
  };
}
