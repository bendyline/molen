/**
 * The frame number three keys its once-a-frame work by (`info.render.frame`), as the WebGL viewer
 * renders. Three r184 updates a skinned mesh's bones at most once per number and advances it
 * between gathering the scene and drawing shadow maps, so without a step of the viewer's own a
 * skeleton a shadow map updated was skipped by the next frame's scene walk, and drawn with the
 * previous frame's bones when no shadow map was drawn that frame: a pilot left behind a fast jet.
 *
 * Related: src/three/renderer.ts (`advanceSkinningFrame`), renderer-backends.test.ts (the fake
 * driver this follows).
 */

import type * as THREE from 'three';
import type { WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Renderer } from '../src/three/renderer';

const factories = vi.hoisted(() => ({
  webgl: vi.fn(),
  canvasDepthIsFloat: vi.fn(),
  depthTarget: vi.fn(),
}));

vi.mock('three', async (importOriginal) => ({
  ...(await importOriginal<typeof import('three')>()),
  WebGLRenderer: factories.webgl,
}));
// The real one wraps the renderer's methods, which these tests replace with spies.
vi.mock('../src/three/renderer-listeners', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../src/three/renderer-listeners')>()),
  installRendererListenerRelease: () => {},
}));
vi.mock('../src/three/canvas-depth', () => ({ canvasDepthIsFloat: factories.canvasDepthIsFloat }));
vi.mock('../src/three/depth-target', () => ({
  FloatDepthTarget: { create: factories.depthTarget },
}));

const gl = { COLOR_BUFFER_BIT: 0x4000, colorMask: vi.fn(), clear: vi.fn() };

function fakeWebGl() {
  return {
    setPixelRatio: vi.fn(),
    setSize: vi.fn(),
    setClearColor: vi.fn(),
    getClearColor: vi.fn((color: THREE.Color) => color.set('#98bed5')),
    initTexture: vi.fn(),
    compileAsync: vi.fn(async (_object: THREE.Object3D) => {}),
    compile: vi.fn((_object: THREE.Object3D) => new Set<THREE.Material>()),
    properties: { get: vi.fn((_material: THREE.Material) => ({})) },
    render: vi.fn(),
    info: { reset: vi.fn(), autoReset: true, render: { calls: 0, triangles: 0, frame: 0 } },
    autoClear: true,
    getRenderTarget: vi.fn(() => null),
    setRenderTarget: vi.fn(),
    getContext: vi.fn(() => gl),
    domElement: {} as HTMLCanvasElement,
    resetState: vi.fn(),
    state: {
      buffers: {
        color: { setMask: vi.fn(), setClear: vi.fn() },
        depth: { getReversed: vi.fn(() => false), setReversed: vi.fn(), setClear: vi.fn() },
      },
    },
    setOpaqueSort: vi.fn(),
    setTransparentSort: vi.fn(),
    dispose: vi.fn(),
    forceContextLoss: vi.fn(),
    shadowMap: { enabled: false, type: 0 },
    capabilities: { reversedDepthBuffer: true },
  };
}

describe('the WebGL frame number', () => {
  let webgl: ReturnType<typeof fakeWebGl>;

  beforeEach(() => {
    factories.webgl.mockReset();
    factories.depthTarget.mockReset();
    factories.canvasDepthIsFloat.mockReset();
    factories.canvasDepthIsFloat.mockReturnValue(true);
    webgl = fakeWebGl();
    factories.webgl.mockImplementation(function MockWebGlRenderer() {
      return webgl as unknown as WebGLRenderer;
    });
  });

  it('gives each walk of the scene a number no shadow map of the last frame drew under', async () => {
    const renderer = await Renderer.create({ backend: 'webgl' });
    const info = webgl.info.render;
    const walks: number[] = [];
    let renders = 0;
    webgl.render.mockImplementation((scene: THREE.Scene) => {
      renders++;
      if (scene === renderer.scene) walks.push(info.frame);
      // As three r184: the scene is gathered under one number, its shadow maps drawn under the next.
      info.frame++;
    });
    for (let i = 0; i < 4; i++) renderer.render();
    // One render a frame (no sky pass between): the case where a skeleton went stale.
    expect(renders).toBe(4);
    expect(walks).toHaveLength(4);
    for (let i = 1; i < walks.length; i++) {
      const lastShadows = (walks[i - 1] as number) + 1;
      expect(walks[i]).toBeGreaterThan(lastShadows);
    }
    renderer.dispose();
  });
});
