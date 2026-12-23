import type { EarthScreenEffects } from '@bendyline/molen-earth/client';

/** Streamed worlds default to WebGL, matching EarthView; explicit backend comparisons remain. */
export function selectedRendererBackend(params: URLSearchParams): 'auto' | 'webgpu' | 'webgl' {
  // WebGPU currently builds node state for every new instanced mesh. At jet speeds this
  // preparation consumes the frame budget even when GPU rendering has ample headroom.
  const value = params.get('backend') ?? 'webgl';
  if (value === 'auto' || value === 'webgpu' || value === 'webgl') return value;
  throw new Error(`invalid ?backend=${value}; expected auto, webgpu, or webgl`);
}

/** `?name=0` or `1`; undefined where the address does not say. */
function flag(params: URLSearchParams, name: string): boolean | undefined {
  const value = params.get(name);
  if (value === null) return undefined;
  if (value === '0' || value === '1') return value === '1';
  throw new Error(`invalid ?${name}=${value}; expected 0 or 1`);
}

/**
 * On WebGL, `?ao=0`, `?contact=0`, `?bloom=0` and `?grade=0` leave out ambient occlusion, contact
 * shadows, bloom and the color grade, for comparison. `?reflect=1` has water, wet streets and near
 * windows reflect what the picture shows, which is off without it.
 */
export function selectedScreenEffects(params: URLSearchParams): Required<EarthScreenEffects> {
  return {
    occlusion: flag(params, 'ao') !== false,
    contactShadows: flag(params, 'contact') !== false,
    bloom: flag(params, 'bloom') !== false,
    grade: flag(params, 'grade') !== false,
    reflections: flag(params, 'reflect') === true,
  };
}

/**
 * Ambient occlusion on WebGPU (screen-space, a pass of its own there) is off unless `?ao=1` asks
 * for it. With it on beside shader warm-up, nearby buildings draw without their facade textures
 * for as long as the page lives: blank walls and no windows, where the same view with occlusion
 * off (or with `?warmup=0`) draws them. No contact shading reads better than that. Seen low over
 * downtown Bellevue (lat 47.6135, lon -122.212, 230 m) at Balanced; the cause is not found.
 */
export function selectedWebGpuOcclusion(params: URLSearchParams): boolean {
  return flag(params, 'ao') === true;
}

/** Live rendering uses multisampling; allow an explicit opt-out for controlled comparisons. */
export function selectedAntialias(params: URLSearchParams): boolean {
  const value = params.get('antialias');
  if (value === null || value === '1') return true;
  if (value === '0') return false;
  throw new Error(`invalid ?antialias=${value}; expected 0 or 1`);
}

/**
 * `?depth=log` draws with logarithmic depth, for comparison. Without it the renderer reverses a
 * floating-point depth buffer: WebGPU's own, or on WebGL the canvas's where it is one and
 * otherwise a frame target of the renderer's that has one (most desktop GPUs).
 */
export function selectedLogarithmicDepth(params: URLSearchParams): boolean {
  const value = params.get('depth');
  if (value === null || value === 'reversed') return false;
  if (value === 'log') return true;
  throw new Error(`invalid ?depth=${value}; expected reversed or log`);
}
