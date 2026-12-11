/**
 * `ModelPlacementRequest.lift`: a point placement standing above the ground sampled at its point
 * (a crane's beams drawn as boxes), validated by the placement schema.
 */
import { describe, expect, it } from 'vitest';
import { generateWorldgenBatch } from '../../src/kernel/batch';
import { modelPlacementSchema } from '../../src/kernel/identity-schema';
import { PLACEMENT_STRIDE, type Vec2 } from '../../src/kernel/types';
import { createTestPack } from '../helpers/pack';

const pack = await createTestPack();

describe('placement lift', () => {
  it('raises a placement above the sampled ground by its lift', () => {
    const ground = { sampleHeight: (x: number) => x / 10 };
    const output = generateWorldgenBatch({
      buildings: [],
      pack,
      ground,
      budgets: { maxInstances: 100 },
      props: [
        {
          identity: 'beam',
          model: 'builtin:box',
          at: [20, 5] as Vec2,
          scale: [4, 2, 30],
          lift: 40,
        },
        { identity: 'leg', model: 'builtin:box', at: [30, 5] as Vec2, scale: [1, 42, 1] },
      ],
    });
    const boxes = output.placements.find((set) => set.setId === 'mapped:builtin:box');
    expect(boxes?.count).toBe(2);
    const heights = new Map<number, number>();
    for (let i = 0; i < (boxes?.count ?? 0); i++)
      heights.set(
        boxes?.data[i * PLACEMENT_STRIDE] as number,
        boxes?.data[i * PLACEMENT_STRIDE + 1] as number,
      );
    // Ground at x = 20 is 2: the beam stands 40 above it; the leg, without a lift, on it.
    expect(heights.get(20)).toBe(42);
    expect(heights.get(30)).toBe(3);
  });

  it('is part of the placement schema', () => {
    const request = { identity: 'beam', model: 'builtin:box', at: [1, 2], lift: 12.5 };
    expect(modelPlacementSchema.parse(request)).toEqual(request);
    expect(() => modelPlacementSchema.parse({ ...request, lift: Number.NaN })).toThrow();
    expect(() => modelPlacementSchema.parse({ ...request, lift: '3' })).toThrow();
  });
});
