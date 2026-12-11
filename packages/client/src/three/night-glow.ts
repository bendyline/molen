// Points of light at night: a lamp, a lit sign or a runway light seen from afar as a soft glow
// that never shrinks below a pixel or two, so a street far off is a string of lights rather than
// nothing. One draw a batch: a quad per light, turned to the camera in the vertex shader (no
// per-frame CPU work), additive, dimmed as a light far off is drawn larger than it is (the look
// of aircraft-lights.ts, whose few lamps a frame it rewrites on the CPU instead).
//
// A batch's lights are eight floats each (`NIGHT_GLOW_STRIDE`): position (in the batch object's
// frame), radius (meters, the light's own glare), linear color (its brightness at the core), and
// the fewest pixels its radius is ever drawn. The material reads the renderer's night uniforms
// for the pixel scale (`Renderer.setNight` writes it) and fades with `opacity` like the other
// night layers.

import * as THREE from 'three';
import type { MeshBasicNodeMaterial, Node } from 'three/webgpu';
import { createNightUniforms, type NightUniforms } from './night';

/** Floats a light: x, y, z, radius, r, g, b, minimum pixels. */
export const NIGHT_GLOW_STRIDE = 8;
/** The instanced attributes a batch's lights are read through. */
export const NIGHT_GLOW_AT: 'glowAt' = 'glowAt';
export const NIGHT_GLOW_TINT: 'glowTint' = 'glowTint';

/** How quickly a light dims as it is drawn larger than it is (1: keeps its total light). */
const DIM_EXPONENT = 0.8;

const QUAD = new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]);
const QUAD_INDEX = [0, 1, 2, 0, 2, 3];

/**
 * A batch's geometry: one shared quad and `count` lights from `lights` (taken over, eight floats
 * each). Its bounds hold every light's center, widened by the largest radius.
 */
export function createNightGlowGeometry(
  lights: Float32Array,
  count: number = Math.floor(lights.length / NIGHT_GLOW_STRIDE),
): THREE.InstancedBufferGeometry {
  if (lights.length < count * NIGHT_GLOW_STRIDE)
    throw new Error('Night glow lights hold eight floats each');
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(QUAD, 3));
  geometry.setIndex(QUAD_INDEX);
  const buffer = new THREE.InstancedInterleavedBuffer(lights, NIGHT_GLOW_STRIDE, 1);
  geometry.setAttribute(NIGHT_GLOW_AT, new THREE.InterleavedBufferAttribute(buffer, 4, 0));
  geometry.setAttribute(NIGHT_GLOW_TINT, new THREE.InterleavedBufferAttribute(buffer, 4, 4));
  geometry.instanceCount = count;
  const box = new THREE.Box3();
  const point = new THREE.Vector3();
  let radius = 0;
  for (let i = 0; i < count; i++) {
    const at = i * NIGHT_GLOW_STRIDE;
    box.expandByPoint(
      point.set(lights[at] as number, lights[at + 1] as number, lights[at + 2] as number),
    );
    radius = Math.max(radius, lights[at + 3] as number);
  }
  geometry.boundingBox = box.clone().expandByScalar(radius);
  geometry.boundingSphere = box.isEmpty()
    ? new THREE.Sphere()
    : box.getBoundingSphere(new THREE.Sphere()).expandByPoint(box.max.clone().addScalar(radius));
  return geometry;
}

/** A batch of glows drawn with `material` (`createNightGlowMaterialAsync`), which it borrows. */
export function createNightGlow(
  lights: Float32Array,
  material: THREE.Material,
  count?: number,
  name = 'night-glow',
): THREE.Mesh {
  const mesh = new THREE.Mesh(createNightGlowGeometry(lights, count), material);
  mesh.name = name;
  mesh.userData.walkIgnore = true;
  mesh.userData.shadowCaster = false;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  return mesh;
}

const MATERIAL_PARAMETERS: THREE.MeshBasicMaterialParameters = {
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  opacity: 0,
  visible: false,
};

const GLSL_VERTEX = /* glsl */ `
  attribute vec4 ${NIGHT_GLOW_AT};
  attribute vec4 ${NIGHT_GLOW_TINT};
  uniform vec4 molenNight;
  varying vec2 vGlowUv;
  varying vec3 vGlowColor;
`;

// In place of three's projection: the light's center in view space, pulled toward the camera by
// its drawn radius (so its own lamp head or the wall behind it does not cut it), and the quad
// spread round it at the radius it is drawn, at least its minimum pixels.
const GLSL_PROJECT = /* glsl */ `
  vec4 mvPosition = modelViewMatrix * vec4(${NIGHT_GLOW_AT}.xyz, 1.0);
  float glowDepth = max(-mvPosition.z, 1e-3);
  float glowPerMeter = projectionMatrix[1][1] * molenNight.w / glowDepth;
  float glowTrue = ${NIGHT_GLOW_AT}.w * glowPerMeter;
  float glowDrawn = max(glowTrue, ${NIGHT_GLOW_TINT}.w);
  float glowScale = glowDrawn / max(glowPerMeter, 1e-6);
  mvPosition.xyz *= 1.0 - min(glowScale, 0.5 * glowDepth) / glowDepth;
  mvPosition.xy += position.xy * glowScale;
  gl_Position = projectionMatrix * mvPosition;
  vGlowUv = position.xy;
  vGlowColor = ${NIGHT_GLOW_TINT}.rgb * pow(clamp(glowTrue / glowDrawn, 0.0, 1.0), ${DIM_EXPONENT.toFixed(2)});
`;

const GLSL_FRAGMENT = /* glsl */ `
  varying vec2 vGlowUv;
  varying vec3 vGlowColor;
`;

// A bright core and a soft halo, to nothing at the quad's rim.
const GLSL_COLOR = /* glsl */ `
  float glowR2 = dot(vGlowUv, vGlowUv);
  float glowHalo = max(0.0, 1.0 - glowR2);
  diffuseColor.rgb *= vGlowColor * (exp(-glowR2 * 12.0) + 0.3 * glowHalo * glowHalo);
`;

/** WebGL glow material over `night` (the renderer's, for its pixel scale). */
export function createNightGlowMaterial(
  night: NightUniforms = createNightUniforms(),
): THREE.MeshBasicMaterial {
  const material = new THREE.MeshBasicMaterial(MATERIAL_PARAMETERS);
  material.name = 'molen:night-glow';
  // Added light: the renderer's haze dims it rather than adding its fog color (haze.ts).
  material.defines = { MOLEN_FOG_DIMS: '' };
  material.onBeforeCompile = (shader, renderer): void => {
    // Renderer-wide hooks (haze, fog) live on the prototype.
    THREE.Material.prototype.onBeforeCompile.call(material, shader, renderer);
    shader.uniforms.molenNight = night.molenNight;
    shader.vertexShader = `${GLSL_VERTEX}${shader.vertexShader}`.replace(
      '#include <project_vertex>',
      GLSL_PROJECT,
    );
    shader.fragmentShader = `${GLSL_FRAGMENT}${shader.fragmentShader}`.replace(
      '#include <color_fragment>',
      `#include <color_fragment>
       ${GLSL_COLOR}`,
    );
  };
  material.customProgramCacheKey = (): string => 'molen-night-glow@1';
  return material;
}

/** Glow material for an initialized renderer's backend; WebGPU builds the same as nodes. */
export async function createNightGlowMaterialAsync(
  backend: 'webgl' | 'webgpu',
  night: NightUniforms = createNightUniforms(),
): Promise<THREE.MeshBasicMaterial | MeshBasicNodeMaterial> {
  if (backend === 'webgl') return createNightGlowMaterial(night);
  const [{ MeshBasicNodeMaterial }, tsl] = await Promise.all([
    import('three/webgpu'),
    import('three/tsl'),
  ]);
  const {
    attribute,
    cameraProjectionMatrix,
    clamp,
    dot,
    exp,
    float,
    int,
    max,
    min,
    modelViewMatrix,
    pow,
    positionGeometry,
    renderGroup,
    uniform,
    varying,
    vec3,
    vec4,
  } = tsl;
  type F = Node<'float'>;
  const at = attribute(NIGHT_GLOW_AT, 'vec4') as unknown as Node<'vec4'>;
  const tint = attribute(NIGHT_GLOW_TINT, 'vec4') as unknown as Node<'vec4'>;
  const scale = uniform(night.molenNight.value).setGroup(renderGroup) as unknown as Node<'vec4'>;
  const view = modelViewMatrix.mul(vec4(at.xyz, 1)) as unknown as Node<'vec4'>;
  const depth = max(view.z.negate(), 1e-3) as unknown as F;
  const perMeter = (cameraProjectionMatrix.element(int(1)) as unknown as Node<'vec4'>).y
    .mul(scale.w)
    .div(depth) as unknown as F;
  const trueRadius = at.w.mul(perMeter) as unknown as F;
  const drawn = max(trueRadius, tint.w) as unknown as F;
  const spread = drawn.div(max(perMeter, 1e-6)) as unknown as F;
  const pulled = view.xyz.mul(float(1).sub(min(spread, depth.mul(0.5)).div(depth)));
  const corner = positionGeometry.xy;
  const placed = vec4(pulled.add(vec3(corner.mul(spread), 0)), 1);
  const uv = varying(corner);
  const color = varying(tint.xyz.mul(pow(clamp(trueRadius.div(drawn), 0, 1), DIM_EXPONENT)));
  const r2 = dot(uv, uv);
  const halo = max(float(0), float(1).sub(r2));
  const material = new MeshBasicNodeMaterial(MATERIAL_PARAMETERS);
  material.name = 'molen:night-glow';
  // Node fog measures the quad, not the light: these glows are not fogged on WebGPU.
  material.fog = false;
  material.vertexNode = cameraProjectionMatrix.mul(placed);
  material.colorNode = vec4(color.mul(exp(r2.mul(-12)).add(halo.mul(halo).mul(0.3))), 1);
  return material;
}
