import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  compactAttribute,
  isCompactAttribute,
  packSnorm8x4,
  packSurfaceDetail,
  packUnit8x4,
  packUnorm8x4,
  readSurfaceDetail,
} from '../src/compact-attributes';

describe('compact vertex attributes', () => {
  it('packs unit normals into four signed bytes a vertex that read back within a step', () => {
    const normals = [0, 1, 0, 0.6, 0.8, 0, -0.267, 0.534, 0.802];
    const packed = packSnorm8x4(normals, 3);
    expect(packed).toBeInstanceOf(Int8Array);
    expect(packed.length).toBe(12);
    expect([...packed.slice(0, 4)]).toEqual([0, 127, 0, 0]);
    const attribute = compactAttribute(packed);
    expect(attribute.itemSize).toBe(4);
    expect(attribute.normalized).toBe(true);
    expect(isCompactAttribute(attribute)).toBe(true);
    for (let v = 0; v < 3; v++)
      for (let c = 0; c < 3; c++)
        expect(
          Math.abs(attribute.getComponent(v, c) - (normals[v * 3 + c] as number)),
        ).toBeLessThan(0.5 / 127 + 1e-6);
  });

  it('packs colors into four unsigned bytes with an opaque alpha, clamping out-of-range values', () => {
    const packed = packUnorm8x4([0, 0.5, 1, 1.2, -0.1, 0.25], 3);
    expect(packed).toBeInstanceOf(Uint8Array);
    expect([...packed]).toEqual([0, 128, 255, 255, 255, 0, 64, 255]);
    // Four components pass through, the fourth included.
    expect([...packUnorm8x4([0.2, 0.4, 0.6, 0.8], 4)]).toEqual([51, 102, 153, 204]);
  });

  it('packs a band’s coordinates to read back within centimeters, by the sign of the code', () => {
    const bands = [
      [0, 0, 1 * 128 + 6, 3 + 16 * 2],
      [1183.04, 5.99, 1 * 128 + 12, 3.25],
      [17.3, 0.22, 3 * 128 + 0.22, 2],
      [0, 0, 0, 0],
      [2040, 60, 11 * 128 + 127, 255],
    ];
    const attribute = compactAttribute(packSurfaceDetail(bands.flat()) as Int16Array);
    expect(isCompactAttribute(attribute)).toBe(true);
    bands.forEach((band, v) => {
      expect(attribute.getZ(v)).toBeLessThan(0);
      const read = readSurfaceDetail(
        attribute.getX(v),
        attribute.getY(v),
        attribute.getZ(v),
        attribute.getW(v),
      );
      expect(Math.abs(read[0] - (band[0] as number))).toBeLessThanOrEqual(1 / 64);
      expect(Math.abs(read[1] - (band[1] as number))).toBeLessThanOrEqual(1 / 1024);
      expect(Math.floor(read[2] / 128 + 0.001)).toBe(Math.floor((band[2] as number) / 128));
      const width = (band[2] as number) % 128;
      expect(Math.abs((read[2] % 128) - width)).toBeLessThanOrEqual(0.003 + width * 0.004);
      expect(read[3]).toBeCloseTo(band[3] as number, 6);
      // Floats pass as they are.
      expect(readSurfaceDetail(band[0] as number, 0, band[2] as number, 1)[2]).toBe(band[2]);
    });
  });

  it('keeps what has no room as it was: a long path, paint, a field’s crop rows', () => {
    expect(packSurfaceDetail([2100, 0, 128, 0])).toBeUndefined();
    expect(packSurfaceDetail([3, 0.1, 4 * 128 + 0.1, 74_898])).toBeUndefined();
    expect(packSurfaceDetail([-3, 0, 128, 0])).toBeUndefined();
    expect(packUnit8x4([0, 0.78, 0, 0.58], 4)).toBeInstanceOf(Uint8Array);
    expect(packUnit8x4([7.4, 0.78, 1, 0.58], 4)).toBeUndefined();
  });

  it('leaves float attributes unmarked', () => {
    expect(isCompactAttribute(new THREE.Float32BufferAttribute([0, 1, 0], 3))).toBe(false);
    expect(isCompactAttribute(new THREE.BufferAttribute(new Uint8Array(4), 4, false))).toBe(false);
  });
});
