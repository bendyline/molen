import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { injectAmbientShare } from '../src/three/ambient-share';
import { FloatDepthTarget } from '../src/three/depth-target';
import { displayCurve } from '../src/three/display-curve';
import {
  BLOOM_DEFAULTS,
  CONTACT_SHADOW_DEFAULTS,
  FrameEffects,
  OCCLUSION_DEFAULTS,
  resolveBloom,
  resolveContactShadows,
} from '../src/three/frame-effects';
import { GRADE_DEFAULTS, gradeIsNeutral, resolveGrade } from '../src/three/grade';
import { LENS_DEFAULTS } from '../src/three/lens';
import { type Call, fakeRenderer, GL } from './fake-webgl';

// What the passes draw is checked on a real context: the frame-effects golden test in
// packages/tooling. Here: which passes run, into what, and when none do.

const camera = new THREE.PerspectiveCamera(45, 1.6, 1, 500_000);
const occlusion = OCCLUSION_DEFAULTS;
const bloom = BLOOM_DEFAULTS;
const contact = { ...CONTACT_SHADOW_DEFAULTS, toSun: new THREE.Vector3(0.3, 0.8, 0.5).normalize() };
const grade = GRADE_DEFAULTS;

function begun(options?: Parameters<typeof fakeRenderer>[0]) {
  const fake = fakeRenderer(options);
  const target = FloatDepthTarget.create(fake.renderer, true) as FloatDepthTarget;
  expect(target.begin()).toBe(true);
  const effects = new FrameEffects(fake.renderer);
  fake.calls.length = 0;
  return { ...fake, target, effects };
}

/** Runs of draws into one framebuffer: each is a pass to the GPU. */
function passesIn(calls: readonly Call[]): number {
  let passes = 0;
  let bound: unknown;
  let drawn: unknown;
  for (const [name, ...args] of calls) {
    if (name === 'state.bindFramebuffer') bound = args[1];
    else if (name === 'setRenderTarget') bound = args[0];
    else if (name === 'drawArrays' && bound !== drawn) {
      passes++;
      drawn = bound;
    }
  }
  return passes;
}

describe('bloom settings', () => {
  it('fills in quiet defaults and rejects nonsense', () => {
    expect(resolveBloom(undefined)).toBeUndefined();
    expect(resolveBloom({})).toEqual(BLOOM_DEFAULTS);
    expect(resolveBloom({ threshold: 0.4 })).toEqual({ ...BLOOM_DEFAULTS, threshold: 0.4 });
    expect(() => resolveBloom({ strength: 1.5 })).toThrow(RangeError);
    expect(() => resolveBloom({ threshold: -1 })).toThrow(RangeError);
    expect(() => resolveBloom({ spread: Number.NaN })).toThrow(RangeError);
    // By day a white wall in full sun sends about 1: it must not glow.
    expect(BLOOM_DEFAULTS.threshold).toBeGreaterThan(1);
  });
});

describe('contact shadow and grade settings', () => {
  it('fill in their defaults and reject nonsense', () => {
    expect(resolveContactShadows(undefined)).toBeUndefined();
    expect(resolveContactShadows({ length: 1 })).toEqual({ ...CONTACT_SHADOW_DEFAULTS, length: 1 });
    expect(() => resolveContactShadows({ strength: 2 })).toThrow(RangeError);
    expect(() => resolveContactShadows({ reach: Number.NaN })).toThrow(RangeError);
    expect(resolveGrade(undefined)).toBeUndefined();
    expect(resolveGrade({ contrast: 1.2 })).toEqual({ ...GRADE_DEFAULTS, contrast: 1.2 });
    expect(() => resolveGrade({ splitTone: -1 })).toThrow(RangeError);
  });

  it('grade a frame without a lens more gently than a lens does', () => {
    expect(gradeIsNeutral({ saturation: 1, vibrance: 0, contrast: 1, splitTone: 0 })).toBe(true);
    expect(gradeIsNeutral(GRADE_DEFAULTS)).toBe(false);
    // Palettes are what they should be: a grade does not saturate the world.
    expect(GRADE_DEFAULTS.saturation).toBe(1);
    for (const key of ['vibrance', 'contrast', 'splitTone'] as const)
      expect(GRADE_DEFAULTS[key]).toBeLessThan(LENS_DEFAULTS[key]);
  });
});

describe('FrameEffects', () => {
  it('writes the finished frame to the canvas, with nothing left to present', () => {
    const { target, effects, renderer, named, calls } = begun();
    expect(target.applyEffects(effects, { occlusion, bloom }, camera, true)).toBe(true);
    expect(renderer.getRenderTarget()).toBeNull();
    // Color and depth together, from the frame's framebuffer, whose samples are then spent.
    expect(named('blitFramebuffer')[0]?.slice(9)).toEqual([
      GL.COLOR_BUFFER_BIT | GL.DEPTH_BUFFER_BIT,
      GL.NEAREST,
    ]);
    expect(named('invalidateFramebuffer')).toHaveLength(1);
    // Occlusion, two smoothings; three levels of light, the last two into one texture; the picture.
    expect(named('drawArrays')).toHaveLength(3 + 3 + 1);
    // Chrome on Apple GPUs splits a frame after sixteen passes, some of them its own: with the
    // world's and a few shadow maps', these must stay well under that (frame-effects.ts).
    expect(passesIn(calls)).toBe(3 + 2 + 1);
    expect(target.present()).toBe(false);
  });

  it('adds no pass for contact shadows beside occlusion, nor for the grade', () => {
    const { target, effects, named, calls } = begun();
    expect(target.applyEffects(effects, { occlusion, contact, bloom, grade }, camera, true)).toBe(
      true,
    );
    expect(passesIn(calls)).toBe(3 + 2 + 1);
    // Contact shadows alone still need the surfaces, and the grade alone only the last pass.
    calls.length = 0;
    target.begin();
    expect(
      target.applyEffects(
        effects,
        { occlusion: undefined, contact, bloom: undefined },
        camera,
        true,
      ),
    ).toBe(true);
    expect(named('drawArrays')).toHaveLength(3 + 1);
    calls.length = 0;
    target.begin();
    expect(
      target.applyEffects(effects, { occlusion: undefined, bloom: undefined, grade }, camera, true),
    ).toBe(true);
    expect(named('drawArrays')).toHaveLength(1);
  });

  it('gives back the copy only a presented frame needs', () => {
    const { target, effects, named, calls } = begun();
    expect(target.present()).toBe(true);
    const copies = named('texStorage2D').length;
    expect(copies).toBe(1);
    target.begin();
    calls.length = 0;
    expect(target.applyEffects(effects, { occlusion, bloom }, camera, true)).toBe(true);
    expect(named('deleteTexture')).toHaveLength(1);
    target.begin();
    expect(target.applyEffects(effects, { occlusion, bloom }, camera, true)).toBe(true);
    expect(named('deleteTexture')).toHaveLength(1);
    // Effects off again: made anew.
    calls.length = 0;
    target.begin();
    expect(target.present()).toBe(true);
    expect(named('texStorage2D')).toHaveLength(1);
  });

  it('writes back into the frame where more is drawn over it, keeping its samples', () => {
    const { target, effects, renderer, named } = begun();
    const during = renderer.getRenderTarget();
    expect(target.applyEffects(effects, { occlusion, bloom: undefined }, camera, false)).toBe(true);
    expect(named('invalidateFramebuffer')).toHaveLength(0);
    expect(named('drawArrays')).toHaveLength(4);
    expect(renderer.getRenderTarget()).toBe(during);
    expect(target.present()).toBe(true);
  });

  it('makes only what the effects asked for need, once, and again at a new size', () => {
    const { target, effects, renderer, named, calls } = begun();
    const run = (settings: Parameters<FloatDepthTarget['applyEffects']>[1]): number => {
      calls.length = 0;
      expect(target.begin()).toBe(true);
      expect(target.applyEffects(effects, settings, camera, true)).toBe(true);
      return named('texStorage2D').length;
    };
    // The frame's color and depth, and bloom's two; then distance, direction, two of occlusion.
    expect(run({ occlusion: undefined, bloom })).toBe(2 + 2);
    expect(run({ occlusion, bloom })).toBe(4);
    expect(run({ occlusion, bloom })).toBe(0);
    renderer.getDrawingBufferSize = (out: THREE.Vector2) => out.set(720, 450);
    calls.length = 0;
    expect(target.begin()).toBe(true);
    const own = named('texStorage2D').length;
    expect(target.applyEffects(effects, { occlusion, bloom }, camera, true)).toBe(true);
    expect(named('texStorage2D').length - own).toBe(8);
    calls.length = 0;
    effects.dispose();
    expect(named('deleteTexture')).toHaveLength(8);
    expect(named('deleteProgram')).toHaveLength(5);
  });

  it('draws a frame a pixel or two high, as in a pane folded away', () => {
    for (const [width, height] of [
      [1, 1],
      [300, 2],
    ] as const) {
      const { target, effects, renderer, named, calls } = begun();
      renderer.getDrawingBufferSize = (out: THREE.Vector2) => out.set(width, height);
      expect(target.begin()).toBe(true);
      calls.length = 0;
      expect(target.applyEffects(effects, { occlusion, bloom }, camera, true)).toBe(true);
      expect(named('drawArrays')).toHaveLength(3 + 3 + 1);
    }
  });

  it('leaves occlusion out under a camera without perspective', () => {
    const { target, effects, named } = begun();
    const flat = new THREE.OrthographicCamera();
    expect(target.applyEffects(effects, { occlusion, bloom: undefined }, flat, true)).toBe(true);
    expect(named('drawArrays')).toHaveLength(1);
  });

  it('leaves the frame alone where it cannot run, and stops asking', () => {
    // No float textures to draw into.
    const bare = begun({ extensions: [] });
    expect(bare.target.applyEffects(bare.effects, { occlusion, bloom }, camera, true)).toBe(false);
    expect(bare.effects.available).toBe(false);
    expect(bare.target.present()).toBe(true);

    // A framebuffer the context refuses.
    let complete = true;
    const refused = begun({ complete: () => complete });
    complete = false;
    expect(refused.target.applyEffects(refused.effects, { occlusion, bloom }, camera, true)).toBe(
      false,
    );
    expect(refused.effects.available).toBe(false);
    expect(refused.named('drawArrays')).toHaveLength(0);

    // A curve it cannot undo: not a failure, as the host may change it.
    const cineon = begun();
    cineon.renderer.toneMapping = THREE.CineonToneMapping;
    expect(FrameEffects.knowsCurve(cineon.renderer)).toBe(false);
    expect(cineon.target.applyEffects(cineon.effects, { occlusion, bloom }, camera, true)).toBe(
      false,
    );
    expect(cineon.effects.available).toBe(true);
  });

  it('builds for the curve the frame is drawn through, and again when it changes', () => {
    const { target, effects, renderer, named, calls } = begun();
    expect(target.applyEffects(effects, { occlusion, bloom }, camera, true)).toBe(true);
    renderer.toneMapping = THREE.AgXToneMapping;
    calls.length = 0;
    target.begin();
    expect(target.applyEffects(effects, { occlusion, bloom }, camera, true)).toBe(true);
    // Only the two that read light.
    expect(named('createProgram')).toHaveLength(2);
    expect(named('deleteProgram')).toHaveLength(2);
  });
});

describe('the curves', () => {
  it('knows the ones a scene can ask for, and says so of the rest', () => {
    for (const curve of [
      THREE.NoToneMapping,
      THREE.ACESFilmicToneMapping,
      THREE.AgXToneMapping,
      THREE.NeutralToneMapping,
    ])
      expect(displayCurve(curve)).toContain('vec3 lightOf(vec3 shown)');
    expect(displayCurve(THREE.ReinhardToneMapping)).toBeUndefined();
    // Three's own functions and constants, which these undo: revalidate with the peer range.
    for (const name of ['ACESFilmicToneMapping', 'AgXToneMapping', 'NeutralToneMapping'])
      expect(THREE.ShaderChunk.tonemapping_pars_fragment).toContain(`vec3 ${name}( vec3 color )`);
    expect(THREE.ShaderChunk.tonemapping_pars_fragment).toContain('0.983729');
  });
});

describe('the share of sky light', () => {
  const shader = (fragmentShader: string) =>
    ({ fragmentShader }) as THREE.WebGLProgramParametersWithUniforms;

  it('is left in the alpha of lit materials alone', () => {
    for (const lit of ['standard', 'physical', 'lambert', 'phong', 'toon'] as const) {
      const its = shader(THREE.ShaderLib[lit].fragmentShader);
      expect(injectAmbientShare(its), lit).toBe(true);
      // After tone mapping and haze, and only where the material writes no alpha of its own.
      expect(its.fragmentShader.indexOf('molenShare')).toBeGreaterThan(
        its.fragmentShader.indexOf('#include <fog_fragment>'),
      );
      expect(its.fragmentShader).toMatch(/#ifdef OPAQUE\s+\{\s+const vec3 molenLuma/);
    }
    for (const unlit of ['basic', 'points', 'sprite', 'depth'] as const) {
      const its = shader(THREE.ShaderLib[unlit].fragmentShader);
      expect(injectAmbientShare(its), unlit).toBe(false);
      expect(its.fragmentShader).toBe(THREE.ShaderLib[unlit].fragmentShader);
    }
  });
});
