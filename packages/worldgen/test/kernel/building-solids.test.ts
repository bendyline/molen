import { validateByKind } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import type { ArchStyleDoc } from '../../src/kernel/archstyle-types';
import { generateWorldgenBatch } from '../../src/kernel/batch';
import { generateBuilding } from '../../src/kernel/building';
import { BuildingSolidsBuilder, boxSolid, clearHeight } from '../../src/kernel/building-solids';
import { pointInRing, ringSignedArea } from '../../src/kernel/geometry2d';
import type { BuildingOpening } from '../../src/kernel/interior-types';
import { MeshBufferBuilder } from '../../src/kernel/mesh-buffers';
import { type BuildingRequest, FLAT_GROUND, type Vec2 } from '../../src/kernel/types';
import { createTestPack, testStyle } from '../helpers/pack';
import { SHAPES, translate } from '../helpers/shapes';

const HEADER = 7;

const rectangle = (x: number, z: number, width: number, depth: number): Vec2[] => [
  [x, z],
  [x + width, z],
  [x + width, z + depth],
  [x, z + depth],
];

/** Each packed solid's numbers. */
function unpack({ data, starts }: { data: Float32Array; starts: Uint32Array }) {
  return Array.from({ length: starts.length - 1 }, (_, i) => {
    const at = starts[i] as number;
    const [bottom, top, clear, x, z, radius] = data.subarray(at, at + HEADER) as unknown as [
      number,
      number,
      number,
      number,
      number,
      number,
    ];
    const ring: Vec2[] = [];
    for (let p = at + HEADER; p < (starts[i + 1] as number); p += 2)
      ring.push([data[p] as number, data[p + 1] as number]);
    return { bottom, top, clear, x, z, radius, ring };
  });
}

describe('building solids', () => {
  it('packs the largest first, turned one way, each still naming its building', () => {
    const builder = new BuildingSolidsBuilder();
    const add = (ring: Vec2[], top: number, record: number) =>
      builder.add({ ring, bottom: 0, top, clear: 0 }, record);
    add(rectangle(0, 0, 8, 6), 5, 0);
    add(rectangle(40, 0, 30, 20).reverse(), 60, 1);
    add(rectangle(80, 0, 12, 10), 12, 2);
    // A shed, a kerb and a line hide nothing worth looking at.
    add(rectangle(100, 0, 2, 2), 3, 3);
    add(rectangle(110, 0, 30, 30), 1, 4);
    builder.add({ ring: [[0, 0] as Vec2, [50, 0] as Vec2], bottom: 0, top: 9, clear: 0 }, 5);
    const packed = builder.finalize();
    if (packed === undefined) throw new Error('expected solids');
    expect([...packed.records]).toEqual([1, 2, 0]);
    const solids = unpack(packed);
    expect(solids.map(({ top }) => top)).toEqual([60, 12, 5]);
    for (const { ring, x, z, radius } of solids) {
      expect(ringSignedArea(ring)).toBeGreaterThan(0);
      for (const [px, pz] of ring)
        expect(Math.hypot(px - x, pz - z)).toBeLessThanOrEqual(radius + 1e-3);
    }
    expect(new BuildingSolidsBuilder().finalize()).toBeUndefined();
  });

  it('stands a stand-in box where three.js turns it', () => {
    const yaw = 0.5;
    const { ring, bottom, top } = boxSolid({ x: 10, y: 2, z: 20, yaw, sx: 8, sy: 9, sz: 4 });
    expect([bottom, top]).toEqual([2, 11]);
    // Its long side runs along local x, which a turn about +y takes to (cos, -sin).
    const [a, b] = ring as [Vec2, Vec2];
    expect(b[0] - a[0]).toBeCloseTo(8 * Math.cos(yaw), 6);
    expect(b[1] - a[1]).toBeCloseTo(-8 * Math.sin(yaw), 6);
    const middle = ring.reduce(([x, z], [px, pz]) => [x + px / 4, z + pz / 4], [0, 0]);
    expect(middle[0]).toBeCloseTo(10, 6);
    expect(middle[1]).toBeCloseTo(20, 6);
  });

  it('is whole from its foot unless it can be seen through from one side to another', () => {
    const opening = (edge: number, top: number) => ({ edge, top }) as BuildingOpening;
    expect(clearHeight([], 1)).toBe(1);
    expect(clearHeight([opening(2, 3), opening(2, 4)], 1)).toBe(1);
    expect(clearHeight([opening(2, 3), opening(0, 4)], 1)).toBe(4);
  });

  it('states no more than each building draws: its outline, from its walls’ foot to its eaves', async () => {
    const pack = await createTestPack();
    const names = ['box', 'L', 'T', 'U', 'Z', 'H', 'plus'];
    const buildings: BuildingRequest[] = names.map((name, index) => ({
      identity: `f:${index}`,
      labels: index % 2 === 0 ? ['house'] : ['building'],
      outline: translate(SHAPES[name] as Vec2[], index * 40, 0),
    }));
    const output = generateWorldgenBatch({ buildings, pack });
    if (output.solids === undefined) throw new Error('expected solids');
    const solids = unpack(output.solids);
    expect([...output.solids.records].sort()).toEqual(names.map((_, index) => index));
    const positions = output.buildings?.positions as ArrayLike<number>;
    solids.forEach((solid, i) => {
      const record = output.records[output.solids?.records[i] as number];
      const outline = buildings.find(({ identity }) => identity === record?.identity)
        ?.outline as Vec2[];
      for (const corner of solid.ring)
        expect(outline.some(([x, z]) => Math.hypot(corner[0] - x, corner[1] - z) < 0.02)).toBe(
          true,
        );
      // The building rises at least as high, and stands on the ground.
      let highest = Number.NEGATIVE_INFINITY;
      for (let v = 0; v < positions.length; v += 3)
        if (pointInRing([positions[v] as number, positions[v + 2] as number], solid.ring))
          highest = Math.max(highest, positions[v + 1] as number);
      expect(solid.top).toBeLessThanOrEqual(highest + 1e-3);
      expect(solid.bottom).toBeLessThan(1);
    });
    // Buildings drawn as stand-in boxes are solid too.
    const boxed = generateWorldgenBatch({
      buildings,
      pack,
      budgets: { maxBuildings: 2, maxStandIns: 100 },
    });
    expect([...(boxed.solids?.records ?? [])].filter((record) => record === -1)).toHaveLength(5);
  });

  it('reaches the lowest ground round a building on a slope, where its foundation wall does', async () => {
    const pack = await createTestPack();
    const slope = { sampleHeight: (x: number, z: number) => 20 + x * 0.15 - z * 0.05 };
    const outline = rectangle(0, 0, 20, 12);
    for (const tier of [0, 2]) {
      const batch = generateWorldgenBatch({
        buildings: [{ identity: 'f:0', labels: ['house'], outline }],
        pack,
        ground: slope,
        tier,
      });
      if (batch.solids === undefined) throw new Error('expected solids');
      const [solid] = unpack(batch.solids);
      const lowest = Math.min(...outline.map(([x, z]) => slope.sampleHeight(x, z)));
      expect(solid?.bottom).toBeLessThanOrEqual(lowest + 1e-3);
      // Nothing of the building hangs lower than its foundation goes into the ground.
      const heights = Array.from(batch.buildings?.positions ?? []).filter((_, i) => i % 3 === 1);
      expect(solid?.bottom).toBeGreaterThanOrEqual(Math.min(...heights) - 1e-3);
    }
  });

  it('says where a roof opens on a courtyard', async () => {
    const pack = await createTestPack();
    const building = { identity: 'f:0', labels: ['building'], outline: rectangle(0, 0, 40, 40) };
    const roofed = (request: BuildingRequest) => {
      const { solids } = generateWorldgenBatch({ buildings: [request], pack });
      return solids?.data[HEADER - 1];
    };
    expect(roofed(building)).toBe(1);
    expect(roofed({ ...building, holes: [rectangle(12, 12, 16, 16).reverse()] })).toBe(0);
  });

  it('steps in with a stepped tower, one solid a stage', () => {
    const raw = testStyle('test.pack.tower') as Record<string, Record<string, unknown>>;
    const parsed = validateByKind('archstyle' as never, {
      ...raw,
      massing: {
        ...raw.massing,
        wings: {
          split: 'none',
          maxWingSpan: 300,
          minWingArea: 1,
          secondaryHeightScale: { min: 1, max: 1 },
        },
        setbacks: [
          { aboveHeight: 40, inset: 3 },
          { aboveHeight: 70, inset: 3 },
        ],
      },
      roof: {
        ...raw.roof,
        perWing: false,
        complexFootprint: 'flat',
        choices: [
          { type: 'flat', weight: 1, parapet: { height: { min: 0.8, max: 0.8 }, thickness: 0.4 } },
        ],
      },
    });
    if (!parsed.ok) throw new Error(parsed.formatted);
    const { solids } = generateBuilding(
      {
        request: {
          identity: 't:1',
          labels: ['building'],
          outline: rectangle(0, 0, 36, 28),
          height: 110,
        },
        style: parsed.value as ArchStyleDoc,
        pack: { name: 'test', version: '1' },
        ground: FLAT_GROUND,
        tier: 0,
      },
      new MeshBufferBuilder(),
    );
    expect(solids).toHaveLength(3);
    const stages = solids ?? [];
    for (const [i, stage] of stages.entries()) {
      const below = stages[i - 1];
      if (below === undefined) continue;
      expect(stage.bottom).toBeCloseTo(below.top, 6);
      expect(stage.top).toBeGreaterThan(stage.bottom);
      for (const corner of stage.ring) expect(pointInRing(corner, below.ring)).toBe(true);
    }
    expect(stages.at(-1)?.top).toBeLessThanOrEqual(110);
  });
});
