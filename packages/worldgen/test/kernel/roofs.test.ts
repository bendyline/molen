import { describe, expect, it } from 'vitest';
import type { Frame } from '../../src/kernel/footprint';
import { MeshBufferBuilder } from '../../src/kernel/mesh-buffers';
import type { Wing } from '../../src/kernel/rectangles';
import { buildCrossGable } from '../../src/kernel/roof-details';
import {
  buildFlatRoof,
  buildSkillionRoof,
  buildWingRoof,
  type RoofSurfaces,
  ridgeInset,
  type WingRoofInput,
  type WingRoofKind,
} from '../../src/kernel/roofs';
import type { MeshBuffers, Vec2 } from '../../src/kernel/types';
import { SHAPES } from '../helpers/shapes';

const FRAME: Frame = { ox: 100, oz: 50, c: Math.cos(0.4), s: Math.sin(0.4) };
const WING: Wing = {
  u0: 0,
  v0: 0,
  u1: 12,
  v1: 8,
  longAxis: 'u',
  priority: 0,
  endOnOutline: [true, true],
};
const SURFACES: RoofSurfaces = {
  roof: { slot: 'roof', ref: 'palette:#444444', color: [0.3, 0.3, 0.3] },
  trim: { slot: 'trim', ref: 'palette:#eeeeee', color: [0.9, 0.9, 0.9] },
  wall: { slot: 'wall', ref: 'palette:#cccccc', color: [0.8, 0.8, 0.8] },
};
/** A 12 m by 8 m wing under a 35 degree roof with no overhang: tier 2, so there is no trim. */
const ROOF: WingRoofInput = {
  wing: WING,
  frame: FRAME,
  eave: 10,
  rise: 0.7,
  lowerRise: 2.4,
  overhang: 0.6,
  tier: 2,
  surfaces: SURFACES,
  shedDirection: 1,
};
const KINDS: WingRoofKind[] = [
  'gable',
  'hip',
  'half-hip',
  'gablet',
  'pyramid',
  'shed',
  'mansard',
  'gambrel',
];

function wingRoof(kind: WingRoofKind, overrides: Partial<WingRoofInput> = {}): MeshBuffers {
  const out = new MeshBufferBuilder();
  buildWingRoof(kind, { ...ROOF, ...overrides }, out);
  return out.finalize();
}

/** Each triangle of a slot: its corners, and the normal its vertices carry. */
function triangles(
  buffers: MeshBuffers,
  slot: string,
): Array<{ points: [number, number, number][]; normal: [number, number, number] }> {
  const list: Array<{ points: [number, number, number][]; normal: [number, number, number] }> = [];
  for (const group of buffers.groups) {
    if (group.slot !== slot) continue;
    for (let index = group.start; index < group.start + group.count; index += 3) {
      const corners = [0, 1, 2].map((corner) => buffers.indices[index + corner] as number);
      list.push({
        points: corners.map((vertex): [number, number, number] => [
          buffers.positions[vertex * 3] as number,
          buffers.positions[vertex * 3 + 1] as number,
          buffers.positions[vertex * 3 + 2] as number,
        ]),
        normal: [
          buffers.normals[(corners[0] as number) * 3] as number,
          buffers.normals[(corners[0] as number) * 3 + 1] as number,
          buffers.normals[(corners[0] as number) * 3 + 2] as number,
        ],
      });
    }
  }
  return list;
}

/** Ground area under a slot's triangles, and whether each is flat to the normal it carries. */
function planArea(buffers: MeshBuffers, slot: string): number {
  let area = 0;
  for (const { points, normal } of triangles(buffers, slot)) {
    const [a, b, c] = points as [
      [number, number, number],
      [number, number, number],
      [number, number, number],
    ];
    const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as const;
    const ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]] as const;
    const cross = [
      ab[1] * ac[2] - ab[2] * ac[1],
      ab[2] * ac[0] - ab[0] * ac[2],
      ab[0] * ac[1] - ab[1] * ac[0],
    ] as const;
    const length = Math.hypot(...cross);
    if (length < 1e-9) continue;
    // The face is the plane its normal says, wound to face along it.
    expect(
      (cross[0] * normal[0] + cross[1] * normal[1] + cross[2] * normal[2]) / length,
    ).toBeCloseTo(1, 5);
    area += Math.abs(cross[1]) / 2;
  }
  return area;
}

function expectSane(buffers: MeshBuffers): void {
  for (const value of buffers.positions) expect(Number.isFinite(value)).toBe(true);
  for (let index = 0; index < buffers.normals.length; index += 3) {
    const length = Math.hypot(
      buffers.normals[index] as number,
      buffers.normals[index + 1] as number,
      buffers.normals[index + 2] as number,
    );
    expect(length).toBeCloseTo(1, 5);
  }
  for (const index of buffers.indices) expect(index).toBeLessThan(buffers.vertexCount);
}

function roofNormalsUp(buffers: MeshBuffers): void {
  for (const group of buffers.groups) {
    if (group.slot !== 'roof') continue;
    const seen = new Set<number>();
    for (let index = group.start; index < group.start + group.count; index++) {
      const vertex = buffers.indices[index] as number;
      if (seen.has(vertex)) continue;
      seen.add(vertex);
      expect(buffers.normals[vertex * 3 + 1]).toBeGreaterThan(0);
    }
  }
}

describe('wing roofs', () => {
  it.each(KINDS)('%s builds finite, unit-normal geometry facing up', (kind) => {
    for (const tier of [0, 1, 2]) {
      const out = new MeshBufferBuilder();
      buildWingRoof(
        kind,
        {
          wing: WING,
          frame: FRAME,
          eave: 10,
          rise: 0.7,
          lowerRise: 2.4,
          overhang: 0.6,
          tier,
          surfaces: SURFACES,
          shedDirection: 1,
        },
        out,
      );
      const buffers = out.finalize();
      expect(buffers.triangleCount).toBeGreaterThan(0);
      expectSane(buffers);
      roofNormalsUp(buffers);
      let maxY = Number.NEGATIVE_INFINITY;
      let minY = Number.POSITIVE_INFINITY;
      for (let index = 1; index < buffers.positions.length; index += 3) {
        maxY = Math.max(maxY, buffers.positions[index] as number);
        minY = Math.min(minY, buffers.positions[index] as number);
      }
      expect(maxY).toBeGreaterThan(10);
      expect(minY).toBeGreaterThanOrEqual(10 - 0.6 * 2.4 - 0.15 - 1e-6);
    }
  });

  it('gable ridge height and eave are exact', () => {
    const out = new MeshBufferBuilder();
    buildWingRoof(
      'gable',
      {
        wing: WING,
        frame: FRAME,
        eave: 10,
        rise: 0.5,
        lowerRise: 1,
        overhang: 0,
        tier: 2,
        surfaces: SURFACES,
        shedDirection: 1,
      },
      out,
    );
    const buffers = out.finalize();
    const ys = new Set<number>();
    for (let index = 1; index < buffers.positions.length; index += 3) {
      ys.add(Math.round((buffers.positions[index] as number) * 1e6) / 1e6);
    }
    expect(ys.has(10)).toBe(true);
    expect(ys.has(12)).toBe(true);
    expect(buffers.groups.map((group) => group.slot)).toEqual(['wall', 'roof']);
  });

  it('tiers strictly reduce vertex counts', () => {
    const counts = [0, 1, 2].map((tier) => {
      const out = new MeshBufferBuilder();
      buildWingRoof(
        'hip',
        {
          wing: WING,
          frame: FRAME,
          eave: 10,
          rise: 0.6,
          lowerRise: 2,
          overhang: 0.5,
          tier,
          surfaces: SURFACES,
          shedDirection: 1,
        },
        out,
      );
      return out.vertexCount();
    });
    expect(counts[0]).toBeGreaterThan(counts[1] as number);
    expect(counts[1]).toBeGreaterThanOrEqual(counts[2] as number);
  });
});

describe('half-hip and gablet roofs', () => {
  const top = (buffers: MeshBuffers): number => {
    let y = Number.NEGATIVE_INFINITY;
    for (let index = 1; index < buffers.positions.length; index += 3)
      y = Math.max(y, buffers.positions[index] as number);
    return y;
  };

  it('a half-hip covers the plan a gable covers, with its gable walls clipped under small hips', () => {
    const gable = wingRoof('gable');
    const half = wingRoof('half-hip');
    // The slopes and the two small hips, flat and facing as their normals say, cover the wing
    // exactly once, as the gable's two slopes do.
    expect(planArea(half, 'roof')).toBeCloseTo(12 * 8, 3);
    expect(planArea(gable, 'roof')).toBeCloseTo(12 * 8, 3);
    // The same ridge height; less wall at each end than a full gable's triangle.
    expect(top(half)).toBeCloseTo(10 + 4 * 0.7, 4);
    const wallArea = (buffers: MeshBuffers): number =>
      triangles(buffers, 'wall').reduce((sum, { points }) => {
        const [a, b, c] = points as [
          [number, number, number],
          [number, number, number],
          [number, number, number],
        ];
        const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as const;
        const ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]] as const;
        return (
          sum +
          Math.hypot(
            ab[1] * ac[2] - ab[2] * ac[1],
            ab[2] * ac[0] - ab[0] * ac[2],
            ab[0] * ac[1] - ab[1] * ac[0],
          ) /
            2
        );
      }, 0);
    const clip = ridgeInset('half-hip', 12, 4) as number;
    expect(clip).toBeGreaterThan(1);
    expect(clip).toBeLessThan(2);
    // Each gable triangle (base 8, height 2.8) loses the triangle above the clip (base 2 clip).
    expect(wallArea(gable)).toBeCloseTo(8 * 2.8, 3);
    expect(wallArea(half)).toBeCloseTo(8 * 2.8 - 2 * clip * clip * 0.7, 3);
  });

  it('a half-hip keeps a plain gable end where its wing meets another, and on a short wing', () => {
    const inner = wingRoof('half-hip', { wing: { ...WING, endOnOutline: [false, true] } });
    expect(planArea(inner, 'roof')).toBeCloseTo(12 * 8, 3);
    // No wall at the inner end; one clipped gable at the other.
    expect(triangles(inner, 'wall')).toHaveLength(2);
    const short = { ...WING, u1: 3 };
    expect(ridgeInset('half-hip', 3, 4)).toBe(0);
    expect(wingRoof('half-hip', { wing: short }).triangleCount).toBe(
      wingRoof('gable', { wing: short }).triangleCount,
    );
  });

  it('a gablet is a hip to part of its height, closed by a small gable under each ridge end', () => {
    const hip = wingRoof('hip');
    const gablet = wingRoof('gablet');
    expect(planArea(gablet, 'roof')).toBeCloseTo(12 * 8, 3);
    expect(planArea(hip, 'roof')).toBeCloseTo(12 * 8, 3);
    expect(top(gablet)).toBeCloseTo(10 + 4 * 0.7, 4);
    // Two gablets of wall, upright, where a hip has no wall at all.
    expect(triangles(hip, 'wall')).toHaveLength(0);
    const gablets = triangles(gablet, 'wall');
    expect(gablets).toHaveLength(2);
    for (const { normal } of gablets) expect(Math.abs(normal[1])).toBeLessThan(1e-9);
    // Its ridge is longer than the hip's: it stops above the gablets, not at the hip points.
    expect(ridgeInset('gablet', 12, 4) as number).toBeLessThan(ridgeInset('hip', 12, 4) as number);
    // With eaves the hipped part overhangs all four walls.
    expect(planArea(wingRoof('gablet', { tier: 1 }), 'roof')).toBeCloseTo(13.2 * 9.2, 3);
    // Too square for a ridge: a pyramid, as a hip would be.
    const square = { ...WING, u1: 8.5 };
    expect(ridgeInset('gablet', 8.5, 4)).toBeUndefined();
    expect(wingRoof('gablet', { wing: square }).triangleCount).toBe(
      wingRoof('pyramid', { wing: square }).triangleCount,
    );
  });
});

describe('cross gables', () => {
  const cross = (
    kind: WingRoofKind,
    spec: { width: number; at: number; side: 1 | -1 },
    overrides: Partial<WingRoofInput> = {},
  ): { built: boolean; buffers: MeshBuffers | undefined } => {
    const out = new MeshBufferBuilder();
    const built = buildCrossGable(kind, { ...ROOF, ...overrides }, spec, out);
    return { built, buffers: out.isEmpty() ? undefined : out.finalize() };
  };

  it('stands a gable on a long wall, its ridge running back into the slope below the main ridge', () => {
    const { built, buffers } = cross('gable', { width: 0.4, at: 0.5, side: 1 });
    expect(built).toBe(true);
    const gable = buffers as MeshBuffers;
    expectSane(gable);
    roofNormalsUp(gable);
    // Two slopes and the gable's own wall: five triangles.
    expect(gable.triangleCount).toBe(5);
    // 40% of a 12 m wall is 4.8 m: a peak 2.4 m * 0.7 above the eave, under the 2.8 m ridge.
    let peak = Number.NEGATIVE_INFINITY;
    for (let index = 1; index < gable.positions.length; index += 3)
      peak = Math.max(peak, gable.positions[index] as number);
    expect(peak).toBeCloseTo(10 + 2.4 * 0.7, 4);
    // The slopes reach from the wall back to where the main slope is as high as their ridge.
    expect(planArea(gable, 'roof')).toBeCloseTo((4.8 * 2.4) / 2, 3);
    const wall = triangles(gable, 'wall');
    expect(wall).toHaveLength(1);
    expect(Math.abs(wall[0]?.normal[1] ?? 1)).toBeLessThan(1e-9);
  });

  it('glazes a gable tall enough for a room, and leaves a low one bare', () => {
    const glass = {
      slot: 'window' as const,
      ref: 'palette:#446688',
      color: [0.3, 0.4, 0.5] as [number, number, number],
    };
    const tall = new MeshBufferBuilder();
    // 5.4 m wide under a 35 degree roof: 1.9 m of gable.
    expect(buildCrossGable('gable', ROOF, { width: 0.45, at: 0.5, side: 1 }, tall, glass)).toBe(
      true,
    );
    const panes = triangles(tall.finalize(), 'window');
    expect(panes).toHaveLength(2);
    for (const { points } of panes)
      for (const [, y] of points) {
        expect(y).toBeGreaterThan(10);
        expect(y).toBeLessThan(10 + 2.7 * 0.7);
      }
    const low = new MeshBufferBuilder();
    // 3 m wide: 1.05 m of gable, a vent's worth.
    expect(buildCrossGable('gable', ROOF, { width: 0.25, at: 0.5, side: 1 }, low, glass)).toBe(
      true,
    );
    expect(triangles(low.finalize(), 'window')).toHaveLength(0);
  });

  it('is left off a wall too short for one, a roof too low to carry one, and roofs with no plain slope', () => {
    expect(
      cross('gable', { width: 0.4, at: 0.5, side: 1 }, { wing: { ...WING, u1: 4 } }).built,
    ).toBe(false);
    // A 3 m deep wing: 1.5 m to the ridge leaves no room under it for the narrowest gable.
    expect(
      cross('gable', { width: 0.5, at: 0.5, side: -1 }, { wing: { ...WING, v1: 3 } }).built,
    ).toBe(false);
    for (const kind of ['mansard', 'gambrel', 'shed', 'pyramid'] as const)
      expect(cross(kind, { width: 0.4, at: 0.5, side: 1 }).built).toBe(false);
    // On a hip it keeps clear of the end slopes, so it needs the room between them.
    expect(cross('hip', { width: 0.4, at: 0.5, side: 1 }).built).toBe(true);
    expect(
      cross('hip', { width: 0.4, at: 0.5, side: 1 }, { wing: { ...WING, u1: 10 } }).built,
    ).toBe(false);
  });
});

describe('flat and skillion roofs', () => {
  it('carries the wall up a parapet of the wall, under a coping of trim', () => {
    const parapet = (of?: 'trim' | 'wall') => {
      const out = new MeshBufferBuilder();
      buildFlatRoof(
        [
          [0, 0],
          [10, 0],
          [10, 8],
          [0, 8],
        ],
        [],
        6,
        { height: 1, thickness: 0.3, ...(of ? { of } : {}) },
        SURFACES,
        0,
        out,
      );
      const count = new Map<string, number>();
      for (const group of out.finalize().groups)
        count.set(group.slot, (count.get(group.slot) ?? 0) + group.count);
      return count;
    };
    expect(parapet()).toEqual(parapet('trim'));
    expect(parapet().get('wall')).toBeUndefined();
    // Two of each side's three faces are the wall's; its coping stays trim.
    const trim = parapet().get('trim') ?? 0;
    expect(parapet('wall').get('wall')).toBe((trim * 2) / 3);
    expect(parapet('wall').get('trim')).toBe(trim / 3);
  });

  it('caps an outline with holes and adds a parapet ring', () => {
    const out = new MeshBufferBuilder();
    const ok = buildFlatRoof(
      SHAPES.courtyardOuter as Vec2[],
      [SHAPES.courtyardHole as Vec2[]],
      6,
      { height: 0.8, thickness: 0.3 },
      SURFACES,
      0,
      out,
    );
    expect(ok).toBe(true);
    const buffers = out.finalize();
    expectSane(buffers);
    expect(buffers.groups.map((group) => group.slot)).toEqual(['roof', 'trim']);
    const withoutParapet = new MeshBufferBuilder();
    buildFlatRoof(
      SHAPES.courtyardOuter as Vec2[],
      [SHAPES.courtyardHole as Vec2[]],
      6,
      undefined,
      SURFACES,
      0,
      withoutParapet,
    );
    expect(withoutParapet.finalize().groups).toHaveLength(1);
    expect(
      buildFlatRoof(
        SHAPES.bowtie as Vec2[],
        [],
        6,
        undefined,
        SURFACES,
        0,
        new MeshBufferBuilder(),
      ),
    ).toBe(false);
  });

  it('skillion top follows a plane the walls can use', () => {
    const out = new MeshBufferBuilder();
    const frame: Frame = { ox: 0, oz: 0, c: 1, s: 0 };
    const topAt = buildSkillionRoof(
      SHAPES.box as Vec2[],
      [],
      frame,
      { eave: 5, rise: 0.25, direction: 1 },
      SURFACES,
      out,
    );
    expect(topAt).toBeDefined();
    expect(topAt?.([0, 0])).toBeCloseTo(5, 6);
    expect(topAt?.([0, 8])).toBeCloseTo(7, 6);
    expectSane(out.finalize());
  });
});
