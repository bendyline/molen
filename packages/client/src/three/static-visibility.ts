import type { Camera } from 'three';
import type { WebGPURenderer } from 'three/webgpu';
import type { InstanceBatch } from './instance-batch';
import type { Renderer } from './renderer';

/** A single-camera draw of an immutable batch. Keep the original batch for picking.
 * Mount the returned mesh in the same parent instead of the source. Update before
 * each render after setting the camera, then dispose before retiring the source. */
export interface StaticVisibility {
  readonly mesh: InstanceBatch;
  update(camera: Camera): void;
  dispose(): void;
}

/**
 * Experimental WebGPU per-instance frustum compaction for large opaque static stands.
 * Returns undefined on unsupported inputs. Callers then draw the original batch.
 * Use only in single-view passes without environment captures or shadow casting.
 * Adds two compute passes and 80 bytes per instance on the GPU over ordinary instancing.
 */
export async function createStaticVisibility(
  renderer: Renderer,
  source: InstanceBatch,
): Promise<StaticVisibility | undefined> {
  const model = source.sourceGeometry;
  if (
    renderer.backend !== 'webgpu' ||
    source.count < 1 ||
    source.count > source.instanceMatrix.count ||
    source.instanceColor ||
    source.castShadow ||
    source.children.length ||
    Array.isArray(source.material) ||
    source.material.transparent ||
    model.groups.length ||
    model.drawRange.start !== 0 ||
    model.drawRange.count < (model.getIndex()?.count ?? model.getAttribute('position').count)
  )
    return undefined;
  if (source.matrixAutoUpdate) source.updateMatrix();
  const { gpuVisibility } = await import('./webgpu-visibility');
  return gpuVisibility(renderer.three as WebGPURenderer, source);
}
