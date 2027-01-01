/**
 * An instance batch rewritten as the camera moves, that makes room as it needs it.
 *
 * What is drawn round a camera (the plants on a wood's near crowns, a stand's patches at a level) has
 * no fixed count, so each batch starts small and is replaced by a larger one when it runs out, with
 * the flags the host gave it (shadows, whether it is a small caster). It exists from the start, empty
 * and hidden: a host decides about an object's meshes once, when it adds it to its scene. Its bounds
 * are those of what was written since `begin`.
 *
 * `extra` names per-instance attributes of the caller's own, kept on the batch's own geometry beside
 * its matrices.
 *
 * Related: `./stands.ts` (its user), `./near-placements.ts` (which writes batches the same way).
 */
import { InstanceBatch, SMALL_CASTER } from '@bendyline/molen-client/instancing';
import * as THREE from 'three';

/** Instances a batch starts with room for. */
const MIN_ROOM = 16;

/** A per-instance attribute: its values' type (integers reach the shader as integers) and size. */
export interface InstanceField {
  name: string;
  size: number;
  integer?: boolean;
}

const WHITE = new THREE.Color(1, 1, 1);

export class GrowingBatch {
  mesh: InstanceBatch;
  /** Instances written since `begin`. */
  fill = 0;
  private room = MIN_ROOM;
  private readonly low = new THREE.Vector3();
  private readonly high = new THREE.Vector3();
  private reach = 0;

  constructor(
    private readonly parent: THREE.Object3D,
    private readonly geometry: THREE.BufferGeometry,
    private readonly material: THREE.Material,
    private readonly origin: THREE.Vector3,
    name: string,
    private readonly mark: (mesh: InstanceBatch) => void = () => {},
    private readonly extra: readonly InstanceField[] = [],
  ) {
    this.mesh = this.create(name);
    this.begin();
  }

  private create(name: string, from?: InstanceBatch): InstanceBatch {
    const mesh = new InstanceBatch(this.geometry, this.material, this.room);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    // A batch drawn without colors keeps that build: it has them before its first draw.
    mesh.setColorAt(0, WHITE);
    mesh.instanceColor?.setUsage(THREE.DynamicDrawUsage);
    for (const { name: field, size, integer } of this.extra) {
      const values = new (integer === true ? Uint32Array : Float32Array)(this.room * size);
      const attribute = new THREE.InstancedBufferAttribute(values, size);
      attribute.setUsage(THREE.DynamicDrawUsage);
      mesh.geometry.setAttribute(field, attribute);
    }
    mesh.count = 0;
    mesh.visible = false;
    mesh.name = name;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    // It changes as the camera moves, so it is nothing to walk on or into.
    mesh.userData.walkIgnore = true;
    this.mark(mesh);
    if (from !== undefined) {
      mesh.castShadow = from.castShadow;
      mesh.receiveShadow = from.receiveShadow;
      if (from.userData[SMALL_CASTER] === true) mesh.userData[SMALL_CASTER] = true;
    }
    mesh.position.copy(this.origin);
    mesh.updateMatrix();
    mesh.matrixAutoUpdate = false;
    mesh.boundingBox = new THREE.Box3();
    mesh.boundingSphere = new THREE.Sphere();
    this.parent.add(mesh);
    // It may be made or replaced while its scene is being drawn, past the frame's own update.
    mesh.updateMatrixWorld(true);
    return mesh;
  }

  /** Start writing from the first instance again. */
  begin(): void {
    this.fill = 0;
    this.reach = 0;
    this.low.setScalar(Number.POSITIVE_INFINITY);
    this.high.setScalar(Number.NEGATIVE_INFINITY);
  }

  /**
   * Room for one more instance, about (x, y, z) from the batch's origin and `reach` meters across
   * either way: its index, for the caller to write its matrix, color and own attributes at.
   */
  take(x: number, y: number, z: number, reach: number): number {
    if (this.fill >= this.room) this.grow();
    this.low.set(Math.min(this.low.x, x), Math.min(this.low.y, y), Math.min(this.low.z, z));
    this.high.set(Math.max(this.high.x, x), Math.max(this.high.y, y), Math.max(this.high.z, z));
    this.reach = Math.max(this.reach, reach);
    return this.fill++;
  }

  get matrices(): Float32Array {
    return this.mesh.instanceMatrix.array as Float32Array;
  }

  get colors(): Float32Array {
    return this.mesh.instanceColor?.array as Float32Array;
  }

  values(field: string): Float32Array | Uint32Array {
    return this.mesh.geometry.getAttribute(field).array as Float32Array | Uint32Array;
  }

  private grow(): void {
    const old = this.mesh;
    this.room *= 2;
    const mesh = this.create(old.name, old);
    this.parent.remove(old);
    this.mesh = mesh;
    this.matrices.set((old.instanceMatrix.array as Float32Array).subarray(0, this.fill * 16));
    this.colors.set((old.instanceColor?.array as Float32Array).subarray(0, this.fill * 3));
    for (const { name, size } of this.extra)
      this.values(name).set(old.geometry.getAttribute(name).array.subarray(0, this.fill * size));
    old.dispose();
  }

  /** Draw what was written since `begin`. */
  publish(): void {
    const { mesh, fill } = this;
    mesh.count = fill;
    mesh.visible = fill > 0;
    if (fill === 0) return;
    const box = mesh.boundingBox as THREE.Box3;
    box.min.copy(this.low).subScalar(this.reach);
    box.max.copy(this.high).addScalar(this.reach);
    box.getBoundingSphere(mesh.boundingSphere as THREE.Sphere);
    const upload = (attribute: THREE.BufferAttribute, size: number): void => {
      attribute.clearUpdateRanges();
      attribute.addUpdateRange(0, fill * size);
      attribute.needsUpdate = true;
    };
    upload(mesh.instanceMatrix as THREE.BufferAttribute, 16);
    if (mesh.instanceColor !== null) upload(mesh.instanceColor, 3);
    for (const { name, size } of this.extra)
      upload(mesh.geometry.getAttribute(name) as THREE.BufferAttribute, size);
  }

  dispose(): void {
    this.mesh.dispose();
  }
}
