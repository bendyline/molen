import { type CubeTexture, HalfFloatType, LinearFilter, type RenderTarget } from 'three';
import { CubeRenderTarget, PMREMGenerator, type WebGPURenderer } from 'three/webgpu';
import type { ReflectionProbeDriver } from './reflection-probe';
import type { SkyReflectionFilter } from './sky-reflections';

/** Kept behind the WebGPU driver import boundary; WebGL never loads the node runtime. */
export function createWebGpuSkyReflectionFilter(renderer: WebGPURenderer): SkyReflectionFilter {
  let generator: PMREMGenerator | undefined;
  let target: RenderTarget | undefined;
  return {
    update(texture) {
      generator ??= new PMREMGenerator(renderer);
      target = generator.fromEquirectangular(texture, target);
      return target.texture;
    },
    dispose() {
      target?.dispose();
      generator?.dispose();
      target = undefined;
      generator = undefined;
    },
  };
}

/**
 * The reflection probe's half on WebGPU: a half-float cube, the color type of the frame's own
 * target, so the scene's pipelines serve the capture too, and its own PMREM filter.
 */
export function createWebGpuReflectionProbeDriver(renderer: WebGPURenderer): ReflectionProbeDriver {
  let generator: PMREMGenerator | undefined;
  let target: RenderTarget | undefined;
  return {
    cubeTarget(size) {
      return new CubeRenderTarget(size, {
        type: HalfFloatType,
        generateMipmaps: false,
        minFilter: LinearFilter,
        magFilter: LinearFilter,
      });
    },
    filter(cube) {
      generator ??= new PMREMGenerator(renderer);
      target = generator.fromCubemap(cube as CubeTexture, target);
      return target.texture;
    },
    dispose() {
      target?.dispose();
      generator?.dispose();
      target = undefined;
      generator = undefined;
    },
  };
}
