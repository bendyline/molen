import { describe, expect, it } from 'vitest';
import { sampleScatter } from '../../src/kernel/scatter';
import { scatterSchema, validateScatter } from '../../src/kernel/scatter-schema';
import type { ScatterStand } from '../../src/kernel/scatter-types';
import {
  STAND_STRIDE,
  STAND_TYPES,
  type StandSet,
  standBit,
  standCrowns,
  standEdges,
  standGround,
  standPatchAt,
  standTurned,
} from '../../src/kernel/stands';
import { FLAT_GROUND, type ScatterRequest } from '../../src/kernel/types';

const STAND: ScatterStand = {
  spacing: 8,
  gaps: 0.07,
  crowns: [
    { model: 'test.canopy', weight: 5, width: [7, 12], height: [0.75, 1] },
    { model: 'test.emergent', weight: 1, width: [14, 20], height: [1.15, 1.4] },
  ],
};
const doc = scatterSchema.parse({
  format: 'molen/scatter@1',
  id: 'test.closed',
  title: 'A closed wood',
  version: 1,
  surface: { default: '#557744' },
  defaults: {
    avoid: { roads: 4, buildings: 4, water: 2 },
    lod: { keepByTier: [1, 0.5, 0.2], maxInstancesPerBatch: 4000 },
  },
  rules: [
    {
      id: 'forest',
      classes: ['wood'],
      densityPerHectare: 190,
      minSpacing: 1.8,
      standHeight: 25,
      stand: STAND,
      populations: [{ model: 'test.canopy', weight: 1, scale: { min: 0.8, max: 1.2 } }],
    },
  ],
});
const CELL = 40;
const box = (x0: number, z0: number, x1: number, z1: number): [number, number][] => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
/** A square of `cells` lattice cells whose corner is cell (i, j) of the world, in its own frame. */
const request = (
  i: number,
  j: number,
  cells: number,
  extra: Partial<ScatterRequest> = {},
): ScatterRequest => {
  const size = cells * CELL;
  return {
    polygons: [{ label: 'wood', ring: box(0, 0, size, size) }],
    exclusions: [],
    emitBounds: [0, 0, size, size],
    frame: { originX: -i * CELL, originZ: -j * CELL, unitsPerMeter: 1, cell: CELL },
    keep: 1,
    ...extra,
  };
};
const budget = { maxInstancesPerRule: 500, maxInstances: 500, maxPropModels: 4, maxStands: 64 };
const sample = (
  req: ScatterRequest,
  extra: Partial<Parameters<typeof sampleScatter>[0]> = {},
): StandSet => {
  const { stands, placements } = sampleScatter({
    request: req,
    doc,
    pack: { name: 'test', version: '1' },
    ground: FLAT_GROUND,
    budget,
    tier: 0,
    ...extra,
  });
  expect(placements).toEqual([]);
  expect(stands).toHaveLength(1);
  return stands?.[0] as StandSet;
};
/** World places of the crowns a set draws, rounded. */
const crownsOf = (set: StandSet, i: number, j: number): string[] => {
  const out: string[] = [];
  for (let k = 0; k < set.count; k++) {
    const at = k * STAND_STRIDE;
    const code = set.data[at + 2] as number;
    const turn = Math.floor(code / STAND_TYPES);
    for (const crown of standCrowns(set.stand, set.across, code % STAND_TYPES, set.span)) {
      if ((((set.masks[k] as number) >>> standBit(crown, set.span)) & 1) === 0) continue;
      const [x, z] = standTurned(crown.x, crown.z, turn);
      out.push(
        [
          (set.data[at] as number) + x * set.cell + i * CELL,
          (set.data[at + 1] as number) + z * set.cell + j * CELL,
          crown.radius * 100,
          crown.height * 100,
          crown.light * 100,
        ]
          .map((value) => value.toFixed(1))
          .join(','),
      );
    }
  }
  return out.sort();
};

describe('stands', () => {
  it('asks for the height its crowns are shares of', () => {
    expect(validateScatter(doc)).toEqual([]);
    const { standHeight: _none, ...rule } = doc.rules[0] as (typeof doc.rules)[0];
    expect(validateScatter({ ...doc, rules: [rule] }).map((issue) => issue.code)).toEqual([
      'stand_height',
    ]);
  });

  it('draws the same crowns at every tier', () => {
    // Eight cells a side, at world cell (-8, 24): one cell a patch, then four, then sixteen.
    const at = (maxStands: number, tier: number): StandSet =>
      sample(request(-8, 24, 8), { tier, budget: { ...budget, maxStands } });
    const fine = at(64, 0),
      middle = at(16, 1),
      coarse = at(4, 2);
    expect([fine.span, middle.span, coarse.span]).toEqual([1, 2, 4]);
    expect([fine.count, middle.count, coarse.count]).toEqual([64, 16, 4]);
    const crowns = crownsOf(fine, -8, 24);
    expect(crowns.length).toBeGreaterThan(64 * 20);
    expect(crownsOf(middle, -8, 24)).toEqual(crowns);
    expect(crownsOf(coarse, -8, 24)).toEqual(crowns);
    // A cell is not simply repeated: its kinds and turns are both used.
    const codes = new Set(Array.from({ length: 64 }, (_, k) => fine.data[k * STAND_STRIDE + 2]));
    expect(codes.size).toBeGreaterThan(8);
  });

  it('divides a wood among neighbouring requests with nothing missing or twice', () => {
    const whole = crownsOf(sample(request(0, 0, 8)), 0, 0);
    const parts = [
      [0, 0],
      [4, 0],
      [0, 4],
      [4, 4],
    ].flatMap(([i = 0, j = 0]) => crownsOf(sample(request(i, j, 4)), i, j));
    expect(parts.sort()).toEqual(whole);
  });

  it('ends a wood crown by crown, at the same edge at every tier', () => {
    const size = 8 * CELL;
    // A diagonal edge, and a road through the wood.
    const edged = request(0, 0, 8, {
      polygons: [
        {
          label: 'wood',
          ring: [
            [0, 0],
            [size, 0],
            [0, size],
          ],
        },
      ],
      exclusions: [
        {
          polyline: [
            [0, 100],
            [size, 100],
          ],
          width: 6,
          radius: 6,
          kind: 'roads',
        },
      ],
    });
    const places = (maxStands: number): number[][] =>
      crownsOf(sample(edged, { budget: { ...budget, maxStands } }), 0, 0).map((crown) =>
        crown.split(',').map(Number),
      );
    const fine = places(64);
    expect(fine.length).toBeGreaterThan(600);
    for (const [x = 0, z = 0] of fine) {
      expect(x + z).toBeLessThan(size + 6);
      expect(Math.abs(z - 100)).toBeGreaterThan(5);
    }
    // A coarser patch drops a sixteenth of itself at a time: as many crowns, near the same edge.
    for (const maxStands of [16, 4]) {
      const coarse = places(maxStands);
      expect(coarse.length / fine.length).toBeGreaterThan(0.85);
      expect(coarse.length / fine.length).toBeLessThan(1.15);
      const region = maxStands === 16 ? CELL / 2 : CELL;
      for (const [x = 0, z = 0] of coarse) expect(x + z).toBeLessThan(size + region * 1.5);
    }
  });

  it('knows the crowns at its edge, and takes a gap or the next batch for wood', () => {
    // Whole: nothing is at an edge, though the layout leaves one crown in fourteen out.
    const whole = sample(request(3, 5, 8));
    expect(whole.masks.some((mask) => mask !== (1 << (whole.across * whole.across)) - 1)).toBe(
      true,
    );
    expect([...standEdges(whole)].every((mask) => mask === 0)).toBe(true);
    // Cut across, at every tier.
    const size = 8 * CELL;
    const middle = size / 2 + 7;
    const cut = request(3, 5, 8, {
      polygons: [{ label: 'wood', ring: box(0, 0, size, middle) }],
    });
    for (const maxStands of [64, 16, 4]) {
      const set = sample(cut, { budget: { ...budget, maxStands } });
      const places = (masks: Uint32Array): number[] =>
        crownsOf({ ...set, masks }, 0, 0).map((crown) => Number(crown.split(',')[1]));
      const edge = standEdges(set);
      const [all, last] = [places(set.masks), places(edge)];
      const step = set.span === 1 ? CELL / set.across : (CELL * set.span) / 4;
      const end = Math.max(...all);
      expect(last.length).toBeGreaterThan(size / step / 2);
      // The last row of places and no other: the wood goes on past the request's own sides.
      expect(Math.max(...last)).toBe(end);
      for (const z of last) expect(z).toBeGreaterThan(end - 2 * step);
      for (const z of all) if (z > end - step / 4) expect(last).toContain(z);
      expect([...edge].every((mask, i) => (mask & ~(set.masks[i] as number)) === 0)).toBe(true);
    }
  });

  it('thins with the observed cover and stops at the tree line', () => {
    const share = (extra: Parameters<typeof sample>[1]): number =>
      crownsOf(sample(request(0, 0, 8), extra), 0, 0).length /
      crownsOf(sample(request(0, 0, 8)), 0, 0).length;
    const seen = structuredClone(doc);
    (seen.rules[0] as (typeof seen.rules)[0]).canopy = { full: 0.6, unknown: 1 };
    expect(share({ doc: seen, canopyAt: () => 0.8 })).toBe(1);
    const thin = share({ doc: seen, canopyAt: () => 0.3 });
    expect(thin).toBeGreaterThan(0.3);
    expect(thin).toBeLessThan(0.5);
    expect(share({ treeline: () => 175 })).toBeCloseTo(0.5, 1);
    const none = sampleScatter({
      request: request(0, 0, 8),
      doc,
      pack: { name: 'test', version: '1' },
      ground: FLAT_GROUND,
      budget,
      tier: 0,
      treeline: () => -1,
    });
    expect(none.stands).toBeUndefined();
  });

  it('hands one wood over to another up a hill, a tree for a tree', () => {
    const [valley] = doc.rules as [(typeof doc.rules)[0]];
    const hill = structuredClone(doc);
    hill.rules = [
      { ...valley, altitude: { max: 200, fade: 80 } },
      { ...valley, id: 'hill', altitude: { min: 200, fade: 80 } },
    ];
    // A meter up for each meter east, over the whole blend and past both ends of it.
    const { stands } = sampleScatter({
      request: request(0, 0, 10),
      doc: hill,
      pack: { name: 'test', version: '1' },
      ground: { ...FLAT_GROUND, sampleHeight: (x) => x },
      budget: { ...budget, maxStands: 256 },
      tier: 0,
    });
    const [low, high] = (stands ?? []).map((set) => crownsOf(set, 0, 0)) as [string[], string[]];
    expect(low.length).toBeGreaterThan(100);
    expect(high.length).toBeGreaterThan(100);
    // Every place of the one wood they would be, in the one or the other.
    expect([...low, ...high].sort()).toEqual(crownsOf(sample(request(0, 0, 10)), 0, 0));
  });

  it('lies on the ground it stands on', () => {
    const hill = (x: number, z: number): number =>
      100 + 0.3 * x - 0.1 * z + 0.002 * x * x - 0.001 * z * z + 0.0015 * x * z;
    const [y, a, b, p, q, r] = standGround(hill, 50, -20, 80);
    for (const [dx, dz] of [
      [0, 0],
      [40, 40],
      [-40, 25],
    ] as const)
      expect(y + a * dx + b * dz + p * dx * dx + q * dz * dz + r * dx * dz).toBeCloseTo(
        hill(50 + dx, -20 + dz),
        6,
      );
    // Up close each crown has the height of its own foot.
    const set = sample(request(0, 0, 4), {
      ground: { ...FLAT_GROUND, sampleHeight: hill },
    });
    const k = 5;
    const at = k * STAND_STRIDE;
    const code = set.data[at + 2] as number;
    const crowns = standCrowns(set.stand, set.across, code % STAND_TYPES);
    for (const crown of crowns) {
      const [x, z] = standTurned(crown.x, crown.z, Math.floor(code / STAND_TYPES));
      expect(set.ground?.[k * set.across ** 2 + crown.member]).toBeCloseTo(
        hill((set.data[at] as number) + x * CELL, (set.data[at + 1] as number) + z * CELL),
        2,
      );
    }
  });

  it('makes a block of its four cells and a square of its four blocks', () => {
    for (const [ix, iz] of [
      [0, 0],
      [3, -5],
      [-7, 2],
    ] as const) {
      const square = standPatchAt(ix, iz, 4, 9);
      const mine = standCrowns(STAND, 5, square.type, 4).map((crown) => {
        const [x, z] = standTurned(crown.x, crown.z, square.turn);
        return `${(x + 2).toFixed(4)},${(z + 2).toFixed(4)}`;
      });
      const cells: string[] = [];
      for (let v = 0; v < 4; v++)
        for (let u = 0; u < 4; u++) {
          const cell = standPatchAt(ix * 4 + u, iz * 4 + v, 1, 9);
          for (const crown of standCrowns(STAND, 5, cell.type)) {
            const [x, z] = standTurned(crown.x, crown.z, cell.turn);
            cells.push(`${(x + u + 0.5).toFixed(4)},${(z + v + 0.5).toFixed(4)}`);
          }
        }
      expect(mine.sort()).toEqual(cells.sort());
    }
  });

  it('plants single trees where the host has no lattice or no room for patches', () => {
    for (const [cell, maxStands] of [
      [undefined, 64],
      [CELL, 0],
    ] as const) {
      const req = request(0, 0, 4);
      const { stands, placements } = sampleScatter({
        request: { ...req, frame: { ...req.frame, ...(cell === undefined ? { cell: 0 } : {}) } },
        doc,
        pack: { name: 'test', version: '1' },
        ground: FLAT_GROUND,
        budget: { ...budget, maxStands },
        tier: 0,
      });
      expect(stands).toBeUndefined();
      expect(placements[0]?.count).toBeGreaterThan(50);
    }
  });
});
