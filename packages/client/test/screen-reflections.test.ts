import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  enableScreenReflections,
  injectScreenReflections,
  resolveScreenReflections,
  SCREEN_REFLECTION_DEFAULTS,
  ScreenReflections,
  type ScreenReflectionUniforms,
  screenReflectionsCompile,
} from '../src/three/screen-reflections';

// What the reflections look like is checked on a real context: the frame-effects golden test in
// packages/tooling. Here: which shaders take them, and what they read of the last frame.

const ACES = THREE.ACESFilmicToneMapping;
const settings = SCREEN_REFLECTION_DEFAULTS;
const frame = { color: {}, away: {}, width: 1600, height: 1000 };
const sky = {
  drawnSky: (horizon: THREE.Color, zenith: THREE.Color): number => {
    horizon.setRGB(0.4, 0.5, 0.6);
    zenith.setRGB(0.1, 0.2, 0.4);
    return 0.75;
  },
};

const physical = (): THREE.WebGLProgramParametersWithUniforms =>
  ({
    fragmentShader: THREE.ShaderLib.physical.fragmentShader,
    uniforms: {},
  }) as THREE.WebGLProgramParametersWithUniforms;

function camera(x: number, y: number, z: number): THREE.PerspectiveCamera {
  const made = new THREE.PerspectiveCamera(45, 1.6, 1, 500_000);
  made.position.set(x, y, z);
  made.updateMatrixWorld();
  return made;
}

/** Where a point of this frame's view was in the last one's. */
const before = (uniforms: ScreenReflectionUniforms, x: number, y: number, z: number): number[] =>
  new THREE.Vector3(x, y, z).applyMatrix4(uniforms.molenSeenFrom.value).toArray();

describe('screen reflection settings', () => {
  it('fill in their defaults and reject nonsense', () => {
    expect(resolveScreenReflections(undefined)).toBeUndefined();
    expect(resolveScreenReflections({})).toEqual(SCREEN_REFLECTION_DEFAULTS);
    expect(resolveScreenReflections({ reach: 50 })).toEqual({ ...settings, reach: 50 });
    expect(() => resolveScreenReflections({ strength: 1.5 })).toThrow(RangeError);
    expect(() => resolveScreenReflections({ reach: 0 })).toThrow(RangeError);
    expect(() => resolveScreenReflections({ roughness: Number.NaN })).toThrow(RangeError);
  });
});

describe('the search in a material', () => {
  const { uniforms } = new ScreenReflections();

  it('goes into marked materials alone, clones too', () => {
    const plain = new THREE.MeshStandardMaterial();
    const marked = enableScreenReflections(new THREE.MeshStandardMaterial());
    for (const [material, wanted] of [
      [undefined, false],
      [plain, false],
      [marked, true],
      [marked.clone(), true],
    ] as const) {
      const shader = physical();
      expect(injectScreenReflections(shader, uniforms, material, ACES)).toBe(wanted);
      expect(shader.fragmentShader.includes('molenSeenAlong')).toBe(wanted);
      expect('molenSeenColor' in shader.uniforms).toBe(wanted);
    }
  });

  it('stands in for the sky, unless the shader puts it to use itself', () => {
    // Three's own line, which this replaces: revalidate with the peer range.
    expect(THREE.ShaderChunk.envmap_physical_pars_fragment).toContain(
      'return envMapColor.rgb * envMapIntensity;',
    );
    const used = 'mix( envMapColor.rgb * envMapIntensity, molenSeenLight.rgb';
    const shader = physical();
    const pane = enableScreenReflections(new THREE.MeshPhysicalMaterial(), {
      clear: 0.3,
      within: 80,
    });
    injectScreenReflections(shader, uniforms, pane, ACES);
    expect(shader.fragmentShader).toContain(used);
    expect(shader.fragmentShader).toContain('#define MOLEN_SEEN_CLEAR 0.300');
    expect(shader.fragmentShader).toContain('#define MOLEN_SEEN_WITHIN 80.0');

    const own = physical();
    const water = enableScreenReflections(new THREE.MeshPhysicalMaterial(), { own: true });
    injectScreenReflections(own, uniforms, water, ACES);
    expect(own.fragmentShader).toContain('vec4 molenSeenAlong(');
    expect(own.fragmentShader).not.toContain(used);
    expect(own.fragmentShader).not.toContain('#define MOLEN_SEEN_WITHIN');
  });

  it('is left out where a color cannot be turned back into light, or nothing is lit', () => {
    const marked = enableScreenReflections(new THREE.MeshStandardMaterial());
    expect(injectScreenReflections(physical(), uniforms, marked, THREE.CineonToneMapping)).toBe(
      false,
    );
    const unlit = physical();
    unlit.fragmentShader = THREE.ShaderLib.basic.fragmentShader;
    expect(injectScreenReflections(unlit, uniforms, marked, ACES)).toBe(false);
  });
});

describe('the last frame', () => {
  it('is read from where its camera stood, wherever the origin has gone since', () => {
    const last = new ScreenReflections();
    last.keep(frame, camera(10, 2, 5), [1000, 0, 0]);
    // Two meters on in x, and the origin moved by 100: 1012 - 1100 = -88.
    last.begin(settings, camera(-88, 2, 5), [1100, 0, 0], sky, undefined);
    const [x = 0, y = 0, z = 0] = before(last.uniforms, 0, 0, -20);
    expect(x).toBeCloseTo(2);
    expect(y).toBeCloseTo(0);
    expect(z).toBeCloseTo(-20);
    expect(last.uniforms.molenSeenLimits.value.toArray()).toEqual([1, 6000, 0.6, 1000]);
    expect((last.uniforms.molenSeenColor.value as THREE.ExternalTexture).sourceTexture).toBe(
      frame.color,
    );
  });

  it('is nothing to reflect until there is one, once drawn, and when it is let go', () => {
    const last = new ScreenReflections();
    const strength = (): number => last.uniforms.molenSeenLimits.value.x;
    const eye = camera(0, 2, 0);
    const begin = (): void => last.begin(settings, eye, [0, 0, 0], sky, undefined);
    const blank = last.uniforms.molenSeenColor.value;
    begin();
    expect(strength()).toBe(0);
    last.keep(frame, eye, [0, 0, 0]);
    begin();
    expect(strength()).toBe(1);
    // Any other picture of the scene, such as a reflection probe's, must not read it.
    last.end();
    expect(strength()).toBe(0);
    expect(last.uniforms.molenSeenColor.value).toBe(blank);
    last.keep(undefined, eye, [0, 0, 0]);
    begin();
    expect(strength()).toBe(0);
  });

  it('is only for shaders something other than Direct3D is known to compile', () => {
    const compile = (names: string[]): boolean[] => names.map(screenReflectionsCompile);
    expect(
      compile([
        'ANGLE (Apple, ANGLE Metal Renderer: Apple M3, Unspecified Version)',
        'Apple GPU',
        'ANGLE (NVIDIA, Vulkan 1.3.277 (NVIDIA NVIDIA GeForce RTX 4080), NVIDIA)',
        'ANGLE (Intel, Mesa Intel(R) Graphics (ADL GT2), OpenGL 4.6)',
        'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero)), SwiftShader driver)',
      ]),
    ).toEqual([true, true, true, true, true]);
    expect(
      compile([
        'ANGLE (NVIDIA, NVIDIA GeForce RTX 4080 Direct3D11 vs_5_0 ps_5_0, D3D11)',
        'ANGLE (Intel, Intel(R) HD Graphics Direct3D11 vs_5_0 ps_5_0), or similar',
        'ANGLE (Microsoft, Microsoft Basic Render Driver Direct3D11 vs_5_0 ps_5_0, D3D11)',
        // A GPU of phones and of Windows computers, and names that say nothing.
        'Qualcomm(R) Adreno(TM) X1-85 GPU',
        'WebKit WebGL',
        'Mozilla',
        '',
      ]),
    ).toEqual([false, false, false, false, false, false, false]);
  });

  it('knows the sky it does not show: the drawn one, clouds as grey as the haze', () => {
    const last = new ScreenReflections();
    const eye = camera(0, 2, 0);
    last.keep(frame, eye, [0, 0, 0]);
    const { molenSeenZenith, molenSeenCloud, molenSeenHorizon } = last.uniforms;
    last.begin(settings, eye, [0, 0, 0], sky, new THREE.Color(0.2, 0.3, 0.6));
    expect(molenSeenHorizon.value.toArray()).toEqual([0.4, 0.5, 0.6]);
    expect(molenSeenZenith.value.toArray()).toEqual([0.1, 0.2, 0.4, 0.75]);
    const { x, z, w } = molenSeenCloud.value;
    expect(w).toBe(1);
    expect(z - x).toBeGreaterThan(0);
    expect(z - x).toBeLessThan(0.1);
    // Without a haze the clear sky stands in, and without a sky only the map there is.
    last.begin(settings, eye, [0, 0, 0], sky, undefined);
    expect(molenSeenZenith.value.w).toBe(0);
    last.begin(settings, eye, [0, 0, 0], undefined, undefined);
    expect(molenSeenCloud.value.w).toBe(0);
  });
});
