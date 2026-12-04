import {
  type AssetCache,
  InterpolationBuffer,
  SceneMirror,
  ThreeSceneBackend,
} from '@bendyline/molen-client';
import { figureKind } from '@bendyline/molen-figures/client';
import type { SceneManifest, Vec3 } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { dioramaHasScripts } from '../scene-kind';
import type {
  DioramaBounds,
  DioramaDefinition,
  DioramaInstance,
  DioramaMount,
  DioramaPlacement,
  DioramaPose,
  DioramaSeat,
} from '../types';

export interface DioramaVisualOptions {
  /** Attach below the host's floating-origin root. */
  root: THREE.Object3D;
  camera?: THREE.Camera;
  assets?: AssetCache;
  /**
   * Light the host scene with the diorama's own point and spot lights (default true). A host that
   * streams a large world turns them off: three builds every lit shader for the lights in the
   * scene, so a light arriving or leaving with a diorama rebuilt every object in view in one frame.
   */
  localLights?: boolean;
  /**
   * Build the diorama's shaders before it joins `root` (a host passes its renderer's
   * `prepareObject`). Its figures, models and static batches otherwise built them in the first
   * frame that drew them: a flight school beside a runway stalled a takeoff for a quarter second.
   */
  prepare?: (object: THREE.Object3D, parent: THREE.Object3D) => Promise<void>;
  /**
   * Run scenes that carry scripts (default true). False refuses such a scene before any script
   * runtime loads: the returned promise rejects, and SES is never installed. A scene without
   * scripts is built through the kernel's data entry either way, without SES.
   */
  allowScripts?: boolean;
}

/**
 * Build a placement's local world and attach its visual. The kernel loads lazily, when the
 * director admits the placement: a data-only scene through `@bendyline/molen-kernel/data`, and
 * only a scripted one through the kernel root and its SES script runtime.
 */
export async function createDioramaVisual(
  definition: DioramaDefinition,
  placement: DioramaPlacement,
  options: DioramaVisualOptions,
): Promise<DioramaInstance> {
  const scripted = dioramaHasScripts(definition.scene);
  if (scripted && options.allowScripts === false)
    throw new Error(
      `Diorama "${placement.id}" has scripts, and this host does not run diorama scripts (allowScripts: false)`,
    );
  const playback = scripted
    ? (await import('../kernel')).createDiorama(definition)
    : (await import('../data-diorama')).createDataDiorama(definition);
  const root = new THREE.Group();
  root.name = `diorama:${placement.id}`;
  root.position.fromArray(placement.position);
  root.rotation.y = placement.yaw ?? 0;
  const mirror = new SceneMirror();
  const interpolation = new InterpolationBuffer(playback.tickRate, { delayTicks: 1 });
  let timeMs = 0;
  // No Renderer: a local scene must not reset the host's environment, weather or sky clock.
  const backend = new ThreeSceneBackend(root, options.assets);
  backend.registerKind(figureKind());
  backend.bindMirror(mirror);
  // The tick the models were last drawn at, so `pose` reads an entity where its model is.
  let drawnTick = playback.tick;
  // Moving parts are not walk collision: a host's walker scans its collision a few times a second,
  // so a gondola or a carousel horse was met where it stood at the last scan, and every scan of a
  // turning wheel rebuilt the collision tree. An entity is marked the first time it moves (again
  // after its model is rebuilt).
  const moving = new Set<string>();
  const markMoving = (id: string): void => {
    if (moving.has(id)) return;
    const object = backend.getObject(id);
    if (!object) return;
    moving.add(id);
    object.traverse((child) => {
      child.userData.walkIgnore = true;
    });
  };
  const sync = (): void => {
    interpolation.sampleActive(timeMs, (id, transform) => backend.setTransform(id, transform));
    const renderTick = interpolation.estimateRenderTick(timeMs) ?? playback.tick;
    drawnTick = renderTick;
    if (options.camera) backend.updateLiveAnimations(renderTick, playback.tickRate, options.camera);
    else backend.setAnimationTick(renderTick, playback.tickRate);
    backend.prepareFrame();
    // A hidden light never enters the scene's light list. The backend adds lights to this root and
    // shows each one that reaches the view, every frame, so they are hidden again here, last.
    if (options.localLights === false)
      for (const object of root.children)
        if ((object as THREE.Light).isLight === true) object.visible = false;
  };
  const dispose = (): void => {
    root.removeFromParent();
    backend.dispose();
    playback.dispose();
  };
  try {
    mirror.applyKeyframe(playback.keyframe());
    mirror.reconcile(backend);
    interpolation.push(playback.tick, mirror.transforms(), 0);
    sync();
    await backend.whenReady();
    await options.prepare?.(root, options.root);
    options.root.add(root);
  } catch (error) {
    dispose();
    throw error;
  }
  return {
    setPosition(position) {
      root.position.fromArray(position);
    },
    update(seconds) {
      const delta = playback.advance(seconds);
      timeMs += Math.min(seconds, 0.2) * 1000;
      if (delta) {
        mirror.applyDelta(delta);
        const changes = mirror.transformChanges(delta);
        interpolation.pushDelta(delta.tick, changes, timeMs);
        mirror.reconcile(backend);
        for (const [id, changed] of Object.entries(delta.changed)) {
          if (changed.renderable || changed.light) interpolation.activate(id);
          if (changed.renderable) moving.delete(id);
        }
        for (const [id, transform] of changes) if (transform) markMoving(id);
      }
      sync();
    },
    mounts() {
      return readMounts(mirror);
    },
    pose(entity) {
      const local = interpolation.sampleAt(drawnTick, entity);
      if (!local) return undefined;
      return composePose(root, local.pos, local.rot);
    },
    dispose,
  };
}

const UP = new THREE.Vector3(0, 1, 0);
const yawTurn = new THREE.Quaternion();
const point = new THREE.Vector3();
const turn = new THREE.Quaternion();

/** A scene-local pose in the frame the root is placed in (its position and yaw applied). */
function composePose(
  root: THREE.Object3D,
  position: readonly number[],
  rotation: readonly number[],
): DioramaPose {
  yawTurn.setFromAxisAngle(UP, root.rotation.y);
  point
    .set(position[0] ?? 0, position[1] ?? 0, position[2] ?? 0)
    .applyQuaternion(yawTurn)
    .add(root.position);
  turn
    .set(rotation[0] ?? 0, rotation[1] ?? 0, rotation[2] ?? 0, rotation[3] ?? 1)
    .premultiply(yawTurn);
  return { position: [point.x, point.y, point.z], rotation: [turn.x, turn.y, turn.z, turn.w] };
}

interface MountableLike {
  seats?: { id?: unknown; role?: unknown; position?: unknown }[];
  entries?: unknown[];
  exits?: unknown[];
  reach?: unknown;
  title?: unknown;
}

const isVec3 = (value: unknown): value is Vec3 =>
  Array.isArray(value) && value.length === 3 && value.every((n) => Number.isFinite(n));

/** The scene's mounts as its state has them now (validated by the scene schema on load). */
function readMounts(mirror: SceneMirror): DioramaMount[] {
  const taken = new Set<string>();
  const ids = mirror.entities();
  for (const id of ids) {
    const mounted = mirror.peek(id, 'mounted') as { vehicle?: unknown; seat?: unknown } | undefined;
    if (typeof mounted?.vehicle === 'string' && typeof mounted.seat === 'string')
      taken.add(`${mounted.vehicle}\u0000${mounted.seat}`);
  }
  const mounts: DioramaMount[] = [];
  for (const id of ids) {
    const data = mirror.peek(id, 'mountable') as MountableLike | undefined;
    if (!data || !Array.isArray(data.seats)) continue;
    const seats: DioramaSeat[] = [];
    for (const seat of data.seats) {
      if (typeof seat.id !== 'string' || !isVec3(seat.position)) continue;
      seats.push({
        id: seat.id,
        role: seat.role === 'driver' ? 'driver' : 'passenger',
        position: [...seat.position],
        occupied: taken.has(`${id}\u0000${seat.id}`),
      });
    }
    if (seats.length === 0) continue;
    const entries = (data.entries ?? []).filter(isVec3).map((entry): Vec3 => [...entry]);
    mounts.push({
      entity: id,
      ...(typeof data.title === 'string' ? { title: data.title } : {}),
      seats,
      // The kernel's rule: seat anchors remain valid entry points beside any the scene names.
      entries: [...entries, ...seats.map((seat): Vec3 => [...seat.position])],
      exits: (data.exits ?? []).filter(isVec3).map((exit): Vec3 => [...exit]),
      reach: typeof data.reach === 'number' && data.reach > 0 ? data.reach : 2,
    });
  }
  return mounts;
}

/**
 * Fetch a trusted scene and its relative JavaScript sources on demand. TypeScript sources must
 * be erased by the publisher, or bundled with molenScripts() and supplied through a custom loader.
 * No requests happen until the host calls this function. The host owns URL/pack selection.
 */
export async function loadDioramaScene(
  url: URL,
  bounds: DioramaBounds,
  signal?: AbortSignal,
): Promise<DioramaDefinition> {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`Diorama scene: HTTP ${response.status}`);
  const scene = (await response.json()) as SceneManifest;
  const scripts = await Promise.all(
    (scene.scripts ?? []).map(async (script) => {
      if (!script.path) return script;
      const sourceUrl = new URL(script.path, url);
      if (sourceUrl.pathname.endsWith('.ts'))
        throw new Error(
          'Runtime diorama loads need JavaScript; erase TypeScript at publication or use molenScripts()',
        );
      const loaded = await fetch(sourceUrl, { signal });
      if (!loaded.ok) throw new Error(`Diorama script ${script.id}: HTTP ${loaded.status}`);
      const { path: _path, ...rest } = script;
      return { ...rest, code: await loaded.text() };
    }),
  );
  return { scene: { ...scene, scripts }, bounds };
}
