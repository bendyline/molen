import * as THREE from 'three';

export const GL = {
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
  R8: 0x8229,
  RG8: 0x822b,
  R32F: 0x822e,
  RGB10_A2: 0x8059,
  R11F_G11F_B10F: 0x8c3a,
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

export type Call = [name: string, ...args: unknown[]];

export interface FakeRenderer {
  renderer: THREE.WebGLRenderer;
  calls: Call[];
  /** The calls of one name, in order. */
  named(name: string): Call[];
}

/**
 * A WebGL 2 context and enough of three's renderer for the frame's target and the passes run in it.
 * Every call is recorded in order; a framebuffer is complete unless `complete` says no.
 */
export function fakeRenderer(
  options: { complete?: () => boolean; extensions?: readonly string[] } = {},
): FakeRenderer {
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
    getExtension: (name: string) =>
      (options.extensions ?? ['EXT_color_buffer_float']).includes(name) ? {} : null,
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
    toneMapping: THREE.ACESFilmicToneMapping as THREE.ToneMapping,
    toneMappingExposure: 1.05,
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
      viewport: record('state.viewport'),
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
