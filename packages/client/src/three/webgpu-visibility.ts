import * as THREE from 'three';
import {
  atomicAdd,
  atomicStore,
  dot,
  Fn,
  If,
  instanceIndex,
  storage,
  uint,
  uniform,
  vec4,
} from 'three/tsl';
import {
  IndirectStorageBufferAttribute,
  type Node,
  StorageBufferAttribute,
  StorageInstancedBufferAttribute,
  type WebGPURenderer,
} from 'three/webgpu';
import { INSTANCE_BATCH_MATRIX_COLUMNS, InstanceBatch } from './instance-batch';
import type { StaticVisibility } from './static-visibility';

/**
 * One compute dispatch per large, homogeneous stand. No count readback and no
 * firstInstance feature required. Keep the existing InstanceBatch vertex layout
 * and material, including alpha-tested leaf cards. A compacted list belongs to
 * one camera only, so it must never provide another view's shadow casters.
 */
export function gpuVisibility(driver: WebGPURenderer, source: InstanceBatch): StaticVisibility {
  const count = source.count;
  const model = source.sourceGeometry;
  const position = model.getAttribute('position');
  const index = model.getIndex();
  const mesh = new InstanceBatch(model, source.material, 0);
  mesh.setInstanceMatrices(source.instanceMatrix.array as Float32Array);
  mesh.count = count;
  mesh.receiveShadow = source.receiveShadow;
  mesh.frustumCulled = false;
  mesh.matrixAutoUpdate = false;
  mesh.matrix.copy(source.matrix);
  // The source remains available for picking and other cameras.
  const input = new StorageBufferAttribute(source.instanceMatrix.array as Float32Array, 4);
  const matrices = storage(input, 'vec4', count * 4).toReadOnly();
  if (model.boundingBox === null) model.computeBoundingBox();
  const boxes = new Float32Array(count * 4);
  const matrix = new THREE.Matrix4(),
    bounds = new THREE.Box3(),
    ball = new THREE.Sphere();
  for (let i = 0; i < count; i++) {
    source.getMatrixAt(i, matrix);
    bounds
      .copy(model.boundingBox as THREE.Box3)
      .applyMatrix4(matrix)
      .getBoundingSphere(ball);
    ball.center.toArray(boxes, 4 * i);
    boxes[4 * i + 3] = ball.radius;
  }
  const spheres = new StorageBufferAttribute(boxes, 4);
  const centers = storage(spheres, 'vec4', count).toReadOnly();
  const outputs = INSTANCE_BATCH_MATRIX_COLUMNS.map((name) => {
    const attr = new StorageInstancedBufferAttribute(count, 4);
    mesh.geometry.setAttribute(name, attr);
    return storage(attr, 'vec4', count);
  });
  const args = new IndirectStorageBufferAttribute(
    new Uint32Array([index?.count ?? position.count, 0, 0, 0, 0]),
    1,
  );
  mesh.geometry.setIndirect(args);
  const commands = storage(args, 'uint', 5).toAtomic();
  const planes = Array.from({ length: 6 }, () => uniform(new THREE.Vector4()));
  const reset = Fn(() => {
    atomicStore(commands.element(1), uint(0));
  })().compute(1);
  const compact = Fn(() => {
    const sphere = centers.element(instanceIndex).toVar();
    const center = vec4(sphere.xyz, 1);
    const inside = planes
      .map((p) => dot(p, center).greaterThanEqual(sphere.w.negate()))
      .reduce((a, b) => a.and(b));
    If(inside, () => {
      const slot = (atomicAdd(commands.element(1), uint(1)) as unknown as Node<'uint'>).toVar();
      outputs.forEach((column, i) => {
        column.element(slot).assign(matrices.element(instanceIndex.mul(4).add(i)));
      });
    });
  })().compute(count);
  const frustum = new THREE.Frustum();
  let disposed = false;
  return {
    mesh,
    update(camera) {
      if (disposed) throw Error('Visibility batch disposed');
      camera.updateWorldMatrix(true, false);
      mesh.updateWorldMatrix(true, false);
      matrix
        .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
        .multiply(mesh.matrixWorld);
      frustum.setFromProjectionMatrix(matrix, camera.coordinateSystem, camera.reversedDepth);
      frustum.planes.forEach((p, i) => {
        planes[i]?.value.set(p.normal.x, p.normal.y, p.normal.z, p.constant);
      });
      driver.compute([reset, compact]);
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      mesh.removeFromParent();
      reset.dispose();
      compact.dispose();
      mesh.dispose();
      // Three releases the vertex columns with the mesh. Compute-only inputs
      // and the indirect command are outside its geometry attribute list.
      const attributes = (
        driver as unknown as { _attributes?: { delete(a: THREE.BufferAttribute): void } }
      )._attributes;
      for (const a of [args, spheres, input]) attributes?.delete(a);
    },
  };
}
