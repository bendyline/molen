import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { installDepthOnlyShadowMaps, isDepthOnlyShadowMap } from '../src/three/shadow-target';

const COMPLETE = 0x8cd5;

/** A renderer as far as making a shadow map needs one, with the framebuffers it holds. */
function fakeRenderer(options: { reversed?: boolean; complete?: boolean } = {}): {
  renderer: THREE.WebGLRenderer;
  /** One entry for each framebuffer alive: whether color is written to it. */
  framebuffers: Map<object, number[]>;
  textures: Set<object>;
  restore(): void;
  frame(...lights: THREE.Light[]): void;
} {
  const framebuffers = new Map<object, number[]>();
  const textures = new Set<object>();
  let bound: object | null = null;
  const properties = (): { get(key: object): object; remove(key: object): void } => {
    let known = new WeakMap<object, object>();
    return {
      get: (key) => {
        const at = known.get(key) ?? {};
        known.set(key, at);
        return at;
      },
      remove: (key) => {
        known.delete(key);
        known = new WeakMap();
      },
    };
  };
  const gl = {
    NONE: 0,
    FRAMEBUFFER: 0x8d40,
    FRAMEBUFFER_COMPLETE: COMPLETE,
    isContextLost: () => false,
    createFramebuffer: () => {
      const framebuffer = {};
      framebuffers.set(framebuffer, []);
      return framebuffer;
    },
    deleteFramebuffer: (framebuffer: object) => framebuffers.delete(framebuffer),
    framebufferTexture2D: () => {},
    drawBuffers: (buffers: number[]) => {
      if (bound !== null) framebuffers.set(bound, buffers);
    },
    readBuffer: () => {},
    checkFramebufferStatus: () => (options.complete === false ? 0 : COMPLETE),
  };
  // Three's own: makes the map that is missing, as it does with a color texture.
  const render = (lights: THREE.DirectionalLight[]): void => {
    for (const { shadow } of lights)
      if (shadow.autoUpdate || shadow.needsUpdate) shadow.map ??= new THREE.WebGLRenderTarget(4, 4);
  };
  const renderer = {
    shadowMap: { render, type: THREE.PCFShadowMap, enabled: true },
    properties: properties(),
    capabilities: { maxTextureSize: 2048 },
    getContext: () => gl,
    initTexture(texture: THREE.Texture) {
      const handle = {};
      textures.add(handle);
      (this.properties.get(texture) as { __webglTexture?: object }).__webglTexture = handle;
      texture.addEventListener('dispose', () => textures.delete(handle));
    },
    setRenderTargetFramebuffer() {},
    state: {
      buffers: { depth: { getReversed: () => options.reversed === true } },
      bindFramebuffer: (_target: number, framebuffer: object | null) => {
        bound = framebuffer;
      },
    },
  };
  return {
    renderer: renderer as unknown as THREE.WebGLRenderer,
    framebuffers,
    textures,
    restore: () => {
      renderer.properties = properties();
      renderer.shadowMap = { render, type: THREE.PCFShadowMap, enabled: true };
    },
    frame: (...lights) =>
      (renderer.shadowMap.render as unknown as (...a: unknown[]) => void)(lights, null, null),
  };
}

const sun = (size = 1024): THREE.DirectionalLight => {
  const light = new THREE.DirectionalLight();
  light.shadow.mapSize.set(size, size);
  return light;
};

describe('depth-only shadow maps', () => {
  it('gives a sun a map without a color buffer, compared as three’s are', () => {
    const { renderer, framebuffers, frame } = fakeRenderer({ reversed: true });
    installDepthOnlyShadowMaps(renderer);
    const light = sun();
    frame(light);
    const map = light.shadow.map as THREE.WebGLRenderTarget;
    expect(isDepthOnlyShadowMap(map)).toBe(true);
    expect([...framebuffers.values()]).toEqual([[0]]);
    const depth = map.depthTexture as THREE.DepthTexture;
    expect([map.width, depth.image.width]).toEqual([1024, 1024]);
    expect(depth.type).toBe(THREE.UnsignedIntType);
    expect(depth.compareFunction).toBe(THREE.GreaterEqualCompare);
    expect([depth.minFilter, depth.magFilter]).toEqual([THREE.LinearFilter, THREE.LinearFilter]);
    // The light's camera projects the way the buffer runs, or nothing would pass its depth test.
    expect(light.shadow.camera.reversedDepth).toBe(true);
    // Kept from frame to frame.
    frame(light);
    expect(light.shadow.map).toBe(map);
    expect(framebuffers.size).toBe(1);
  });

  it('frees both its parts with the map, and makes no map larger than the device draws', () => {
    const { renderer, framebuffers, textures, frame } = fakeRenderer();
    installDepthOnlyShadowMaps(renderer);
    const light = sun(4096);
    frame(light);
    expect(light.shadow.map?.width).toBe(2048);
    expect((light.shadow.map?.depthTexture as THREE.DepthTexture).compareFunction).toBe(
      THREE.LessEqualCompare,
    );
    light.shadow.map?.dispose();
    light.shadow.map = null;
    expect(framebuffers.size).toBe(0);
    expect(textures.size).toBe(0);
    frame(light);
    expect(framebuffers.size).toBe(1);
  });

  it('makes a map only when one is about to be drawn, and never a point light’s', () => {
    const { renderer, framebuffers, frame } = fakeRenderer();
    installDepthOnlyShadowMaps(renderer);
    const parked = sun();
    parked.shadow.autoUpdate = false;
    const lamp = new THREE.PointLight();
    frame(parked, lamp);
    expect(framebuffers.size).toBe(0);
    parked.shadow.needsUpdate = true;
    frame(parked);
    expect(framebuffers.size).toBe(1);
  });

  it('makes the map again for a restored context, which knows nothing of the last one’s', () => {
    const { renderer, restore, frame } = fakeRenderer();
    installDepthOnlyShadowMaps(renderer);
    const light = sun();
    frame(light);
    const lost = light.shadow.map;
    restore();
    installDepthOnlyShadowMaps(renderer);
    frame(light);
    expect(light.shadow.map).not.toBe(lost);
    expect(isDepthOnlyShadowMap(light.shadow.map)).toBe(true);
  });

  it('leaves three to make its own where the context refuses, keeping nothing', () => {
    const { renderer, framebuffers, textures, frame } = fakeRenderer({ complete: false });
    installDepthOnlyShadowMaps(renderer);
    const light = sun();
    frame(light);
    expect(light.shadow.map).not.toBeNull();
    expect(isDepthOnlyShadowMap(light.shadow.map)).toBe(false);
    expect(framebuffers.size).toBe(0);
    expect(textures.size).toBe(0);
    // A test double without a context is left as it is.
    const bare = { shadowMap: { render: () => {} } } as unknown as THREE.WebGLRenderer;
    const before = bare.shadowMap.render;
    installDepthOnlyShadowMaps(bare);
    expect(bare.shadowMap.render).toBe(before);
  });
});
