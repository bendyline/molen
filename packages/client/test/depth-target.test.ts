import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { FloatDepthTarget } from '../src/three/depth-target';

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
  MAX_SAMPLES: 0x8d57,
  COLOR_BUFFER_BIT: 0x4000,
  NEAREST: 0x2600,
  TRIANGLES: 0x0004,
  SAMPLE_ALPHA_TO_COVERAGE: 0x809e,
  VERTEX_SHADER: 0x8b31,
  FRAGMENT_SHADER: 0x8b30,
  LINK_STATUS: 0x8b82,
};

type Call = [name: string, ...args: unknown[]];

/**
 * Just enough of a WebGL 2 context and of three's renderer for the target: every call is recorded
 * in order, objects are tagged by kind and by the context that made them (`context`, a count of
 * restores: an object of an earlier one is dead, as a real context refuses it), and a framebuffer
 * is complete unless `complete` says no.
 */
function fakeRenderer(
  options: {
    size?: [number, number];
    maxSamples?: number;
    complete?: (samples: number) => boolean;
    link?: boolean;
  } = {},
) {
  const calls: Call[] = [];
  const size = options.size ?? [1440, 900];
  let made = 0;
  let lastSamples = 0;
  let lost = false;
  let context = 0;
  const make = (kind: string) => () => ({ kind, id: ++made, context });
  const methods: Record<string, unknown> = {
    ...GL,
    createFramebuffer: make('framebuffer'),
    createRenderbuffer: make('renderbuffer'),
    createTexture: make('texture'),
    createProgram: make('program'),
    createShader: make('shader'),
    createVertexArray: make('vertexArray'),
    getProgramParameter: () => options.link ?? true,
    getParameter: (name: number) => (name === GL.MAX_SAMPLES ? (options.maxSamples ?? 8) : 0),
    isContextLost: () => lost,
    renderbufferStorageMultisample: (_target: number, samples: number) => {
      lastSamples = samples;
    },
    renderbufferStorage: () => {
      lastSamples = 0;
    },
    checkFramebufferStatus: () =>
      (options.complete?.(lastSamples) ?? true) ? GL.FRAMEBUFFER_COMPLETE : 0,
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
  const listeners = new Map<string, () => void>();
  const renderer = {
    outputColorSpace: THREE.SRGBColorSpace as string,
    domElement: {
      addEventListener: (type: string, listener: () => void) => listeners.set(type, listener),
      removeEventListener: (type: string) => listeners.delete(type),
    },
    getContext: () => gl,
    getDrawingBufferSize: (out: THREE.Vector2) => out.set(size[0], size[1]),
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
    size,
    listeners,
    named: (name: string) => calls.filter((call) => call[0] === name),
    lose: (value: boolean) => {
      lost = value;
    },
    /** The context comes back: a new one as far as its objects go, and the canvas says so. */
    restore: () => {
      lost = false;
      context++;
      listeners.get('webglcontextrestored')?.();
    },
    /** Which context is live: objects made under another are dead. */
    context: () => context,
    current: () => current,
  };
}

const kinds = (calls: Call[], index: number): unknown[] =>
  calls.map((call) => (call[index] as { kind?: string } | null)?.kind ?? call[index]);

describe('FloatDepthTarget', () => {
  it('builds multisampled color and 32-bit float depth at the drawing size', () => {
    const fake = fakeRenderer();
    const target = FloatDepthTarget.create(fake.renderer, true);
    expect(target?.samples).toBe(4);
    // Depth first, then color in the format of the texture it resolves into, which is not there yet:
    // only frames copied from here need it.
    expect(fake.named('renderbufferStorageMultisample').map((call) => call.slice(2))).toEqual([
      [4, GL.DEPTH_COMPONENT32F, 1440, 900],
      [4, GL.RGBA8, 1440, 900],
    ]);
    expect(fake.named('texStorage2D')).toHaveLength(0);
    // Three is handed the framebuffer the frame is drawn into, and treats the target as output:
    // materials tone-map and encode into it as they do into the canvas.
    const [, handed, framebuffer] = fake.named('setRenderTargetFramebuffer')[0] as Call;
    expect((framebuffer as { kind: string }).kind).toBe('framebuffer');
    expect((handed as { isXRRenderTarget?: boolean }).isXRRenderTarget).toBe(true);
    expect((handed as THREE.WebGLRenderTarget).width).toBe(1440);
    expect((handed as THREE.WebGLRenderTarget).height).toBe(900);
    // Allocation leaves three drawing where it was: the canvas.
    expect(fake.current()).toBeNull();
    target?.dispose();
  });

  it('draws into the texture itself without antialiasing', () => {
    const fake = fakeRenderer();
    const target = FloatDepthTarget.create(fake.renderer, false) as FloatDepthTarget;
    expect(target.samples).toBe(0);
    expect(fake.named('renderbufferStorageMultisample')).toHaveLength(0);
    expect(fake.named('renderbufferStorage').map((call) => call.slice(2))).toEqual([
      [GL.DEPTH_COMPONENT32F, 1440, 900],
    ]);
    expect(fake.named('createFramebuffer')).toHaveLength(1);
    expect(target.begin()).toBe(true);
    fake.calls.length = 0;
    expect(target.present()).toBe(true);
    // Nothing to resolve.
    expect(fake.named('blitFramebuffer')).toHaveLength(0);
    expect(fake.named('drawArrays')).toEqual([['drawArrays', GL.TRIANGLES, 0, 3]]);
  });

  it('falls back to one sample where the multisampled framebuffer is incomplete', () => {
    const fake = fakeRenderer({ complete: (samples) => samples === 0 });
    const target = FloatDepthTarget.create(fake.renderer, true);
    expect(target?.samples).toBe(0);
    // What the failed attempt made is released.
    expect(fake.named('deleteFramebuffer')).toHaveLength(1);
    expect(fake.named('deleteRenderbuffer')).toHaveLength(2);
  });

  it('answers undefined, leaving nothing behind, where no float depth target can be built', () => {
    const fake = fakeRenderer({ complete: () => false });
    expect(FloatDepthTarget.create(fake.renderer, true)).toBeUndefined();
    expect(fake.named('createFramebuffer').length).toBe(fake.named('deleteFramebuffer').length);
    expect(fake.named('createRenderbuffer').length).toBe(fake.named('deleteRenderbuffer').length);
    expect(fake.named('createTexture').length).toBe(fake.named('deleteTexture').length);
    expect(fake.named('deleteProgram')).toHaveLength(1);
    expect(fake.named('setRenderTargetFramebuffer')).toHaveLength(0);
    expect(fake.listeners.size).toBe(0);
    expect(FloatDepthTarget.create(fakeRenderer({ link: false }).renderer, true)).toBeUndefined();
  });

  it('takes the frame for three, then resolves once and copies to the canvas', () => {
    const fake = fakeRenderer();
    const target = FloatDepthTarget.create(fake.renderer, true) as FloatDepthTarget;
    const [, handed, framebuffer] = fake.named('setRenderTargetFramebuffer')[0] as Call;
    fake.calls.length = 0;
    // No frame begun: nothing to present, and nothing is drawn.
    expect(target.present()).toBe(false);
    expect(fake.calls).toHaveLength(0);

    expect(target.begin()).toBe(true);
    expect(fake.current()).toBe(handed);
    // Same size: the buffers stand.
    expect(fake.named('renderbufferStorageMultisample')).toHaveLength(0);
    // The first frame presented builds the texture it resolves into; the rest find it there.
    expect(target.present()).toBe(true);
    expect(fake.named('texStorage2D').map((call) => call.slice(2))).toEqual([
      [1, GL.RGBA8, 1440, 900],
    ]);
    expect(target.begin()).toBe(true);
    fake.calls.length = 0;

    expect(target.present()).toBe(true);
    const names = fake.calls.map((call) => call[0]);
    // The samples resolve into the texture's framebuffer, then are let go.
    const blit = names.indexOf('blitFramebuffer');
    expect(fake.calls[blit]).toEqual([
      'blitFramebuffer',
      0,
      0,
      1440,
      900,
      0,
      0,
      1440,
      900,
      GL.COLOR_BUFFER_BIT,
      GL.NEAREST,
    ]);
    const binds = fake.named('state.bindFramebuffer');
    expect(binds.map((call) => call[1])).toEqual([
      GL.READ_FRAMEBUFFER,
      GL.DRAW_FRAMEBUFFER,
      GL.READ_FRAMEBUFFER,
      GL.DRAW_FRAMEBUFFER,
    ]);
    expect(binds[0]?.[2]).toBe(framebuffer);
    expect(kinds(binds, 2)).toEqual(['framebuffer', 'framebuffer', null, null]);
    expect(binds[1]?.[2]).not.toBe(framebuffer);
    expect(fake.named('invalidateFramebuffer')).toEqual([
      ['invalidateFramebuffer', GL.READ_FRAMEBUFFER, [GL.COLOR_ATTACHMENT0, GL.DEPTH_ATTACHMENT]],
    ]);
    // A blit is cut by the scissor box: off before it.
    expect(names.indexOf('state.setScissorTest')).toBeLessThan(blit);
    // Then the canvas, through three, and one triangle that neither tests nor writes depth.
    const toCanvas = names.indexOf('setRenderTarget');
    expect(fake.calls[toCanvas]).toEqual(['setRenderTarget', null]);
    expect(blit).toBeLessThan(toCanvas);
    const draw = names.indexOf('drawArrays');
    expect(toCanvas).toBeLessThan(draw);
    expect(fake.named('depth.setTest')).toEqual([['depth.setTest', false]]);
    expect(fake.named('depth.setMask')).toEqual([['depth.setMask', false]]);
    expect(fake.named('color.setMask')).toEqual([['color.setMask', true]]);
    expect(fake.named('state.setBlending')).toEqual([['state.setBlending', THREE.NoBlending]]);
    expect(fake.named('state.setCullFace')).toEqual([['state.setCullFace', THREE.CullFaceNone]]);
    expect(kinds(fake.named('state.useProgram'), 1)).toEqual(['program']);
    expect(fake.named('state.bindTexture')[0]?.slice(1, 2)).toEqual([GL.TEXTURE_2D]);
    expect(fake.named('state.bindTexture')[0]?.[3]).toBe(GL.TEXTURE0);
    // Its own vertex array for the draw, and three's default bound again after.
    expect(kinds(fake.named('bindVertexArray'), 1)).toEqual(['vertexArray', null]);
    expect(names.lastIndexOf('bindVertexArray')).toBeGreaterThan(draw);
    // Presented once: a second call has no frame.
    expect(target.present()).toBe(false);
  });

  it('follows the canvas when its drawing size changes', () => {
    const fake = fakeRenderer();
    const target = FloatDepthTarget.create(fake.renderer, true) as FloatDepthTarget;
    target.begin();
    target.present();
    fake.size[0] = 2880;
    fake.size[1] = 1800;
    fake.calls.length = 0;
    expect(target.begin()).toBe(true);
    expect(fake.named('renderbufferStorageMultisample').map((call) => call.slice(4))).toEqual([
      [2880, 1800],
      [2880, 1800],
    ]);
    // The old buffers go, and three gets the new framebuffer before it is asked to draw there.
    expect(fake.named('deleteFramebuffer')).toHaveLength(2);
    const names = fake.calls.map((call) => call[0]);
    const handed = fake.named('setRenderTargetFramebuffer')[0]?.[1] as THREE.WebGLRenderTarget;
    expect(handed.width).toBe(2880);
    expect(names.indexOf('setRenderTargetFramebuffer')).toBeLessThan(
      names.lastIndexOf('setRenderTarget'),
    );
    expect(fake.current()).toBe(handed);
  });

  it('encodes for the color space the canvas has now', () => {
    const fake = fakeRenderer();
    const target = FloatDepthTarget.create(fake.renderer, true) as FloatDepthTarget;
    (fake.renderer as { outputColorSpace: string }).outputColorSpace = THREE.LinearSRGBColorSpace;
    target.begin();
    expect((fake.current() as THREE.WebGLRenderTarget).texture.colorSpace).toBe(
      THREE.LinearSRGBColorSpace,
    );
  });

  it('gives a frame that threw back to the canvas, and draws nothing of it', () => {
    const fake = fakeRenderer();
    const target = FloatDepthTarget.create(fake.renderer, true) as FloatDepthTarget;
    target.begin();
    target.cancel();
    expect(fake.current()).toBeNull();
    fake.calls.length = 0;
    expect(target.present()).toBe(false);
    target.cancel();
    expect(fake.calls).toHaveLength(0);
  });

  it('skips a frame on a lost context and rebuilds once it is restored', () => {
    const fake = fakeRenderer();
    const target = FloatDepthTarget.create(fake.renderer, true) as FloatDepthTarget;
    fake.lose(true);
    fake.calls.length = 0;
    expect(target.begin()).toBe(false);
    expect(target.present()).toBe(false);
    expect(fake.named('setRenderTarget')).toHaveLength(0);
    fake.restore();
    expect(target.begin()).toBe(true);
    // Everything of the lost context went with it: built again, nothing deleted.
    expect(fake.named('createFramebuffer')).toHaveLength(1);
    expect(fake.named('deleteFramebuffer')).toHaveLength(0);
    expect(fake.named('deleteProgram')).toHaveLength(0);
  });

  it('copies to the canvas with a program and vertex array of the restored context', () => {
    const fake = fakeRenderer();
    const target = FloatDepthTarget.create(fake.renderer, true) as FloatDepthTarget;
    fake.lose(true);
    fake.restore();
    fake.calls.length = 0;
    expect(target.begin()).toBe(true);
    expect(target.present()).toBe(true);
    // Kept from before, the program and vertex array were refused, and the frame never reached
    // the canvas.
    const live = (call: Call | undefined) =>
      (call?.[1] as { context?: number } | undefined)?.context;
    expect(live(fake.named('state.useProgram')[0])).toBe(fake.context());
    expect(live(fake.named('bindVertexArray')[0])).toBe(fake.context());
    expect(fake.named('drawArrays')).toEqual([['drawArrays', GL.TRIANGLES, 0, 3]]);
    // Built once: the next frame copies with the same ones.
    target.begin();
    target.present();
    expect(fake.named('createProgram')).toHaveLength(1);
    expect(fake.named('createVertexArray')).toHaveLength(1);
    // Released with the target, as the first ones would have been.
    target.dispose();
    expect(live(fake.named('deleteProgram')[0])).toBe(fake.context());
    expect(live(fake.named('deleteVertexArray')[0])).toBe(fake.context());
  });

  it('draws the frame on the canvas where a restored context will not build the copy', () => {
    const fake = fakeRenderer();
    const target = FloatDepthTarget.create(fake.renderer, true) as FloatDepthTarget;
    fake.restore();
    (
      fake.renderer.getContext() as unknown as { getProgramParameter: () => boolean }
    ).getProgramParameter = () => false;
    fake.calls.length = 0;
    expect(target.begin()).toBe(false);
    // Three keeps drawing into the canvas, and nothing is presented.
    expect(fake.current()).toBeNull();
    expect(target.present()).toBe(false);
    expect(fake.named('deleteProgram')).toHaveLength(1);
  });

  it('releases everything once', () => {
    const fake = fakeRenderer();
    const target = FloatDepthTarget.create(fake.renderer, true) as FloatDepthTarget;
    const dispose = vi.fn();
    (fake.named('setRenderTargetFramebuffer')[0]?.[1] as THREE.WebGLRenderTarget).addEventListener(
      'dispose',
      dispose,
    );
    target.begin();
    target.present();
    target.begin();
    fake.calls.length = 0;
    target.dispose();
    target.dispose();
    // Not left as what three draws into.
    expect(fake.current()).toBeNull();
    expect(fake.named('deleteFramebuffer')).toHaveLength(2);
    expect(fake.named('deleteRenderbuffer')).toHaveLength(2);
    expect(fake.named('deleteTexture')).toHaveLength(1);
    expect(fake.named('deleteProgram')).toHaveLength(1);
    expect(fake.named('deleteVertexArray')).toHaveLength(1);
    expect(fake.listeners.size).toBe(0);
    expect(dispose).toHaveBeenCalled();
    expect(target.begin()).toBe(false);
  });
});
