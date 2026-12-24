import type * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import {
  createMaterialLayers,
  supportsTextureLayers,
  TextureLayers,
} from '../src/three/texture-layers';

const RGTC = { COMPRESSED_RED_GREEN_RGTC2_EXT: 0x8dbd };
const BPTC = { COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT: 0x8e8d };

interface FakeTexture {
  layers: number;
  /** First byte of each layer's largest level. */
  filled: number[];
}

/** A WebGL2 context that keeps what each layer was given. */
function fakeRenderer(extensions: Record<string, object> = {}) {
  let bound: FakeTexture | undefined;
  const live = new Set<FakeTexture>();
  const uploads = vi.fn();
  const gl = {
    TEXTURE_2D_ARRAY: 0x8c1a,
    getExtension: (name: string) =>
      ({ EXT_texture_compression_rgtc: RGTC, EXT_texture_compression_bptc: BPTC, ...extensions })[
        name
      ] ?? null,
    createTexture: () => {
      const texture: FakeTexture = { layers: 0, filled: [] };
      live.add(texture);
      return texture;
    },
    deleteTexture: (texture: FakeTexture) => live.delete(texture),
    texStorage3D: (...[, , , , , layers]: number[]) => {
      (bound as FakeTexture).layers = layers as number;
    },
    texParameteri: () => {},
    compressedTexSubImage3D: (...args: unknown[]) => {
      const [, level, , , layer, side, , , , data] = args as number[] & unknown[];
      uploads(level, layer, side, (data as Uint8Array).byteLength);
      if (level === 0)
        (bound as FakeTexture).filled[layer as number] = (data as Uint8Array)[0] as number;
    },
  };
  const domElement = new EventTarget();
  const renderer = {
    domElement,
    getContext: () => gl,
    capabilities: { getMaxAnisotropy: () => 16 },
    state: {
      bindTexture: (_: number, texture: FakeTexture) => {
        bound = texture;
      },
    },
  } as unknown as THREE.WebGLRenderer;
  return { renderer, live, uploads, domElement };
}

const drawn = (layers: TextureLayers): FakeTexture =>
  (layers.texture as THREE.ExternalTexture).sourceTexture as unknown as FakeTexture;
const layer = (layers: TextureLayers, value: number): Uint8Array =>
  new Uint8Array(layers.layerBytes).fill(value);

describe('texture layers', () => {
  it('uploads every level of a layer in whole blocks', async () => {
    const { renderer, uploads } = fakeRenderer();
    const layers = new TextureLayers(renderer, { size: 8, format: 'bc5', capacity: 1 });
    expect(layers.layerBytes).toBe(64 + 16 + 16 + 16);
    expect(await layers.add(layer(layers, 7))).toBe(0);
    expect(uploads.mock.calls).toEqual([
      [0, 0, 8, 64],
      [1, 0, 4, 16],
      [2, 0, 2, 16],
      [3, 0, 1, 16],
    ]);
    await expect(layers.add(new Uint8Array(5))).rejects.toThrow('takes 112 bytes');
    layers.dispose();
  });

  it('grows without changing its texture, and draws the old array until the new one is full', async () => {
    const { renderer, live } = fakeRenderer();
    const layers = new TextureLayers(renderer, { size: 4, format: 'bc7-srgb', capacity: 2 });
    const { texture } = layers;
    expect(layers.bytes).toBe(0);
    await layers.add(layer(layers, 1));
    await layers.add(layer(layers, 2));
    const first = drawn(layers);
    expect(first).toEqual({ layers: 2, filled: [1, 2] });
    expect(layers.bytesWith(1)).toBe(4 * layers.layerBytes);
    const growing = layers.add(layer(layers, 3));
    expect(drawn(layers)).toBe(first);
    expect(await growing).toBe(2);
    expect(layers.texture).toBe(texture);
    expect(drawn(layers)).toEqual({ layers: 4, filled: [1, 2, 3] });
    expect(live.size).toBe(1);
    expect(layers.bytes).toBe(4 * layers.layerBytes);
    layers.dispose();
    expect(live.size).toBe(0);
    expect(layers.bytes).toBe(0);
  });

  it('keeps the order of layers added together', async () => {
    const { renderer, live } = fakeRenderer();
    const layers = new TextureLayers(renderer, { size: 4, format: 'bc5', capacity: 2 });
    const values = Array.from({ length: 21 }, (_, i) => i + 1);
    expect(await Promise.all(values.map((v) => layers.add(layer(layers, v))))).toEqual(
      values.map((v) => v - 1),
    );
    expect(drawn(layers).filled).toEqual(values);
    // Doubling to 16, then eight at a time.
    expect(drawn(layers).layers).toBe(24);
    expect(live.size).toBe(1);
    layers.dispose();
  });

  it('is made again after a lost context, layers on their way included', async () => {
    const { renderer, live, domElement } = fakeRenderer();
    const layers = new TextureLayers(renderer, { size: 4, format: 'bc5', capacity: 4 });
    await layers.add(layer(layers, 1));
    const lost = drawn(layers);
    live.clear();
    domElement.dispatchEvent(new Event('webglcontextrestored'));
    expect(await layers.add(layer(layers, 2))).toBe(1);
    expect(drawn(layers)).not.toBe(lost);
    expect(drawn(layers).filled).toEqual([1, 2]);
    expect(live.size).toBe(1);
    layers.dispose();
    // No longer listening.
    domElement.dispatchEvent(new Event('webglcontextrestored'));
    expect(live.size).toBe(0);
    await expect(layers.add(layer(layers, 3))).rejects.toThrow('disposed');
  });

  it('leaves nothing behind when disposed while it fills', async () => {
    const { renderer, live } = fakeRenderer();
    const layers = new TextureLayers(renderer, { size: 4, format: 'bc5' });
    const adding = layers.add(layer(layers, 1));
    layers.dispose();
    await adding;
    expect(live.size).toBe(0);
  });

  it('is offered only where the context reads both formats', () => {
    const { renderer } = fakeRenderer();
    const phone = fakeRenderer({ EXT_texture_compression_bptc: undefined as never }).renderer;
    expect(supportsTextureLayers(renderer)).toBe(true);
    expect(supportsTextureLayers(phone)).toBe(false);
    expect(createMaterialLayers({ backend: 'webgpu', three: renderer })).toBeUndefined();
    expect(createMaterialLayers({ backend: 'webgl', three: phone })).toBeUndefined();
    const layers = createMaterialLayers({ backend: 'webgl', three: renderer }, { size: 256 });
    expect(layers?.size).toBe(256);
    expect(layers?.color.size).toBe(256);
    layers?.color.dispose();
    layers?.normal.dispose();
    expect(() => new TextureLayers(phone, { size: 256, format: 'bc5' })).toThrow('BC7');
    expect(() => new TextureLayers(renderer, { size: 300, format: 'bc5' })).toThrow('power of two');
  });
});
