import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { FloatDepthTarget } from '../src/three/depth-target';
import { LENS_DEFAULTS, LensPass, lensIsNeutral, resolveLens } from '../src/three/lens';

const GL = {
  FRAMEBUFFER: 0x8d40,
  READ_FRAMEBUFFER: 0x8ca8,
  DRAW_FRAMEBUFFER: 0x8ca9,
  RENDERBUFFER: 0x8d41,
  FRAMEBUFFER_COMPLETE: 0x8cd5,
  COLOR_ATTACHMENT0: 0x8ce0,
  DEPTH_ATTACHMENT: 0x8d00,
  DEPTH_COMPONENT32F: 0x8cac,
  RGBA8: 0x8058,
  TEXTURE_2D: 0x0de1,
  TEXTURE0: 0x84c0,
  TEXTURE1: 0x84c1,
  MAX_SAMPLES: 0x8d57,
  COLOR_BUFFER_BIT: 0x4000,
  DEPTH_BUFFER_BIT: 0x0100,
  NEAREST: 0x2600,
  LINEAR: 0x2601,
  TRIANGLES: 0x0004,
  SAMPLE_ALPHA_TO_COVERAGE: 0x809e,
  VERTEX_SHADER: 0x8b31,
  FRAGMENT_SHADER: 0x8b30,
  LINK_STATUS: 0x8b82,
};

type Call = [name: string, ...args: unknown[]];

/** A WebGL 2 context and enough of three's renderer for the target and the pass; calls recorded. */
function fakeRenderer(options: { complete?: () => boolean } = {}) {
  const calls: Call[] = [];
  let made = 0;
  const make = (kind: string) => () => ({ kind, id: ++made });
  const methods: Record<string, unknown> = {
    ...GL,
    createFramebuffer: make('framebuffer'),
    createRenderbuffer: make('renderbuffer'),
    createTexture: make('texture'),
    createProgram: make('program'),
    createShader: make('shader'),
    createVertexArray: make('vertexArray'),
    getUniformLocation: (_program: unknown, name: string) => ({ uniform: name }),
    getProgramParameter: () => true,
    getParameter: (name: number) => (name === GL.MAX_SAMPLES ? 8 : 0),
    isContextLost: () => false,
    checkFramebufferStatus: () => ((options.complete?.() ?? true) ? GL.FRAMEBUFFER_COMPLETE : 0),
  };
  const gl = new Proxy(methods, {
    get: (target, name: string) => {
      const value = target[name];
      if (value !== undefined && typeof value !== 'function') return value;
      return (...args: unknown[]) => {
        calls.push([name, ...args]);
        return typeof value === 'function'
          ? (value as (...a: unknown[]) => unknown)(...args)
          : undefined;
      };
    },
  }) as unknown as WebGL2RenderingContext;
  const record =
    (name: string) =>
    (...args: unknown[]): void => {
      calls.push([name, ...args]);
    };
  let current: THREE.WebGLRenderTarget | null = null;
  const renderer = {
    outputColorSpace: THREE.SRGBColorSpace as string,
    domElement: { addEventListener: () => {}, removeEventListener: () => {} },
    getContext: () => gl,
    getDrawingBufferSize: (out: THREE.Vector2) => out.set(1440, 900),
    getRenderTarget: () => current,
    setRenderTarget: (target: THREE.WebGLRenderTarget | null) => {
      current = target;
      calls.push(['setRenderTarget', target]);
    },
    setRenderTargetFramebuffer: record('setRenderTargetFramebuffer'),
    state: {
      bindFramebuffer: record('state.bindFramebuffer'),
      bindTexture: record('state.bindTexture'),
      unbindTexture: record('state.unbindTexture'),
      activeTexture: record('state.activeTexture'),
      setScissorTest: record('state.setScissorTest'),
      setBlending: record('state.setBlending'),
      setCullFace: record('state.setCullFace'),
      disable: record('state.disable'),
      useProgram: record('state.useProgram'),
      buffers: {
        color: { setMask: record('color.setMask') },
        depth: { setTest: record('depth.setTest'), setMask: record('depth.setMask') },
        stencil: { setTest: record('stencil.setTest') },
      },
    },
  };
  return {
    renderer: renderer as unknown as THREE.WebGLRenderer,
    calls,
    named: (name: string) => calls.filter((call) => call[0] === name),
  };
}

const camera = new THREE.PerspectiveCamera(45, 1.6, 1, 500_000);

describe('lens settings', () => {
  it('fills in gentle defaults and rejects nonsense', () => {
    expect(resolveLens(undefined)).toBeUndefined();
    expect(resolveLens({})).toEqual(LENS_DEFAULTS);
    expect(resolveLens({ vignette: 0 })?.vignette).toBe(0);
    expect(resolveLens({ blur: 0.01 })?.blur).toBe(0.01);
    expect(() => resolveLens({ blur: -0.1 })).toThrow(RangeError);
    expect(() => resolveLens({ vignette: 1.5 })).toThrow(RangeError);
    expect(() => resolveLens({ contrast: Number.NaN })).toThrow(RangeError);
    // Gentle: the blur at most a fraction of a percent of the frame, the grade a few percent.
    expect(LENS_DEFAULTS.blur).toBeLessThan(0.01);
    expect(Math.abs(LENS_DEFAULTS.saturation - 1)).toBeLessThan(0.1);
  });

  it('is neutral only with nothing to blur or darken and a neutral grade', () => {
    const neutral = { ...LENS_DEFAULTS, saturation: 1, vibrance: 0, contrast: 1, splitTone: 0 };
    expect(lensIsNeutral(neutral, 0)).toBe(true);
    expect(lensIsNeutral(neutral, 1)).toBe(false);
    expect(lensIsNeutral({ ...neutral, blur: 0, vignette: 0 }, 1)).toBe(true);
    // The grade applies at rest and in motion alike.
    expect(lensIsNeutral(LENS_DEFAULTS, 0)).toBe(false);
  });
});

describe('LensPass', () => {
  it('reads the frame and its depth at one sample a pixel and draws back into the target', () => {
    const fake = fakeRenderer();
    const target = FloatDepthTarget.create(fake.renderer, true) as FloatDepthTarget;
    expect(target.begin()).toBe(true);
    const drawn = fake.named('setRenderTargetFramebuffer')[0]?.[2];
    const pass = new LensPass(fake.renderer);
    fake.calls.length = 0;
    expect(target.applyLens(pass, LENS_DEFAULTS, { camera, focus: 1_200, amount: 0.5 })).toBe(true);
    // Its own color (filtered) and float depth, the target's formats.
    expect(fake.named('texStorage2D').map((call) => call.slice(2))).toEqual([
      [1, GL.RGBA8, 1440, 900],
      [1, GL.DEPTH_COMPONENT32F, 1440, 900],
    ]);
    // Color and depth resolved together from the frame's framebuffer.
    const blit = fake.named('blitFramebuffer')[0] as Call;
    expect(blit[9]).toBe(GL.COLOR_BUFFER_BIT | GL.DEPTH_BUFFER_BIT);
    expect(blit[10]).toBe(GL.NEAREST);
    const binds = fake.named('state.bindFramebuffer');
    const read = binds.find((call) => call[1] === GL.READ_FRAMEBUFFER && call[2] !== null);
    expect(read?.[2]).toBe(drawn);
    // Then drawn back into the frame's own framebuffer, without touching its depth.
    expect(binds.at(-1)?.slice(1)).toEqual([GL.FRAMEBUFFER, drawn]);
    expect(fake.named('depth.setTest').at(-1)?.[1]).toBe(false);
    expect(fake.named('depth.setMask').at(-1)?.[1]).toBe(false);
    expect(fake.named('drawArrays')[0]?.slice(1)).toEqual([GL.TRIANGLES, 0, 3]);
    // Focus in meters; the largest blur in pixels of this frame, at the amount it has come in.
    const focus = fake
      .named('uniform4f')
      .find((call) => (call[1] as { uniform: string }).uniform === 'focus');
    expect(focus?.[2]).toBe(1_200);
    expect(focus?.[3]).toBeCloseTo(LENS_DEFAULTS.blur * 900 * 0.5);
    expect(focus?.[5]).toBeCloseTo(LENS_DEFAULTS.vignette * 0.5);
    // A second frame reuses everything it built.
    fake.calls.length = 0;
    target.applyLens(pass, LENS_DEFAULTS, { camera, focus: 800, amount: 1 });
    expect(fake.named('texStorage2D')).toHaveLength(0);
    expect(fake.named('linkProgram')).toHaveLength(0);
    pass.dispose();
    target.dispose();
  });

  it('does nothing outside a frame, and gives up where its buffers will not build', () => {
    const fake = fakeRenderer();
    const target = FloatDepthTarget.create(fake.renderer, false) as FloatDepthTarget;
    const pass = new LensPass(fake.renderer);
    expect(target.applyLens(pass, LENS_DEFAULTS, { camera, focus: 100, amount: 1 })).toBe(false);
    expect(target.begin()).toBe(true);
    const failing = fakeRenderer({ complete: () => false });
    const broken = new LensPass(failing.renderer);
    expect(
      broken.run({ framebuffer: {} as WebGLFramebuffer, width: 4, height: 4 }, LENS_DEFAULTS, {
        camera,
        focus: 100,
        amount: 1,
      }),
    ).toBe(false);
    expect(failing.named('drawArrays')).toHaveLength(0);
  });
});
