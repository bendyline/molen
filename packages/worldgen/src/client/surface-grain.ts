/**
 * The fine grain of rough surfaces seen from arm's length: one texture over all of them. Brick,
 * stone, render and timber are bare of anything finer than their own pattern, and an authored
 * landmark is bare of any pattern at all, so close by both looked like painted card. Generated
 * walls take the grain at their own texture's place (surface-materials.ts); a model has no such
 * place, so `grainModel` lays it on by position, along whichever axis a face turns to most.
 *
 * It fades out where its texels fall far under a pixel, and averages 1: no surface changes color
 * as it comes and goes.
 */

import type { MatGraphDoc } from '@bendyline/molen-materials';
import type * as THREE from 'three';

/** Repeats of the grain within one of a surface's texture: 25 to 60 cm, a millimeter a pixel. */
export const GRAIN_REPEATS = 4;
/** The same on a model, which has only its size to go by: meters. */
const GRAIN_METERS = 0.45;
/** Roughness at which a surface begins to show grain, and at which it shows all of it. */
const GRAIN_ROUGHNESS: readonly [number, number] = [0.5, 0.8];

/** Holds no broad noise and no single marks, or the eye would find the repeats. */
export const GRAIN: MatGraphDoc = {
  format: 'molen/matgraph@1',
  size: [512, 512],
  seed: 77,
  nodes: [
    // Cells, not noise: at this size noise would show its grid, like a weave.
    { id: 'grit', type: 'worley', params: { scale: 58, jitter: 1, output: 'f1' } },
    { id: 'dust', type: 'worley', params: { scale: 101, jitter: 1, output: 'f1' } },
    {
      id: 'both',
      type: 'blend',
      inputs: { a: 'grit', b: 'dust' },
      params: { mode: 'mix', factor: 0.5 },
    },
    {
      id: 'color',
      type: 'levels',
      input: 'both',
      params: { inMin: 0.1, inMax: 0.8, gamma: 1, outMin: 0.82, outMax: 1 },
    },
    { id: 'relief', type: 'height-to-normal', input: 'color', params: { strength: 0.004 } },
  ],
  outputs: { baseColor: 'color', normal: 'relief' },
};

/** How much grain a surface shows, 0 to 1: polish and metal show none. */
export function grainShare(roughness: number, metalness: number): number {
  const [from, to] = GRAIN_ROUGHNESS;
  return Math.max(0, Math.min(1, (roughness - from) / (to - from))) * (1 - metalness);
}

/** Where the grain is: its layers' arrays, and which (`surfaceGrain`: -1 before they are in). */
export interface GrainUniforms {
  surfaceColors: { value: THREE.Texture };
  surfaceNormals: { value: THREE.Texture };
  surfaceGrain: { value: THREE.Vector3 };
}

// Turned and scaled as the model stands, but not moved: a view whose origin follows the camera
// must not drag the grain along the walls.
const VERTEX_AT = /* glsl */ `
  vGrainAt = mat3(modelMatrix) * transformed;
`;

const FRAGMENT = /* glsl */ `
  uniform sampler2DArray surfaceColors;
  uniform sampler2DArray surfaceNormals;
  uniform vec3 surfaceGrain;
  uniform float grainAmount;
  varying highp vec3 vGrainAt;
`;

// The gradients are taken before the axis is chosen, so no seam shows where the choice changes.
const FRAGMENT_COLOR = /* glsl */ `
  highp vec3 grainDx = dFdx(vGrainAt) / ${GRAIN_METERS.toFixed(2)};
  highp vec3 grainDy = dFdy(vGrainAt) / ${GRAIN_METERS.toFixed(2)};
  float grainSpan = max(length(grainDx), length(grainDy)) * float(textureSize(surfaceColors, 0).x);
  float grain = surfaceGrain.x < 0.0 ? 0.0 : grainAmount * (1.0 - smoothstep(2.0, 7.0, grainSpan));
  int grainAxis = 0;
  highp vec2 grainUv = vec2(0.0);
  vec2 grainUvDx = vec2(0.0);
  vec2 grainUvDy = vec2(0.0);
  if (grain > 0.0) {
    vec3 facing = abs(cross(grainDx, grainDy));
    grainAxis = facing.y >= max(facing.x, facing.z) ? 1 : facing.x >= facing.z ? 0 : 2;
    highp vec3 at = vGrainAt / ${GRAIN_METERS.toFixed(2)};
    grainUv = grainAxis == 0 ? at.zy : grainAxis == 1 ? at.xz : at.xy;
    grainUvDx = grainAxis == 0 ? grainDx.zy : grainAxis == 1 ? grainDx.xz : grainDx.xy;
    grainUvDy = grainAxis == 0 ? grainDy.zy : grainAxis == 1 ? grainDy.xz : grainDy.xy;
    diffuseColor.rgb *= mix(1.0,
      textureGrad(surfaceColors, vec3(grainUv, surfaceGrain.x), grainUvDx, grainUvDy).r *
        surfaceGrain.z, grain);
  }
`;

const FRAGMENT_NORMAL = /* glsl */ `
  if (grain > 0.0) {
    vec2 relief = (textureGrad(surfaceNormals, vec3(grainUv, surfaceGrain.y),
      grainUvDx, grainUvDy).xy * 2.0 - 1.0) * grain;
    vec3 lean = grainAxis == 0 ? vec3(0.0, relief.y, relief.x)
      : grainAxis == 1 ? vec3(relief.x, 0.0, relief.y) : vec3(relief, 0.0);
    normal = normalize(normal + (viewMatrix * vec4(lean, 0.0)).xyz);
  }
`;

/** Each hook replaces an include with itself and more, so other hooks still find it. */
export function afterInclude(source: string, include: string, code: string): string {
  const line = `#include <${include}>`;
  if (!source.includes(line)) throw new Error(`three's lit shader has no ${include}`);
  return source.replace(line, `${line}\n${code}`);
}

/**
 * Lay the grain on an opaque material of an authored model. Leaves alone the ones that would show
 * none (`grainShare`) and those with relief of their own; true when it was added. Once per material.
 */
export function grainModel(material: THREE.MeshStandardMaterial, uniforms: GrainUniforms): boolean {
  const amount = grainShare(material.roughness, material.metalness);
  if (amount <= 0 || material.normalMap) return false;
  const previous = material.onBeforeCompile.bind(material);
  const previousKey = material.customProgramCacheKey.bind(material);
  material.onBeforeCompile = (shader, renderer): void => {
    previous(shader, renderer);
    const { surfaceColors, surfaceNormals, surfaceGrain } = uniforms;
    Object.assign(shader.uniforms, {
      surfaceColors,
      surfaceNormals,
      surfaceGrain,
      grainAmount: { value: amount },
    });
    shader.vertexShader = `varying highp vec3 vGrainAt;\n${afterInclude(shader.vertexShader, 'project_vertex', VERTEX_AT)}`;
    const color = afterInclude(shader.fragmentShader, 'color_fragment', FRAGMENT_COLOR);
    shader.fragmentShader = `${FRAGMENT}\n${afterInclude(color, 'normal_fragment_maps', FRAGMENT_NORMAL)}`;
  };
  material.customProgramCacheKey = (): string => `${previousKey()}|worldgen-grain@1`;
  material.needsUpdate = true;
  return true;
}
