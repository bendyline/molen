// Cloud shadows: sunlight on every lit surface dims where the cloud deck covers the sun. The
// deck's weather map is projected along each directional light onto the shaded point, the
// same field the volumetric clouds are cut from, so shadows fall where clouds are.
//
// Each renderer keeps one set of uniforms for its lifetime, and every lit shader it builds
// reads them, with or without weather: a strength of 0 skips the lookup, so turning shadows on
// or off (an adaptive quality change) never rebuilds a shader. On WebGL three builds standard
// materials from its shader chunks; a hook on Material.prototype.onBeforeCompile, which only
// acts for a registered renderer, multiplies each directional light by the shadow. Materials
// that install their own hook keep the shadow by calling the prototype's first. On WebGPU a
// directional light node does the same (three/webgpu-clouds.ts).

import { CONVECTION_WAVES } from '@bendyline/molen-schema';
import * as THREE from 'three';

export interface CloudShadowUniforms {
  /** Level two of the cell field for WebGPU's fixed shadow binding (CloudTextures.shadow). */
  molenCloudMap: { value: THREE.Texture };
  /** The v2 volume's map (CloudTextures.cells), read by WebGL's shadows; WebGPU reads the above. */
  molenCloudCells: { value: THREE.Texture };
  /** v2: map repeats per meter and wrapped offset, and the shadow's edge width (m). */
  molenCloudCellMap: { value: THREE.Vector4 };
  /** v2: convective or layer, threshold, meters per unit, modulation slope (CloudUniforms.body). */
  molenCloudBody: { value: THREE.Vector4 };
  /** v2: phases of the slow coverage waves (CloudUniforms.waves); w the shortest column. */
  molenCloudWaves: { value: THREE.Vector4 };
  /** Strength (0 off), and the base and top of the layer (rendered Y). */
  molenCloudShadow: { value: THREE.Vector4 };
  /** The deck's field: texels per meter, wrapped UV offset, coverage. */
  molenCloudField: { value: THREE.Vector4 };
  molenCloudMix: { value: THREE.Vector4 };
  /**
   * Coverage softness, opacity of a fully cloudy column, height fraction it is cast from, and
   * how much thinner (so lighter) a column is where the field is weak.
   */
  molenCloudFit: { value: THREE.Vector4 };
}

export function createCloudShadowUniforms(
  map: THREE.Texture,
  cells: THREE.Texture = map,
): CloudShadowUniforms {
  return {
    molenCloudMap: { value: map },
    molenCloudCells: { value: cells },
    molenCloudCellMap: { value: new THREE.Vector4(0, 0, 0, 80) },
    molenCloudBody: { value: new THREE.Vector4() },
    molenCloudWaves: { value: new THREE.Vector4() },
    molenCloudShadow: { value: new THREE.Vector4(0, 0, 1, 0) },
    molenCloudField: { value: new THREE.Vector4() },
    molenCloudMix: { value: new THREE.Vector4() },
    molenCloudFit: { value: new THREE.Vector4(0.15, 0, 0.35, 0) },
  };
}

const waves = CONVECTION_WAVES.map(
  ([period, dx, dz]) =>
    `vec2(${(dx / period).toExponential(9)}, ${(dz / period).toExponential(9)})`,
);

// The v2 volume's footprints (weather/cloud-volume.ts): the same map, threshold and slow
// variation of coverage, read one level coarser (the map is filtered bilinearly in its nearest
// level: a coarser one draws polygons). Taller columns cast darker shadows.
const GLSL = /* glsl */ `
uniform sampler2D molenCloudCells;
uniform vec4 molenCloudShadow;
uniform vec4 molenCloudFit;
uniform vec4 molenCloudCellMap;
uniform vec4 molenCloudBody;
uniform vec4 molenCloudWaves;
float molenCloudTriangle(float t) {
  float f = fract(t);
  return f < 0.5 ? f * 2.0 : 2.0 - f * 2.0;
}
// Sunlight let through the cloud deck to a view-space point, toward a view-space light.
float molenCloudShadowAt(vec3 viewPosition, vec3 viewLight) {
  if (molenCloudShadow.x <= 0.0) return 1.0;
  vec3 world = cameraPosition + (vec4(viewPosition, 0.0) * viewMatrix).xyz;
  vec3 light = (vec4(viewLight, 0.0) * viewMatrix).xyz;
  if (light.y <= 0.0) return 1.0;
  float base = molenCloudShadow.y;
  float top = molenCloudShadow.z;
  float castFrom = mix(base, top, molenCloudFit.z);
  vec2 xz = world.xz + light.xz * (max(castFrom - world.y, 0.0) / max(light.y, 0.05));
  vec4 w = textureLod(molenCloudCells, xz * molenCloudCellMap.x + molenCloudCellMap.yz, 1.0);
  float variation = (molenCloudTriangle(dot(xz, ${waves[0]}) + molenCloudWaves.x) +
    molenCloudTriangle(dot(xz, ${waves[1]}) + molenCloudWaves.y) +
    molenCloudTriangle(dot(xz, ${waves[2]}) + molenCloudWaves.z) - 1.5) / 1.5;
  float channel = mix(w.b, w.r, molenCloudBody.x);
  float inside = (channel - molenCloudBody.y - molenCloudBody.w * variation) * molenCloudBody.z;
  float cover = smoothstep(-molenCloudCellMap.w, molenCloudCellMap.w, inside);
  float column = mix(molenCloudWaves.w, 1.0, w.g);
  // Above the layer there is nothing left to cast it.
  float below = 1.0 - smoothstep(base, top, world.y);
  return mix(1.0, exp(-cover * column * molenCloudFit.y), molenCloudShadow.x * below);
}
`;

const TARGET = 'getDirectionalLightInfo( directionalLight, directLight );';

/** Add cloud shadows to a WebGL shader built from three's lighting chunks; false if none. */
export function injectCloudShadows(
  shader: THREE.WebGLProgramParametersWithUniforms,
  uniforms: CloudShadowUniforms,
): boolean {
  const include = '#include <lights_fragment_begin>';
  const chunk = THREE.ShaderChunk.lights_fragment_begin;
  if (!shader.fragmentShader.includes(include) || !chunk.includes(TARGET)) return false;
  shader.fragmentShader = `${GLSL}\n${shader.fragmentShader.replace(
    include,
    chunk.replace(
      TARGET,
      // A dark light (the moon by day) needs no lookup.
      `${TARGET}\n\t\tif ( directLight.color.r + directLight.color.g + directLight.color.b > 0.0 ) directLight.color *= molenCloudShadowAt( geometryPosition, directionalLight.direction );`,
    ),
  )}`;
  Object.assign(shader.uniforms, uniforms);
  return true;
}

type Inject = (shader: THREE.WebGLProgramParametersWithUniforms, material: THREE.Material) => void;
const registered = new WeakMap<object, Inject>();
/** Three's own Material.prototype.onBeforeCompile, once the hook below is in its place. */
let original: THREE.Material['onBeforeCompile'] | undefined;

// The hook and its `toString` are declared here, at module level, and only ever passed around by
// name. They live as long as the page, and a function keeps the whole scope it was made in: made
// inside `installWebGlCloudShadows`, the hook kept that call's renderer, and through it the
// first view a page opened, for good (2026-12-06). A helper function of its own is not enough: a
// minifier folds a function that is called once into its caller (Terser did), which puts
// whatever it makes back inside that call. A function passed by name cannot be moved.

/** In place of Material.prototype.onBeforeCompile: three's own, then the renderer's injection. */
function litShaderHook(
  this: THREE.Material,
  shader: THREE.WebGLProgramParametersWithUniforms,
  target: THREE.WebGLRenderer,
): void {
  original?.call(this, shader, target);
  registered.get(target)?.(shader, this);
}

/**
 * A material without its own program key is keyed by its hook's source. Report the original's,
 * so installing the hook changes no material's key.
 */
function litShaderHookSource(): string {
  return String(original);
}

/**
 * Give every lit shader `renderer` builds from now on the cloud shadow, and then whatever `also`
 * adds to it for the material being built (the sun's far and subject shadow maps,
 * three/far-shadow.ts and three/subject-shadow.ts, and lying snow, weather/snow-cover.ts). Call
 * before its first frame.
 * Returns a function that unregisters it.
 */
export function installWebGlCloudShadows(
  renderer: THREE.WebGLRenderer,
  uniforms: CloudShadowUniforms,
  also?: Inject,
): () => void {
  if (original === undefined) {
    original = THREE.Material.prototype.onBeforeCompile;
    litShaderHook.toString = litShaderHookSource;
    THREE.Material.prototype.onBeforeCompile = litShaderHook;
  }
  registered.set(renderer, (shader, material) => {
    injectCloudShadows(shader, uniforms);
    also?.(shader, material);
  });
  return () => {
    registered.delete(renderer);
  };
}

/**
 * Whether a material builds its own shader variations, beyond the renderer-wide cloud-shadow
 * hook every lit material shares.
 */
export function hasShaderHook(material: THREE.Material): boolean {
  const hook = material.onBeforeCompile;
  return hook !== THREE.Material.prototype.onBeforeCompile && hook !== original;
}
