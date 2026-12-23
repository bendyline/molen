import { describe, expect, it } from 'vitest';
import { blockLevelBytes, encodeBc5, encodeBc7 } from '../src/block-compression';
import { bakeMatGraph } from '../src/matgraph';
import type { MatGraphDoc, MatNode } from '../src/matgraph-types';
import { bakeSurface, isSurfaceGraph, surfaceLayerBytes } from '../src/surface-bake';
import { decodeBc5, decodeBc7 } from './block-decoder';

const SIZE = 64;

/** Brick: a mortar grid under noise, rough where it is dark, with relief. */
const NODES: MatNode[] = [
  {
    id: 'bricks',
    type: 'bricks',
    params: { rows: 8, cols: 4, mortarWidth: 0.08, offset: 0.5, output: 'mask' },
  },
  {
    id: 'noise',
    type: 'noise',
    params: { kind: 'simplex', octaves: 3, lacunarity: 2, gain: 0.5, scale: 6, seedOffset: 0 },
  },
  {
    id: 'colors',
    type: 'ramp',
    input: 'bricks',
    params: {
      stops: [
        { t: 0, color: '#c8c0b4' },
        { t: 1, color: '#a04838' },
      ],
    },
  },
  {
    id: 'color',
    type: 'blend',
    inputs: { a: 'colors', b: 'noise' },
    params: { mode: 'multiply', factor: 0.4 },
  },
  { id: 'relief', type: 'height-to-normal', input: 'bricks', params: { strength: 0.01 } },
  { id: 'rough', type: 'const', params: { value: 0.8 } },
  { id: 'metal', type: 'const', params: { value: 0.2 } },
];
const BRICK: MatGraphDoc = {
  format: 'molen/matgraph@1',
  size: [32, 32],
  seed: 5,
  nodes: NODES,
  outputs: { baseColor: 'color', roughness: 'rough', metalness: 'metal', normal: 'relief' },
};

function worst(a: ArrayLike<number>, b: ArrayLike<number>, channels: readonly number[]): number {
  let most = 0;
  for (let i = 0; i < a.length; i += 4)
    for (const c of channels)
      most = Math.max(most, Math.abs((a[i + c] as number) - (b[i + c] as number)));
  return most;
}

describe('block encoders', () => {
  it('keeps one color per block and a gradient across it', () => {
    const pixels = new Uint8Array(8 * 4 * 4);
    for (let i = 0; i < 32; i++) {
      const left = i % 8 < 4;
      pixels.set(left ? [200, 40, 91, 255] : [(i % 4) << 6, 128, 255 - ((i % 4) << 6), 77], i * 4);
    }
    const blocks = new Uint8Array(blockLevelBytes(8, 4));
    encodeBc7(pixels, 8, 4, blocks, 0);
    const both = new Uint8Array(blocks.length * 2);
    both.set(blocks);
    both.set(blocks, blocks.length);
    const decoded = decodeBc7(both, 8).subarray(0, pixels.length);
    expect(worst(pixels, decoded, [0, 1, 2, 3])).toBeLessThanOrEqual(3);
  });

  it('keeps two independent channels', () => {
    const pixels = new Uint8Array(4 * 4 * 4);
    for (let i = 0; i < 16; i++) pixels.set([100 + i, 200 - i * 3, 9, 9], i * 4);
    const blocks = new Uint8Array(blockLevelBytes(4, 4));
    encodeBc5(pixels, 4, 4, blocks, 0);
    expect(worst(pixels, decodeBc5(blocks, 4), [0, 1])).toBeLessThanOrEqual(4);
  });
});

describe('bakeSurface', () => {
  it('compresses the graph’s own pixels, with a full chain of levels', () => {
    const surface = bakeSurface(BRICK, SIZE);
    const { slots } = bakeMatGraph(BRICK, { size: [SIZE, SIZE] });
    expect(surface.size).toBe(SIZE);
    expect(surface.color.length).toBe(surfaceLayerBytes(SIZE));
    expect(surface.normal?.length).toBe(surfaceLayerBytes(SIZE));
    expect(surface.roughness).toBeCloseTo(0.8, 2);
    expect(surface.metalness).toBeCloseTo(0.2, 2);
    const top = blockLevelBytes(SIZE, SIZE);
    const color = slots.baseColor?.data as Uint8ClampedArray;
    const decoded = decodeBc7(surface.color.subarray(0, top), SIZE);
    // A block holding both brick and mortar has the most to fit on one line.
    expect(worst(color, decoded, [0, 1, 2])).toBeLessThan(24);
    let error = 0;
    for (let i = 0; i < color.length; i++)
      if (i % 4 < 3) error += Math.abs((color[i] as number) - (decoded[i] as number));
    expect(error / (SIZE * SIZE * 3)).toBeLessThan(2);
    // Roughness is one value here, so the alpha leaves it alone (to the endpoints' shared bit).
    expect(worst(new Uint8Array(color.length).fill(255), decoded, [3])).toBeLessThanOrEqual(1);
    const relief = decodeBc5((surface.normal as Uint8Array).subarray(0, top), SIZE);
    expect(worst(slots.normal?.data as Uint8ClampedArray, relief, [0, 1])).toBeLessThan(20);
  });

  it('shrinks to the mean color in linear light', () => {
    const checker: MatGraphDoc = {
      ...BRICK,
      nodes: [{ id: 'c', type: 'checker', params: { scale: SIZE } }],
      outputs: { baseColor: 'c' },
    };
    const { color, mean } = bakeSurface(checker, SIZE);
    for (const channel of mean) expect(channel).toBeCloseTo(0.5, 3);
    const last = decodeBc7(color.subarray(color.length - 16), 1);
    // Half white, half black: 188 in sRGB, not 128.
    expect(Math.abs((last[0] as number) - 188)).toBeLessThanOrEqual(1);
  });

  it('puts varying roughness in the color’s alpha and leaves out flat relief', () => {
    const doc: MatGraphDoc = {
      ...BRICK,
      nodes: [
        ...NODES,
        { id: 'even', type: 'height-to-normal', input: 'rough', params: { strength: 1 } },
      ],
      outputs: { baseColor: 'color', roughness: 'noise', normal: 'even' },
    };
    const surface = bakeSurface(doc, SIZE);
    const { slots } = bakeMatGraph(doc, { size: [SIZE, SIZE] });
    expect(surface.normal).toBeUndefined();
    expect(surface.roughness).toBe(1);
    expect(surface.metalness).toBe(0);
    const decoded = decodeBc7(surface.color.subarray(0, blockLevelBytes(SIZE, SIZE)), SIZE);
    const rough = slots.roughness?.data as Uint8ClampedArray;
    let error = 0;
    for (let i = 0; i < rough.length; i += 4)
      error += Math.abs((rough[i + 1] as number) - (decoded[i + 3] as number));
    expect(error / (SIZE * SIZE)).toBeLessThan(6);
  });

  it('accepts only what a shared surface can show', () => {
    expect(isSurfaceGraph(BRICK)).toBe(true);
    expect(isSurfaceGraph({ ...BRICK, alphaTest: 0.5 })).toBe(false);
    expect(isSurfaceGraph({ ...BRICK, alphaCoverage: true })).toBe(false);
    expect(isSurfaceGraph({ ...BRICK, size: [64, 32] })).toBe(false);
    expect(isSurfaceGraph({ ...BRICK, outputs: { roughness: 'rough' } })).toBe(false);
    const lit = { ...BRICK, outputs: { ...BRICK.outputs, emissive: 'color' } };
    expect(isSurfaceGraph(lit)).toBe(false);
    expect(() => bakeSurface(lit, SIZE)).toThrow(/does not bake to a surface/);
    expect(() => bakeSurface(BRICK, 48)).toThrow(/power of two/);
  });
});
