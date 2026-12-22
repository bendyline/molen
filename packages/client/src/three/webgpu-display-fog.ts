// Fog on WebGPU blended where WebGL blends it.
//
// WebGL fogs a surface after tone mapping and sRGB encoding (three's fog chunk comes last, haze.ts),
// so haze blends display colors. WebGPU fogs scene-linear radiance and tone-maps the whole frame
// afterwards (three's output pass), which lifts every partly hazed surface: under ACES, dark ground
// and water a third hazed showed 30 to 50 levels (of 255) brighter than on WebGL. Endpoints already
// agree (earthHazeColor gives each backend its fog color), so the difference is the blend alone.
//
// When a render goes to the screen these shaders blend in display space, as WebGL does, and return
// the radiance the output pass turns into that blend: exactly under three's ACES (its fit inverted)
// and with no tone mapping, and through the sRGB curve alone under the others, which narrows the
// gap without closing it. A render to a target (the sky and probe captures) is neither tone mapped
// nor encoded on either backend: it blends radiance, as before.
//
// Related: webgpu-haze.ts (the scene's fog node), webgpu-cloud-volume.ts and webgpu-cloud-sheets.ts
// (the clouds' own fog), weather/clouds.ts (WebGL's cloud fog, after tone mapping).
import * as THREE from 'three';
import { renderGroup, uniform, wgslFn } from 'three/tsl';
import type { Node } from 'three/webgpu';
import { ACES_INPUT, ACES_OUTPUT, invert3 } from './aces';

/** What a native shader function takes as an include. */
type CodeNodeInclude = NonNullable<Parameters<typeof wgslFn>[1]>[number];

/** What a render's fog blends: radiance (targets), ACES display colors, or sRGB display colors. */
export const DISPLAY_FOG_LINEAR = 0;
export const DISPLAY_FOG_ACES = 1;
export const DISPLAY_FOG_SRGB = 2;

export { ACES_INPUT, ACES_OUTPUT, invert3 };

/** `M * v` written out by rows, so WGSL's column-major constructors cannot transpose it. */
const rows = (m: readonly (readonly number[])[], v: string): string =>
  `vec3f(${m.map((r) => `dot(vec3f(${r.map((x) => x.toPrecision(9)).join(',')}),${v})`).join(',')})`;

/**
 * The display blend, one native function for the haze node and both cloud shaders. three's ACES
 * divides by `c * (c + 0.432951) * 0.983729 + 0.238081` (its TSL differs slightly from its GLSL):
 * the inverse solves that quadratic, whose positive root is the one taken.
 */
export const WGSL_DISPLAY_FOG: string = /* wgsl */ `
fn molenDisplayFog(surface:vec3f, fogColor:vec3f, factor:f32, tint:vec3f, display:vec2f) -> vec3f {
  if (display.x < 0.5 || factor <= 0.0) { return mix(surface, fogColor*tint, factor); }
  let exposure = max(display.y, 1e-4);
  if (display.x < 1.5) {
    let fogShown = clamp(molenEncode(molenAces(fogColor, exposure))*tint, vec3f(0.0), vec3f(1.0));
    let shown = mix(molenEncode(molenAces(surface, exposure)), fogShown, factor);
    return molenAcesInverse(molenDecode(shown), exposure);
  }
  return molenDecode(mix(molenEncode(surface), molenEncode(fogColor)*tint, factor));
}
fn molenEncode(color:vec3f) -> vec3f {
  let c = max(color, vec3f(0.0));
  return select(pow(c, vec3f(0.41666))*1.055 - 0.055, c*12.92, c <= vec3f(0.0031308));
}
fn molenDecode(color:vec3f) -> vec3f {
  let c = max(color, vec3f(0.0));
  return select(pow(c*0.9478672986 + 0.0521327014, vec3f(2.4)), c*0.0773993808, c <= vec3f(0.04045));
}
fn molenAces(color:vec3f, exposure:f32) -> vec3f {
  let c = color*exposure/0.6;
  let a = ${rows(ACES_INPUT, 'c')};
  let fit = (a*(a + 0.0245786) - 0.000090537)/(a*((a + 0.4329510)*0.983729) + 0.238081);
  return clamp(${rows(ACES_OUTPUT, 'fit')}, vec3f(0.0), vec3f(1.0));
}
fn molenAcesInverse(shown:vec3f, exposure:f32) -> vec3f {
  let y = clamp(${rows(invert3(ACES_OUTPUT), 'shown')}, vec3f(0.0), vec3f(1.0));
  let qa = y*0.983729 - 1.0;
  let qb = y*${(0.983729 * 0.432951).toPrecision(9)} - 0.0245786;
  let qc = y*0.238081 + 0.000090537;
  let fit = (-qb - sqrt(qb*qb - 4.0*qa*qc))/(2.0*qa);
  return max(${rows(invert3(ACES_INPUT), 'fit')}, vec3f(0.0))*0.6/exposure;
}
`;

/** Targets whose image a pipeline tone-maps and encodes for the screen afterwards (WebGPU AO). */
const presentedTargets = new WeakSet<object>();

/** `target` is drawn for the screen: a later pass tone-maps and encodes it, as three's own does. */
export function presentDisplayFogTarget(target: object): void {
  presentedTargets.add(target);
}

/** The renderer state `displayFogMode` reads. */
export interface DisplayFogRenderer {
  getRenderTarget(): object | null;
  toneMapping: THREE.ToneMapping;
  outputColorSpace: string;
}

/**
 * How the render under way reaches the screen (see DISPLAY_FOG_*). A frame draws into three's
 * framebuffer target (`isPostProcessingRenderTarget`), which its output pass then tone-maps and
 * encodes, so the renderer's current tone mapping reads as none while the scene draws; the
 * renderer's own settings say what the screen will show. Any other target is a capture.
 */
export function displayFogMode(renderer: DisplayFogRenderer): number {
  const target = renderer.getRenderTarget() as { isPostProcessingRenderTarget?: boolean } | null;
  const presented =
    target === null || target.isPostProcessingRenderTarget === true || presentedTargets.has(target);
  if (!presented || renderer.outputColorSpace !== THREE.SRGBColorSpace) return DISPLAY_FOG_LINEAR;
  return renderer.toneMapping === THREE.ACESFilmicToneMapping ? DISPLAY_FOG_ACES : DISPLAY_FOG_SRGB;
}

/** The blend: `molenDisplayFog(surface, fogColor, factor, tint, display)`, as a TSL call. */
export const displayFogBlend: (params: Record<string, Node>) => Node =
  wgslFn<Record<string, Node>>(WGSL_DISPLAY_FOG);

/** The same function, for a native shader that calls it (`wgslFn(code, [displayFogInclude])`). */
export const displayFogInclude: CodeNodeInclude = (
  displayFogBlend as unknown as { functionNode: CodeNodeInclude }
).functionNode;

const displayValue = new THREE.Vector2();

/**
 * The blend's per-render input: the mode in x and the renderer's exposure in y, read at the start
 * of every render (a probe face renders to a target between two frames).
 */
export const displayFogInput: Node<'vec2'> = uniform(displayValue)
  .setGroup(renderGroup)
  .onRenderUpdate(({ renderer }) => {
    if (renderer) displayValue.set(displayFogMode(renderer), renderer.toneMappingExposure);
  });
