import { describe, expect, it } from 'vitest';
import { generateBuilding } from '../../src/kernel/building';
import { analyzeFootprint } from '../../src/kernel/footprint';
import { MeshBufferBuilder } from '../../src/kernel/mesh-buffers';
import { resolveBuildingRecipe } from '../../src/kernel/recipe';
import {
  type BuildingRequest,
  FLAT_GROUND,
  type MaterialSlot,
  type MeshBuffers,
  type Vec2,
} from '../../src/kernel/types';
import { createTestPack } from '../helpers/pack';

const pack = await createTestPack();
const house = pack.archstyles['test.pack.house'];
if (house === undefined) throw new Error('test pack missing house style');
const identity = { name: pack.root.name, version: pack.root.version };

function square(side: number): Vec2[] {
  return [
    [0, 0],
    [side, 0],
    [side, side],
    [0, side],
  ];
}

/** A regular octagon of circumradius `radius` about (cx, cz), counter-clockwise. */
function octagon(radius: number, cx = 5, cz = 5): Vec2[] {
  return Array.from({ length: 8 }, (_, index): Vec2 => {
    const angle = ((index + 0.5) / 8) * Math.PI * 2;
    return [cx + Math.cos(angle) * radius, cz + Math.sin(angle) * radius];
  });
}

function build(request: BuildingRequest, style = house) {
  const out = new MeshBufferBuilder();
  const result = generateBuilding(
    { request, style, pack: identity, ground: FLAT_GROUND, tier: 0 },
    out,
  );
  return { ...result, buffers: out.finalize() };
}

function recipe(request: BuildingRequest, style = house) {
  return resolveBuildingRecipe(
    style,
    identity,
    request,
    analyzeFootprint(request.outline, request.holes ?? []),
    0,
  );
}

function highest(buffers: MeshBuffers, slot: MaterialSlot): number {
  let top = Number.NEGATIVE_INFINITY;
  for (const group of buffers.groups) {
    if (group.slot !== slot) continue;
    for (let i = group.start; i < group.start + group.count; i++) {
      const vertex = buffers.indices[i] as number;
      top = Math.max(top, buffers.positions[vertex * 3 + 1] as number);
    }
  }
  return top;
}

describe('stacked building parts', () => {
  it('gives a stage that another stands on a plain flat deck, whatever its style builds', () => {
    // An elongated plan the test style gables: capped, it is a deck within its mapped height.
    const outline: Vec2[] = [
      [0, 0],
      [12, 0],
      [12, 8],
      [0, 8],
    ];
    const open = { identity: 'f:shaft', labels: ['house'], outline, height: 30 };
    expect(recipe(open).roof.type).not.toBe('flat');
    const capped = build({ ...open, stack: { capped: true } });
    expect(capped.recipe?.roof.type).toBe('flat');
    expect(capped.recipe?.roof.parapet).toBeUndefined();
    expect(capped.record?.roof).toBe('flat');
    expect(highest(capped.buffers, 'roof')).toBeCloseTo(30, 6);
  });

  it.each([
    ['an octagonal', octagon(3)],
    ['a square', square(6)],
  ])('ends %s top stage in a spire whose tip is the mapped top', (_, outline) => {
    const request: BuildingRequest = {
      identity: 'f:top',
      labels: ['house'],
      outline,
      minHeight: 40,
      height: 58,
      stack: { tower: true, spire: 0.55 },
    };
    const result = build(request);
    expect(result.recipe?.roof.type).toBe('pyramid');
    expect(result.record?.roof).toBe('spire');
    // The tip is the mapped top and the walls stop where the spire starts, 55% of 18 m below it.
    expect(highest(result.buffers, 'roof')).toBeCloseTo(58, 5);
    expect(highest(result.buffers, 'wall')).toBeCloseTo(58 - 0.55 * 18, 5);
  });

  it('keeps a capped stage flat even when the request also names a spire', () => {
    const result = build({
      identity: 'f:mid',
      labels: ['house'],
      outline: octagon(4),
      minHeight: 30,
      height: 40,
      stack: { capped: true, tower: true, spire: 0.5 },
    });
    expect(result.recipe?.roof.type).toBe('flat');
    expect(highest(result.buffers, 'roof')).toBeCloseTo(40, 5);
  });

  it('builds every stage of one material identity in the same materials and tints', () => {
    const stage = (id: string, materialIdentity?: string): BuildingRequest => ({
      identity: id,
      labels: ['house'],
      outline: square(8),
      height: 12,
      ...(materialIdentity !== undefined ? { materialIdentity } : {}),
    });
    const ids = Array.from({ length: 12 }, (_, index) => `f:stage-${index}`);
    const own = ids.map((id) => recipe(stage(id)).parts.wall);
    // On their own the stages do not all come out alike...
    expect(new Set(own.map((part) => JSON.stringify([part.ref, part.color]))).size).toBeGreaterThan(
      1,
    );
    // ...and given one material identity every one of them does, roof and trim included.
    const shared = ids.map((id) => recipe(stage(id, 'f:stage-0')).parts);
    for (const parts of shared) {
      expect(parts.wall).toEqual(shared[0]?.wall);
      expect(parts.roof).toEqual(shared[0]?.roof);
      expect(parts.trim).toEqual(shared[0]?.trim);
    }
    // The stage whose identity it is looks as it would have alone.
    expect(shared[0]?.wall).toEqual(own[0]);
  });

  it('starts a raised part without a plinth', () => {
    const request = { identity: 'f:raised', labels: ['house'], outline: square(8), height: 12 };
    expect(recipe(request).facade.bands?.baseHeight).toBeGreaterThan(0);
    expect(recipe({ ...request, minHeight: 6 }).facade.bands?.baseHeight ?? 0).toBe(0);
  });

  it("lights a tower's stage with small punched openings, whatever its style glazes", () => {
    const hall = {
      ...house,
      facade: {
        ...house.facade,
        windows: {
          ...house.facade.windows,
          style: 'grid' as const,
          width: { min: 1.6, max: 1.6 },
          height: { min: 6, max: 6 },
        },
      },
    };
    const request = { identity: 'f:hall', labels: ['house'], outline: square(10), height: 30 };
    expect(recipe(request, hall).facade.windows?.height).toBe(6);
    const tower = recipe({ ...request, stack: { tower: true } }, hall).facade.windows;
    expect(tower?.style).toBe('punched');
    expect(tower?.height).toBeLessThanOrEqual(2.6);
    expect(tower?.width).toBeLessThanOrEqual(1.1);
  });
});
