/**
 * The people in traffic cars, drawn as husks: the top of a figure, rigid, seen through the car's
 * glass. One instance batch per look, refilled every frame for the few cars near enough to hold a
 * full model. Looks come from a short list (`occupantLooks`), so a street's worth of cars shares a
 * handful of bodies and draws. Matrices are relative to an anchor near the camera, as the proxies'
 * are, and every batch shares one material, so one shader build serves them all.
 */

import { InstanceBatch } from '@bendyline/molen-client/instancing';
import {
  createFigureMaterial,
  type FigureStyle,
  figureGeometry,
  figureHusk,
  resolveFigureDescriptor,
} from '@bendyline/molen-figures/client';
import * as THREE from 'three';
import type { AmbientOccupant } from '../kernel/occupants';

interface Batch {
  mesh: InstanceBatch;
  geometry: THREE.BufferGeometry;
  count: number;
  /** How far below the seat's eye point this look's eye sits (see `FigureHusk.drop`). */
  drop: number;
  /** Shaders built (or no preparation hook): drawn only then. */
  ready: boolean;
}

const ANCHOR_STEP = 250;
/** Husks generated per frame: a new look costs about a millisecond. */
const BUILDS_PER_FRAME = 1;
/**
 * Where a new look's shaders stand in a host's frame queue, as meters from the camera: the people
 * are in cars near enough to hold a model. In arrival order they waited seconds behind a streaming
 * view's ground on WebGPU, and the car had passed by then.
 */
const PREPARE_ORDER = 30;

export class OccupantBatches {
  readonly group: THREE.Group = new THREE.Group();
  /** By look; null for a look whose figure does not resolve. */
  private readonly batches = new Map<string, Batch | null>();
  private readonly material: THREE.Material = createFigureMaterial();
  private readonly anchor = new THREE.Vector3(Number.NaN, 0, Number.NaN);
  private readonly matrix = new THREE.Matrix4();
  private readonly position = new THREE.Vector3();
  private readonly quaternion = new THREE.Quaternion();
  private readonly one = new THREE.Vector3(1, 1, 1);
  private built = 0;

  constructor(
    private readonly prepare?: (object: THREE.Object3D) => Promise<void> | void,
    private readonly initialCapacity = 8,
    private readonly figureStyle: FigureStyle = 'classic',
  ) {
    this.group.name = 'ambient:occupants';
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
    this.built = 0;
    for (const batch of this.batches.values()) if (batch !== null) batch.count = 0;
  }

  /**
   * Draw one person in their seat of a car at `carPos`, `carRot`. False when their look's husk
   * is not there to draw yet (at most one is generated a frame).
   */
  add(
    occupant: AmbientOccupant,
    carPos: readonly [number, number, number],
    carRot: readonly [number, number, number, number],
  ): boolean {
    let batch = this.batches.get(occupant.look);
    if (batch === null) return false;
    if (batch === undefined || batch.count >= batch.mesh.instanceMatrix.count) {
      if (batch === undefined && this.built >= BUILDS_PER_FRAME) return false;
      batch = this.grow(occupant, batch);
      if (batch === null) return false;
    }
    const seat = occupant.seat.position;
    this.quaternion.set(carRot[0], carRot[1], carRot[2], carRot[3]);
    this.position.set(seat[0], seat[1] - batch.drop, seat[2]).applyQuaternion(this.quaternion);
    this.position.x += carPos[0] - this.anchor.x;
    this.position.y += carPos[1] - this.anchor.y;
    this.position.z += carPos[2] - this.anchor.z;
    this.matrix.compose(this.position, this.quaternion, this.one);
    batch.mesh.setMatrixAt(batch.count, this.matrix);
    batch.count++;
    return true;
  }

  /** Finish a frame: upload what changed and cull empty batches from drawing. */
  end(): number {
    let total = 0;
    for (const batch of this.batches.values()) {
      if (batch === null) continue;
      const mesh = batch.mesh;
      mesh.count = batch.count;
      mesh.visible = batch.ready && batch.count > 0;
      total += batch.count;
      if (batch.count === 0) continue;
      mesh.instanceMatrix.clearUpdateRanges();
      mesh.instanceMatrix.addUpdateRange(0, batch.count * 16);
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
    return total;
  }

  private grow(occupant: AmbientOccupant, previous: Batch | undefined): Batch | null {
    let geometry = previous?.geometry;
    let drop = previous?.drop ?? 0;
    if (geometry === undefined) {
      this.built++;
      try {
        const husk = figureHusk(resolveFigureDescriptor(occupant.figure, this.figureStyle));
        geometry = figureGeometry(husk.buffers);
        drop = husk.drop;
      } catch {
        this.batches.set(occupant.look, null);
        return null;
      }
    }
    const capacity =
      previous === undefined ? this.initialCapacity : previous.mesh.instanceMatrix.count * 2;
    const mesh = new InstanceBatch(geometry, this.material, capacity);
    mesh.name = `ambient:occupant:${occupant.look}`;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    // Under a roof and behind glass: a husk neither casts a shadow worth drawing nor takes the
    // roof's, which would leave only a dark shape at the window.
    mesh.castShadow = false;
    mesh.receiveShadow = false;
    mesh.userData.walkIgnore = true;
    mesh.count = 0;
    const batch: Batch = { mesh, geometry, count: previous?.count ?? 0, drop, ready: true };
    if (previous !== undefined) {
      for (let i = 0; i < previous.count; i++) {
        previous.mesh.getMatrixAt(i, this.matrix);
        mesh.setMatrixAt(i, this.matrix);
      }
      previous.mesh.removeFromParent();
      previous.mesh.dispose();
    }
    this.group.add(mesh);
    this.batches.set(occupant.look, batch);
    mesh.userData.admissionOrder = () => PREPARE_ORDER;
    const prepared = this.prepare?.(mesh);
    // A new look waits for its shaders, as a new proxy shape does. A grown batch shares them.
    if (prepared !== undefined && previous?.ready !== true) {
      batch.ready = false;
      const show = (): void => {
        batch.ready = true;
        delete mesh.userData.admissionOrder;
      };
      void prepared.then(show, show);
    } else {
      delete mesh.userData.admissionOrder;
      // A disposed renderer rejects what waits.
      prepared?.catch(() => {});
    }
    return batch;
  }

  /** Number of instanced meshes (draw calls when all are populated). */
  get meshCount(): number {
    let count = 0;
    for (const batch of this.batches.values()) if (batch !== null) count++;
    return count;
  }

  dispose(): void {
    for (const batch of this.batches.values()) {
      if (batch === null) continue;
      batch.mesh.removeFromParent();
      batch.mesh.dispose();
      batch.geometry.dispose();
    }
    this.batches.clear();
    this.material.dispose();
    this.group.removeFromParent();
  }
}
