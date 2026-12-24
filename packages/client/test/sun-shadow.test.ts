import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { createFarShadowUniforms } from '../src/three/far-shadow';
import {
  createNearShadowUniforms,
  NearShadow,
  type NearShadowView,
} from '../src/three/near-shadow';
import { createSunSoftUniforms, injectSunShadow } from '../src/three/sun-shadow';
import { createCloudShadowUniforms, injectCloudShadows } from '../src/weather/cloud-shadows';

const shaderOf = (lib: {
  vertexShader: string;
  fragmentShader: string;
}): THREE.WebGLProgramParametersWithUniforms =>
  ({
    vertexShader: lib.vertexShader,
    fragmentShader: lib.fragmentShader,
    uniforms: {},
  }) as unknown as THREE.WebGLProgramParametersWithUniforms;

const escaped = (text: string): string => text.replace(/[[\]]/g, '\\$&');

/** The preprocessor condition closest above some text. */
const guardOf = (shader: string, text: string): string =>
  shader.slice(0, shader.indexOf(text)).match(/#if.*(?![\s\S]*#if)/)?.[0] ?? '';

const CHOICE = 'molenSunShadow( UNROLLED_LOOP_INDEX, directionalShadowMap[ i ]';

describe('the sun shadow lookup', () => {
  it('replaces three’s in lit shaders only, with or without the cloud shadow before it', () => {
    const near = createNearShadowUniforms();
    const far = createFarShadowUniforms();
    const soft = createSunSoftUniforms();
    const lit = shaderOf(THREE.ShaderLib.standard);
    // Guards three upgrades: the chunks and the shadow lookup it replaces must still exist.
    expect(injectSunShadow(lit, near, far, soft)).toBe(true);
    expect(lit.vertexShader).toContain('vMolenNearShadowCoord = ( molenNearShadowMatrix');
    expect(lit.vertexShader).toContain('vMolenFarShadowCoord = ( molenFarShadowMatrix');
    expect(lit.fragmentShader).toContain(CHOICE);
    // Not looked up twice: three's own call is gone from the lighting.
    expect(lit.fragmentShader).not.toContain('getShadow( directionalShadowMap[ i ]');
    expect(lit.uniforms.molenNearShadowMap).toBe(near.molenNearShadowMap);
    expect(lit.uniforms.molenFarShadowMap).toBe(far.molenFarShadowMap);
    expect(lit.uniforms.molenSunSoft).toBe(soft.molenSunSoft);

    const clouded = shaderOf(THREE.ShaderLib.standard);
    injectCloudShadows(clouded, createCloudShadowUniforms(new THREE.Texture()));
    expect(injectSunShadow(clouded, near, far, soft)).toBe(true);
    expect(clouded.fragmentShader).toContain('molenCloudShadowAt( geometryPosition');
    expect(clouded.fragmentShader).toContain(CHOICE);

    const unlit = shaderOf(THREE.ShaderLib.basic);
    expect(injectSunShadow(unlit, near, far, soft)).toBe(false);
    expect(unlit.fragmentShader).toBe(THREE.ShaderLib.basic.fragmentShader);
    expect(unlit.uniforms).toEqual({});
  });

  it('has a lit pixel work out the maps’ coordinates, and passes them where it cannot', () => {
    const inject = (extra: object = {}): THREE.WebGLProgramParametersWithUniforms => {
      const shader = Object.assign(shaderOf(THREE.ShaderLib.standard), extra);
      injectSunShadow(
        shader,
        createNearShadowUniforms(),
        createFarShadowUniforms(),
        createSunSoftUniforms(),
      );
      return shader;
    };
    const coords = [
      'vDirectionalShadowCoord[ i ]',
      'vMolenNearShadowCoord',
      'vMolenFarShadowCoord',
    ];
    // Guards three upgrades: if its names change, every value is quietly passed again.
    const lit = inject();
    for (const coord of coords) {
      expect(lit.fragmentShader).toMatch(new RegExp(`${escaped(coord)} = [^;]*litPlace`));
      // Only a flat-shaded one, which has no normal to go by, still has them passed.
      expect(guardOf(lit.vertexShader, `${coord} = `)).toContain('defined( FLAT_SHADED )');
    }
    const bare = inject({ vertexNormals: false });
    expect(bare.fragmentShader).not.toContain('litPlace');
    expect(bare.vertexShader).toContain('#include <shadowmap_vertex>');
    expect(guardOf(bare.vertexShader, 'vMolenNearShadowCoord = ')).not.toContain('FLAT_SHADED');
  });

  it('reads no texture inside a loop, and looks up no light that gives none', () => {
    const lit = shaderOf(THREE.ShaderLib.standard);
    injectSunShadow(
      lit,
      createNearShadowUniforms(),
      createFarShadowUniforms(),
      createSunSoftUniforms(),
    );
    // One such loop makes every lit pixel dearer, run or not (see sun-shadow.ts). three writes out
    // those between its pragmas, if they are in the one form it knows.
    const unrolled = lit.fragmentShader.replace(
      /#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*\d+\s*;\s*i\s*<\s*\w+\s*;\s*i\s*\+\+\s*\)\s*{[\s\S]+?}\s+#pragma unroll_loop_end/g,
      '',
    );
    expect(lit.fragmentShader).toContain('molenDisc[ UNROLLED_LOOP_INDEX * 2 ]');
    expect(unrolled).not.toMatch(/\bfor\s*\(/);
    expect(unrolled).not.toContain('unroll_loop');
    const dark = lit.fragmentShader.indexOf(
      'directLight.visible = directLight.color != vec3( 0.0 )',
    );
    expect(dark).toBeGreaterThan(0);
    expect(dark).toBeLessThan(lit.fragmentShader.indexOf(CHOICE));
  });

  it('always gives its samplers a depth texture with a comparison', () => {
    // Without one every lit draw is rejected: a shadow sampler cannot read a color texture.
    for (const none of [
      createNearShadowUniforms().molenNearShadowMap.value,
      createFarShadowUniforms().molenFarShadowMap.value,
    ] as THREE.DepthTexture[]) {
      expect(none.isDepthTexture).toBe(true);
      expect(none.compareFunction).toBe(THREE.LessEqualCompare);
      expect(none.version).toBeGreaterThan(0);
    }
  });
});

/** three's shadow pass, as far as the near map uses it: a map for each light it is given. */
function fakeRenderer(): {
  renderer: THREE.WebGLRenderer;
  drawn: THREE.Light[][];
  frame(scene: THREE.Object3D, lights?: THREE.Light[]): void;
} {
  const drawn: THREE.Light[][] = [];
  const render = vi.fn((lights: THREE.DirectionalLight[]) => {
    drawn.push([...lights]);
    for (const light of lights) {
      light.shadow.map ??= {
        depthTexture: new THREE.DepthTexture(4, 4),
        dispose: () => {},
      } as unknown as THREE.WebGLRenderTarget;
      light.shadow.updateMatrices(light);
    }
  });
  const shadowMap = { render };
  return {
    renderer: { shadowMap } as unknown as THREE.WebGLRenderer,
    drawn,
    frame: (scene, lights = []) =>
      (shadowMap.render as unknown as (...a: unknown[]) => void)(lights, scene, null),
  };
}

const view = (overrides: Partial<NearShadowView> = {}): NearShadowView => ({
  direction: new THREE.Vector3(0.3, 0.8, 0.5).normalize(),
  center: new THREE.Vector3(0, 0, 0),
  radius: 24,
  mapSize: 2048,
  biasAddsTowardLight: false,
  worldOrigin: [0, 0, 0],
  ...overrides,
});

describe('the near shadow map', () => {
  it('is drawn in a pass of its own after the scene’s lights, once a frame', () => {
    const { renderer, drawn, frame } = fakeRenderer();
    const near = new NearShadow(renderer);
    const scene = new THREE.Scene();
    const sun = new THREE.DirectionalLight();
    const lights = [sun];
    const state = near.uniforms.molenNearShadow.value;

    near.update(scene, view());
    expect(state.x).toBe(0);
    // Another scene's render (a sky, a reflection) leaves it alone.
    frame(new THREE.Scene(), lights);
    expect(drawn[0]).toEqual([sun]);
    frame(scene, lights);
    // By itself: each map's pass is given its own small things (small-casters.ts).
    expect(drawn.slice(1)).toEqual([[sun], [near.light]]);
    // Never in the scene: three would light everything with it.
    expect(near.light.parent).toBeNull();
    // Three hands this same list to its lighting after the pass.
    expect(lights).toEqual([sun]);
    expect(state.x).toBe(1);
    expect(near.info).toEqual({ radius: 24, texel: 48 / 2048, draws: 1 });
    expect((near.uniforms.molenNearShadowMap.value as THREE.DepthTexture).image.width).toBe(4);
    // The scene drawn a second time in the frame: the map stands.
    frame(scene, lights);
    expect(drawn.slice(3)).toEqual([[sun]]);

    near.update(scene, view());
    frame(scene, lights);
    expect(near.info?.draws).toBe(2);

    // Not wanted (high up, or the sun's maps parked): no lookups, no drawing.
    near.update(scene, undefined);
    frame(scene, lights);
    expect(state.x).toBe(0);
    expect(near.info).toBeUndefined();
    expect(drawn.at(-1)).toEqual([sun]);
    near.dispose();
  });

  it('lets its map go once it has not been wanted for a while, and makes another after', () => {
    const { renderer, frame } = fakeRenderer();
    const near = new NearShadow(renderer);
    const scene = new THREE.Scene();
    const size = (): number =>
      (near.uniforms.molenNearShadowMap.value as THREE.DepthTexture).image.width;
    near.update(scene, view(), 1_000);
    frame(scene);
    // A moment over the threshold and back: the same map.
    near.update(scene, undefined, 6_000);
    expect(size()).toBe(4);
    near.update(scene, undefined, 11_500);
    expect(size()).toBe(1);
    near.update(scene, view(), 12_000);
    frame(scene);
    expect(size()).toBe(4);
    expect(near.info?.draws).toBe(2);
    near.dispose();
  });

  it('makes a new map at a new size, and none is read before it is drawn', () => {
    const { renderer, frame } = fakeRenderer();
    const near = new NearShadow(renderer);
    const scene = new THREE.Scene();
    near.update(scene, view());
    frame(scene);
    const first = near.uniforms.molenNearShadowMap.value;
    near.update(scene, view({ mapSize: 1024 }));
    expect(near.uniforms.molenNearShadow.value.x).toBe(0);
    expect((near.uniforms.molenNearShadowMap.value as THREE.DepthTexture).image.width).toBe(1);
    frame(scene);
    expect(near.uniforms.molenNearShadowMap.value).not.toBe(first);
    expect(near.info?.texel).toBe(48 / 1024);
    near.dispose();
  });
});
