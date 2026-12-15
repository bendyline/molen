import {
  attribute,
  dot,
  fract,
  instanceIndex,
  mat4,
  normalLocal,
  objectGroup,
  positionLocal,
  screenCoordinate,
  select,
  transformNormal,
  uniform,
  varyingProperty,
  vec2,
} from 'three/tsl';
import * as WebGPU from 'three/webgpu';
import {
  CanvasTarget,
  NodeMaterial,
  StorageBufferNode,
  WebGPUBackend,
  WebGPURenderer,
} from 'three/webgpu';
import type { LodMaskFactory } from './lod-fade';
import type { RendererOptions } from './renderer';
import { installRendererListenerRelease } from './renderer-listeners';
import { installWebGpuDepthBiasGuard } from './webgpu-depth-bias';
import { installWebGpuTimestampGuard } from './webgpu-frame-timer';
import { installWebGpuInstanceBatches } from './webgpu-instance-batches';
import { installWebGpuRenderObjectRelease } from './webgpu-render-object-release';
import { installWebGpuSharedInstancing } from './webgpu-shared-instancing';

/** Complementary screen-door masks for node and converted standard materials.
 * Refresh per render, including meshes whose transforms never change. */
export const createLodMask: LodMaskFactory = (base, read) => {
  const progress = uniform(1).onObjectUpdate((frame) => read(frame.material));
  const pixel = screenCoordinate.xy.floor();
  const threshold = fract(fract(dot(pixel, vec2(0.06711056, 0.00583715))).mul(52.9829189));
  const keep = select(
    progress.lessThanEqual(1),
    threshold.lessThan(progress),
    threshold.greaterThanEqual(progress.sub(2)),
  );
  const mask = (base as unknown as WebGPU.NodeMaterial).maskNode;
  return mask ? (mask as WebGPU.Node<'bool'>).and(keep) : keep;
};

/** Loaded only by the asynchronous backend factory, never by a legacy WebGL-only viewer. */
export async function createWebGpuDriver(options: RendererOptions): Promise<WebGPURenderer> {
  // Failed initialization must not lock the caller's canvas to another context type.
  const canvas =
    typeof document !== 'undefined' ? document.createElement('canvas') : new OffscreenCanvas(1, 1);
  canvas.width = 1;
  canvas.height = 1;
  const renderer = new WebGPURenderer({
    canvas,
    alpha: false,
    antialias: options.antialias ?? false,
    reversedDepthBuffer: options.reverseDepthBuffer ?? false,
    logarithmicDepthBuffer: options.logarithmicDepthBuffer ?? false,
    trackTimestamp: false,
    ...(options.powerPreference === 'high-performance' || options.powerPreference === 'low-power'
      ? { powerPreference: options.powerPreference }
      : {}),
  });
  installRendererListenerRelease(renderer);
  // Three can replace this backend during init without disposing the original GPU device.
  const initialBackend = renderer.backend as WebGPUBackend & { dispose(): void };
  try {
    await renderer.init();
    // Use Molen's legacy renderer on fallback, preserving existing GLSL/capture behavior.
    if (!(renderer.backend instanceof WebGPUBackend)) {
      throw new Error('Three.js could not initialize a WebGPU adapter/device');
    }
    installWebGpuTimestampGuard(renderer);
    installWebGpuDepthBiasGuard(renderer);
    installWebGpuRenderObjectRelease(renderer);
    installWebGpuInstanceBatches(renderer, {
      NodeMaterial,
      attribute,
      mat4,
      positionLocal,
      normalLocal,
      transformNormal,
      varyingProperty,
    });
    installWebGpuSharedInstancing({
      // r185 replaced InstanceNode with TSL functions. Reflect keeps bundlers from requiring
      // the removed named export; newer revisions retain their native instancing path.
      InstanceNode: Reflect.get(WebGPU, 'InstanceNode'),
      StorageBufferNode,
      instanceIndex,
      objectGroup,
    });
    // r184 initializes devices eagerly, but canvas contexts lazily. Check configuration now
    // so context failures reach the async factory's WebGL fallback before the first frame.
    renderer.getContext();
    if (options.canvas !== undefined) {
      const previousTarget = renderer.getCanvasTarget();
      renderer.setCanvasTarget(new CanvasTarget(options.canvas));
      previousTarget.dispose();
      renderer.getContext();
    }
    renderer.info.autoReset = false; // Molen owns RAF and resets once per rendered frame.
    return renderer;
  } catch (error) {
    const initialized = renderer.hasInitialized();
    // In r184 dispose() before init settles re-enters the rejected init promise through
    // setAnimationLoop(), producing an unhandled rejection. Dispose the backend directly.
    if (initialized) renderer.dispose();
    if (!initialized || renderer.backend !== initialBackend) initialBackend.dispose();
    renderer.getCanvasTarget().dispose();
    throw error;
  }
}
