import {
  InstanceBatch,
  markRecoverable,
  markUploadOnly,
  type RenderParts,
  SMALL_CASTER,
} from '@bendyline/molen-client/instancing';
import { createParkedVehicleBatch } from '@bendyline/molen-client/vehicles';
import type { FontLibrary } from '@bendyline/molen-materials/text';
import type { VehiclePlacement } from '@bendyline/molen-schema';
/** Off-thread road topology, parking inference, terrain draping and fixture placement. */
import * as THREE from 'three';
import { isAircraftPavementMesh, tagAirportPavement } from './airport-surfaces';
import {
  compactAttribute,
  packSnorm8x4,
  packSurfaceDetail,
  packUnorm8x4,
} from './compact-attributes';
import { curbCarsNear } from './curb-parking';
import { createFixtureMaterial } from './fixture-material';
import {
  markTerrainGroundSurfaceKind,
  type TerrainGroundSurfaceKind,
  terrainGroundSurfaceKind,
} from './ground-cutout';
import { Heightfield } from './heightfield';
import { type TerrainLandcoverWorker, takeMostUrgent } from './landcover-worker';
import { TERRAIN_PAVEMENT } from './linear-features';
import {
  levelTerrainMesh,
  setTerrainMeshParts,
  type TerrainMeshSimplifier,
  withTerrainMeshSimplifier,
} from './mesh-levels';
import type { TerrainPyramidTileLayerContext } from './pyramid-stream';
import type { TerrainRouteShieldLibrary } from './route-shields';
import {
  type TerrainSemanticTilePacket,
  terrainSemanticTileFromPacket,
  terrainSemanticTilePacket,
} from './semantic-packet';
import type { TerrainSemanticTile } from './semantic-types';
import {
  castStructureShadow,
  createTerrainSurfaceObject,
  disposeTerrainSurfaceObject,
  markTerrainSurfaceDetail,
  type TerrainSurfaceGenerator,
  type TerrainSurfaceStats,
} from './surface-client';
import {
  appendTerrainSignGlow,
  appendTerrainStreetLights,
  type TerrainStreetLight,
} from './surface-lights';
import { appendTerrainRailLamps, type TerrainRailLamp } from './surface-rail';
import type { SurfaceSign } from './surface-sign-mesh';
import { appendTerrainSignalLenses, type TerrainSignalHead } from './surface-signals';
import type { TerrainParkedVehicle, TerrainSurfaceOptions } from './surface-styles';
import { tagTerrainObject } from './tagged-objects';
import { type TerrainWorkerErrorEvent, terrainWorkerLost } from './worker-errors';

export type TerrainSurfaceWorker = TerrainLandcoverWorker;

interface Request {
  id: number;
  /** The tile as the packet it arrived in (see terrainSemanticTilePacket), else the tile itself:
   * cloning a decoded town tile whole cost the main thread 5-10 ms. */
  packet?: TerrainSemanticTilePacket;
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
  options: Omit<TerrainSurfaceOptions, 'fonts' | 'routeShields'>;
  /** Sent once per change, not per tile. Empty update clears the library. */
  fontUpdate?: { fonts?: FontLibrary };
  shieldUpdate?: { routeShields?: TerrainRouteShieldLibrary };
  /**
   * The kinds the tile may park (`details.parkedVehicles`), by number, and the list itself the
   * first time: see `rememberFleet`.
   */
  fleet?: { id: number; vehicles?: readonly TerrainParkedVehicle[] };
}

/** A placement as it crosses: its spec as an index into the request's fleet, when it is of it. */
type SentPlacement = Omit<VehiclePlacement, 'spec'> & { spec: number | VehiclePlacement['spec'] };

/** Fleets either side of a worker keeps: a view meets a region's or two. */
const KEPT_FLEETS = 12;

/**
 * Keep a fleet, forgetting the oldest past `KEPT_FLEETS`. The page and the worker do the same in
 * the same order, so each knows what the other still has. A model's spec lists hundreds of points
 * to test for a crash; a regional fleet was cloned with every tile, a few milliseconds of the
 * page's time, and each tile's cars came back with specs of their own, kept while it showed.
 */
function rememberFleet<K, V>(fleets: Map<K, V>, key: K, value: V): void {
  fleets.set(key, value);
  if (fleets.size > KEPT_FLEETS) fleets.delete(fleets.keys().next().value as K);
}

interface MeshData {
  name: string;
  castShadow: boolean;
  /** A raised road's structure, which casts though its group does not (`castStructureShadow`). */
  structure?: boolean;
  /** Casts near the camera (`SMALL_CASTER`). */
  smallCaster?: boolean;
  pavement?: boolean;
  /**
   * How the mesh was marked as ground that openings cut, as built (`terrainGroundSurfaceKind`).
   * The marks are the worker's own: unless they come back with the mesh, no bore, landmark or
   * other opening cuts roads or rail beds built here, as they cut those built on the page.
   */
  surface?: TerrainGroundSurfaceKind;
  positions?: Float32Array;
  /** Packed normals and colors (compact-attributes.ts): normalized bytes, four per vertex. */
  normals?: Int8Array;
  colors?: Uint8Array;
  /** Packed where its values have room (`packSurfaceDetail`). */
  surfaceDetail?: Float32Array | Int16Array;
  /** Present for welded meshes, whose triangles share vertices. */
  index?: Uint16Array | Uint32Array;
  /** A large mesh's parts and their coarser versions (mesh-levels.ts). */
  parts?: RenderParts;
  matrices?: Float32Array;
  instanceColors?: Float32Array;
  /** Precompute culling bounds off-thread; avoid walking large buffers on first render. */
  sphere: [number, number, number, number];
  /** A mesh's box, too: a flat kilometer's sphere reaches as far up as it does across. */
  box?: [number, number, number, number, number, number];
}

interface Result {
  id: number;
  meshes?: MeshData[];
  stats?: TerrainSurfaceStats;
  style?: string;
  inferredParkingAreas?: number;
  vehicles?: SentPlacement[];
  /** Curbside cars: instanced with `vehicles`, offered as entities only near the player. */
  curbVehicles?: SentPlacement[];
  signalHeads?: TerrainSignalHead[];
  streetLights?: TerrainStreetLight[];
  roadSigns?: SurfaceSign[];
  railLamps?: TerrainRailLamp[];
  error?: string;
}

/** Meshes given parts and coarser versions: the ones that lie along a tile's streets. */
const LEVELED =
  /^(surface:(edges|markings|rail-bed)|semantic:transportation|surfaces:(bridges|approach-supports))$/;

/**
 * Install on a module worker. Three.js supplies CPU geometry utilities only; no WebGL is used.
 * With a `simplifier` (meshoptimizer's `MeshoptSimplifier`), streets far off are drawn with fewer
 * triangles (see mesh-levels.ts).
 */
export function installTerrainSurfaceWorker(
  scope: Pick<TerrainSurfaceWorker, 'postMessage' | 'addEventListener'>,
  readPacket: typeof terrainSemanticTileFromPacket = terrainSemanticTileFromPacket,
  simplifier?: TerrainMeshSimplifier,
): void {
  let fonts: FontLibrary | undefined;
  let routeShields: TerrainRouteShieldLibrary | undefined;
  const fleets = new Map<number, readonly TerrainParkedVehicle[]>();
  const handle = (request: Request, simplify: TerrainMeshSimplifier | undefined): void => {
    let object: THREE.Group | undefined;
    try {
      if (request.fontUpdate) fonts = request.fontUpdate.fonts;
      if (request.shieldUpdate) routeShields = request.shieldUpdate.routeShields;
      const { fleet } = request;
      if (fleet?.vehicles) rememberFleet(fleets, fleet.id, fleet.vehicles);
      const parkedVehicles = fleet && fleets.get(fleet.id);
      const sent = (placements: readonly VehiclePlacement[]): SentPlacement[] =>
        placements.map((placement) => {
          const at = parkedVehicles?.findIndex(({ spec }) => spec === placement.spec) ?? -1;
          return at < 0 ? placement : { ...placement, spec: at };
        });
      const ground = request.ground;
      object = createTerrainSurfaceObject(
        request.packet ? readPacket(request.packet) : (request.tile as TerrainSemanticTile),
        {
          ...request.context,
          heightfield: new Heightfield(ground.samples, ground.cols, ground.rows, {
            ...ground,
            validated: true,
          }),
          signal: new AbortController().signal,
        },
        {
          ...request.options,
          ...(parkedVehicles ? { details: { ...request.options.details, parkedVehicles } } : {}),
          fonts,
          routeShields,
        },
        undefined,
        false,
      );
      const transfer: ArrayBuffer[] = [];
      const meshes = object.children
        .filter(
          (child) =>
            !child.name.startsWith('surface:signal-') && !child.name.startsWith('surface:night-'),
        )
        .map((child): MeshData => {
          const mesh = child as THREE.Mesh;
          const instances = mesh as THREE.InstancedMesh;
          let sphere: THREE.Sphere;
          const data: MeshData = {
            name: mesh.name,
            castShadow: mesh.castShadow,
            ...(mesh.userData.shadowCaster === true ? { structure: true } : {}),
            ...(mesh.userData[SMALL_CASTER] === true ? { smallCaster: true } : {}),
            sphere: [0, 0, 0, 0],
          };
          if (instances.isInstancedMesh) {
            instances.computeBoundingSphere();
            sphere = instances.boundingSphere as THREE.Sphere;
            data.matrices = instances.instanceMatrix.array as Float32Array;
            data.instanceColors = instances.instanceColor?.array as Float32Array;
            transfer.push(data.matrices.buffer as ArrayBuffer);
            if (data.instanceColors) transfer.push(data.instanceColors.buffer as ArrayBuffer);
          } else {
            if (simplify !== undefined && LEVELED.test(mesh.name)) {
              const parts = levelTerrainMesh(mesh.geometry, simplify, {
                shadow: data.structure === true,
              });
              if (parts !== undefined) data.parts = parts;
            }
            mesh.geometry.computeBoundingSphere();
            sphere = mesh.geometry.boundingSphere as THREE.Sphere;
            mesh.geometry.computeBoundingBox();
            const { min, max } = mesh.geometry.boundingBox as THREE.Box3;
            data.box = [min.x, min.y, min.z, max.x, max.y, max.z];
            data.positions = mesh.geometry.getAttribute('position').array as Float32Array;
            const normal = mesh.geometry.getAttribute('normal');
            const color = mesh.geometry.getAttribute('color');
            data.normals = packSnorm8x4(normal.array, normal.itemSize);
            data.colors = packUnorm8x4(color.array, color.itemSize);
            transfer.push(
              data.positions.buffer as ArrayBuffer,
              data.normals.buffer as ArrayBuffer,
              data.colors.buffer as ArrayBuffer,
            );
            const index = mesh.geometry.index?.array;
            if (index instanceof Uint16Array || index instanceof Uint32Array) {
              data.index = index;
              transfer.push(index.buffer as ArrayBuffer);
            }
            const detail = mesh.geometry.getAttribute('surfaceDetail');
            if (detail) {
              data.surfaceDetail =
                packSurfaceDetail(detail.array) ?? (detail.array as Float32Array);
              transfer.push(data.surfaceDetail.buffer as ArrayBuffer);
            }
            if (mesh.userData[TERRAIN_PAVEMENT] === true) data.pavement = true;
            const surface = terrainGroundSurfaceKind(mesh);
            if (surface) data.surface = surface;
          }
          data.sphere = [sphere.center.x, sphere.center.y, sphere.center.z, sphere.radius];
          return data;
        });
      scope.postMessage(
        {
          id: request.id,
          meshes,
          stats: object.userData.surfaceStats as TerrainSurfaceStats,
          style: object.userData.surfaceStyle as string,
          inferredParkingAreas: object.userData.inferredParkingAreas as number,
          vehicles: sent(object.userData.vehicles as VehiclePlacement[]),
          curbVehicles: sent(object.userData.curbVehicles as VehiclePlacement[]),
          signalHeads: object.userData.trafficSignalHeads as TerrainSignalHead[],
          streetLights: object.userData.streetLights as TerrainStreetLight[],
          roadSigns: object.userData.roadSigns as SurfaceSign[],
          railLamps: object.userData.railLamps as TerrainRailLamp[],
        } satisfies Result,
        transfer,
      );
    } catch (error) {
      scope.postMessage({ id: request.id, error: (error as Error).message } satisfies Result);
    } finally {
      if (object) disposeTerrainSurfaceObject(object);
    }
  };
  scope.addEventListener('message', (event) => {
    withTerrainMeshSimplifier(simplifier, (ready) => handle(event.data as Request, ready));
  });
}

/** One active job; queue cancellation drops stale work before copying or transferring heights. */
/**
 * Surface generation over several workers, each tile to the one with the fewest in flight. A
 * streamed tile's roads, markings and parked cars wait for its surface; one worker for a whole
 * view held a fast aircraft's buildings back by seconds.
 */
export function createTerrainSurfaceWorkerPool(
  workers: readonly TerrainSurfaceWorker[],
): TerrainSurfaceGenerator {
  if (workers.length === 0) throw new Error('A terrain surface worker pool needs a worker');
  const members = workers.map((worker) => ({
    bridge: createTerrainSurfaceWorkerBridge(worker),
    busy: 0,
  }));
  return {
    generate(tile, context, options) {
      let target = members[0] as (typeof members)[number];
      for (const member of members) if (member.busy < target.busy) target = member;
      target.busy++;
      return target.bridge.generate(tile, context, options).finally(() => {
        target.busy--;
      });
    },
    dispose(): void {
      for (const member of members) member.bridge.dispose();
    },
  };
}

export function createTerrainSurfaceWorkerBridge(
  worker: TerrainSurfaceWorker,
): TerrainSurfaceGenerator {
  interface Job {
    id: number;
    tile: TerrainSemanticTile;
    context: TerrainPyramidTileLayerContext;
    options: TerrainSurfaceOptions;
    resolve: (value: THREE.Group | undefined) => void;
    reject: (error: Error) => void;
    cleanup: () => void;
  }
  const queue: Job[] = [];
  let active: Job | undefined;
  let nextId = 1;
  let disposed = false;
  /** Set once the worker is lost (see worker-errors.ts). */
  let failure: Error | undefined;
  let answered = false;
  /** Send the fonts and shields whether or not they were sent: what the worker kept is unknown. */
  let resend = false;
  let sentFonts: FontLibrary | undefined;
  let sentShields: TerrainRouteShieldLibrary | undefined;
  /** The fleets the worker has, by the host's list. */
  const sentFleets = new Map<readonly TerrainParkedVehicle[], number>();
  let nextFleet = 1;
  const material = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.96,
    side: THREE.DoubleSide,
  });
  const fixtureMaterial = createFixtureMaterial();
  const box = new THREE.BoxGeometry(1, 1, 1);
  const pump = (): void => {
    if (active || disposed || failure) return;
    while (queue.length) {
      const job = takeMostUrgent(queue, (queued) => queued.context.priority) as Job;
      if (job.context.signal.aborted) {
        job.cleanup();
        job.resolve(undefined);
        continue;
      }
      const {
        heightfield,
        signal: _signal,
        admission: _admission,
        priority: _priority,
        sampleSourceHeight: _sampleSourceHeight,
        refinement: _refinement,
        ...context
      } = job.context;
      const { fonts, routeShields, ...options } = job.options;
      const parkedVehicles = options.details?.parkedVehicles;
      const known = parkedVehicles && sentFleets.get(parkedVehicles);
      const fleet = parkedVehicles && {
        id: known ?? nextFleet++,
        ...(known === undefined ? { vehicles: parkedVehicles } : {}),
      };
      if (options.details && parkedVehicles) {
        const { parkedVehicles: _parkedVehicles, ...details } = options.details;
        options.details = details;
      }
      const request: Request = {
        id: job.id,
        ...((packet) => (packet ? { packet } : { tile: job.tile }))(
          terrainSemanticTilePacket(job.tile),
        ),
        context,
        ground: {
          samples: heightfield.copySamples(),
          cols: heightfield.cols,
          rows: heightfield.rows,
          origin: heightfield.origin,
          worldSize: heightfield.worldSize,
          height: heightfield.heightRange,
        },
        options,
        ...(resend || fonts !== sentFonts ? { fontUpdate: { fonts } } : {}),
        ...(resend || routeShields !== sentShields ? { shieldUpdate: { routeShields } } : {}),
        ...(fleet ? { fleet } : {}),
      };
      active = job;
      try {
        worker.postMessage(request, [request.ground.samples.buffer]);
        resend = false;
        sentFonts = fonts;
        sentShields = routeShields;
        if (parkedVehicles && fleet?.vehicles) rememberFleet(sentFleets, parkedVehicles, fleet.id);
        return;
      } catch (error) {
        active = undefined;
        job.cleanup();
        job.reject(error as Error);
      }
    }
  };
  const receive = (event: { data?: unknown }): void => {
    const result = event.data as Result;
    const job = active;
    answered = true;
    if (!job || result.id !== job.id) return;
    active = undefined;
    job.cleanup();
    if (job.context.signal.aborted || disposed) job.resolve(undefined);
    else if (result.error) job.reject(new Error(result.error));
    else {
      // Building the group (and baking its parked cars) is admitted with the tile's other
      // main-thread work: results from several workers arrived together, unbudgeted.
      const admission = job.context.admission;
      if (admission === undefined) job.resolve(assemble(job, result));
      else
        admission
          .run(() => assemble(job, result), {
            signal: job.context.signal,
            label: 'surface-assembly',
          })
          .then(job.resolve, (error: Error) =>
            job.context.signal.aborted ? job.resolve(undefined) : job.reject(error),
          );
    }
    pump();
  };
  /** Placements as the worker made them, each with its fleet's own spec. */
  const placed = (job: Job, sent: readonly SentPlacement[] | undefined): VehiclePlacement[] =>
    (sent ?? []).map(({ spec, ...placement }) => ({
      ...placement,
      spec:
        typeof spec === 'number'
          ? (job.options.details?.parkedVehicles?.[spec] as TerrainParkedVehicle).spec
          : spec,
    }));
  const assemble = (job: Job, result: Result): THREE.Group => {
    const group = new THREE.Group();
    group.name = 'semantic:surfaces';
    group.userData.shadowCaster = false;
    group.userData.surfaceStats = result.stats;
    group.userData.roadSigns = result.roadSigns ?? [];
    group.userData.surfaceStyle = result.style;
    group.userData.inferredParkingAreas = result.inferredParkingAreas;
    const vehicles = placed(job, result.vehicles);
    group.userData.vehicles = vehicles;
    // As surface-client builds it: curbside cars become entities only near the player.
    const curbVehicles = placed(job, result.curbVehicles);
    group.userData.curbVehicles = curbVehicles;
    if (curbVehicles.length)
      group.userData.vehiclesNear = (position: readonly [number, number, number]) =>
        curbCarsNear(curbVehicles, position);
    if (vehicles.length || curbVehicles.length) tagTerrainObject('parked-vehicles', group);
    for (const data of result.meshes ?? []) {
      const sphere = new THREE.Sphere(
        new THREE.Vector3(data.sphere[0], data.sphere[1], data.sphere[2]),
        data.sphere[3],
      );
      let mesh: THREE.Mesh;
      if (data.matrices) {
        // Zero initial instances avoids allocating/initializing matrices we will replace.
        const instances = new InstanceBatch(box, fixtureMaterial, 0);
        instances.setInstanceMatrices(data.matrices);
        instances.count = data.matrices.length / 16;
        if (data.instanceColors)
          instances.instanceColor = new THREE.InstancedBufferAttribute(data.instanceColors, 3);
        instances.boundingSphere = sphere;
        instances.userData.terrainOwnedInstances = true;
        mesh = instances;
      } else {
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute(
          'position',
          new THREE.BufferAttribute(data.positions as Float32Array, 3),
        );
        geometry.setAttribute('normal', compactAttribute(data.normals as Int8Array));
        geometry.setAttribute('color', compactAttribute(data.colors as Uint8Array));
        if (data.surfaceDetail)
          geometry.setAttribute(
            'surfaceDetail',
            data.surfaceDetail instanceof Int16Array
              ? compactAttribute(data.surfaceDetail)
              : new THREE.BufferAttribute(data.surfaceDetail, 4),
          );
        if (data.index) geometry.setIndex(new THREE.BufferAttribute(data.index, 1));
        if (data.parts) setTerrainMeshParts(geometry, data.parts);
        geometry.boundingSphere = sphere;
        if (data.box)
          geometry.boundingBox = new THREE.Box3(
            new THREE.Vector3(data.box[0], data.box[1], data.box[2]),
            new THREE.Vector3(data.box[3], data.box[4], data.box[5]),
          );
        mesh = new THREE.Mesh(geometry, material);
        mesh.userData.terrainOwnedGeometry = true;
        if (data.pavement) mesh.userData[TERRAIN_PAVEMENT] = true;
        if (data.surface) markTerrainGroundSurfaceKind(mesh, data.surface);
        // Signs, street names, rails and bridge parts are drawn and collided with, never cut:
        // only a shader reads their shading again. Ground and paving are cut (ground-cutout.ts).
        else markUploadOnly(geometry, ['normal', 'color', 'surfaceDetail']);
        // The rest is read near the player (collision) or by a cut, which both ask for it back
        // (`recoverGeometry`). Airport paving is sampled straight from its arrays.
        if (!isAircraftPavementMesh(data.name)) markRecoverable(geometry);
      }
      mesh.name = data.name;
      mesh.castShadow = data.castShadow;
      if (data.structure) castStructureShadow(mesh);
      if (data.smallCaster) mesh.userData[SMALL_CASTER] = true;
      mesh.receiveShadow = true;
      if (isAircraftPavementMesh(data.name)) tagAirportPavement(mesh);
      group.add(mesh);
    }
    if (vehicles.length || curbVehicles.length)
      group.add(createParkedVehicleBatch([...vehicles, ...curbVehicles], job.context.origin));
    appendTerrainSignalLenses(group, result.signalHeads ?? []);
    appendTerrainStreetLights(group, result.streetLights ?? [], job.context);
    appendTerrainRailLamps(group, result.railLamps ?? []);
    appendTerrainSignGlow(group);
    markTerrainSurfaceDetail(group);
    return group;
  };
  const fail = (event: TerrainWorkerErrorEvent): void => {
    const error = new Error(event.message ?? 'Terrain surface worker failed');
    const failed = active ? [active] : [];
    active = undefined;
    if (terrainWorkerLost(event, answered)) {
      failure = error;
      failed.push(...queue.splice(0));
    } else {
      // The exception may have come before it kept what the job carried.
      resend = true;
      sentFleets.clear();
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
      if (failure) return Promise.reject(failure);
      if (disposed || context.signal.aborted) return Promise.resolve(undefined);
      return new Promise((resolve, reject) => {
        const abort = (): void => {
          const index = queue.indexOf(job);
          if (index !== -1) queue.splice(index, 1);
          job.cleanup();
          resolve(undefined);
        };
        const job: Job = {
          id: nextId++,
          tile,
          context,
          options,
          resolve,
          reject,
          cleanup: () => context.signal.removeEventListener('abort', abort),
        };
        context.signal.addEventListener('abort', abort, { once: true });
        queue.push(job);
        pump();
      });
    },
    dispose() {
      if (disposed) return;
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
      fixtureMaterial.dispose();
      box.dispose();
    },
  };
}
