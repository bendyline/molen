/**
 * Instanced proxies: one instance batch per proxy shape and size, refilled every frame from the
 * live agents. Matrices are relative to an anchor near the camera (float32 instance matrices lose
 * precision at Web Mercator magnitudes); the anchor group sits at the anchor in absolute
 * coordinates, so the renderer's floating origin never needs a re-upload. Batches of every shape
 * share one WebGPU shader build (see `InstanceBatch`), so growing a batch builds nothing.
 *
 * Their shadows are cast by a few batches of their own (`proxyCaster`), which draw nothing in the
 * view, and only into the sun's maps that are drawn every frame (`castMoving`).
 */

import { castMoving, castOnly, InstanceBatch } from '@bendyline/molen-client/instancing';
import { vehicleProxyMaterial } from '@bendyline/molen-client/vehicles';
import * as THREE from 'three';
import {
  type ProxyCaster,
  type ProxyDimensions,
  type ProxyShape,
  proxyCaster,
  proxyGeometry,
  proxyKey,
} from './proxies';

interface Batch {
  mesh: InstanceBatch;
  count: number;
  /** Shaders built (or no preparation hook): drawn only then. */
  ready: boolean;
}

/** The proxies of one shape and size, and what casts their shadows. */
interface Drawn extends Batch {
  caster: ProxyCaster | undefined;
}

const ANCHOR_STEP = 250;

export interface ProxyInstance {
  shape: ProxyShape;
  dims: ProxyDimensions;
  pos: readonly [number, number, number];
  rot: readonly [number, number, number, number];
  scale: number;
  color: THREE.Color;
}

/** What a shadow map asks of its casters: which side faces out. */
const casterMaterial = new THREE.MeshBasicMaterial();
casterMaterial.name = 'ambient:proxy-shadow';

export class ProxyBatches {
  readonly group: THREE.Group = new THREE.Group();
  private readonly batches = new Map<string, Drawn>();
  private readonly casters = new Map<string, Batch>();
  private readonly anchor = new THREE.Vector3(Number.NaN, 0, Number.NaN);
  private readonly matrix = new THREE.Matrix4();
  private readonly position = new THREE.Vector3();
  private readonly quaternion = new THREE.Quaternion();
  private readonly scale = new THREE.Vector3();

  constructor(
    private readonly prepare?: (object: THREE.Object3D) => Promise<void> | void,
    private readonly initialCapacity = 64,
  ) {
    this.group.name = 'ambient:proxies';
  }

  /** Start a frame: keep the anchor within a few hundred metres of the camera. */
  begin(camera: readonly [number, number, number]): void {
    if (
      !Number.isFinite(this.anchor.x) ||
      Math.abs(camera[0] - this.anchor.x) > ANCHOR_STEP ||
      Math.abs(camera[2] - this.anchor.z) > ANCHOR_STEP
    ) {
      this.anchor.set(
        Math.round(camera[0] / ANCHOR_STEP) * ANCHOR_STEP,
        0,
        Math.round(camera[2] / ANCHOR_STEP) * ANCHOR_STEP,
      );
      this.group.position.copy(this.anchor);
    }
    for (const batch of this.batches.values()) batch.count = 0;
    for (const batch of this.casters.values()) batch.count = 0;
  }

  add(instance: ProxyInstance): void {
    const { shape, dims, scale } = instance;
    const key = proxyKey(shape, dims);
    let batch = this.batches.get(key);
    if (batch === undefined || isFull(batch)) {
      const caster = batch === undefined ? proxyCaster(shape, dims) : batch.caster;
      batch = Object.assign(this.grow(key, proxyGeometry(shape, dims), batch), { caster });
      this.batches.set(key, batch);
    }
    this.position.set(
      instance.pos[0] - this.anchor.x,
      instance.pos[1] - this.anchor.y,
      instance.pos[2] - this.anchor.z,
    );
    this.quaternion.set(instance.rot[0], instance.rot[1], instance.rot[2], instance.rot[3]);
    this.scale.setScalar(scale);
    this.matrix.compose(this.position, this.quaternion, this.scale);
    batch.mesh.setColorAt(batch.count, instance.color);
    batch.mesh.setMatrixAt(batch.count++, this.matrix);
    if (batch.caster === undefined) return;
    const { caster } = batch;
    let shadows = this.casters.get(caster.key);
    if (shadows === undefined || isFull(shadows)) {
      shadows = this.grow(caster.key, caster.geometry, shadows, true);
      this.casters.set(caster.key, shadows);
    }
    this.scale.fromArray(caster.scale).multiplyScalar(scale);
    this.matrix.compose(this.position, this.quaternion, this.scale);
    shadows.mesh.setMatrixAt(shadows.count++, this.matrix);
  }

  /** Finish a frame: upload what changed and cull empty batches from drawing. */
  end(): number {
    let total = 0;
    for (const batch of this.batches.values()) {
      total += batch.count;
      finish(batch);
    }
    for (const batch of this.casters.values()) finish(batch);
    return total;
  }

  /** A batch for `key`, with what `previous`, which it replaces, already holds this frame. */
  private grow(
    key: string,
    geometry: THREE.BufferGeometry,
    previous: Batch | undefined,
    casts = false,
  ): Batch {
    const capacity =
      previous === undefined ? this.initialCapacity : previous.mesh.instanceMatrix.count * 2;
    const mesh = new InstanceBatch(
      geometry,
      casts ? casterMaterial : vehicleProxyMaterial,
      capacity,
    );
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (casts) {
      mesh.name = `ambient:shadow:${key}`;
      castMoving(mesh);
      castOnly(mesh);
    } else {
      mesh.name = `ambient:${key}`;
      mesh.setColorAt(0, new THREE.Color(1, 1, 1));
      mesh.instanceColor?.setUsage(THREE.DynamicDrawUsage);
      mesh.castShadow = false;
      mesh.receiveShadow = true;
    }
    mesh.userData.walkIgnore = true;
    mesh.count = 0;
    const batch: Batch = { mesh, count: previous?.count ?? 0, ready: true };
    if (previous !== undefined) {
      const color = new THREE.Color();
      for (let i = 0; i < previous.count; i++) {
        previous.mesh.getMatrixAt(i, this.matrix);
        mesh.setMatrixAt(i, this.matrix);
        if (casts) continue;
        previous.mesh.getColorAt(i, color);
        mesh.setColorAt(i, color);
      }
      previous.mesh.removeFromParent();
      previous.mesh.dispose();
    }
    this.group.add(mesh);
    const prepared = this.prepare?.(mesh);
    // A new kind of proxy waits for its shaders, as figures do: drawn at once, the first aircraft
    // proxy built them mid-frame (90 ms). A grown batch shares its predecessor's, and its own
    // preparation is still settled here: a disposed renderer rejects what waits.
    if (prepared !== undefined) {
      if (previous?.ready !== true) batch.ready = false;
      const show = (): void => {
        batch.ready = true;
      };
      void prepared.then(show, show);
    }
    return batch;
  }

  /** Number of instanced meshes the view shows (draw calls when all are populated). */
  get meshCount(): number {
    return this.batches.size;
  }

  dispose(): void {
    for (const batches of [this.batches, this.casters]) {
      for (const { mesh } of batches.values()) {
        mesh.removeFromParent();
        mesh.dispose();
      }
      batches.clear();
    }
    this.group.removeFromParent();
  }
}

const isFull = ({ mesh, count }: Batch): boolean => count >= mesh.instanceMatrix.count;

function finish({ mesh, count, ready }: Batch): void {
  mesh.count = count;
  mesh.visible = ready && count > 0;
  if (count === 0) return;
  mesh.instanceMatrix.clearUpdateRanges();
  mesh.instanceMatrix.addUpdateRange(0, count * 16);
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor !== null) {
    mesh.instanceColor.clearUpdateRanges();
    mesh.instanceColor.addUpdateRange(0, count * 3);
    mesh.instanceColor.needsUpdate = true;
  }
  mesh.computeBoundingSphere();
}
