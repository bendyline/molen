import { expect, it } from 'vitest';
import { Heightfield } from '../src/heightfield';
import { landcoverRasterGrid } from '../src/landcover-raster';
import { createTerrainWaterMaterial } from '../src/semantic-client';
import { WaterWakeField } from '../src/water-wakes';

it('keeps a separate shader program only for water with the extra sampler', () => {
  const field = new WaterWakeField();
  const plain = createTerrainWaterMaterial(),
    active = createTerrainWaterMaterial({ wakes: field });
  expect(active.customProgramCacheKey()).not.toBe(plain.customProgramCacheKey());
  expect(plain.customProgramCacheKey()).toBe('terrain-water@10:[]');
  field.dispose();
  plain.dispose();
  active.dispose();
});

it('keeps packed vertices aligned, unit normals and exact UV endpoints', () => {
  const hf = new Heightfield(new Float32Array(9), 3, 3, {
    origin: [0, 0],
    worldSize: [32, 32],
    height: { min: 0, max: 1 },
  });
  const grid = landcoverRasterGrid(hf, [0, 0], 32, 3, 0);
  expect(grid.normals.byteLength + grid.positions.byteLength + grid.uvs.byteLength).toBe(9 * 20);
  expect([...grid.normals.slice(0, 4)]).toEqual([0, 127, 0, 0]);
  expect([...grid.uvs.slice(-2)]).toEqual([65535, 65535]);
});

it('propagates ripples in world metres, survives rebases and retires idle uploads', () => {
  const w = new WaterWakeField();
  w.update(0, 0, 0, [0, 0]);
  const idle = w.texture.version;
  w.update(0.1, 0, 0, [0, 0]);
  expect(w.texture.version).toBe(idle);
  w.disturb(0, 0, 1);
  w.update(0.15, 0, 0, [0, 0]);
  expect(w.frame.w).toBe(1);
  const pixels = w.texture.image.data as Uint8Array;
  const start = pixels.slice();
  expect(start.some((n) => n !== 128)).toBe(true);
  w.update(0.15, 0, 0, [8000, -12000]);
  expect(w.frame.x).toBe(-8032);
  expect(pixels).toEqual(start);
  w.update(0.24, 1, 0, [0, 0]);
  expect(w.frame.x).toBe(-31);
  expect(pixels.some((n, i) => n !== start[i])).toBe(true);
  for (let i = 3; i < 50; i++) w.update(i * 0.1, 0, 0, [0, 0]);
  expect(w.frame.w).toBe(0);
  w.dispose();
});

it('does not carry a wake through a teleport or a clock reset', () => {
  const w = new WaterWakeField();
  w.disturb(7e6, 1e6, 1);
  w.update(100, 7e6, 1e6, [7e6, 1e6]);
  expect(w.frame.w).toBe(1);
  w.update(100.1, 0, 0, [0, 0]);
  expect(w.frame.w).toBe(0);
  w.disturb(0, 0, 1);
  w.update(100.2, 0, 0, [0, 0]);
  w.update(0, 0, 0, [0, 0]);
  expect(w.frame.w).toBe(0);
  w.dispose();
});
