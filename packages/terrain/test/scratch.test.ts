import * as THREE from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import { GrowableFloats } from '../src/linear-features';
import {
  clearScratchPool,
  releaseScratch,
  SCRATCH_POOL_BYTES,
  scratchPoolStats,
  takeScratch,
  setScratchPoolBytes,
} from '../src/scratch';
import { weldVertices } from '../src/weld-vertices';

afterEach(() => clearScratchPool());

describe('scratch arrays', () => {
  it('hands a released array back to the next taker that fits it', () => {
    const first = takeScratch(Float32Array, 4096);
    releaseScratch(first);
    expect(scratchPoolStats()).toEqual({ bytes: first.byteLength, arrays: 1 });
    expect(takeScratch(Float32Array, 2000)).toBe(first);
    expect(scratchPoolStats()).toEqual({ bytes: 0, arrays: 0 });
    // Too small for this request, and another type's pool is not searched.
    releaseScratch(first);
    expect(takeScratch(Float32Array, 5000)).not.toBe(first);
    expect(takeScratch(Int32Array, 100)).not.toBe(first);
  });

  it('takes the smallest array that fits', () => {
    const small = new Float32Array(2048);
    const large = new Float32Array(65536);
    releaseScratch(large);
    releaseScratch(small);
    expect(takeScratch(Float32Array, 1500)).toBe(small);
    expect(takeScratch(Float32Array, 1500)).toBe(large);
  });

  it('ignores views, transferred buffers, tiny arrays and an array released twice', () => {
    const whole = new Float32Array(8192);
    releaseScratch(whole.subarray(0, 4096));
    releaseScratch(new Float32Array(16));
    const sent = new Float32Array(8192);
    structuredClone(sent.buffer, { transfer: [sent.buffer] });
    releaseScratch(sent);
    expect(scratchPoolStats().arrays).toBe(0);
    releaseScratch(whole);
    releaseScratch(whole);
    expect(scratchPoolStats().arrays).toBe(1);
  });

  it('keeps no more than its budget, dropping the smallest arrays first', () => {
    const megabyte = 1024 * 1024;
    const count = SCRATCH_POOL_BYTES / megabyte + 4;
    const small = new Float32Array(2048);
    releaseScratch(small);
    for (let i = 0; i < count; i++) releaseScratch(new Float32Array(megabyte / 4));
    expect(scratchPoolStats().bytes).toBeLessThanOrEqual(SCRATCH_POOL_BYTES);
    expect(takeScratch(Float32Array, 1) === small).toBe(false);
    // What the pool dropped is freed on the spot, not left to the collector.
    expect(small.length).toBe(0);
  });

  it('frees an array too large to keep, at once', () => {
    const giant = new Float32Array(4 * 1024 * 1024);
    releaseScratch(giant);
    expect(scratchPoolStats().arrays).toBe(0);
    expect(giant.length).toBe(0);
  });
});

describe('GrowableFloats on scratch storage', () => {
  it('reuses storage a finished list gave back, without leaking its old values', () => {
    const first = new GrowableFloats(2);
    for (let i = 0; i < 5000; i++) first.push(i + 1);
    const kept = first.toArray();
    first.release();
    expect(first.length).toBe(0);
    expect(scratchPoolStats().arrays).toBeGreaterThan(0);
    const second = new GrowableFloats();
    second.push3(7, 8, 9);
    second.padTo(6);
    expect([...second.toArray()]).toEqual([7, 8, 9, 0, 0, 0]);
    expect(second.get(10)).toBe(0);
    // What the first list handed out is its own copy.
    expect(kept[4999]).toBe(5000);
    expect(kept.length).toBe(5000);
  });

  it('gives a view over its storage with no copy', () => {
    const floats = new GrowableFloats(8);
    floats.push4(1, 2, 3, 4);
    const view = floats.view();
    expect([...view]).toEqual([1, 2, 3, 4]);
    floats.set(0, 9);
    expect(view[0]).toBe(9);
  });
});

describe('weldVertices on scratch storage', () => {
  /** Two triangles sharing an edge, every corner written on its own, over oversized storage. */
  const quad = (): THREE.BufferGeometry => {
    const positions = [0, 0, 0, 1, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1];
    const storage = new Float32Array(4096).fill(123);
    storage.set(positions);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(storage.subarray(0, positions.length), 3),
    );
    return geometry;
  };

  it('welds a geometry whose attributes are views, into arrays of its own', () => {
    const source = quad();
    const welded = weldVertices(source, 1e-4);
    const position = welded.getAttribute('position');
    expect(position.count).toBe(4);
    expect(position.array.length).toBe(12);
    expect(position.array.buffer).not.toBe(source.getAttribute('position').array.buffer);
    expect([...(welded.index as THREE.BufferAttribute).array]).toEqual([0, 1, 2, 1, 3, 2]);
  });

  it('gives the same result when its working arrays are reused ones holding old values', () => {
    const fresh = weldVertices(quad(), 1e-4);
    // Dirty every pooled array, as an earlier, larger weld leaves them.
    for (const type of [Float32Array, Int32Array, Uint32Array] as const)
      for (let i = 0; i < 4; i++) releaseScratch(new type(8192).fill(7));
    const reused = weldVertices(quad(), 1e-4);
    expect([...reused.getAttribute('position').array]).toEqual([
      ...fresh.getAttribute('position').array,
    ]);
    expect([...(reused.index as THREE.BufferAttribute).array]).toEqual([
      ...(fresh.index as THREE.BufferAttribute).array,
    ]);
  });
});

describe('scratch pool size', () => {
  afterEach(() => setScratchPoolBytes(SCRATCH_POOL_BYTES));

  it('keeps less once its limit is lowered, freeing what no longer fits', () => {
    const arrays = [0, 1, 2, 3].map(() => takeScratch(Float32Array, 64 * 1024));
    for (const array of arrays) releaseScratch(array);
    expect(scratchPoolStats().bytes).toBe(4 * 256 * 1024);
    setScratchPoolBytes(600 * 1024);
    expect(scratchPoolStats().bytes).toBeLessThanOrEqual(600 * 1024);
    // An array over half the pool is not kept at all: its bytes go when it is given back.
    const large = takeScratch(Float32Array, 128 * 1024);
    const before = scratchPoolStats().bytes;
    releaseScratch(large);
    expect(scratchPoolStats().bytes).toBe(before);
    expect(() => setScratchPoolBytes(-1)).toThrow(RangeError);
  });
});
