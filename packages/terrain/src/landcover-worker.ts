/** Off-thread terrain-grid draping and vertex welding. No WebGL context is created in workers. */
import { markRecoverable, type RenderParts } from '@bendyline/molen-client/instancing';
import * as THREE from 'three';
import { terrainAirfieldPaving } from './airfield-ground';
import { terrainUrbanGroundCoverage } from './building-coverage';
import { compactAttribute, packSnorm8x4, packUnit8x4, packUnorm8x4 } from './compact-attributes';
import { markTerrainGroundSurface } from './ground-cutout';
import { createTerrainGroundMaterial } from './ground-material';
import { Heightfield } from './heightfield';
import type { TerrainLandcoverRasterData } from './landcover-raster';
import { landcoverRasterSize } from './landcover-raster';
import {
  levelTerrainMesh,
  setTerrainMeshParts,
  type TerrainMeshSimplifier,
  withTerrainMeshSimplifier,
} from './mesh-levels';
import type { TerrainPyramidTileLayerContext } from './pyramid-stream';
import {
  createLandcoverMesh,
  createLandcoverRasterData,
  landcoverRasterMesh,
  type TerrainSemanticMeshOptions,
} from './semantic-client';
import {
  type TerrainSemanticTilePacket,
  terrainSemanticTileFromPacket,
  terrainSemanticTilePacket,
} from './semantic-packet';
import type { TerrainSemanticTile } from './semantic-types';
import { type TerrainWorkerErrorEvent, terrainWorkerLost } from './worker-errors';

export interface TerrainLandcoverGenerator {
  generate(
    tile: TerrainSemanticTile,
    context: TerrainPyramidTileLayerContext,
    options: TerrainSemanticMeshOptions,
  ): Promise<THREE.Object3D | undefined>;
  dispose(): void;
}

export interface TerrainLandcoverWorker {
  postMessage(message: unknown, transfer?: Transferable[]): void;
  addEventListener(
    type: 'message' | 'error',
    listener: (event: { data?: unknown; message?: string }) => void,
  ): void;
  removeEventListener(
    type: 'message' | 'error',
    listener: (event: { data?: unknown; message?: string }) => void,
  ): void;
  terminate(): void;
}

interface Request {
  id: number;
  /** The whole tile as the packet it arrived in (see terrainSemanticTilePacket): the worker
   * sets aside what land cover does not draw, after measuring building coverage from it. */
  packet?: TerrainSemanticTilePacket;
  /** Otherwise the land cover alone, its building coverage measured by the host. */
  tile?: TerrainSemanticTile;
  context: Omit<
    TerrainPyramidTileLayerContext,
    'heightfield' | 'signal' | 'admission' | 'priority' | 'sampleSourceHeight' | 'refinement'
  >;
  ground: {
    samples: Float32Array;
    cols: number;
    rows: number;
    origin: [number, number];
    worldSize: [number, number];
    height: { min: number; max: number };
  };
  options: Pick<
    TerrainSemanticMeshOptions,
    | 'landcoverColors'
    | 'landcoverOffset'
    | 'landcoverPaletteAreas'
    | 'landcoverDetail'
    | 'landcoverRaster'
    | 'urbanGround'
    | 'airfieldGround'
    | 'steepGround'
  >;
  /** Texels across the tile when it is drawn as a texture (see `landcoverRaster`). */
  raster?: number;
}
interface Result {
  id: number;
  geometry?: {
    positions: Float32Array;
    /** Unit and [0, 1] attributes packed into normalized bytes (compact-attributes.ts). */
    normals: Int8Array;
    colors: Uint8Array;
    /** Bytes too where the tile has no field: rows are measured in meters. */
    agricultureRows: Float32Array | Uint8Array;
    agricultureSoil: Uint8Array;
    landcoverBlend: Uint8Array;
    /** Signed: below zero is rock (`landcoverDetail`). */
    landcoverDetail: Int8Array;
    indices: Uint16Array | Uint32Array;
  };
  /** The mesh's parts and their coarser versions (mesh-levels.ts). */
  parts?: RenderParts;
  /** The mesh's box and sphere, worked out here rather than on the rendering thread. */
  box?: [number, number, number, number, number, number];
  sphere?: [number, number, number, number];
  raster?: TerrainLandcoverRasterData;
  error?: string;
}

/**
 * Pure message handler, usable with a worker scope or a test port. With a `simplifier`
 * (meshoptimizer's `MeshoptSimplifier`), land cover takes only the triangles its shape needs, and
 * fewer far off (see mesh-levels.ts).
 */
export function installTerrainLandcoverWorker(
  scope: Pick<TerrainLandcoverWorker, 'postMessage' | 'addEventListener'>,
  readPacket: typeof terrainSemanticTileFromPacket = terrainSemanticTileFromPacket,
  simplifier?: TerrainMeshSimplifier,
): void {
  const handle = (request: Request, simplify: TerrainMeshSimplifier | undefined): void => {
    try {
      const ground = request.ground;
      const heightfield = new Heightfield(ground.samples, ground.cols, ground.rows, {
        ...ground,
        validated: true,
      });
      const whole = request.packet
        ? readPacket(request.packet)
        : (request.tile as TerrainSemanticTile);
      const urban = request.options.urbanGround;
      const airfield = request.options.airfieldGround;
      // Airfield paving reads the tile's ways and buildings, which the mesh below sets aside.
      const airfieldOption = airfield
        ? {
            airfieldGround: {
              ...airfield,
              paving:
                airfield.paving ?? terrainAirfieldPaving(whole, request.context.tileSize, airfield),
            },
          }
        : {};
      if (request.raster !== undefined) {
        // Roads and footprints are painted over the classes, so they stay with the tile here.
        const raster = createLandcoverRasterData(
          { ...whole, water: [] },
          { ...request.context, heightfield },
          {
            ...request.options,
            ...(urban
              ? {
                  urbanGround: {
                    ...urban,
                    coverage: urban.coverage ?? terrainUrbanGroundCoverage(whole),
                  },
                }
              : {}),
            ...airfieldOption,
          },
          request.raster,
        );
        scope.postMessage(
          { id: request.id, ...(raster ? { raster } : {}) } satisfies Result,
          raster
            ? [raster.pixels, raster.positions, raster.normals, raster.uvs].map(
                (array) => array.buffer as ArrayBuffer,
              )
            : [],
        );
        return;
      }
      const mesh = createLandcoverMesh(
        // Land cover draws none of the buildings, roads or water; only buildings' coverage.
        { ...whole, buildings: [], transportation: [], water: [] },
        { ...request.context, heightfield, signal: new AbortController().signal },
        {
          ...request.options,
          ...(urban
            ? {
                urbanGround: {
                  ...urban,
                  coverage: urban.coverage ?? terrainUrbanGroundCoverage(whole),
                },
              }
            : {}),
          ...airfieldOption,
        },
      );
      const result: Result = { id: request.id };
      if (mesh) {
        if (simplify !== undefined) {
          const parts = levelTerrainMesh(mesh.geometry, simplify, { lossless: true });
          if (parts !== undefined) result.parts = parts;
        }
        const read = (name: string) => mesh.geometry.getAttribute(name);
        const packed = (name: string, pack: typeof packUnorm8x4 | typeof packSnorm8x4) =>
          pack(read(name).array, read(name).itemSize);
        result.geometry = {
          positions: read('position').array as Float32Array,
          // Unit normals, linear colors and blend weights fit normalized bytes.
          normals: packed('normal', packSnorm8x4) as Int8Array,
          colors: packed('color', packUnorm8x4) as Uint8Array,
          agricultureRows:
            packUnit8x4(read('agricultureRows').array, 4) ??
            (read('agricultureRows').array as Float32Array),
          agricultureSoil: packed('agricultureSoil', packUnorm8x4) as Uint8Array,
          landcoverBlend: packed('landcoverBlend', packUnorm8x4) as Uint8Array,
          landcoverDetail: packed('landcoverDetail', packSnorm8x4) as Int8Array,
          indices: mesh.geometry.index?.array as Uint16Array | Uint32Array,
        };
        mesh.geometry.computeBoundingBox();
        mesh.geometry.computeBoundingSphere();
        const { min, max } = mesh.geometry.boundingBox as THREE.Box3;
        const { center, radius } = mesh.geometry.boundingSphere as THREE.Sphere;
        result.box = [min.x, min.y, min.z, max.x, max.y, max.z];
        result.sphere = [center.x, center.y, center.z, radius];
        mesh.geometry.dispose();
      }
      scope.postMessage(
        result,
        result.geometry
          ? Object.values(result.geometry).map((array) => array.buffer as ArrayBuffer)
          : [],
      );
    } catch (error) {
      scope.postMessage({ id: request.id, error: (error as Error).message } satisfies Result);
    }
  };
  scope.addEventListener('message', (event) => {
    withTerrainMeshSimplifier(simplifier, (ready) => handle(event.data as Request, ready));
  });
}

/**
 * Remove and return the queued job the view needs soonest (lowest `priority`, the first queued
 * among equals): a worker's next job is chosen when it starts, not when it was requested.
 */
export function takeMostUrgent<T>(
  queue: T[],
  priorityOf: (job: T) => (() => number) | undefined,
): T | undefined {
  let best = 0;
  let bestPriority = Number.POSITIVE_INFINITY;
  for (let i = 0; i < queue.length; i++) {
    const priority = priorityOf(queue[i] as T)?.() ?? 0;
    if (priority < bestPriority) {
      best = i;
      bestPriority = priority;
    }
  }
  return queue.splice(best, 1)[0];
}

/** One active job per worker; aborted queued jobs never perform expensive draping. */
export function createTerrainLandcoverWorkerBridge(
  worker: TerrainLandcoverWorker,
): TerrainLandcoverGenerator {
  interface Job {
    request: Request;
    signal: AbortSignal;
    resolve: (value: THREE.Object3D | undefined) => void;
    reject: (error: Error) => void;
    options: TerrainSemanticMeshOptions;
    priority: (() => number) | undefined;
    cleanup: () => void;
  }
  const queue: Job[] = [];
  let active: Job | undefined;
  let nextId = 1;
  let disposed = false;
  /** Set once the worker is lost (see worker-errors.ts). */
  let failure: Error | undefined;
  let answered = false;
  // Match the in-thread landcover material; custom materials remain on the rendering thread.
  const material = createTerrainGroundMaterial({ agriculture: true, strength: 0 });
  const pump = (): void => {
    if (active || disposed || failure) return;
    while (queue.length) {
      const job = takeMostUrgent(queue, (queued) => queued.priority) as Job;
      if (job.signal.aborted) {
        job.cleanup();
        job.resolve(undefined);
        continue;
      }
      active = job;
      worker.postMessage(job.request, [job.request.ground.samples.buffer]);
      return;
    }
  };
  const receive = (event: { data?: unknown }): void => {
    const result = event.data as Result;
    const job = active;
    answered = true;
    if (!job || result.id !== job.request.id) return;
    active = undefined;
    job.cleanup();
    if (job.signal.aborted || disposed) job.resolve(undefined);
    else if (result.error) job.reject(new Error(result.error));
    else if (result.raster) {
      const mesh = landcoverRasterMesh(result.raster, job.request.context, job.options);
      job.resolve(mesh);
    } else if (!result.geometry) job.resolve(undefined);
    else {
      const data = result.geometry;
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(data.positions, 3));
      geometry.setAttribute('normal', compactAttribute(data.normals));
      geometry.setAttribute('color', compactAttribute(data.colors));
      geometry.setAttribute(
        'agricultureRows',
        data.agricultureRows instanceof Uint8Array
          ? compactAttribute(data.agricultureRows)
          : new THREE.BufferAttribute(data.agricultureRows, 4),
      );
      geometry.setAttribute('agricultureSoil', compactAttribute(data.agricultureSoil));
      geometry.setAttribute('landcoverBlend', compactAttribute(data.landcoverBlend));
      geometry.setAttribute('landcoverDetail', compactAttribute(data.landcoverDetail));
      geometry.setIndex(new THREE.BufferAttribute(data.indices, 1));
      if (result.parts) setTerrainMeshParts(geometry, result.parts);
      const { box, sphere } = result;
      if (box && sphere) {
        geometry.boundingBox = new THREE.Box3(
          new THREE.Vector3(box[0], box[1], box[2]),
          new THREE.Vector3(box[3], box[4], box[5]),
        );
        geometry.boundingSphere = new THREE.Sphere(
          new THREE.Vector3(sphere[0], sphere[1], sphere[2]),
          sphere[3],
        );
      }
      const mesh = new THREE.Mesh(geometry, job.options.materials?.landcover ?? material);
      markTerrainGroundSurface(mesh);
      mesh.name = 'semantic:landcover';
      mesh.receiveShadow = true;
      mesh.userData.shadowCaster = false;
      mesh.renderOrder = 1;
      mesh.userData.terrainOwnedGeometry = true;
      // Read by collision and by cuts, which both ask for it back (`recoverGeometry`).
      markRecoverable(geometry);
      job.resolve(mesh);
    }
    pump();
  };
  const fail = (event: TerrainWorkerErrorEvent): void => {
    const error = new Error(event.message ?? 'Terrain landcover worker failed');
    const failed = active ? [active] : [];
    active = undefined;
    if (terrainWorkerLost(event, answered)) {
      failure = error;
      failed.push(...queue.splice(0));
    }
    for (const job of failed) {
      job.cleanup();
      job.reject(error);
    }
    pump();
  };
  worker.addEventListener('message', receive);
  worker.addEventListener('error', fail);
  return {
    generate(tile, context, options) {
      if (disposed || context.signal.aborted) return Promise.resolve(undefined);
      // Not `undefined`, which says the tile has no land cover.
      if (failure) return Promise.reject(failure);
      const {
        heightfield,
        signal,
        admission: _admission,
        priority,
        sampleSourceHeight: _sampleSourceHeight,
        refinement: _refinement,
        ...rest
      } = context;
      const packet = terrainSemanticTilePacket(tile);
      const raster = landcoverRasterSize(
        options.landcoverRaster,
        context.address.level,
        context.pyramid.maxLevel,
      );
      const request: Request = {
        id: nextId++,
        ...(packet
          ? { packet }
          : raster !== undefined
            ? { tile: { ...tile, water: [] } }
            : { tile: { ...tile, buildings: [], transportation: [], water: [] } }),
        ...(raster !== undefined ? { raster } : {}),
        context: rest,
        ground: {
          samples: heightfield.copySamples(),
          cols: heightfield.cols,
          rows: heightfield.rows,
          origin: heightfield.origin,
          worldSize: heightfield.worldSize,
          height: heightfield.heightRange,
        },
        options: {
          ...(options.landcoverColors ? { landcoverColors: options.landcoverColors } : {}),
          ...(options.landcoverPaletteAreas
            ? { landcoverPaletteAreas: options.landcoverPaletteAreas }
            : {}),
          ...(options.landcoverDetail ? { landcoverDetail: options.landcoverDetail } : {}),
          ...(options.landcoverOffset !== undefined
            ? { landcoverOffset: options.landcoverOffset }
            : {}),
          ...(options.landcoverRaster ? { landcoverRaster: options.landcoverRaster } : {}),
          ...(options.steepGround ? { steepGround: options.steepGround } : {}),
          // A packet carries the buildings, measured in the worker; else coverage travels.
          ...(options.urbanGround
            ? {
                urbanGround: {
                  ...options.urbanGround,
                  ...(packet === undefined
                    ? { coverage: options.urbanGround.coverage ?? terrainUrbanGroundCoverage(tile) }
                    : {}),
                },
              }
            : {}),
          // Likewise the airfield paving, which reads the ways and buildings left behind.
          ...(options.airfieldGround
            ? {
                airfieldGround: {
                  ...options.airfieldGround,
                  ...(packet === undefined && options.airfieldGround.paving === undefined
                    ? airfieldPavingOf(tile, rest.tileSize, options.airfieldGround)
                    : {}),
                },
              }
            : {}),
        },
      };
      return new Promise((resolve, reject) => {
        const abort = (): void => {
          resolve(undefined);
        };
        signal.addEventListener('abort', abort, { once: true });
        queue.push({
          request,
          signal,
          options,
          priority,
          resolve,
          reject,
          cleanup: () => signal.removeEventListener('abort', abort),
        });
        pump();
      });
    },
    dispose() {
      disposed = true;
      worker.removeEventListener('message', receive);
      worker.removeEventListener('error', fail);
      worker.terminate();
      for (const job of [...(active ? [active] : []), ...queue]) {
        job.cleanup();
        job.resolve(undefined);
      }
      active = undefined;
      queue.length = 0;
      material.dispose();
    },
  };
}

/** `{ paving }` measured from `tile`, or nothing when it holds no airfield. */
function airfieldPavingOf(
  tile: TerrainSemanticTile,
  tileSize: number,
  airfield: NonNullable<TerrainSemanticMeshOptions['airfieldGround']>,
): { paving?: ReturnType<typeof terrainAirfieldPaving> } {
  const paving = terrainAirfieldPaving(tile, tileSize, airfield);
  return paving !== undefined ? { paving } : {};
}
