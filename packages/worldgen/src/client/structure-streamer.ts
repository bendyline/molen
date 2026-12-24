import { disposeInstancedLater, markRenderBoundsChanged } from '@bendyline/molen-client/instancing';
import type { AssetBounds, AssetRuntimeLod, AssetRuntimeLods } from '@bendyline/molen-schema';
import * as THREE from 'three';
import type { ModelNight } from '../kernel/model-night';
import {
  type StructureAcquireOptions,
  type StructureInstanceOptions,
  type StructureModel,
  StructureModelLibrary,
  type StructureModelLibraryOptions,
  type StructureModelSource,
} from './structure-models';

export interface StructureStreamingBudget {
  maxCpuBytes: number;
  maxGpuBytes: number;
  /** Separate shared worldgen texture footprint estimate, including GPU mipmaps. */
  maxTextureBytes: number;
  /** Raw skyline bytes: conservative even when the host does not compress HTTP responses. */
  maxInitialBytes: number;
  maxTriangles: number;
  maxDrawCalls: number;
  concurrency: number;
  frameBudgetMs: number;
  keepAliveMs: number;
  upgradeDelayMs: number;
}

/**
 * Whether landmarks get the phone budget: a touch-first device (a coarse primary pointer, the test
 * the host binding's memory budget uses) or one reporting 4 GiB or less. A laptop with a touch screen still
 * has a fine primary pointer. Counting any touch point as a phone held such a desktop to the phone
 * draw-call budget, which kept a city's landmarks on their skylines.
 */
export function structureStreamingMobile(): boolean {
  const memory =
    typeof navigator === 'undefined'
      ? undefined
      : (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  return coarse || (memory ?? 8) <= 4;
}

export function structureStreamingBudget(mobile: boolean): StructureStreamingBudget {
  return {
    maxCpuBytes: mobile ? 64_000_000 : 192_000_000,
    maxGpuBytes: mobile ? 64_000_000 : 192_000_000,
    maxTextureBytes: mobile ? 16_000_000 : 48_000_000,
    maxInitialBytes: mobile ? 3_000_000 : 6_000_000,
    maxTriangles: mobile ? 350_000 : 1_000_000,
    // The skylines come out of this first, one draw per material, counted twice for the shadow
    // pass. Istanbul's old town places 86 landmarks, whose skylines alone fill 400, and central
    // London's need about 440: 400 left every landmark there on its skyline, seen from 50 m.
    maxDrawCalls: mobile ? 100 : 800,
    concurrency: mobile ? 2 : 4,
    frameBudgetMs: mobile ? 2 : 4,
    keepAliveMs: 5000,
    upgradeDelayMs: 1000,
  };
}

export interface StructureLodManifest {
  bounds: AssetBounds;
  runtimeLods: AssetRuntimeLods;
}
export interface StructureStreamingView {
  position: readonly [number, number, number];
  direction?: readonly [number, number, number];
  /** Degrees. */
  verticalFov: number;
  viewportHeight: number;
  maxPixelError?: number;
}
export interface StructureStreamingOptions extends StructureModelLibraryOptions {
  mobile?: boolean;
  budget?: Partial<StructureStreamingBudget>;
  /** Prepare replacement GPU resources before publishing; old instances remain visible. */
  prepareObject?: (
    object: THREE.Object3D,
    signal: AbortSignal,
    parent: THREE.Object3D,
  ) => Promise<void>;
  /**
   * Called for each level of a placement the streamer drops (a level replaced by another, one
   * prepared but never shown, a placement released or evicted), before it is disposed. Objects
   * `prepare` registered with a host (water a walker swims in, ground openings) leave the host's
   * lists here. A replaced level is no longer under the placement's parent, so whatever retires
   * that parent never reaches it.
   */
  retireObject?: (object: THREE.Object3D) => void;
  clock?: () => number;
}
export interface StructureStreamingStats {
  assets: number;
  loading: number;
  queued: number;
  cpuBytes: number;
  gpuBytes: number;
  reservedCpuBytes: number;
  reservedGpuBytes: number;
  skylineBytes: number;
  sharedTextureBytes?: number;
  triangles: number;
  drawCalls: number;
  upgrades: number;
  evicted: number;
  failed: number;
  levels: Record<string, number>;
}
interface Ready {
  model: StructureModel;
  level: number;
  key: string;
}
interface Instance {
  root: THREE.Group;
  options: StructureInstanceOptions;
  child: THREE.Object3D;
}
interface Slot {
  ref: string;
  refs: number;
  manifest?: StructureLodManifest;
  handle?: StructureModel;
  initial?: Promise<StructureModel>;
  ready: Map<number, Ready>;
  instances: Set<Instance>;
  current: number;
  desired: number;
  lastUsed: number;
  retryAt: number;
  job?: Job;
  publication?: AbortController;
  hint?: readonly [number, number, number];
  /** The first acquirer's night look, for every level it loads. */
  night?: ModelNight;
}
interface Job {
  slot: Slot;
  level: number;
  controller: AbortController;
  resolve: (ready: Ready) => void;
  reject: (error: unknown) => void;
  started: boolean;
}
const aborted = () => new DOMException('Landmark request cancelled', 'AbortError');

/** The detail levels a viewer can hold a landmark at with `StructureLodStreamer.pin`. */
export type StructurePinLevel = 'district' | 'street' | 'closeup';
const PIN_LEVELS: Record<StructurePinLevel, number> = { district: 1, street: 2, closeup: 3 };

/**
 * Instances of `slot` the renderer draws: none of their ancestors is hidden. The terrain's warm
 * cache keeps regions that left the view resident but hidden, each with its landmark instances,
 * and a flight leaves one such region behind for every level it passes. Charging those to the draw and
 * triangle budgets as if drawn held the landmarks around them on their skylines.
 */
function drawnInstances(slot: Slot): number {
  let count = 0;
  for (const instance of slot.instances) {
    let drawn = true;
    for (let object: THREE.Object3D | null = instance.root; object; object = object.parent)
      if (!object.visible) {
        drawn = false;
        break;
      }
    if (drawn) count++;
  }
  return count;
}

function disposeInstance(root: THREE.Object3D): void {
  root.traverse((object) => {
    const mesh = object as THREE.InstancedMesh;
    // No longer drawn: a few at a time, as three's dispose of each walks every geometry drawn.
    if (mesh.isInstancedMesh) disposeInstancedLater(mesh);
    if (mesh.isMesh && mesh.userData.worldgenOwnedGeometry === true) mesh.geometry.dispose();
  });
}

/** Geometry accounting matches Three's actual upload keys, including mixed-type interleaving. */
export function structureGeometryBytes(roots: Iterable<THREE.Object3D>): {
  cpuBytes: number;
  gpuBytes: number;
} {
  const cpu = new Set<ArrayBufferLike>();
  const gpu = new Set<THREE.BufferAttribute | THREE.InterleavedBuffer>();
  const add = (
    attribute: THREE.BufferAttribute | THREE.InterleavedBufferAttribute | null,
  ): void => {
    if (!attribute) return;
    const data = 'isInterleavedBufferAttribute' in attribute ? attribute.data : attribute;
    cpu.add(data.array.buffer);
    gpu.add(data);
  };
  for (const root of roots)
    root.traverse((object) => {
      const mesh = object as THREE.InstancedMesh;
      if (!mesh.isMesh) return;
      for (const attribute of Object.values(mesh.geometry.attributes)) add(attribute);
      add(mesh.geometry.index);
      if (mesh.isInstancedMesh) {
        add(mesh.instanceMatrix);
        add(mesh.instanceColor);
      }
    });
  return {
    cpuBytes: [...cpu].reduce((sum, buffer) => sum + buffer.byteLength, 0),
    gpuBytes: [...gpu].reduce((sum, attribute) => sum + attribute.array.byteLength, 0),
  };
}

/** Source-derived landmarks: skyline first, bounded residency, stable instances during upgrades. */
export class StructureLodStreamer implements StructureModelSource {
  readonly budget: StructureStreamingBudget;
  private readonly library: StructureModelLibrary;
  private readonly slots = new Map<string, Slot>();
  private readonly requests = new Map<string, Job>();
  private readonly queue: Job[] = [];
  private readonly publications: Array<{ slot: Slot; ready: Ready }> = [];
  private readonly clock: () => number;
  private view: StructureStreamingView = {
    position: [0, 0, 0],
    verticalFov: 45,
    viewportHeight: 900,
  };
  private running = 0;
  private disposed = false;
  private measured = { cpuBytes: 0, gpuBytes: 0 };
  private upgrades = 0;
  private evicted = 0;
  private failed = 0;
  private publishing = false;
  private requestId = 0;
  private lastSkylineReady = -Infinity;
  /** Held detail levels by asset ref, one entry per `pin` still held. */
  private readonly pins = new Map<string, number[]>();

  constructor(
    private readonly manifest: (ref: string) => Promise<StructureLodManifest>,
    load: (ref: string, level: AssetRuntimeLod, signal: AbortSignal) => Promise<THREE.Object3D>,
    private readonly options: StructureStreamingOptions = {},
  ) {
    this.budget = {
      ...structureStreamingBudget(options.mobile ?? structureStreamingMobile()),
      ...options.budget,
    };
    for (const [key, value] of Object.entries(this.budget))
      if (!Number.isFinite(value) || value <= 0)
        throw new Error(`Invalid structure streaming budget ${key}`);
    if (!Number.isInteger(this.budget.concurrency))
      throw new Error('Landmark concurrency must be an integer');
    this.clock = options.clock ?? (() => performance.now());
    this.library = new StructureModelLibrary(
      async (key) => {
        const job = this.requests.get(key);
        if (!job) throw new Error('Missing landmark load request');
        return load(job.slot.ref, this.level(job.slot, job.level), job.controller.signal);
      },
      { ...options, nightOf: (key) => this.requests.get(key)?.slot.night },
    );
  }

  /** The finest level `slot` is pinned at, or 0. */
  private pinned(slot: Slot): number {
    const held = this.pins.get(slot.ref);
    return held?.length ? Math.max(...held) : 0;
  }

  /**
   * Hold the landmark `ref` at `level` or finer, as for a viewer standing on one of its upper
   * floors, where the coarser levels have no floor or rail. Every instance draws that level once
   * it is resident, whatever the draw-call and triangle budgets and the skyline upgrade delay
   * would choose; the memory budget still applies, so a host must not rely on the pin alone.
   * Returns the release; a level wanted by no other pin then follows the view again.
   */
  pin(ref: string, level: StructurePinLevel = 'street'): () => void {
    const index = PIN_LEVELS[level];
    let held = this.pins.get(ref);
    if (!held) {
      held = [];
      this.pins.set(ref, held);
    }
    held.push(index);
    let released = false;
    return () => {
      if (released) return;
      released = true;
      const list = this.pins.get(ref);
      const at = list?.indexOf(index) ?? -1;
      if (list && at >= 0) list.splice(at, 1);
      if (list && !list.length) this.pins.delete(ref);
    };
  }

  /** The landmark's native extent [x, y, z] in metres, from its manifest: no geometry loads. */
  async size(ref: string): Promise<readonly [number, number, number]> {
    const { min, max } = (this.slots.get(ref)?.manifest ?? (await this.manifest(ref))).bounds.aabb;
    return [max[0] - min[0], max[1] - min[1], max[2] - min[2]];
  }

  /** The detail level now drawn for `ref` (`skyline` while only that is resident), if acquired. */
  levelOf(ref: string): AssetRuntimeLod['name'] | undefined {
    const slot = this.slots.get(ref);
    return slot?.manifest && slot.handle ? this.level(slot, slot.current).name : undefined;
  }

  private level(slot: Slot, index: number): AssetRuntimeLod {
    const level = slot.manifest?.runtimeLods.levels[index];
    if (!level) throw new Error(`Missing LOD ${index}: ${slot.ref}`);
    return level;
  }

  private roots(): THREE.Object3D[] {
    const roots: THREE.Object3D[] = [];
    for (const slot of this.slots.values()) {
      for (const ready of slot.ready.values()) roots.push(ready.model.scene);
      for (const instance of slot.instances) roots.push(instance.root);
    }
    return roots;
  }

  private remeasure(): void {
    this.measured = structureGeometryBytes(this.roots());
  }

  /**
   * The nearest of `slot`'s placements to the view (its hint without any), 0 without either.
   * Asked of every landmark each frame and of two per comparison when sorting them: it builds no
   * arrays, as the copies it made were the main thread's largest per-frame garbage.
   */
  private distance(slot: Slot): number {
    let distance = Infinity;
    if (slot.instances.size === 0) {
      if (slot.hint) distance = this.reach(slot.hint);
    } else
      for (const instance of slot.instances) {
        const point = instance.options.position ?? slot.hint;
        if (point) distance = Math.min(distance, this.reach(point));
      }
    return distance === Infinity ? 0 : distance;
  }

  private reach(point: readonly [number, number, number]): number {
    const at = this.view.position;
    return Math.hypot(point[0] - at[0], point[1] - at[1], point[2] - at[2]);
  }

  private reservations(): { cpuBytes: number; gpuBytes: number; skylineBytes: number } {
    let cpuBytes = 0,
      gpuBytes = 0,
      skylineBytes = 0;
    for (const slot of this.slots.values()) {
      if (slot.ready.has(0)) skylineBytes += this.level(slot, 0).bytes;
      if (slot.job?.started) {
        const level = this.level(slot, slot.job.level);
        cpuBytes += level.cpuBytes;
        gpuBytes += level.gpuBytes;
        if (slot.job.level === 0) skylineBytes += level.bytes;
      }
    }
    return { cpuBytes, gpuBytes, skylineBytes };
  }

  private fits(slot: Slot, level: number): boolean {
    const cost = this.level(slot, level),
      reserved = this.reservations();
    return (
      this.measured.cpuBytes + reserved.cpuBytes + cost.cpuBytes <= this.budget.maxCpuBytes &&
      this.measured.gpuBytes + reserved.gpuBytes + cost.gpuBytes <= this.budget.maxGpuBytes &&
      (level !== 0 || reserved.skylineBytes + cost.bytes <= this.budget.maxInitialBytes)
    );
  }

  private evict(slot: Slot): void {
    slot.job?.controller.abort();
    slot.publication?.abort();
    for (const instance of slot.instances) {
      this.drop(instance.child);
      instance.root.clear();
    }
    slot.instances.clear();
    for (const ready of slot.ready.values()) this.library.release(ready.key);
    slot.ready.clear();
    this.slots.delete(slot.ref);
    this.evicted++;
    this.remeasure();
  }

  private pump(): void {
    if (this.disposed) return;
    this.queue.sort(
      (a, b) =>
        (a.level === 0 ? 0 : 1) - (b.level === 0 ? 0 : 1) ||
        this.distance(a.slot) - this.distance(b.slot),
    );
    while (this.running < this.budget.concurrency && this.queue.length) {
      const job = this.queue.shift() as Job;
      const { slot, level } = job;
      if (!slot.refs || job.controller.signal.aborted || slot.job !== job) {
        if (slot.job === job) delete slot.job;
        job.reject(aborted());
        continue;
      }
      for (const idle of [...this.slots.values()]
        .filter((value) => value.refs === 0)
        .sort((a, b) => a.lastUsed - b.lastUsed)) {
        if (this.fits(slot, level)) break;
        this.evict(idle);
      }
      if (!this.fits(slot, level)) {
        delete slot.job;
        job.reject(new Error('Landmark residency budget exhausted'));
        continue;
      }
      job.started = true;
      this.running++;
      const key = JSON.stringify([slot.ref, this.level(slot, level).hash, ++this.requestId]);
      this.requests.set(key, job);
      void this.library
        .acquire(key)
        .then(
          (model) => {
            if (
              this.disposed ||
              !slot.refs ||
              job.controller.signal.aborted ||
              this.slots.get(slot.ref) !== slot
            ) {
              this.library.release(key);
              throw aborted();
            }
            const ready = { model, key, level };
            slot.ready.set(level, ready);
            if (level === 0) this.lastSkylineReady = this.clock();
            this.remeasure();
            if (
              this.measured.cpuBytes > this.budget.maxCpuBytes ||
              this.measured.gpuBytes > this.budget.maxGpuBytes
            ) {
              slot.ready.delete(level);
              this.library.release(key);
              this.remeasure();
              throw new Error('Landmark decoded geometry exceeds budget');
            }
            job.resolve(ready);
          },
          (error: unknown) => {
            throw error;
          },
        )
        .catch(job.reject)
        .finally(() => {
          if (slot.job === job) delete slot.job;
          this.requests.delete(key);
          this.running--;
          this.pump();
        });
    }
  }

  private request(slot: Slot, level: number): Promise<Ready> {
    const ready = slot.ready.get(level);
    if (ready) return Promise.resolve(ready);
    slot.job?.controller.abort();
    return new Promise((resolve, reject) => {
      const job: Job = {
        slot,
        level,
        controller: new AbortController(),
        resolve,
        reject,
        started: false,
      };
      slot.job = job;
      this.queue.push(job);
      queueMicrotask(() => this.pump());
    });
  }

  async acquire(ref: string, options: StructureAcquireOptions = {}): Promise<StructureModel> {
    if (this.disposed || options.signal?.aborted) throw aborted();
    let slot = this.slots.get(ref);
    if (!slot) {
      slot = {
        ref,
        refs: 0,
        ready: new Map(),
        instances: new Set(),
        current: 0,
        desired: 0,
        lastUsed: this.clock(),
        retryAt: 0,
        ...(options.position ? { hint: options.position } : {}),
      };
      this.slots.set(ref, slot);
    }
    if (options.night !== undefined) slot.night ??= options.night;
    const entry = slot;
    entry.refs++;
    entry.lastUsed = this.clock();
    entry.initial ??= (async () => {
      const manifest = await this.manifest(ref);
      if (!entry.refs || this.disposed || this.slots.get(ref) !== entry) throw aborted();
      if (
        manifest.runtimeLods.levels.length !== 4 ||
        manifest.runtimeLods.levels.some(
          (level, i) =>
            level.name !== ['skyline', 'district', 'street', 'closeup'][i] ||
            ![level.bytes, level.cpuBytes, level.gpuBytes, level.triangles, level.drawCalls].every(
              (value) => Number.isFinite(value) && value > 0,
            ) ||
            !Number.isFinite(level.errorMeters) ||
            level.errorMeters < 0,
        )
      )
        throw new Error(`Invalid landmark LOD manifest: ${ref}`);
      entry.manifest = manifest;
      const initial = await this.request(entry, 0);
      const handle = {
        ref,
        scene: new THREE.Group(),
        bounds: new THREE.Box3(
          new THREE.Vector3(...manifest.bounds.aabb.min),
          new THREE.Vector3(...manifest.bounds.aabb.max),
        ),
      };
      if (initial.model.scene.animations[0]?.name === 'Operating')
        handle.bounds.union(initial.model.bounds);
      entry.handle = handle;
      return handle;
    })();
    let onAbort: (() => void) | undefined;
    try {
      return await (options.signal
        ? Promise.race([
            entry.initial,
            new Promise<never>((_, reject) => {
              onAbort = () => reject(aborted());
              options.signal?.addEventListener('abort', onAbort, { once: true });
            }),
          ])
        : entry.initial);
    } catch (error) {
      if (this.slots.get(ref) === entry) this.release(ref);
      throw error;
    } finally {
      if (onAbort) options.signal?.removeEventListener('abort', onAbort);
    }
  }

  private child(ready: Ready, options: StructureInstanceOptions): THREE.Object3D {
    return this.library.instantiate(ready.model, options);
  }

  /** Dispose a level of a placement this streamer made, after the host retires it. */
  private drop(object: THREE.Object3D): void {
    this.options.operatingClock?.retire(object);
    this.options.retireObject?.(object);
    disposeInstance(object);
  }

  /**
   * Whether drawing `slot` at level `to` in place of `from` overruns the triangle or draw-call
   * allowance, given what everything else draws (both passes) and how often `slot` is drawn.
   *
   * Only a level that costs more than `from` can: refusing any other saves nothing. Two in five
   * landmarks draw as many calls at every level (one per material), and a city whose skylines fill
   * the draw-call allowance held those to their skylines too.
   */
  private overruns(
    slot: Slot,
    from: number,
    to: number,
    count: number,
    others: { triangles: number; calls: number },
  ): boolean {
    const old = this.level(slot, from),
      next = this.level(slot, to);
    return (
      (next.triangles > old.triangles &&
        others.triangles + next.triangles * 2 * count > this.budget.maxTriangles) ||
      (next.drawCalls > old.drawCalls &&
        others.calls + next.drawCalls * 2 * count > this.budget.maxDrawCalls)
    );
  }

  /** What everything but `slot` draws now, both passes. */
  private drawnBesides(slot: Slot, count: number): { triangles: number; calls: number } {
    const totals = this.stats(),
      own = this.level(slot, slot.current);
    return {
      triangles: (totals.triangles - own.triangles * count) * 2,
      calls: (totals.drawCalls - own.drawCalls * count) * 2,
    };
  }

  /** Whether the allowances are overrun in a way that `slot` dropping to its skyline relieves. */
  private skylineRelieves(slot: Slot): boolean {
    const count = drawnInstances(slot);
    return (
      this.measured.cpuBytes > this.budget.maxCpuBytes ||
      this.measured.gpuBytes > this.budget.maxGpuBytes ||
      this.overruns(slot, 0, slot.current, count, this.drawnBesides(slot, count))
    );
  }

  /** Swap every instance of `slot` to the resident `ready` level and release superseded ones. */
  private show(slot: Slot, ready: Ready, objects = new Map<Instance, THREE.Object3D>()): void {
    for (const instance of slot.instances) {
      const object = objects.get(instance) ?? this.child(ready, instance.options);
      const previous = instance.child;
      instance.root.add(object);
      instance.root.remove(previous);
      instance.child = object;
      // A level of detail is not the size of the one before it: the render group it stands in
      // must not be culled by bounds that leave some of it out.
      markRenderBoundsChanged(instance.root);
      instance.root.userData.landmarkLod = this.level(slot, ready.level).name;
      if (previous !== object) this.drop(previous);
    }
    slot.current = ready.level;
    for (const [level, value] of slot.ready)
      if (level !== 0 && level !== slot.current) {
        slot.ready.delete(level);
        this.library.release(value.key);
      }
    this.remeasure();
  }

  instantiate(handle: StructureModel, options: StructureInstanceOptions = {}): THREE.Object3D {
    const slot = this.slots.get(handle.ref);
    if (this.disposed || slot?.handle !== handle || !slot.refs)
      throw new Error('Landmark is not acquired');
    const ready = slot.ready.get(slot.current);
    if (!ready) throw new Error('Landmark has no resident representation');
    const root = new THREE.Group();
    const instance = { root, options, child: this.child(ready, options) };
    root.add(instance.child);
    root.userData.landmarkLod = this.level(slot, slot.current).name;
    slot.instances.add(instance);
    this.remeasure();
    // Another region placing a landmark that is already detailed elsewhere (a parent and its
    // children during a level change, or a flight across a dense city) can overrun the shared
    // budget. Its footprint is replaced either way, so falling back to the resident skyline
    // beats leaving an empty lot; update() then spends the detail budget nearest-first again.
    const skyline = slot.ready.get(0);
    if (slot.current !== 0 && skyline && this.pinned(slot) === 0 && this.skylineRelieves(slot)) {
      slot.job?.controller.abort();
      slot.publication?.abort();
      slot.desired = 0;
      this.show(slot, skyline);
    }
    // A placement is never refused, even while other landmarks' detail still fills the budget:
    // a region does not place again, so a refusal left the landmark missing (its footprint
    // replaced) for as long as that region stayed, as each refinement on a flight towards it did.
    // update() reserves every placed skyline first, so its next pass moves the farthest detailed
    // landmarks down to make room.
    root.userData.disposeTerrainSurfaces = (): void => {
      if (!slot.instances.delete(instance)) return;
      this.drop(instance.child);
      root.clear();
      this.remeasure();
    };
    return root;
  }

  release(ref: string): void {
    const slot = this.slots.get(ref);
    if (!slot?.refs) return;
    slot.refs--;
    if (!slot.refs) {
      slot.lastUsed = this.clock();
      slot.job?.controller.abort();
      slot.publication?.abort();
      if (!slot.ready.size) this.evict(slot);
    }
  }

  private async publish(slot: Slot, ready: Ready): Promise<void> {
    const controller = new AbortController();
    slot.publication = controller;
    const prepared: Array<{ instance: Instance; object: THREE.Object3D }> = [];
    let started = this.clock();
    try {
      if (slot.desired !== ready.level || !slot.refs || this.disposed) return;
      for (const instance of slot.instances) {
        if (controller.signal.aborted) return;
        if (
          this.clock() - started >= this.budget.frameBudgetMs &&
          typeof requestAnimationFrame !== 'undefined'
        ) {
          await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
          started = this.clock();
        }
        const object = this.child(ready, instance.options);
        prepared.push({ instance, object });
        await this.options.prepareObject?.(object, controller.signal, instance.root);
      }
      if (this.disposed || !slot.refs || slot.desired !== ready.level || controller.signal.aborted)
        return;
      const drawn = drawnInstances(slot);
      if (
        ready.level > slot.current &&
        ready.level > this.pinned(slot) &&
        this.overruns(slot, slot.current, ready.level, drawn, this.drawnBesides(slot, drawn))
      )
        return;
      // Count the overlap while old and new instances coexist, including clipped geometry
      // and cloned instance matrices, with shared buffers counted exactly once.
      const overlap = structureGeometryBytes([
        ...this.roots(),
        ...prepared.map(({ object }) => object),
      ]);
      if (overlap.cpuBytes > this.budget.maxCpuBytes || overlap.gpuBytes > this.budget.maxGpuBytes)
        return;
      // Instances placed while this level was being prepared get it too, unprepared: left on
      // the level released below, they would draw from a disposed model.
      this.show(slot, ready, new Map(prepared.map(({ instance, object }) => [instance, object])));
      this.upgrades++;
    } finally {
      if (slot.publication === controller) delete slot.publication;
      for (const { instance, object } of prepared) if (instance.child !== object) this.drop(object);
      this.remeasure();
      if (
        slot.current !== ready.level &&
        ready.level !== 0 &&
        slot.ready.get(ready.level) === ready
      ) {
        slot.ready.delete(ready.level);
        this.library.release(ready.key);
        this.remeasure();
      }
    }
  }

  update(view: StructureStreamingView): void {
    if (this.disposed) return;
    this.view = view;
    const now = this.clock();
    for (const slot of this.slots.values())
      if (!slot.refs && now - slot.lastUsed > this.budget.keepAliveMs) this.evict(slot);
    // Reserve a skyline for every resident placement before spending detail budget.
    // Otherwise early upgrades consume the capacity needed by later skyline instances,
    // and rejected publications download the same unreachable level every retry.
    // A placement only hidden in the warm cache still reserves one, ready for its return.
    let triangles = 0,
      calls = 0;
    const counts = new Map<Slot, number>();
    for (const slot of this.slots.values())
      if (slot.refs && slot.manifest && slot.handle) {
        const count = Math.max(1, drawnInstances(slot));
        counts.set(slot, count);
        triangles += this.level(slot, 0).triangles * 2 * count;
        calls += this.level(slot, 0).drawCalls * 2 * count;
      }
    const focal =
      Math.max(1, view.viewportHeight) / (2 * Math.tan((view.verticalFov * Math.PI) / 360));
    let waitingForSkyline = now - this.lastSkylineReady < this.budget.upgradeDelayMs;
    const placed: Slot[] = [];
    // Each landmark's pin and distance, read once: the sort below asked for both per comparison.
    const floors = new Map<Slot, number>();
    const distances = new Map<Slot, number>();
    for (const slot of this.slots.values()) {
      if (slot.refs > 0 && !slot.handle) waitingForSkyline = true;
      if (!(slot.refs && slot.manifest && slot.handle)) continue;
      placed.push(slot);
      floors.set(slot, this.pinned(slot));
      distances.set(slot, this.distance(slot));
    }
    // Pinned landmarks spend the detail budget first: someone is standing on one.
    placed.sort(
      (a, b) =>
        Number((floors.get(b) as number) > 0) - Number((floors.get(a) as number) > 0) ||
        (distances.get(a) as number) - (distances.get(b) as number),
    );
    for (const slot of placed) {
      const count = counts.get(slot) ?? 1;
      const floor = floors.get(slot) as number;
      triangles -= this.level(slot, 0).triangles * 2 * count;
      calls -= this.level(slot, 0).drawCalls * 2 * count;
      let scale = 1;
      for (const instance of slot.instances) scale = Math.max(scale, instance.options.scale ?? 1);
      const distance = Math.max(
        1,
        (distances.get(slot) as number) - (slot.manifest?.bounds.sphere.radius ?? 0) * scale,
      );
      let desired = 0;
      while (
        desired < 3 &&
        (this.level(slot, desired).errorMeters * scale * focal) / distance >
          (view.maxPixelError ?? 2) * (desired < slot.current ? 1 / 1.2 : 1)
      )
        desired++;
      desired = Math.max(desired, floor);
      while (desired > floor && this.overruns(slot, 0, desired, count, { triangles, calls }))
        desired--;
      triangles += this.level(slot, desired).triangles * 2 * count;
      calls += this.level(slot, desired).drawCalls * 2 * count;
      if (slot.desired !== desired) {
        slot.job?.controller.abort();
        slot.publication?.abort();
        slot.desired = desired;
      }
      if (
        desired === slot.current ||
        slot.job ||
        slot.publication ||
        now < slot.retryAt ||
        this.publications.some((item) => item.slot === slot)
      )
        continue;
      const held = desired <= floor;
      if (
        desired > slot.current &&
        ((waitingForSkyline && !held) || (!slot.ready.has(desired) && !this.fits(slot, desired)))
      )
        continue;
      if (
        desired > slot.current &&
        !held &&
        this.overruns(slot, slot.current, desired, count, this.drawnBesides(slot, count))
      )
        continue;
      slot.retryAt = now + 500;
      void this.request(slot, desired)
        .then((ready) => this.publications.push({ slot, ready }))
        .catch((error: unknown) => {
          if ((error as Error).name !== 'AbortError') {
            this.failed++;
            slot.retryAt = this.clock() + 5000;
          }
        });
    }
    if (!this.publishing && this.publications.length) {
      this.publications.sort(
        (a, b) =>
          (a.ready.level < a.slot.current ? 0 : 1) - (b.ready.level < b.slot.current ? 0 : 1) ||
          this.distance(a.slot) - this.distance(b.slot),
      );
      const publication = this.publications.shift();
      if (publication) {
        this.publishing = true;
        void this.publish(publication.slot, publication.ready)
          .catch(() => {
            this.failed++;
          })
          .finally(() => {
            this.publishing = false;
          });
      }
    }
    this.pump();
  }

  /**
   * Models loading or waiting to load within `radius` of the view. A host lifting a cover waits
   * for these; `stats` counts every load, down to a chapel across the city.
   */
  pendingNear(radius: number): number {
    let pending = 0;
    for (const { slot } of this.requests.values()) if (this.distance(slot) < radius) pending++;
    for (const { slot } of this.queue) if (this.distance(slot) < radius) pending++;
    return pending;
  }

  stats(): StructureStreamingStats {
    const reserved = this.reservations();
    const levels: Record<string, number> = {};
    let triangles = 0,
      drawCalls = 0;
    // What is drawn: instances hidden in the warm cache cost nothing until they are shown.
    for (const slot of this.slots.values())
      if (slot.ready.has(slot.current)) {
        const level = this.level(slot, slot.current),
          drawn = drawnInstances(slot);
        levels[level.name] = (levels[level.name] ?? 0) + drawn;
        triangles += level.triangles * drawn;
        drawCalls += level.drawCalls * drawn;
      }
    return {
      assets: this.slots.size,
      loading: this.running,
      queued: this.queue.length,
      ...this.measured,
      reservedCpuBytes: reserved.cpuBytes,
      reservedGpuBytes: reserved.gpuBytes,
      skylineBytes: reserved.skylineBytes,
      triangles,
      drawCalls,
      upgrades: this.upgrades,
      evicted: this.evicted,
      failed: this.failed,
      levels,
    };
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    for (const slot of this.slots.values()) {
      slot.job?.controller.abort();
      slot.publication?.abort();
      for (const instance of slot.instances) {
        this.drop(instance.child);
        instance.root.clear();
      }
    }
    for (const job of this.queue) job.reject(aborted());
    this.queue.length = 0;
    this.slots.clear();
    this.library.dispose();
    this.remeasure();
  }
}
