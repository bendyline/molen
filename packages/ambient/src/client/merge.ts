/**
 * Merging a content model's still parts, for copies in traffic. An authored car or aircraft is a
 * hundred meshes and more, so that whoever boards it can open its doors and read its dials; seen
 * go by, almost all of it stands still within the vehicle. One mesh per material then draws it, for
 * a fraction of the calls, in the view and again in every shadow pass it falls in.
 *
 * Used by: aircraft.ts (overhead traffic), car-merge.ts (the nearest cars).
 */

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/**
 * A float copy of an attribute (quantized and interleaved ones included), its points moved by
 * `points` or its directions turned by `directions` and renormalized. Read straight from the
 * array: per-component accessors made copying an airliner's parts tens of milliseconds.
 */
export function transformedCopy(
  attribute: THREE.BufferAttribute | THREE.InterleavedBufferAttribute,
  points?: THREE.Matrix4,
  directions?: THREE.Matrix3,
): Float32Array {
  const { count, itemSize } = attribute;
  const interleaved = (attribute as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute;
  const data = interleaved ? (attribute as THREE.InterleavedBufferAttribute).data : undefined;
  const array = (data?.array ?? attribute.array) as ArrayLike<number>;
  const stride = data?.stride ?? itemSize;
  const offset = interleaved ? (attribute as THREE.InterleavedBufferAttribute).offset : 0;
  const divisor = !attribute.normalized
    ? 1
    : array instanceof Int8Array ||
        array instanceof Uint8Array ||
        array instanceof Uint8ClampedArray
      ? array instanceof Int8Array
        ? 127
        : 255
      : array instanceof Int16Array || array instanceof Uint16Array
        ? array instanceof Int16Array
          ? 32767
          : 65535
        : array instanceof Int32Array
          ? 2147483647
          : array instanceof Uint32Array
            ? 4294967295
            : 1;
  const signed =
    array instanceof Int8Array || array instanceof Int16Array || array instanceof Int32Array;
  const out = new Float32Array(count * itemSize);
  for (let i = 0, o = 0; i < count; i++, o += itemSize) {
    const base = offset + i * stride;
    for (let c = 0; c < itemSize; c++) {
      const value = (array[base + c] ?? 0) / divisor;
      out[o + c] = signed && value < -1 ? -1 : value;
    }
  }
  if (itemSize < 3) return out;
  if (points !== undefined) {
    const e = points.elements;
    for (let o = 0; o < out.length; o += itemSize) {
      const x = out[o] ?? 0;
      const y = out[o + 1] ?? 0;
      const z = out[o + 2] ?? 0;
      out[o] = (e[0] ?? 0) * x + (e[4] ?? 0) * y + (e[8] ?? 0) * z + (e[12] ?? 0);
      out[o + 1] = (e[1] ?? 0) * x + (e[5] ?? 0) * y + (e[9] ?? 0) * z + (e[13] ?? 0);
      out[o + 2] = (e[2] ?? 0) * x + (e[6] ?? 0) * y + (e[10] ?? 0) * z + (e[14] ?? 0);
    }
  } else if (directions !== undefined) {
    const e = directions.elements;
    for (let o = 0; o < out.length; o += itemSize) {
      const x = out[o] ?? 0;
      const y = out[o + 1] ?? 0;
      const z = out[o + 2] ?? 0;
      const nx = (e[0] ?? 0) * x + (e[3] ?? 0) * y + (e[6] ?? 0) * z;
      const ny = (e[1] ?? 0) * x + (e[4] ?? 0) * y + (e[7] ?? 0) * z;
      const nz = (e[2] ?? 0) * x + (e[5] ?? 0) * y + (e[8] ?? 0) * z;
      const length = Math.hypot(nx, ny, nz) || 1;
      out[o] = nx / length;
      out[o + 1] = ny / length;
      out[o + 2] = nz / length;
    }
  }
  return out;
}

/** Three normalized components over vertices of four, so each one starts on a four-byte boundary. */
function padded(array: Int16Array | Int8Array): THREE.InterleavedBufferAttribute {
  return new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(array, 4), 3, 0, true);
}

/**
 * A mesh of `geometry` (float position and normal, as a merge makes them) at 12 bytes a vertex
 * rather than 24: positions as 16-bit steps of one scale the mesh carries in its own matrix (under
 * 0.1 mm on a car), normals as bytes. Content models arrive quantized much like this, so a merged
 * copy holds no more than what it replaces. Takes the geometry over.
 */
export function packed(geometry: THREE.BufferGeometry, material: THREE.Material): THREE.Mesh {
  geometry.computeBoundingBox();
  const box = geometry.boundingBox as THREE.Box3;
  const center = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const scale = Math.max(size.x, size.y, size.z, 1e-6) / 2;
  const position = geometry.getAttribute('position');
  const points = new Int16Array(position.count * 4);
  for (let i = 0; i < position.count; i++) {
    points[i * 4] = Math.round(((position.getX(i) - center.x) / scale) * 32767);
    points[i * 4 + 1] = Math.round(((position.getY(i) - center.y) / scale) * 32767);
    points[i * 4 + 2] = Math.round(((position.getZ(i) - center.z) / scale) * 32767);
  }
  geometry.setAttribute('position', padded(points));
  const normal = geometry.getAttribute('normal');
  if (normal !== undefined) {
    const directions = new Int8Array(normal.count * 4);
    for (let i = 0; i < normal.count; i++) {
      directions[i * 4] = Math.round(normal.getX(i) * 127);
      directions[i * 4 + 1] = Math.round(normal.getY(i) * 127);
      directions[i * 4 + 2] = Math.round(normal.getZ(i) * 127);
    }
    geometry.setAttribute('normal', padded(directions));
  }
  geometry.boundingBox = null;
  geometry.boundingSphere = null;
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(center);
  mesh.scale.setScalar(scale);
  return mesh;
}

export interface MergeOptions {
  /** Materials with fewer meshes than this stay as they are (default 1). */
  minimum?: number;
  /** Meshes to leave alone: something else binds to them, or draws them its own way. */
  keep?: (mesh: THREE.Mesh) => boolean;
  /** Store the merged mesh compactly ({@link packed}) rather than as floats. */
  pack?: boolean;
}

/**
 * Merge the still meshes under `root`, down to the next moving part, into one mesh per material
 * in `root`'s frame, yielding after each part. Hidden parts, and meshes other nodes hang from,
 * keep their place.
 */
export function* mergeUnder(
  root: THREE.Object3D,
  moving: ReadonlySet<string>,
  { minimum = 1, keep, pack = false }: MergeOptions = {},
): Generator<void, void> {
  const toRoot = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const transform = new THREE.Matrix4();
  const normalTransform = new THREE.Matrix3();
  const groups = new Map<string, { material: THREE.Material; meshes: THREE.Mesh[] }>();
  const visit = (object: THREE.Object3D): void => {
    if (object !== root && (moving.has(object.name) || !object.visible)) return;
    for (const child of object.children) visit(child);
    if (object === root) return;
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh || Array.isArray(mesh.material) || (mesh as THREE.SkinnedMesh).isSkinnedMesh)
      return;
    const source = mesh.geometry;
    if (source.morphAttributes.position !== undefined) return;
    if (mesh.children.length > 0 || keep?.(mesh) === true) return;
    const names = ['position', 'normal', 'color'].filter((name) => source.getAttribute(name));
    const key = `${mesh.material.uuid}|${names.sort().join()}|${source.index !== null}`;
    const group = groups.get(key) ?? { material: mesh.material, meshes: [] };
    group.meshes.push(mesh);
    groups.set(key, group);
  };
  visit(root);
  const merged: THREE.Mesh[] = [];
  for (const { material, meshes } of groups.values()) {
    if (meshes.length < minimum) continue;
    const parts: THREE.BufferGeometry[] = [];
    for (const mesh of meshes) {
      const source = mesh.geometry;
      transform.multiplyMatrices(toRoot, mesh.matrixWorld);
      normalTransform.getNormalMatrix(transform);
      // Float copies: quantized (KHR_mesh_quantization) attributes cannot hold transformed values.
      const geometry = new THREE.BufferGeometry();
      for (const name of ['position', 'normal', 'color'] as const) {
        const attribute = source.getAttribute(name);
        if (attribute === undefined) continue;
        const copy = transformedCopy(
          attribute,
          name === 'position' ? transform : undefined,
          name === 'normal' ? normalTransform : undefined,
        );
        geometry.setAttribute(name, new THREE.BufferAttribute(copy, attribute.itemSize));
      }
      if (source.index !== null) geometry.setIndex(source.index.clone());
      parts.push(geometry);
      mesh.removeFromParent();
      yield;
    }
    const geometry = mergeGeometries(parts, false);
    for (const part of parts) part.dispose();
    yield;
    if (geometry === null) continue;
    const mesh = pack ? packed(geometry, material) : new THREE.Mesh(geometry, material);
    mesh.name = `ambient-merged:${material.name}`;
    merged.push(mesh);
  }
  for (const mesh of merged) root.add(mesh);
}

/** Main-thread time (ms) a merge takes before giving the frame back. */
const MERGE_SLICE_MS = 3;

/**
 * Run a merge in slices: an airliner's still parts held a frame for 40-60 ms in one go. Undefined
 * when it was done within the first slice, so a small model costs no extra turn.
 */
export function inSlices(steps: Iterator<void, void>): Promise<void> | undefined {
  const slice = (): boolean => {
    const start = performance.now();
    do if (steps.next().done === true) return true;
    while (performance.now() - start < MERGE_SLICE_MS);
    return false;
  };
  if (slice()) return undefined;
  return (async () => {
    do await new Promise<void>((resolve) => setTimeout(resolve, 0));
    while (!slice());
  })();
}
