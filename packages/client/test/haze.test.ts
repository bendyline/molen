import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  createHazeUniforms,
  HAZE_DEFAULTS,
  injectHaze,
  resolveHaze,
  writeHaze,
} from '../src/three/haze';
import { createWebGpuHaze } from '../src/three/webgpu-haze';

it('updates WebGPU haze without replacing host fog nodes or recompiling on moves', () => {
  const scene = new THREE.Scene();
  const uniforms = createHazeUniforms();
  const update = createWebGpuHaze(scene, uniforms);
  scene.fog = new THREE.Fog('#889abc', 100, 300);
  writeHaze(uniforms, HAZE_DEFAULTS, 5, undefined);
  update();
  const node = scene.fogNode;
  expect(node).toBeTruthy();
  scene.fog = new THREE.FogExp2('#6789ab', 0.1);
  writeHaze(uniforms, HAZE_DEFAULTS, 100, undefined);
  update();
  expect(scene.fogNode).toBe(node);
  writeHaze(uniforms, undefined, 0, undefined);
  update();
  expect(scene.fogNode).toBeNull();
  uniforms.molenFogTop.value.z = 1;
  update();
  expect(scene.fogNode).toBe(node);
  const host = {} as NonNullable<typeof scene.fogNode>;
  scene.fogNode = host;
  scene.fog = null;
  update();
  expect(scene.fogNode).toBe(host);
});

/** What the shader computes, in plain numbers: the haze over a ray from height hc to hp. */
function hazeAlong(distance: number, hc: number, hp: number, density = HAZE_DEFAULTS.density) {
  const k = 1 / HAZE_DEFAULTS.scaleHeight;
  const a = Math.max(hc, 0) * k;
  const b = Math.max(hp, 0) * k;
  const column = Math.abs(b - a) < 1e-4 ? Math.exp(-a) : (Math.exp(-a) - Math.exp(-b)) / (b - a);
  return 1 - Math.exp(-density * distance * column);
}

/** A shader as three hands one to onBeforeCompile, with its fog chunks still included by name. */
function shader(overrides: Partial<THREE.WebGLProgramParametersWithUniforms> = {}) {
  return {
    vertexShader: [
      '#include <fog_pars_vertex>',
      'void main() {',
      '  vec4 mvPosition = vec4(0.0);',
      '  #include <fog_vertex>',
      '}',
    ].join('\n'),
    fragmentShader: [
      '#include <fog_pars_fragment>',
      'void main() {',
      '  #include <fog_fragment>',
      '}',
    ].join('\n'),
    uniforms: {},
    isRawShaderMaterial: false,
    ...overrides,
  } as unknown as THREE.WebGLProgramParametersWithUniforms;
}

describe('haze', () => {
  it('meets the medium-fi figures for level ground at sea level', () => {
    expect(hazeAlong(500, 0, 0)).toBeCloseTo(0.04, 2);
    expect(hazeAlong(2_000, 0, 0)).toBeCloseTo(0.15, 2);
    expect(hazeAlong(8_000, 0, 0)).toBeGreaterThan(0.45);
    expect(hazeAlong(8_000, 0, 0)).toBeLessThan(0.55);
  });

  it('thins with height, so a ridge stands clear of the valley under it', () => {
    const valley = hazeAlong(10_000, 0, 0);
    const ridge = hazeAlong(10_000, 0, 1_500);
    expect(ridge).toBeLessThan(valley * 0.75);
    // Looking down from an airliner veils the ground far less than its distance alone would.
    expect(hazeAlong(10_000, 8_000, 0)).toBeLessThan(hazeAlong(10_000, 0, 0) * 0.25);
  });

  it('fills in defaults and rejects nonsense', () => {
    expect(resolveHaze(undefined)).toBeUndefined();
    expect(resolveHaze({})).toEqual(HAZE_DEFAULTS);
    expect(resolveHaze({ warmth: 0 })?.warmth).toBe(0);
    expect(() => resolveHaze({ density: -1 })).toThrow(RangeError);
    expect(() => resolveHaze({ scaleHeight: 0 })).toThrow(RangeError);
    expect(() => resolveHaze({ warmth: 2 })).toThrow(RangeError);
  });

  it('writes the frame: on, the camera height, and the sun bearing with its warmth', () => {
    const uniforms = createHazeUniforms();
    const settings = resolveHaze({});
    writeHaze(uniforms, settings, 350, new THREE.Vector3(3, 4, 4).normalize(), 0.5);
    const haze = uniforms.molenHaze.value;
    expect(haze.x).toBe(HAZE_DEFAULTS.density);
    expect(haze.y).toBeCloseTo(1 / HAZE_DEFAULTS.scaleHeight);
    expect(haze.z).toBe(350);
    expect(haze.w).toBe(1);
    const sun = uniforms.molenHazeSun.value;
    expect(Math.hypot(sun.x, sun.z)).toBeCloseTo(1);
    expect(sun.x / sun.z).toBeCloseTo(3 / 4);
    expect(sun.w).toBeCloseTo(HAZE_DEFAULTS.warmth * 0.5);
    // Below the horizon there is no warm side; off clears the switch.
    writeHaze(uniforms, settings, 0, new THREE.Vector3(1, -0.2, 0));
    expect(uniforms.molenHazeSun.value.w).toBe(0);
    writeHaze(uniforms, undefined, 0, undefined);
    expect(uniforms.molenHaze.value.w).toBe(0);
  });

  it('rewrites the fog chunks of a fogged shader and shares its uniforms', () => {
    const uniforms = createHazeUniforms();
    const built = shader();
    expect(injectHaze(built, uniforms)).toBe(true);
    expect(built.vertexShader).toContain('vMolenHazeView = mvPosition.xyz;');
    expect(built.fragmentShader).toContain('uniform vec4 molenHaze;');
    expect(built.fragmentShader).toContain('mix( gl_FragColor.rgb, molenFogColor, fogFactor )');
    expect(built.fragmentShader).not.toContain('#include <fog_fragment>');
    expect(built.uniforms.molenHaze).toBe(uniforms.molenHaze);
  });

  it('passes nothing to a lit shader, whose pixels know where they are', () => {
    // Guards three upgrades: if its names change, the fog's depth and ray are quietly passed again.
    const { vertexShader, fragmentShader } = THREE.ShaderLib.standard;
    const lit = { vertexShader, fragmentShader, uniforms: {} } as never as Parameters<
      typeof injectHaze
    >[0];
    expect(injectHaze(lit, createHazeUniforms())).toBe(true);
    expect(lit.vertexShader).not.toContain('fog');
    expect(lit.fragmentShader).not.toMatch(/vFogDepth|vMolenHazeView/);
    expect(lit.fragmentShader).toContain('molenFogColor');
  });

  it('leaves alone a shader without every fog chunk, and raw shaders', () => {
    const uniforms = createHazeUniforms();
    const unfogged = shader({ fragmentShader: 'void main() {}' });
    expect(injectHaze(unfogged, uniforms)).toBe(false);
    expect(unfogged.vertexShader).not.toContain('vMolenHazeView');
    expect(injectHaze(shader({ isRawShaderMaterial: true }), uniforms)).toBe(false);
  });
});
